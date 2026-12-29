using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Text.RegularExpressions;
using System.Threading.Tasks;

namespace EditorVideo
{
    public static partial class Program
    {
        // Detecta as pausas (silêncios) do áudio de um trecho com o filtro silencedetect do ffmpeg.
        static void StartSilence(string id, string path, double start, double dur, double thr, double min) =>
            Task.Run(() =>
            {
                try
                {
                    if (!File.Exists(path)) { UI(() => Post(new { type = "silence-result", id, ok = false, error = "Arquivo não encontrado." })); return; }
                    var inv = CultureInfo.InvariantCulture;
                    var psi = new ProcessStartInfo(ExportEngine.FfmpegPath) { UseShellExecute = false, CreateNoWindow = true, RedirectStandardError = true };
                    foreach (var a in new[] { "-hide_banner", "-nostats", "-ss", start.ToString("0.###", inv), "-t", dur.ToString("0.###", inv), "-i", path, "-vn", "-af",
                        "silencedetect=noise=" + thr.ToString("0.#", inv) + "dB:d=" + min.ToString("0.##", inv), "-f", "null", "-" }) psi.ArgumentList.Add(a);
                    using var p = Process.Start(psi);
                    Track(p);
                    var err = p.StandardError.ReadToEnd();
                    p.WaitForExit();
                    var ranges = new List<double[]>();
                    double? open = null;
                    foreach (Match m in Regex.Matches(err, @"silence_(start|end): (-?[0-9.]+)"))
                    {
                        var v = double.Parse(m.Groups[2].Value, inv);
                        if (m.Groups[1].Value == "start") open = Math.Max(0, v);
                        else if (open != null) { ranges.Add(new[] { open.Value, Math.Min(dur, v) }); open = null; }
                    }
                    if (open != null && dur - open.Value >= min) ranges.Add(new[] { open.Value, dur });
                    UI(() => Post(new { type = "silence-result", id, ok = true, ranges }));
                }
                catch (Exception ex) { UI(() => Post(new { type = "silence-result", id, ok = false, error = ex.Message })); }
            });
    }
}
