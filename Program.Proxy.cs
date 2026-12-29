using System;
using System.Collections.Concurrent;
using System.Diagnostics;
using System.IO;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;

namespace EditorVideo
{
    public static partial class Program
    {
        // Proxy local de áudio: arquivos de áudio grandes (WAV etc.), principalmente em unidades que baixam sob demanda
        // (Google Drive), travam ao buscar um ponto novo durante a reprodução. Uma cópia leve em AAC, só para a prévia,
        // resolve; a exportação continua usando o arquivo original.
        static readonly ConcurrentDictionary<string, string> Proxies = new();
        static readonly ConcurrentDictionary<string, byte> ProxyBusy = new();

        static string ProxyDir()
        {
            var d = Path.Combine(DataDir, "proxy");
            try { Directory.CreateDirectory(d); } catch { }
            return d;
        }

        static void CleanOldProxies()
        {
            try
            {
                foreach (var f in Directory.EnumerateFiles(ProxyDir()))
                    if (DateTime.UtcNow - File.GetLastAccessTimeUtc(f) > TimeSpan.FromDays(45)) { try { File.Delete(f); } catch { } }
            }
            catch { }
        }

        static void AudioProxy(string mid, string path)
        {
            try
            {
                if (string.IsNullOrEmpty(path) || !File.Exists(path) || !ExportEngine.FfmpegFound) return;
                var ext = Path.GetExtension(path).ToLowerInvariant();
                long len = new FileInfo(path).Length;
                bool lossless = ext == ".wav" || ext == ".flac" || ext == ".aiff";
                bool audio = lossless || ext == ".mp3" || ext == ".m4a" || ext == ".aac" || ext == ".ogg" || ext == ".opus";
                if (!audio || len < (lossless ? 4L : 60L) * 1024 * 1024) return;
                var key = Convert.ToHexString(SHA1.HashData(Encoding.UTF8.GetBytes(path.ToLowerInvariant() + "|" + len + "|" + File.GetLastWriteTimeUtc(path).Ticks))).Substring(0, 20);
                var outp = Path.Combine(ProxyDir(), key + ".m4a");
                if (File.Exists(outp)) { Proxies[mid] = outp; try { File.SetLastAccessTimeUtc(outp, DateTime.UtcNow); } catch { } return; }
                if (!ProxyBusy.TryAdd(key, 0)) return;
                Task.Run(() =>
                {
                    var tmp = outp + ".tmp";
                    try
                    {
                        var ff = Path.Combine(FfmpegDir, "ffmpeg.exe");
                        if (!File.Exists(ff)) ff = Path.Combine(AppContext.BaseDirectory, "ffmpeg", "ffmpeg.exe");
                        var psi = new ProcessStartInfo(ff) { UseShellExecute = false, CreateNoWindow = true, RedirectStandardError = true };
                        foreach (var a in new[] { "-y", "-hide_banner", "-loglevel", "error", "-threads", "1", "-i", path, "-vn", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", "-f", "mp4", tmp })
                            psi.ArgumentList.Add(a);
                        using var p = Process.Start(psi);
                        try { p.PriorityClass = ProcessPriorityClass.BelowNormal; } catch { }
                        p.StandardError.ReadToEnd(); p.WaitForExit();
                        if (p.ExitCode == 0 && File.Exists(tmp))
                        {
                            File.Move(tmp, outp, true);
                            Proxies[mid] = outp;
                            PostUI(new { type = "proxy-ready", mid });
                        }
                    }
                    catch { }
                    finally { try { if (File.Exists(tmp)) File.Delete(tmp); } catch { } ProxyBusy.TryRemove(key, out _); }
                });
            }
            catch { }
        }
    }
}
