using System;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Text.RegularExpressions;
using System.Threading.Tasks;

namespace EditorVideo
{
    // Estabilização: a análise (vidstabdetect) roda aqui; a correção é aplicada na exportação (vidstabtransform).
    public static partial class Program
    {
        static Process StabProc; static volatile bool StabCancel;
        static string StabDir => Path.Combine(DataDir, "stab");

        static void StartStab(string id, string path, double start, double dur) =>
            Task.Run(() => { try { RunStab(id, path, start, dur); } catch (Exception ex) { UI(() => Post(new { type = "stab-result", id, ok = false, error = ex.Message })); } });

        static void StabCancelNow() { StabCancel = true; try { StabProc?.Kill(true); } catch { } }

        static void RunStab(string id, string path, double start, double dur)
        {
            void Fail(string m) => UI(() => Post(new { type = "stab-result", id, ok = false, error = m }));
            if (!File.Exists(path)) { Fail("Arquivo de mídia não encontrado."); return; }
            Directory.CreateDirectory(StabDir);
            StabCancel = false;
            var name = "s_" + Guid.NewGuid().ToString("N").Substring(0, 10) + ".trf";
            var inv = CultureInfo.InvariantCulture;
            var psi = new ProcessStartInfo(ExportEngine.FfmpegPath) { UseShellExecute = false, CreateNoWindow = true, RedirectStandardError = true, WorkingDirectory = StabDir };
            foreach (var a in new[] { "-y", "-hide_banner", "-ss", start.ToString("0.###", inv), "-t", dur.ToString("0.###", inv), "-i", path, "-an", "-vf", "vidstabdetect=shakiness=6:accuracy=12:result=" + name, "-f", "null", "-" }) psi.ArgumentList.Add(a);
            using var p = Process.Start(psi);
            StabProc = p; Track(p);
            var rx = new Regex(@"time=(\d+):(\d+):(\d+(?:\.\d+)?)");
            var sw = Stopwatch.StartNew(); var last = DateTime.MinValue;
            string line, tail = "";
            while ((line = p.StandardError.ReadLine()) != null)
            {
                tail = line.Length > 300 ? line.Substring(0, 300) : line;
                var m = rx.Match(line);
                if (m.Success && (DateTime.Now - last).TotalMilliseconds > 500)
                {
                    last = DateTime.Now;
                    double t = int.Parse(m.Groups[1].Value) * 3600 + int.Parse(m.Groups[2].Value) * 60 + double.Parse(m.Groups[3].Value, inv);
                    int pc = (int)Math.Min(99, t / Math.Max(0.1, dur) * 100);
                    int eta = pc > 2 ? (int)(sw.Elapsed.TotalSeconds * (100 - pc) / pc) : 0;
                    UI(() => Post(new { type = "stab-progress", id, pc, eta }));
                }
            }
            p.WaitForExit();
            StabProc = null;
            var trf = Path.Combine(StabDir, name);
            if (StabCancel) { try { File.Delete(trf); } catch { } Fail("Cancelado."); return; }
            if (p.ExitCode != 0 || !File.Exists(trf)) { Fail("Falha na análise: " + tail); return; }
            double secs = sw.Elapsed.TotalSeconds;
            UI(() => Post(new { type = "stab-result", id, ok = true, path = trf, from = start, to = start + dur, secs = Math.Round(secs, 1) }));
        }
    }
}
