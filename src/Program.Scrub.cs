using System;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace EditorVideo
{
    public static partial class Program
    {
        // Folha de miniaturas leves (1 por segundo, só os quadros-chave) para o preview acompanhar o mouse em tempo real
        // enquanto o vídeo de verdade ainda está pulando para o ponto certo. Fica em cache e é gerada em segundo plano.
        const int ScrubCols = 24, ScrubTw = 160, ScrubTh = 90;
        static void StartScrub(string id, string path, double dur) =>
            Task.Run(() =>
            {
                try
                {
                    if (!File.Exists(path) || dur <= 0) { UI(() => Post(new { type = "scrub-result", id, ok = false })); return; }
                    int step = Math.Max(1, (int)Math.Ceiling(dur / 1200.0));
                    int n = (int)Math.Ceiling(dur / step), rows = (n + ScrubCols - 1) / ScrubCols;
                    var fi = new FileInfo(path);
                    var key = Convert.ToHexString(System.Security.Cryptography.SHA1.HashData(Encoding.UTF8.GetBytes(path + "|" + fi.Length + "|" + fi.LastWriteTimeUtc.Ticks + "|" + step + "|s2"))).Substring(0, 16);
                    var dir = Path.Combine(DataDir, "scrub"); Directory.CreateDirectory(dir);
                    var outp = Path.Combine(dir, key + ".jpg");
                    if (!File.Exists(outp))
                    {
                        var tmp = Path.Combine(dir, key + ".tmp.jpg");
                        try { File.Delete(tmp); } catch { }
                        var psi = new ProcessStartInfo(ExportEngine.FfmpegPath) { UseShellExecute = false, CreateNoWindow = true, RedirectStandardError = true, RedirectStandardOutput = true };
                        var vf = $"fps=1/{step},tpad=stop=-1:stop_mode=clone,scale={ScrubTw}:{ScrubTh}:force_original_aspect_ratio=decrease,pad={ScrubTw}:{ScrubTh}:(ow-iw)/2:(oh-ih)/2:color=black,tile={ScrubCols}x{rows}";
                        foreach (var a in new[] { "-hide_banner", "-nostats", "-loglevel", "error", "-skip_frame", "nokey", "-i", path, "-an", "-sn", "-dn", "-vf", vf, "-frames:v", "1", "-q:v", "6", "-y", tmp }) psi.ArgumentList.Add(a);
                        using var p = Process.Start(psi);
                        Track(p);
                        try { p.PriorityClass = ProcessPriorityClass.BelowNormal; } catch { }
                        p.ErrorDataReceived += (s, e) => { }; p.OutputDataReceived += (s, e) => { };
                        p.BeginErrorReadLine(); p.BeginOutputReadLine();
                        if (!p.WaitForExit(15 * 60 * 1000)) { try { p.Kill(true); } catch { } try { File.Delete(tmp); } catch { } UI(() => Post(new { type = "scrub-result", id, ok = false })); return; }
                        if (!File.Exists(tmp) || new FileInfo(tmp).Length < 500) { try { File.Delete(tmp); } catch { } UI(() => Post(new { type = "scrub-result", id, ok = false })); return; }
                        File.Move(tmp, outp, true);
                    }
                    var mid = Guid.NewGuid().ToString("N").Substring(0, 12); Media[mid] = outp;
                    UI(() => Post(new { type = "scrub-result", id, ok = true, url = "https://media.local/" + mid + "/scrub.jpg", cols = ScrubCols, rows, step, n, tw = ScrubTw, th = ScrubTh }));
                }
                catch (Exception) { UI(() => Post(new { type = "scrub-result", id, ok = false })); }
            });
    }
}
