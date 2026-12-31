using System;
using System.Diagnostics;
using System.IO;
using System.Threading.Tasks;

namespace EditorVideo
{
    public static partial class Program
    {
        // Onda do áudio de um arquivo: o ffmpeg decodifica (mono, 2 kHz) e daqui saem os picos, um a cada 0,05 s (0-255).
        static void StartWave(string id, string path) =>
            Task.Run(() =>
            {
                try
                {
                    if (!File.Exists(path)) { UI(() => Post(new { type = "wave-result", id, ok = false })); return; }
                    var psi = new ProcessStartInfo(ExportEngine.FfmpegPath) { UseShellExecute = false, CreateNoWindow = true, RedirectStandardOutput = true, RedirectStandardError = true };
                    foreach (var a in new[] { "-hide_banner", "-nostats", "-loglevel", "error", "-i", path, "-vn", "-ac", "1", "-ar", "2000", "-f", "s16le", "-" }) psi.ArgumentList.Add(a);
                    using var p = Process.Start(psi);
                    Track(p);
                    p.ErrorDataReceived += (s, e) => { };
                    p.BeginErrorReadLine();
                    var peaks = new System.Collections.Generic.List<byte>();
                    var buf = new byte[100 * 2];   // 100 amostras = 0,05 s
                    var st = p.StandardOutput.BaseStream;
                    while (true)
                    {
                        int n = 0;
                        while (n < buf.Length) { int r = st.Read(buf, n, buf.Length - n); if (r <= 0) break; n += r; }
                        if (n < 2) break;
                        int mx = 0;
                        for (int i = 0; i + 1 < n; i += 2) { int v = Math.Abs((short)(buf[i] | (buf[i + 1] << 8))); if (v > mx) mx = v; }
                        peaks.Add((byte)Math.Min(255, (int)(Math.Sqrt(mx / 32768.0) * 255)));
                        if (n < buf.Length) break;
                    }
                    p.WaitForExit();
                    var b64 = Convert.ToBase64String(peaks.ToArray());
                    UI(() => Post(new { type = "wave-result", id, ok = peaks.Count > 0, peaks = b64, per = 0.05 }));
                }
                catch (Exception) { UI(() => Post(new { type = "wave-result", id, ok = false })); }
            });
    }
}
