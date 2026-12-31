using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Text.Json;
using System.Text.RegularExpressions;
using System.Threading.Tasks;

namespace EditorVideo
{
    public static partial class Program
    {
        static string AudDir => Path.Combine(DataDir, "aud");

        /* ---- volume do trecho (LUFS e pico), para a normalização igual na prévia e na exportação ---- */
        static void StartLoud(string id, string path, double start, double dur) =>
            Task.Run(() =>
            {
                try { RunLoud(id, path, start, dur); }
                catch (Exception ex) { UI(() => Post(new { type = "audio-loud-result", id, ok = false, error = ex.Message })); }
            });

        static void RunLoud(string id, string path, double start, double dur)
        {
            if (!File.Exists(path)) { UI(() => Post(new { type = "audio-loud-result", id, ok = false, error = "Arquivo não encontrado." })); return; }
            var inv = CultureInfo.InvariantCulture;
            var psi = new ProcessStartInfo(ExportEngine.FfmpegPath) { UseShellExecute = false, CreateNoWindow = true, RedirectStandardError = true };
            foreach (var a in new[] { "-hide_banner", "-nostats", "-ss", start.ToString("0.###", inv), "-t", dur.ToString("0.###", inv), "-i", path, "-vn", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-" }) psi.ArgumentList.Add(a);
            using var p = Process.Start(psi);
            Track(p);
            var err = p.StandardError.ReadToEnd();
            p.WaitForExit();
            var mi = Regex.Match(err, "\"input_i\"\\s*:\\s*\"(-?[0-9.]+)\"");
            var mt = Regex.Match(err, "\"input_tp\"\\s*:\\s*\"(-?[0-9.]+)\"");
            if (!mi.Success || !mt.Success) { UI(() => Post(new { type = "audio-loud-result", id, ok = false, error = "Sem áudio ou silêncio." })); return; }
            double li = double.Parse(mi.Groups[1].Value, inv), tp = double.Parse(mt.Groups[1].Value, inv);
            UI(() => Post(new { type = "audio-loud-result", id, ok = true, i = li, tp }));
        }

        /* ---- pré-escuta: renderiza um trecho com os mesmos filtros da exportação ---- */
        static void StartAudition(string id, JsonElement r0)
        {
            var r = r0.Clone(); // a mensagem original é descartada ao fim do tratamento
            Task.Run(() =>
            {
                try { RunAudition(id, r); }
                catch (Exception ex) { UI(() => Post(new { type = "audio-audition-result", id, ok = false, error = ex.Message })); }
            });
        }

        static bool Bool(JsonElement r, string k) => r.TryGetProperty(k, out var v) && v.ValueKind == JsonValueKind.True;
        static double Dbl(JsonElement r, string k, double d = 0) => r.TryGetProperty(k, out var v) && v.ValueKind == JsonValueKind.Number ? v.GetDouble() : d;

        static void RunAudition(string id, JsonElement r)
        {
            void Fail(string m) => UI(() => Post(new { type = "audio-audition-result", id, ok = false, error = m }));
            var path = Str(r, "path");
            if (!File.Exists(path)) { Fail("Arquivo de mídia não encontrado."); return; }
            var inv = CultureInfo.InvariantCulture;
            Directory.CreateDirectory(AudDir);
            foreach (var f in Directory.GetFiles(AudDir)) { try { if (File.GetLastWriteTime(f) < DateTime.Now.AddHours(-2)) File.Delete(f); } catch { } }
            bool fx = Bool(r, "fx");
            var it = new Item
            {
                Voiso = fx && Bool(r, "voiso"), VoisoAmt = Dbl(r, "voisoAmt", 1),
                Ans = fx && Bool(r, "ans"), AnsAmt = Dbl(r, "ansAmt", 0.5),
                Anorm = fx && Bool(r, "anorm") && r.TryGetProperty("anormDb", out _), HasAnormDb = true, AnormDb = Dbl(r, "anormDb")
            };
            var chain = ExportEngine.NoiseChain(it, AudDir);
            var mid = "aud" + Guid.NewGuid().ToString("N").Substring(0, 10);
            var outp = Path.Combine(AudDir, mid + ".wav");
            var psi = new ProcessStartInfo(ExportEngine.FfmpegPath) { UseShellExecute = false, CreateNoWindow = true, RedirectStandardError = true, WorkingDirectory = AudDir };
            var args = new List<string> { "-y", "-hide_banner", "-loglevel", "error", "-ss", Dbl(r, "start").ToString("0.###", inv), "-t", Dbl(r, "dur", 8).ToString("0.###", inv), "-i", path, "-vn" };
            if (chain.Count > 0) { args.Add("-af"); args.Add(string.Join(",", chain)); }
            args.AddRange(new[] { "-ar", "48000", "-ac", "2", outp });
            foreach (var a in args) psi.ArgumentList.Add(a);
            using var p = Process.Start(psi);
            Track(p);
            var err = p.StandardError.ReadToEnd();
            if (!p.WaitForExit(120000)) { try { p.Kill(true); } catch { } Fail("A pré-escuta demorou demais."); return; }
            if (p.ExitCode != 0 || !File.Exists(outp)) { Fail("Não foi possível gerar a pré-escuta. " + (err.Length > 200 ? err.Substring(0, 200) : err)); return; }
            Media[mid] = outp;
            UI(() => Post(new { type = "audio-audition-result", id, ok = true, url = "https://media.local/" + mid + "/a.wav" }));
        }
    }
}
