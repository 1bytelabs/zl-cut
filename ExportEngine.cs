using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;

namespace EditorVideo
{
    public class Item
    {
        public Item Clone() => (Item)MemberwiseClone();
        public string K { get; set; } = "video";      // video | image | audio | overlay
        public string Path { get; set; }
        public string Png { get; set; }                // overlay: PNG em base64
        public List<string> Seq { get; set; }          // overlay animado: PNGs em base64, um por quadro
        public double SeqFps { get; set; }
        public List<string> MaskSeq { get; set; }      // máscara animada: PNGs (tons de cinza/alpha), um por quadro
        public double MaskSeqFps { get; set; }
        public string Mask { get; set; }               // máscara (PNG com alpha) do tamanho do clipe escalado
        public double Start { get; set; }
        public double Dur { get; set; }
        public double In { get; set; }
        public double Speed { get; set; } = 1;
        public double Vol { get; set; } = 1;
        public double[][] VolKf { get; set; }          // keyframes de volume [tempo no clipe, ganho]
        public bool VolLin { get; set; }
        public double Fi { get; set; }
        public double Fo { get; set; }
        public double Op { get; set; } = 100;
        public bool Flip { get; set; }
        public bool FlipV { get; set; }
        public double Rot { get; set; }
        public int Tw { get; set; }
        public int Th { get; set; }
        public double X { get; set; }                  // deslocamento do centro, em pixels de saída
        public double Y { get; set; }
        public double Br { get; set; } = 100;
        public double Ct { get; set; } = 100;
        public double Sa { get; set; } = 100;
        public double Sp { get; set; }
        public double Gr { get; set; }
        public double Hu { get; set; }
        public double Bl { get; set; }
        public double AFi { get; set; }                // fade do áudio (independe do fade da imagem)
        public double AFo { get; set; }
        public double ExtH { get; set; }               // material extra antes do início (transição entre clipes)
        public double ExtT { get; set; }               // material extra depois do fim
        public double Pls { get; set; }                // pulso de luz (efeito)
        public double Vg { get; set; }
        public double Enh { get; set; }
        public double Lr { get; set; }
        public double Lg { get; set; }
        public double Lb { get; set; }
        public double Mr { get; set; }
        public double Mg { get; set; }
        public double Mb { get; set; }
        public double Hr { get; set; }
        public double Hg { get; set; }
        public double Hb { get; set; }
        public double Temp { get; set; }
        public double Tint { get; set; }
        public double Exp { get; set; }
        public string Tin { get; set; } = "";
        public double Tind { get; set; } = 0.6;
        public string Tout { get; set; } = "";
        public double Toutd { get; set; } = 0.6;
        public string Afx { get; set; } = "";
        public double AfxAmt { get; set; } = 1;
        public string Aproc { get; set; } = "";
        public double Pan { get; set; }
        public bool S8 { get; set; }
        public double S8spd { get; set; } = 0.15;
        public double S8int { get; set; } = 0.8;
        // animação por keyframes: listas de [tempo, valor] (tempo local do clipe, em segundos)
        public double[][] Kx { get; set; }             // posição X em pixels de saída
        public double[][] Ky { get; set; }
        public double[][] Ks { get; set; }             // escala (1 = 100%)
        public double[][] Kr { get; set; }             // rotação em graus
        public double[][] Ko { get; set; }             // opacidade 0..1
        public bool Ksm { get; set; } = true;          // interpolação suave (smoothstep) ou linear
        public string Curves { get; set; }             // filtros curves do ffmpeg já montados
        public string Cube { get; set; }               // LUT 3D (.cube) do ajuste HSL
        public string Bm { get; set; }                 // modo de mistura (nome do canvas)
        public string Stab { get; set; }               // arquivo .trf da estabilização
        public double StabAmt { get; set; }            // suavidade da estabilização
        public bool Voiso { get; set; }                // isolamento de voz
        public double VoisoAmt { get; set; }           // intensidade (0..1)
        public string AiMk { get; set; }                 // vídeo de máscara (recorte de pessoa por IA)
        public double AiMkFrom { get; set; }
        public string AiEdit { get; set; }             // PNG com o ajuste manual do recorte (preto remove, branco restaura)
        public bool AiManual { get; set; }             // tempo da mídia onde a máscara começa
        public bool Ck { get; set; }                   // chroma key
        public string Ckc { get; set; } = "#00ff00";
        public double Cks { get; set; } = 0.1;
        public double Ckb { get; set; } = 0.05;
        public bool Anorm { get; set; }                // normalizar volume
        public bool Ans { get; set; }                  // reduzir ruído
        public double AnsAmt { get; set; } = 0.5;      // intensidade da redução de ruído (0..1)
        public bool HasAnormDb { get; set; }           // ganho de normalização já medido (dB)
        public double AnormDb { get; set; }
        public double Duck { get; set; }               // abaixar quando houver fala (0..100)
        public double Ph { get; set; }                 // fase extra do pulso de luz (janelas de exportação)
        public double Bd { get; set; }                 // espessura da borda (px de saída)
        public string Bdc { get; set; } = "#ffffff";
    }

    public class Spec
    {
        public Spec Clone() => (Spec)MemberwiseClone();
        public string Out { get; set; }
        public int W { get; set; } = 1920;
        public int H { get; set; } = 1080;
        public int Fps { get; set; } = 30;
        public double Dur { get; set; }
        public double RangeStart { get; set; }   // exportar só um trecho: início (s) na linha do tempo
        public double RangeDur { get; set; }     // 0 = projeto inteiro
        public string Venc { get; set; } = "libx264";
        public string Rc { get; set; } = "crf";        // crf | br
        public int Crf { get; set; } = 23;
        public int Kbps { get; set; } = 12000;
        public string Preset { get; set; } = "balanced"; // fast | balanced | quality
        public string Aenc { get; set; } = "aac";
        public int Abr { get; set; } = 192;
        public bool AudioOnly { get; set; }
        public int RamMb { get; set; }                 // limite de memória para exportar (0 = automático; mínimo efetivo 2048)
        public string Profile { get; set; } = "balanced"; // light | balanced | fast
        public int Par { get; set; } = 1;              // quantas janelas rodam juntas (divide os núcleos)
        public bool Gif { get; set; }
        public int GifW { get; set; } = 480;
        public List<Item> Items { get; set; } = new();
    }

    public static class ExportEngine
    {
        public static string FfmpegPath
        {
            get
            {
                var c = System.IO.Path.Combine(Program.FfmpegDir, "ffmpeg.exe");
                if (File.Exists(c)) return c;
                var p = System.IO.Path.Combine(AppContext.BaseDirectory, "ffmpeg", "ffmpeg.exe");
                return File.Exists(p) ? p : "ffmpeg";
            }
        }
        public static bool FfmpegFound => File.Exists(System.IO.Path.Combine(Program.FfmpegDir, "ffmpeg.exe")) || File.Exists(System.IO.Path.Combine(AppContext.BaseDirectory, "ffmpeg", "ffmpeg.exe"));

        static string BlendName(string bm) => bm switch
        {
            "multiply" => "multiply", "screen" => "screen", "overlay" => "overlay", "darken" => "darken", "lighten" => "lighten",
            "color-dodge" => "dodge", "color-burn" => "burn", "hard-light" => "hardlight", "soft-light" => "softlight",
            "difference" => "difference", "exclusion" => "exclusion", "lighter" => "addition", _ => null
        };

        static readonly Dictionary<string, bool> audioCache = new();
        static readonly CultureInfo C = CultureInfo.InvariantCulture;
        static string F(double v) => v.ToString("0.######", C);

        public static bool HasAudio(string path)
        {
            lock (audioCache)
            {
                if (audioCache.TryGetValue(path, out var r)) return r;
            }
            bool has = false;
            try
            {
                var psi = new ProcessStartInfo(FfmpegPath) { UseShellExecute = false, CreateNoWindow = true, RedirectStandardError = true };
                foreach (var a in new[] { "-hide_banner", "-i", path }) psi.ArgumentList.Add(a);
                using var p = Process.Start(psi);
                var err = p.StandardError.ReadToEnd();
                p.WaitForExit();
                has = Regex.IsMatch(err, @"Stream #\d+:\d+.*: Audio:");
            }
            catch { }
            lock (audioCache) audioCache[path] = has;
            return has;
        }

        // ---------- detecção de codificadores (testa de verdade, como o Drift) ----------
        public static readonly string[] AllEncoders = {
            "h264_amf","hevc_amf","av1_amf","h264_nvenc","hevc_nvenc","av1_nvenc","h264_qsv","hevc_qsv","av1_qsv",
            "libx264","libx265","libsvtav1","libvpx-vp9","prores_ks" };

        public static List<string> DetectEncoders()
        {
            var ok = new List<string>();
            var bag = new System.Collections.Concurrent.ConcurrentBag<string>();
            Parallel.ForEach(AllEncoders, new ParallelOptions { MaxDegreeOfParallelism = 4 }, enc =>
            {
                try
                {
                    var psi = new ProcessStartInfo(FfmpegPath) { UseShellExecute = false, CreateNoWindow = true, RedirectStandardError = true, RedirectStandardOutput = true };
                    var pix = enc == "prores_ks" ? "yuv422p10le" : "yuv420p";
                    foreach (var a in new[] { "-hide_banner", "-loglevel", "error", "-f", "lavfi", "-i", "color=c=black:s=256x256:r=30:d=0.3", "-pix_fmt", pix, "-c:v", enc, "-f", "null", "-" })
                        psi.ArgumentList.Add(a);
                    using var p = Process.Start(psi);
                    p.StandardError.ReadToEnd(); p.StandardOutput.ReadToEnd();
                    if (!p.WaitForExit(15000)) { try { p.Kill(true); } catch { } return; }
                    if (p.ExitCode == 0) bag.Add(enc);
                }
                catch { }
            });
            return AllEncoders.Where(e => bag.Contains(e)).ToList();
        }

        // ---------- montagem do grafo de filtros ----------
        static string Sepia(double amt)
        {
            double a = amt / 100.0, b = 1 - a;
            double[,] s = { { .393, .769, .189 }, { .349, .686, .168 }, { .272, .534, .131 } };
            var sb = new StringBuilder("colorchannelmixer=");
            string[] names = { "rr", "rg", "rb", "gr", "gg", "gb", "br", "bg", "bb" };
            for (int i = 0; i < 3; i++)
                for (int j = 0; j < 3; j++)
                {
                    double v = a * s[i, j] + (i == j ? b : 0);
                    sb.Append(names[i * 3 + j]).Append('=').Append(F(v)).Append(':');
                }
            return sb.ToString().TrimEnd(':');
        }

        /* volume com keyframes: expressão por quadro do ffmpeg (linear ou suave), em tempo do clipe */
        internal static string VolExpr(Item it)
        {
            string F(double v) => v.ToString("0.######", System.Globalization.CultureInfo.InvariantCulture);
            var k = it.VolKf.OrderBy(p => p[0]).ToArray();
            string x = $"(t+{F(it.ExtH)})";
            string e = F(k[k.Length - 1][1]);
            for (int i = k.Length - 2; i >= 0; i--)
            {
                double t0 = k[i][0], t1 = k[i + 1][0], v0 = k[i][1], v1 = k[i + 1][1];
                string u = $"(({x}-{F(t0)})/{F(Math.Max(1e-3, t1 - t0))})";
                string seg = it.VolLin ? $"({F(v0)}+({F(v1 - v0)})*{u})" : $"({F(v0)}+({F(v1 - v0)})*{u}*{u}*(3-2*{u}))";
                e = $"if(lt({x},{F(t1)}),{seg},{e})";
            }
            e = $"if(lt({x},{F(k[0][0])}),{F(k[0][1])},{e})";
            return $"volume='{e}':eval=frame";
        }

        /* voz isolada, redução de ruído e normalização: usado na exportação e na pré-escuta */
        internal static List<string> NoiseChain(Item it, string tmp)
        {
            var a = new List<string>();
            string F(double v) => v.ToString("0.######", System.Globalization.CultureInfo.InvariantCulture);
            if (it.Voiso)
            {
                var rnn = System.IO.Path.Combine(System.IO.Path.GetDirectoryName(FfmpegPath) ?? "", "lq.rnnn");
                if (File.Exists(rnn))
                {
                    File.Copy(rnn, System.IO.Path.Combine(tmp, "rnn.rnnn"), true);
                    a.Add($"arnndn=m=rnn.rnnn:mix={F(Math.Max(0, Math.Min(1, it.VoisoAmt)))}");
                    a.Add("aresample=48000"); a.Add("aformat=sample_fmts=fltp:channel_layouts=stereo");
                }
            }
            if (it.Ans) { a.Add("highpass=f=70"); a.Add($"afftdn=nr={F(6 + 34 * Math.Max(0, Math.Min(1, it.AnsAmt)))}:nf=-30"); }
            if (it.Anorm)
            {
                if (it.HasAnormDb) { if (Math.Abs(it.AnormDb) > 0.05) a.Add($"volume={F(it.AnormDb)}dB"); }
                else { a.Add("loudnorm=I=-16:TP=-1.5:LRA=11"); a.Add("aresample=48000"); a.Add("aformat=sample_fmts=fltp:channel_layouts=stereo"); }
            }
            return a;
        }

        static string AtempoChain(double sp)
        {
            var l = new List<string>();
            while (sp > 2.0) { l.Add("atempo=2.0"); sp /= 2.0; }
            while (sp < 0.5) { l.Add("atempo=0.5"); sp /= 0.5; }
            l.Add("atempo=" + F(sp));
            return string.Join(",", l);
        }

        /* pan fixo e som 8D: mesmas contas do reprodutor (StereoPanner e ganho senoidal por lado) */
        static string SpatialFilter(Item it)
        {
            string N(double v) => v.ToString("0.######", System.Globalization.CultureInfo.InvariantCulture);
            if (it.S8)
            {
                double a = Math.Clamp(it.S8int, 0, 1); if (a < 0.005) return null;
                var w = $"{N(a * 0.5)}*sin(2*PI*{N(Math.Clamp(it.S8spd, 0.01, 2))}*t)";
                return $"aeval='val(0)*({N(1 - a * 0.5)}+{w})|val(1)*({N(1 - a * 0.5)}-{w})':c=same";
            }
            double p = Math.Clamp(it.Pan, -1, 1); if (Math.Abs(p) < 0.005) return null;
            if (p < 0) { double x = (p + 1) * Math.PI / 2; return $"pan=stereo|c0=c0+{N(Math.Cos(x))}*c1|c1={N(Math.Sin(x))}*c1"; }
            double y = p * Math.PI / 2; return $"pan=stereo|c0={N(Math.Cos(y))}*c0|c1=c1+{N(Math.Sin(y))}*c0";
        }

        static string AfxFilter(string afx, double amt)
        {
            amt = Math.Max(0, Math.Min(1, amt));
            if (string.IsNullOrEmpty(afx) || amt < 0.005) return null;
            string N(double v) => F(v);
            double Lg(double x, double y) => x * Math.Pow(y / x, amt);
            return afx switch
            {
                "echo" => $"aecho=0.8:0.8:300:{N(0.4 * amt)}",
                "reverb" => $"aecho=0.8:0.88:60|120|240:{N(0.4 * amt)}|{N(0.3 * amt)}|{N(0.2 * amt)}",
                "cave" => $"aecho=0.8:0.9:200|400|800|1200:{N(0.6 * amt)}|{N(0.5 * amt)}|{N(0.4 * amt)}|{N(0.3 * amt)}",
                "radio" => $"highpass=f={N(Lg(20, 600))},lowpass=f={N(Lg(20000, 3200))}",
                "muffled" => $"lowpass=f={N(Lg(20000, 650))}",
                "bright" => $"treble=g={N(10 * amt)}:f=3500",
                "bass" => $"bass=g={N(13 * amt)}:f=220",
                "robot" => $"tremolo=f=55:d={N(amt)}",
                "mega" => $"highpass=f={N(Lg(20, 800))},lowpass=f={N(Lg(20000, 2800))},volume={N(1 + 0.5 * amt)},alimiter=limit=0.95",
                _ => null
            };
        }

        public static (List<string> args, string graph, List<string> notes) Build(Spec s, string tmp)
        {
            var args = new List<string> { "-y", "-hide_banner", "-loglevel", "error", "-progress", "pipe:1", "-nostats" };
            var thr = Threads(s);
            if (thr.f > 0) args.AddRange(new[] { "-filter_complex_threads", thr.f.ToString() });
            var g = new StringBuilder();
            var notes = new List<string>();
            int idx = 0;
            string D(double v) => F(v);
            // ---- keyframes -> expressões do ffmpeg
            bool KConst(double[][] k, out double val) { val = k == null || k.Length == 0 ? 0 : k[0][1]; if (k == null) return true; foreach (var p in k) if (Math.Abs(p[1] - val) > 1e-6) return false; return true; }
            string KExpr(double[][] k, string tv, bool sm, double mul = 1)
            {
                int nn = k.Length;
                if (nn > 40)
                {
                    // muitos pontos: árvore balanceada (o ffmpeg limita o aninhamento a ~100 níveis)
                    string Seg(int q)
                    {
                        double t0 = k[q][0], t1 = k[q + 1][0], v0 = k[q][1] * mul, v1 = k[q + 1][1] * mul;
                        string u = $"(({tv}-{D(t0)})/{D(Math.Max(0.001, t1 - t0))})";
                        string uu = sm ? $"({u}*{u}*(3-2*{u}))" : u;
                        return $"({D(v0)}+({D(v1 - v0)})*{uu})";
                    }
                    string Tree(int lo, int hi)
                    {
                        if (lo == hi) return Seg(lo);
                        int mid = (lo + hi) / 2;
                        return $"if(lt({tv},{D(k[mid + 1][0])}),{Tree(lo, mid)},{Tree(mid + 1, hi)})";
                    }
                    return $"if(lt({tv},{D(k[0][0])}),{D(k[0][1] * mul)},if(gte({tv},{D(k[nn - 1][0])}),{D(k[nn - 1][1] * mul)},{Tree(0, nn - 2)}))";
                }
                string e = D(k[nn - 1][1] * mul);
                for (int q = nn - 2; q >= 0; q--)
                {
                    double t0 = k[q][0], t1 = k[q + 1][0], v0 = k[q][1] * mul, v1 = k[q + 1][1] * mul;
                    string u = $"(({tv}-{D(t0)})/{D(Math.Max(0.001, t1 - t0))})";
                    string uu = sm ? $"({u}*{u}*(3-2*{u}))" : u;
                    e = $"if(lt({tv},{D(t1)}),{D(v0)}+({D(v1 - v0)})*{uu},{e})";
                }
                return $"if(lt({tv},{D(k[0][0])}),{D(k[0][1] * mul)},{e})";
            }
            string OpCmds(double[][] k, bool sm, string name)
            {
                var sb = new StringBuilder();
                if (k[0][0] > 0.001) sb.Append($"0-{D(k[0][0])} [enter] colorchannelmixer@{name} aa {D(k[0][1])};");
                for (int q = 0; q < k.Length - 1; q++)
                {
                    double t0 = k[q][0], t1 = k[q + 1][0], v0 = k[q][1], v1 = k[q + 1][1];
                    string ti = sm ? "(TI*TI*(3-2*TI))" : "TI";
                    sb.Append($"{D(t0)}-{D(t1)} [expr] colorchannelmixer@{name} aa {D(v0)}+({D(v1 - v0)})*{ti};");
                }
                sb.Append($"{D(k[k.Length - 1][0])}-100000 [enter] colorchannelmixer@{name} aa {D(k[k.Length - 1][1])};");
                return sb.ToString();
            }
            (int, int) PngSize(string b64)
            {
                try { var b = Convert.FromBase64String(b64.Substring(0, Math.Min(b64.Length, 64))); return ((b[16] << 24) | (b[17] << 16) | (b[18] << 8) | b[19], (b[20] << 24) | (b[21] << 16) | (b[22] << 8) | b[23]); }
                catch { return (s.W, s.H); }
            }
            bool wantVideo = !s.AudioOnly;

            // base preta
            string baseLabel = null;
            if (wantVideo)
            {
                args.AddRange(new[] { "-f", "lavfi", "-i", $"color=c=black:s={s.W}x{s.H}:r={s.Fps}:d={D(s.Dur)}" });
                baseLabel = "0:v";
                idx = 1;
            }

            var audioParts = new List<string>();
            var duckParts = new List<(string lbl, double amt)>();
            int ovCount = 0;
            for (int n = 0; n < s.Items.Count; n++)
            {
                var it = s.Items[n];
                bool visual = it.K == "video" || it.K == "image" || it.K == "overlay";
                bool audio = (it.K == "video" || it.K == "audio") && it.Vol > 0.001 && File.Exists(it.Path ?? "") && HasAudio(it.Path);
                if (visual && !wantVideo && !audio) continue;
                if (it.K == "audio" && !audio) continue;
                if (it.K == "video" && !visual && !audio) continue;

                int i = idx++;
                string path = it.Path;
                bool still = false; // imagem parada: um só quadro lido e repetido sob demanda (não enche a memória)
                string StillF() => $"loop=loop=-1:size=1,setpts=N/({s.Fps}*TB),trim=duration={D(it.Dur)}";
                if (it.K == "overlay")
                {
                    path = System.IO.Path.Combine(tmp, $"ov{n}.png");
                    if (it.Seq != null && it.Seq.Count > 1)
                    {
                        for (int q = 0; q < it.Seq.Count; q++) { File.WriteAllBytes(System.IO.Path.Combine(tmp, $"sq{n}_{q:D5}.png"), Convert.FromBase64String(it.Seq[q])); if (q > 0) it.Seq[q] = null; /* libera o Base64 já gravado (Count e [0] seguem usados) */ }
                        args.AddRange(new[] { "-framerate", D(it.SeqFps > 0 ? it.SeqFps : s.Fps), "-start_number", "0", "-i", System.IO.Path.Combine(tmp, $"sq{n}_%05d.png") });
                    }
                    else
                    {
                        File.WriteAllBytes(path, Convert.FromBase64String(it.Png));
                        args.AddRange(new[] { "-framerate", s.Fps.ToString(), "-i", path }); still = true;
                    }
                }
                else if (it.K == "image")
                { args.AddRange(new[] { "-framerate", s.Fps.ToString(), "-i", path }); still = true; }
                else if (false) { }
                else
                {
                    if (it.In > 0.0005) args.AddRange(new[] { "-ss", D(it.In) });
                    if (thr.d > 0) args.AddRange(new[] { "-threads", thr.d.ToString() });
                    args.AddRange(new[] { "-t", D(it.Dur * it.Speed), "-i", path });
                }

                int maskIdx = -1;
                bool maskSeq = it.MaskSeq != null && it.MaskSeq.Count > 1;
                if (visual && wantVideo && it.K != "overlay" && maskSeq)
                {
                    for (int q = 0; q < it.MaskSeq.Count; q++) { File.WriteAllBytes(System.IO.Path.Combine(tmp, $"ms{n}_{q:D5}.png"), Convert.FromBase64String(it.MaskSeq[q])); it.MaskSeq[q] = null; }
                    args.AddRange(new[] { "-framerate", D(it.MaskSeqFps > 0 ? it.MaskSeqFps : s.Fps), "-start_number", "0", "-i", System.IO.Path.Combine(tmp, $"ms{n}_%05d.png") });
                    maskIdx = idx++;
                }
                else if (visual && wantVideo && it.K != "overlay" && !string.IsNullOrEmpty(it.Mask))
                {
                    var mp = System.IO.Path.Combine(tmp, $"mk{n}.png");
                    File.WriteAllBytes(mp, Convert.FromBase64String(it.Mask)); it.Mask = null;
                    args.AddRange(new[] { "-framerate", s.Fps.ToString(), "-i", mp });  // 1 quadro lido; o loop é feito sob demanda no filtro
                    maskIdx = idx++;
                }
                int mkIdx = -1;
                if (visual && wantVideo && (it.K == "video" || it.K == "image") && it.Tw > 0 && !string.IsNullOrEmpty(it.AiMk) && File.Exists(it.AiMk))
                {
                    double moff = Math.Max(0, it.In - it.AiMkFrom);
                    if (it.K == "image") args.AddRange(new[] { "-framerate", s.Fps.ToString(), "-i", it.AiMk });
                    else
                    {
                        if (moff > 0.0005) args.AddRange(new[] { "-ss", D(moff) });
                        args.AddRange(new[] { "-t", D(it.Dur * it.Speed + 0.3), "-i", it.AiMk });
                    }
                    mkIdx = idx++;
                }
                int aeIdx = -1;
                if (mkIdx >= 0 && !string.IsNullOrEmpty(it.AiEdit) && File.Exists(it.AiEdit))
                {
                    args.AddRange(new[] { "-framerate", s.Fps.ToString(), "-i", it.AiEdit });
                    aeIdx = idx++;
                }
                if (visual && wantVideo)
                {
                    var f = new List<string>();
                    double sp = it.K == "video" ? it.Speed : 1;
                    if (still) f.Add(StillF());
                    f.Add(Math.Abs(sp - 1) > 1e-6 ? $"setpts=(PTS-STARTPTS)/{D(sp)}" : "setpts=PTS-STARTPTS");
                    if (it.K == "video" && !string.IsNullOrEmpty(it.Stab) && File.Exists(it.Stab))
                    {
                        File.Copy(it.Stab, System.IO.Path.Combine(tmp, $"st{n}.trf"), true);
                        f.Add($"vidstabtransform=input=st{n}.trf:smoothing={Math.Max(1, (int)it.StabAmt)}:optzoom=1:zoom=0:interpol=bicubic");
                    }
                    if (it.K == "overlay" && it.Seq != null && it.Seq.Count > 1) { f.Add($"tpad=stop_mode=clone:stop_duration={D(it.Dur)}"); f.Add($"trim=duration={D(it.Dur)}"); f.Add("setpts=PTS-STARTPTS"); }
                    f.Add($"fps={s.Fps}");
                    if (it.K != "overlay" && it.Tw > 0) f.Add($"scale={it.Tw}:{it.Th}:flags={(it.Enh > 0.5 ? "lanczos" : "bicubic")}");
                    if (it.K != "overlay" && it.Ck && mkIdx < 0)
                        f.Add($"chromakey=color=0x{(string.IsNullOrEmpty(it.Ckc) ? "00ff00" : it.Ckc.TrimStart('#'))}:similarity={D(it.Cks)}:blend={D(it.Ckb)}");
                    if (it.K != "overlay" && it.Bd > 0.4)
                        f.Add($"drawbox=x=0:y=0:w=iw:h=ih:color=0x{(string.IsNullOrEmpty(it.Bdc) ? "ffffff" : it.Bdc.TrimStart('#'))}@1:t={Math.Max(1, (int)Math.Round(it.Bd))}:replace=1");
                    string maskPre = null;
                    if (maskIdx >= 0 || mkIdx >= 0)
                    {
                        maskPre = string.Join(",", f);
                        f.Clear();
                        f.Add("format=rgba");
                    }
                    if (it.Flip) f.Add("hflip");
                    if (it.FlipV) f.Add("vflip");
                    bool anim = it.Kx != null && it.Ky != null && it.Ks != null && it.Kr != null && it.Ko != null;
                    int curW = 0, curH = 0;
                    if (anim)
                    {
                        int fw, fh;
                        if (it.K == "overlay") (fw, fh) = PngSize(it.Seq != null && it.Seq.Count > 1 ? it.Seq[0] : it.Png);
                        else { fw = it.Tw; fh = it.Th; }
                        f.Add("format=rgba");
                        curW = fw; curH = fh;
                        if (!KConst(it.Kr, out double rv0) || Math.Abs(rv0) > 0.01)
                        {
                            int DD = (int)Math.Ceiling(Math.Sqrt((double)fw * fw + (double)fh * fh)); if (DD % 2 == 1) DD++;
                            string ra = KConst(it.Kr, out double rc) ? D(rc * Math.PI / 180) : KExpr(it.Kr, "t", it.Ksm, Math.PI / 180);
                            f.Add($"rotate=a='{ra}':c=none:ow={DD}:oh={DD}");
                            curW = DD; curH = DD;
                        }
                    }
                    if (!anim && it.K != "overlay" && Math.Abs(it.Rot) > 0.01)
                        f.Add($"rotate=a={D(it.Rot * Math.PI / 180)}:c=none:ow=rotw({D(it.Rot * Math.PI / 180)}):oh=roth({D(it.Rot * Math.PI / 180)})");
                    if (it.K != "overlay")
                    {
                        if (Math.Abs(it.Exp) > 0.001) f.Add($"exposure=exposure={D(it.Exp)}");
                        if (Math.Abs(it.Br - 100) > 0.5) f.Add($"lutyuv=y='clip(val*{D(it.Br / 100)},0,255)'");
                        if (Math.Abs(it.Ct - 100) > 0.5) f.Add($"eq=contrast={D(it.Ct / 100)}");
                        if (it.Pls > 0.5) f.Add($"eq=brightness='{D(it.Pls / 100 * 0.25)}*abs(sin(5*(t+{D(it.Start + it.Ph)})))':eval=frame");
                        double sat = it.Sa / 100 * (1 - it.Gr / 100);
                        if (Math.Abs(sat - 1) > 0.005 || Math.Abs(it.Hu) > 0.5) f.Add($"hue=h={D(it.Hu)}:s={D(Math.Max(0, sat))}");
                        if (it.Sp > 0.5) f.Add(Sepia(it.Sp));
                        if (Math.Abs(it.Temp) > 0.5) f.Add($"colortemperature=temperature={D(6500 - it.Temp * 40)}");
                        if (Math.Abs(it.Tint) > 0.5) f.Add($"colorbalance=gm={D(-it.Tint / 250)}");
                        if (Math.Abs(it.Lr) + Math.Abs(it.Lg) + Math.Abs(it.Lb) + Math.Abs(it.Mr) + Math.Abs(it.Mg) + Math.Abs(it.Mb) + Math.Abs(it.Hr) + Math.Abs(it.Hg) + Math.Abs(it.Hb) > 0.002)
                            f.Add($"colorbalance=rs={D(it.Lr)}:gs={D(it.Lg)}:bs={D(it.Lb)}:rm={D(it.Mr)}:gm={D(it.Mg)}:bm={D(it.Mb)}:rh={D(it.Hr)}:gh={D(it.Hg)}:bh={D(it.Hb)}");
                        if (!string.IsNullOrEmpty(it.Curves)) f.Add(it.Curves);
                        if (!string.IsNullOrEmpty(it.Cube))
                        {
                            File.WriteAllText(System.IO.Path.Combine(tmp, $"hsl{n}.cube"), it.Cube, new UTF8Encoding(false));
                            f.Add($"lut3d=file=hsl{n}.cube:interp=tetrahedral");
                        }
                        if (it.Enh > 0.5)
                        {   // Aprimorar imagem (versão leve): limpa ruído/blocos de compressão e afina os contornos
                            double q = it.Enh / 100.0;
                            f.Add($"hqdn3d=luma_spatial={D(1.5 + 2.5 * q)}:chroma_spatial={D(1.2 + 2 * q)}:luma_tmp={D(2 + 3 * q)}:chroma_tmp={D(2 + 2 * q)}");
                            f.Add($"unsharp=lx=5:ly=5:la={D(0.4 + 1.1 * q)}:cx=3:cy=3:ca=0");
                        }
                        if (it.Bl > 0.1) f.Add($"gblur=sigma={D(it.Bl / 3 * s.H / 720.0)}");
                        if (it.Vg > 1) f.Add($"vignette=angle={D(Math.PI / 2 * (1 - it.Vg / 130.0) * 0.8 + 0.15)}");
                    }
                    // clipe opaco, quadro inteiro e sem efeito de alfa: segue em YUV (sem converter cada quadro para RGBA)
                    bool plain = Environment.GetEnvironmentVariable("ZLCUT_NO_PLAIN") != "1" && it.K != "overlay" && maskIdx < 0 && mkIdx < 0 && !it.Ck && it.Bd <= 0.4 && !anim &&
                                 Math.Abs(it.Rot) <= 0.01 && it.Op >= 99.5 && it.Fi <= 0.001 && it.Fo <= 0.001 &&
                                 (string.IsNullOrEmpty(it.Tin) || it.Tin == "none") && (string.IsNullOrEmpty(it.Tout) || it.Tout == "none") &&
                                 it.Tw == s.W && it.Th == s.H && Math.Abs(it.X) < 0.5 && Math.Abs(it.Y) < 0.5 && BlendName(it.Bm) == null;
                    if (!plain) f.Add("format=rgba");
                    if (it.Fi > 0.001) f.Add($"fade=t=in:st=0:d={D(it.Fi)}:alpha=1");
                    if (it.Fo > 0.001) f.Add($"fade=t=out:st={D(Math.Max(0, it.Dur - it.Fo))}:d={D(it.Fo)}:alpha=1");
                    if (!string.IsNullOrEmpty(it.Tin) && it.Tin != "slide") f.Add($"fade=t=in:st=0:d={D(it.Tind)}:alpha=1");
                    if (!string.IsNullOrEmpty(it.Tout) && it.Tout != "slide") f.Add($"fade=t=out:st={D(Math.Max(0, it.Dur - it.Toutd))}:d={D(it.Toutd)}:alpha=1");
                    if (anim)
                    {
                        if (KConst(it.Ko, out double ov0)) { if (ov0 < 0.995) f.Add($"colorchannelmixer=aa={D(ov0)}"); }
                        else { f.Add($"sendcmd=c='{OpCmds(it.Ko, it.Ksm, "op" + n)}'"); f.Add($"colorchannelmixer@op{n}=aa=1"); }
                        if (KConst(it.Ks, out double sv0)) { if (Math.Abs(sv0 - 1) > 0.002) f.Add($"scale=w={Math.Max(2, (int)Math.Round(curW * sv0))}:h={Math.Max(2, (int)Math.Round(curH * sv0))}:flags=bicubic"); }
                        else { string se = KExpr(it.Ks, "t", it.Ksm); f.Add($"scale=w='max(2,{curW}*({se}))':h='max(2,{curH}*({se}))':eval=frame:flags=bicubic"); }
                    }
                    else if (it.Op < 99.5) f.Add($"colorchannelmixer=aa={D(it.Op / 100)}");
                    f.Add($"setpts=PTS+{D(it.Start)}/TB");
                    string lbl = $"v{n}";
                    if (maskIdx >= 0 || mkIdx >= 0)
                    {
                        g.Append($"[{i}:v]{maskPre},format=rgba[mp{n}];\n");
                        string aLbl = null;
                        if (maskIdx >= 0) { g.Append($"[{maskIdx}:v]format=rgba,alphaextract{(maskSeq ? $",scale={it.Tw}:{it.Th}:flags=bicubic" : $",loop=loop=-1:size=1,setpts=N/({s.Fps}*TB),trim=duration={D(it.Dur)}")},fps={s.Fps}[mm{n}];\n"); aLbl = $"mm{n}"; }
                        if (mkIdx >= 0)
                        {
                            if (it.K == "image") g.Append($"[{mkIdx}:v]scale={it.Tw}:{it.Th}:flags=bicubic,format=gray,loop=loop=-1:size=1,setpts=N/({s.Fps}*TB),trim=duration={D(it.Dur)},fps={s.Fps}[mk{n}];\n");
                            else g.Append($"[{mkIdx}:v]setpts=(PTS-STARTPTS)/{D(sp)},fps={s.Fps},scale={it.Tw}:{it.Th}:flags=bicubic,format=gray[mk{n}];\n");
                            string mkL = $"mk{n}";
                            if (it.AiManual) { g.Append($"[{mkL}]format=gbrp,drawbox=c=white:t=fill,format=gray[mw{n}];\n"); mkL = $"mw{n}"; }
                            if (aeIdx >= 0)
                            {
                                g.Append($"[{aeIdx}:v]scale={it.Tw}:{it.Th}:flags=bicubic,format=rgba,loop=loop=-1:size=1,setpts=N/({s.Fps}*TB),trim=duration={D(it.Dur)},fps={s.Fps}[ae{n}];\n");
                                g.Append($"[{mkL}]format=gbrp[mg{n}];\n[mg{n}][ae{n}]overlay=format=gbrp,format=gray[me{n}];\n"); mkL = $"me{n}";
                            }
                            if (aLbl != null) { g.Append($"[{aLbl}][{mkL}]blend=all_mode=multiply[mc{n}];\n"); aLbl = $"mc{n}"; } else aLbl = mkL;
                        }
                        g.Append($"[mp{n}][{aLbl}]alphamerge[mz{n}];\n");
                        g.Append($"[mz{n}]{string.Join(",", f)}[{lbl}];\n");
                    }
                    else g.Append($"[{i}:v]{string.Join(",", f)}[{lbl}];\n");

                    string xo = D(it.X), yo = D(it.Y);
                    string xe = anim ? $"(main_w-overlay_w)/2+({(KConst(it.Kx, out double kxv) ? D(kxv) : KExpr(it.Kx, $"(t-{D(it.Start)})", it.Ksm))})" : $"(main_w-overlay_w)/2+({xo})";
                    if (it.Tin == "slide") xe += $"+if(lt(t,{D(it.Start + it.Tind)}),{s.W}*pow(1-(t-{D(it.Start)})/{D(it.Tind)},2),0)";
                    if (it.Tout == "slide") xe += $"+if(gt(t,{D(it.Start + it.Dur - it.Toutd)}),-{s.W}*pow(1-({D(it.Start + it.Dur)}-t)/{D(it.Toutd)},2),0)";
                    string ye = anim ? $"(main_h-overlay_h)/2+({(KConst(it.Ky, out double kyv) ? D(kyv) : KExpr(it.Ky, $"(t-{D(it.Start)})", it.Ksm))})" : $"(main_h-overlay_h)/2+({yo})";
                    string outL = $"o{ovCount++}";
                    string bmode = BlendName(it.Bm);
                    if (bmode != null && (it.K == "video" || it.K == "image"))
                    {
                        // camada do clipe no quadro inteiro -> mistura com o fundo -> aplica só onde o clipe existe (alfa)
                        g.Append($"color=c=black@0:s={s.W}x{s.H}:r={s.Fps}:d={D(s.Dur)},format=rgba[bz{n}];\n");
                        g.Append($"[bz{n}][{lbl}]overlay=x='{xe}':y='{ye}':enable='between(t,{D(it.Start)},{D(it.Start + it.Dur)})':eof_action=pass:format=auto[lf{n}];\n");
                        g.Append($"[lf{n}]split[lfa{n}][lfb{n}];\n[lfa{n}]alphaextract[am{n}];\n[lfb{n}]format=gbrp[lc{n}];\n");
                        g.Append($"[{baseLabel}]format=gbrp,split[bb{n}][bc{n}];\n");
                        g.Append($"[bb{n}][lc{n}]blend=all_mode={bmode}[bl{n}];\n");
                        g.Append($"[bc{n}][bl{n}][am{n}]maskedmerge[{outL}];\n");
                    }
                    else
                    g.Append($"[{baseLabel}][{lbl}]overlay=x='{xe}':y='{ye}':enable='between(t,{D(it.Start)},{D(it.Start + it.Dur)})':eof_action=pass:format=auto[{outL}];\n");
                    baseLabel = outL;
                }

                if (audio)
                {
                    var a = new List<string> { "aresample=48000", "aformat=sample_fmts=fltp:channel_layouts=stereo" };
                    if (Math.Abs(it.Speed - 1) > 1e-6) a.Add(AtempoChain(it.Speed));
                    if (it.ExtH > 0.001 || it.ExtT > 0.001)
                    {
                        // o material extra da transição vale só para a imagem: o som volta ao trecho original
                        a.Add($"atrim=start={D(it.ExtH)}:end={D(Math.Max(it.ExtH + 0.01, it.Dur - it.ExtT))}");
                        a.Add("asetpts=PTS-STARTPTS");
                    }
                    a.AddRange(NoiseChain(it, tmp));
                    if (!string.IsNullOrWhiteSpace(it.Aproc)) a.Add(it.Aproc);
                    if (it.VolKf != null && it.VolKf.Length > 1) a.Add(VolExpr(it));
                    else if (Math.Abs(it.Vol - 1) > 1e-3) a.Add($"volume={D(it.Vol)}");
                    var fx = AfxFilter(it.Afx, it.AfxAmt); if (fx != null) a.Add(fx);
                    var sp = SpatialFilter(it); if (sp != null) a.Add(sp);
                    double durA = Math.Max(0.05, it.Dur - it.ExtH - it.ExtT);
                    if (it.AFi > 0.001) a.Add($"afade=t=in:st=0:d={D(it.AFi)}");
                    if (it.AFo > 0.001) a.Add($"afade=t=out:st={D(Math.Max(0, durA - it.AFo))}:d={D(it.AFo)}");
                    int ms = (int)Math.Round((it.Start + it.ExtH) * 1000);
                    a.Add($"adelay={ms}|{ms}");
                    string al = $"a{n}";
                    g.Append($"[{i}:a]{string.Join(",", a)}[{al}];\n");
                    if (it.K == "audio" && it.Duck > 0.5) duckParts.Add(($"[{al}]", it.Duck)); else audioParts.Add($"[{al}]");
                }
            }

            string vmap = null, amap = null;
            if (wantVideo)
            {
                if (s.Gif)
                {
                    g.Append($"[{baseLabel}]fps=15,scale={s.GifW}:-1:flags=lanczos,split[ga][gb];[ga]palettegen[gp];[gb][gp]paletteuse[vout];\n");
                    vmap = "[vout]";
                }
                else
                {
                    g.Append($"[{baseLabel}]format=yuv420p[vout];\n");
                    vmap = "[vout]";
                }
            }
            if (!s.Gif && audioParts.Count > 0 && duckParts.Count > 0)
            {
                // abaixar a música quando há fala: as demais faixas de áudio servem de gatilho (sidechain)
                int nk = duckParts.Count + 1;
                g.Append($"{string.Concat(audioParts)}amix=inputs={audioParts.Count}:duration=longest:normalize=0,asplit={nk}{string.Concat(Enumerable.Range(0, nk).Select(q => $"[ks{q}]"))};\n");
                var mixed = new List<string> { "[ks0]" };
                for (int q = 0; q < duckParts.Count; q++)
                {
                    double dd = duckParts[q].amt / 100.0;
                    g.Append($"{duckParts[q].lbl}[ks{q + 1}]sidechaincompress=threshold=0.03:ratio={D(2 + dd * 18)}:attack=20:release=400:makeup=1[dk{q}];\n");
                    mixed.Add($"[dk{q}]");
                }
                g.Append($"{string.Concat(mixed)}amix=inputs={mixed.Count}:duration=longest:normalize=0,atrim=0:{D(s.Dur)},aresample=48000[aout];\n");
                amap = "[aout]";
            }
            else if (!s.Gif && (audioParts.Count + duckParts.Count) > 0)
            {
                var all = audioParts.Concat(duckParts.Select(d => d.lbl)).ToList();
                g.Append($"{string.Concat(all)}amix=inputs={all.Count}:duration=longest:normalize=0,atrim=0:{D(s.Dur)},aresample=48000[aout];\n");
                amap = "[aout]";
            }
            var graph = g.ToString().TrimEnd('\n', ';');
            var gfile = System.IO.Path.Combine(tmp, "graph.txt");
            File.WriteAllText(gfile, graph, new UTF8Encoding(false));
            args.AddRange(new[] { "-/filter_complex", gfile });
            if (vmap != null) args.AddRange(new[] { "-map", vmap });
            if (amap != null) args.AddRange(new[] { "-map", amap });

            // ---------- codificação ----------
            if (wantVideo && !s.Gif) AddVideoEncode(args, s);
            if (amap != null && !s.Gif) AddAudioEncode(args, s);
            if (s.AudioOnly && amap == null) throw new Exception("Não há áudio na linha do tempo para exportar.");
            if (s.RangeDur > 0.01) args.AddRange(new[] { "-ss", D(s.RangeStart), "-t", D(Math.Min(s.RangeDur, Math.Max(0.05, s.Dur - s.RangeStart))) });
            else args.AddRange(new[] { "-t", D(s.Dur) });
            if (s.Out.EndsWith(".mp4", StringComparison.OrdinalIgnoreCase) || s.Out.EndsWith(".mov", StringComparison.OrdinalIgnoreCase))
                args.AddRange(new[] { "-movflags", "+faststart" });
            args.Add(s.Out);
            return (args, graph, notes);
        }

        static void AddVideoEncode(List<string> a, Spec s)
        {
            string e = s.Venc;
            int q = s.Crf;
            string pr = s.Preset;
            bool crf = s.Rc == "crf";
            a.AddRange(new[] { "-r", s.Fps.ToString() });
            if (e.EndsWith("_amf"))
            {
                string qual = pr == "fast" ? "speed" : pr == "quality" ? "quality" : "balanced";
                a.AddRange(new[] { "-c:v", e, "-quality", qual });
                if (crf) a.AddRange(new[] { "-rc", "cqp", "-qp_i", q.ToString(), "-qp_p", (q + 2).ToString(), "-qp_b", (q + 4).ToString() });
                else a.AddRange(new[] { "-rc", "vbr_peak", "-b:v", s.Kbps + "k", "-maxrate", (int)(s.Kbps * 1.5) + "k" });
                a.AddRange(new[] { "-pix_fmt", "yuv420p" });
                if (e == "hevc_amf" && s.Out.EndsWith(".mp4", StringComparison.OrdinalIgnoreCase)) a.AddRange(new[] { "-tag:v", "hvc1" });
            }
            else if (e.EndsWith("_nvenc"))
            {
                string p = pr == "fast" ? "p3" : pr == "quality" ? "p7" : "p5";
                a.AddRange(new[] { "-c:v", e, "-preset", p });
                if (crf) a.AddRange(new[] { "-rc", "vbr", "-cq", q.ToString(), "-b:v", "0" }); else a.AddRange(new[] { "-b:v", s.Kbps + "k" });
                a.AddRange(new[] { "-pix_fmt", "yuv420p" });
            }
            else if (e.EndsWith("_qsv"))
            {
                a.AddRange(new[] { "-c:v", e, "-preset", pr == "fast" ? "veryfast" : pr == "quality" ? "slow" : "medium" });
                if (crf) a.AddRange(new[] { "-global_quality", q.ToString() }); else a.AddRange(new[] { "-b:v", s.Kbps + "k" });
                a.AddRange(new[] { "-pix_fmt", "nv12" });
            }
            else if (e == "libx264" || e == "libx265")
            {
                string p = pr == "fast" ? "veryfast" : pr == "quality" ? "slow" : "medium";
                a.AddRange(new[] { "-c:v", e, "-preset", p });
                if (crf) a.AddRange(new[] { "-crf", q.ToString() }); else a.AddRange(new[] { "-b:v", s.Kbps + "k" });
                a.AddRange(new[] { "-pix_fmt", "yuv420p" });
                if (e == "libx265" && s.Out.EndsWith(".mp4", StringComparison.OrdinalIgnoreCase)) a.AddRange(new[] { "-tag:v", "hvc1" });
            }
            else if (e == "libsvtav1")
            {
                a.AddRange(new[] { "-c:v", e, "-preset", pr == "fast" ? "10" : pr == "quality" ? "5" : "8" });
                if (crf) a.AddRange(new[] { "-crf", q.ToString() }); else a.AddRange(new[] { "-b:v", s.Kbps + "k" });
                a.AddRange(new[] { "-pix_fmt", "yuv420p" });
            }
            else if (e == "libvpx-vp9")
            {
                a.AddRange(new[] { "-c:v", e, "-row-mt", "1", "-cpu-used", pr == "fast" ? "5" : pr == "quality" ? "1" : "3" });
                if (crf) a.AddRange(new[] { "-crf", q.ToString(), "-b:v", "0" }); else a.AddRange(new[] { "-b:v", s.Kbps + "k" });
                a.AddRange(new[] { "-pix_fmt", "yuv420p" });
            }
            else if (e == "prores_ks")
                a.AddRange(new[] { "-c:v", e, "-profile:v", "3", "-pix_fmt", "yuv422p10le" });
            else
                a.AddRange(new[] { "-c:v", "libx264", "-crf", "23", "-pix_fmt", "yuv420p" });
        }

        static void AddAudioEncode(List<string> a, Spec s)
        {
            switch (s.Aenc)
            {
                case "mp3": a.AddRange(new[] { "-c:a", "libmp3lame", "-b:a", s.Abr + "k" }); break;
                case "flac": a.AddRange(new[] { "-c:a", "flac" }); break;
                case "wav": a.AddRange(new[] { "-c:a", "pcm_s16le" }); break;
                case "opus": a.AddRange(new[] { "-c:a", "libopus", "-b:a", s.Abr + "k" }); break;
                default: a.AddRange(new[] { "-c:a", "aac", "-b:a", s.Abr + "k" }); break;
            }
        }

        // ---------- execução ----------
        public static Process Current;
        public static volatile bool Cancelled;


        // ================= exportação em janelas de tempo =================
        // Em vez de abrir TODOS os clipes do projeto num único grafo (≈40 MB de RAM por entrada), o vídeo é
        // renderizado em pedaços, cada um só com os clipes que aparecem nele; o áudio é feito uma vez,
        // de ponta a ponta (sem emendas), e tudo é unido sem recodificar. ZLCUT_WINDOW_SEC=0 desliga.
        // O tamanho das janelas e quantas rodam juntas vêm do orçamento de memória (Configurações > Memória para exportar).
        static bool Active(Item it) => it.K == "video" || it.K == "image" || it.K == "overlay";

        // recursos que dependem de estado temporal que não dá para reiniciar no meio do clipe
        static bool Hard(Item it) =>
            !string.IsNullOrEmpty(it.Stab) || !string.IsNullOrEmpty(it.AiMk) ||
            (it.MaskSeq != null && it.MaskSeq.Count > 1) || (it.Seq != null && it.Seq.Count > 1) ||
            it.Enh > 0.0005 || (it.Ko != null && it.Ko.Length > 1 && !KAllSame(it.Ko));
        static bool KAllSame(double[][] k) { foreach (var p in k) if (Math.Abs(p[1] - k[0][1]) > 1e-6) return false; return true; }

        // um instante t é seguro para cortar se nenhum clipe "duro" o atravessa e se não cai dentro de um
        // fade/transição de entrada ou saída (o resto — animações de posição/zoom/rotação, pulso — é refeito em cada janela)
        static bool SafeCut(List<Item> vis, double t)
        {
            const double e = 1e-4;
            foreach (var it in vis)
            {
                double a = it.Start, z = it.Start + it.Dur;
                if (t <= a + e || t >= z - e) continue;
                if (Hard(it)) return false;
                if (it.Fi > 0.0005 && t < a + it.Fi + e) return false;
                if (it.Fo > 0.0005 && t > z - it.Fo - e) return false;
                if (!string.IsNullOrEmpty(it.Tin) && it.Tin != "none" && t < a + Math.Max(it.Tind, 0.0005) + e) return false;
                if (!string.IsNullOrEmpty(it.Tout) && it.Tout != "none" && t > z - Math.Max(it.Toutd, 0.0005) - e) return false;
            }
            return true;
        }

        static List<(double a, double b)> PlanWindows(Spec s, double target)
        {
            var vis = s.Items.Where(Active).ToList();
            double fps = s.Fps, total = s.Dur;
            double Q(double t) => Math.Round(t * fps) / fps;
            var list = new List<(double, double)>();
            double a = 0, min = Math.Max(2, target * 0.4), max = target * 2;
            while (a < total - 0.01)
            {
                if (total - a <= target * 1.25) { list.Add((a, total)); break; }
                double pick = -1;
                // procura o ponto seguro mais próximo do alvo dentro de [min, max]
                for (double d = 0; d <= max - target + 1e-9 && pick < 0; d += 0.25)
                {
                    foreach (var cand in new[] { a + target + d, a + target - d })
                    {
                        if (cand < a + min || cand > a + max) continue;
                        double t = Q(cand);
                        if (t > a + 0.05 && t < total - 0.05 && SafeCut(vis, t)) { pick = t; break; }
                    }
                }
                if (pick < 0)
                {
                    // sem ponto seguro até o limite: continua procurando mais à frente
                    for (double t = a + max; t < total - 0.05 && pick < 0; t += 0.25) { double q = Q(t); if (SafeCut(vis, q)) pick = q; }
                    if (pick < 0) { list.Add((a, total)); break; }
                }
                list.Add((a, pick)); a = pick;
            }
            return list;
        }

        // ---------- memória e perfis ----------
        [System.Runtime.InteropServices.StructLayout(System.Runtime.InteropServices.LayoutKind.Sequential)]
        struct MEMSTAT { public uint dwLength, dwMemoryLoad; public ulong ullTotalPhys, ullAvailPhys, ullTotalPageFile, ullAvailPageFile, ullTotalVirtual, ullAvailVirtual, ullAvailExtendedVirtual; }
        [System.Runtime.InteropServices.DllImport("kernel32.dll")] static extern bool GlobalMemoryStatusEx(ref MEMSTAT m);
        static (long total, long avail) MemMb()
        {
            try { var m = new MEMSTAT { dwLength = (uint)System.Runtime.InteropServices.Marshal.SizeOf<MEMSTAT>() }; if (GlobalMemoryStatusEx(ref m)) return ((long)(m.ullTotalPhys / 1048576), (long)(m.ullAvailPhys / 1048576)); } catch { }
            return (8192, 4096);
        }
        static string Prof(Spec s) => s.Profile == "light" || s.Profile == "fast" ? s.Profile : "balanced";
        static long BudgetMb(Spec s)
        {
            if (s.RamMb > 0) return Math.Max(2048, s.RamMb);          // piso de 2 GB
            string p = Prof(s);
            if (p == "light") return 2048;
            var (_, avail) = MemMb();
            return Math.Min(12288, Math.Max(2048, (long)(avail * (p == "fast" ? 0.45 : 0.25))));
        }
        static double WinEstMb(Spec s, List<Item> vis, double a, double b)
        {
            double perIn = Math.Min(160, Math.Max(20, 40.0 * s.W * s.H / (1920.0 * 1080.0)));
            int n = 0; foreach (var it in vis) if (it.Start < b - 1e-6 && it.Start + it.Dur > a + 1e-6) n++;
            return 220 + n * perIn;
        }
        // threads por decodificador e por grafo de filtros (ideia: dividir os núcleos entre quem trabalha ao mesmo tempo)
        static (int d, int f) Threads(Spec s)
        {
            string p = Prof(s); if (p == "fast") return (0, 0);
            int cores = Math.Max(1, Environment.ProcessorCount), per = Math.Max(1, cores / Math.Max(1, s.Par));
            int nv = Math.Max(1, s.Items.Count(i => i.K == "video"));
            int d = p == "light" ? 1 : Math.Max(1, Math.Min(Math.Min(8, cores), per / nv));
            int f = p == "light" ? 2 : Math.Max(2, Math.Min(4, per / 3));
            return (d, f);
        }
        static (List<(double a, double b)> plan, int par) PlanForBudget(Spec s, double baseTarget, long budget, int cores)
        {
            var vis = s.Items.Where(Active).ToList();
            double target = baseTarget;
            if (baseTarget >= 20) target = budget >= 8192 ? Math.Max(baseTarget, 40) : budget >= 4096 ? Math.Max(baseTarget, 30) : baseTarget;
            List<(double a, double b)> plan = null; double maxEst = 0;
            for (int tries = 0; tries < 4; tries++)
            {
                plan = PlanWindows(s, target);
                maxEst = plan.Count == 0 ? 0 : plan.Max(w => WinEstMb(s, vis, w.a, w.b));
                if (maxEst <= budget || target <= 8) break;
                target = Math.Max(8, target / 2);
            }
            int par = (int)Math.Max(1, Math.Min(Math.Min(3, Math.Max(1, cores / 4)), maxEst > 0 ? (long)(budget / maxEst) : 1));
            if (Prof(s) == "light") par = 1;
            else if (!Regex.IsMatch(s.Venc ?? "", "amf|nvenc|qsv")) par = Math.Min(par, 2);   // x264/x265 já usam todos os núcleos
            return (plan, par);
        }

        static double[][] KShift(double[][] k, double d)
        {
            if (k == null || d < 1e-6) return k;
            var r = new double[k.Length][];
            for (int i = 0; i < k.Length; i++) { r[i] = (double[])k[i].Clone(); r[i][0] -= d; }
            return r;
        }

        static Spec SliceWindow(Spec s, double a, double b)
        {
            var w = s.Clone();
            w.Dur = b - a; w.RangeStart = 0; w.RangeDur = 0;
            w.Items = new List<Item>();
            foreach (var it in s.Items)
            {
                if (!Active(it)) continue;   // áudio vai no passe contínuo
                double s0 = it.Start, e0 = it.Start + it.Dur;
                if (e0 <= a + 1e-6 || s0 >= b - 1e-6) continue;
                var c = it.Clone();
                if (it.Seq != null) c.Seq = new List<string>(it.Seq);          // listas próprias: o Build libera os Base64 já gravados
                if (it.MaskSeq != null) c.MaskSeq = new List<string>(it.MaskSeq);
                double ns = Math.Max(s0, a), ne = Math.Min(e0, b);
                double delta = ns - s0;                                         // quanto do começo do clipe ficou para trás
                c.Start = ns - a; c.Dur = ne - ns;
                if (delta > 1e-6)
                {
                    c.In = Math.Max(0, it.In + delta * it.Speed - 0.0004); c.Fi = 0; c.Tin = "";   // -0,4 ms: nos empates, o quadro exato é mantido
                    c.Kx = KShift(it.Kx, delta); c.Ky = KShift(it.Ky, delta); c.Ks = KShift(it.Ks, delta); c.Kr = KShift(it.Kr, delta);
                }
                if (e0 > b) { c.Fo = 0; c.Tout = ""; }
                if (it.Pls > 0.0005) c.Ph = it.Ph + a;                          // mantém a fase do pulso de luz
                c.Vol = 0; c.VolKf = null;
                w.Items.Add(c);
            }
            return w;
        }

        // se algo falhar no modo em janelas (e não foi cancelamento), refaz tudo do jeito antigo, num grafo só
        static (bool ok, string error) Fallback(Spec s, Action<double, double> progress, (bool ok, string error) r)
        {
            if (Cancelled || (r.error ?? "").Contains("Cancelado")) return r;
            return RunSingle(s, progress);
        }

        static readonly System.Collections.Concurrent.ConcurrentDictionary<int, Process> Live = new();
        public static void CancelAll()
        {
            Cancelled = true;
            try { Current?.Kill(true); } catch { }
            foreach (var p in Live.Values) { try { p.Kill(true); } catch { } }
        }
        static void KillAllLive() { foreach (var p in Live.Values) { try { p.Kill(true); } catch { } } }

        static (bool ok, string error) Exec(List<string> args, string wd)
        {
            var psi = new ProcessStartInfo(FfmpegPath) { UseShellExecute = false, CreateNoWindow = true, RedirectStandardError = true, WorkingDirectory = wd };
            foreach (var a in args) psi.ArgumentList.Add(a);
            var err = new StringBuilder();
            using var p = Process.Start(psi);
            Current = p; Program.Track(p); Live[p.Id] = p;
            try { p.PriorityClass = ProcessPriorityClass.BelowNormal; } catch { }
            p.ErrorDataReceived += (_, e) => { if (e.Data != null) lock (err) { err.AppendLine(e.Data); if (err.Length > 6000) err.Remove(0, err.Length - 6000); } };
            p.BeginErrorReadLine(); p.WaitForExit(); Current = null; Live.TryRemove(p.Id, out _);
            if (Cancelled) return (false, "Cancelado.");
            if (p.ExitCode != 0) { string e; lock (err) e = err.ToString().Trim(); return (false, "ffmpeg falhou ao unir os pedaços: " + (e.Length > 500 ? e.Substring(e.Length - 500) : e)); }
            return (true, null);
        }

        public static string LastPlan = "";   // diagnóstico: janelas, simultâneas e orçamento da última exportação
        public static (bool ok, string error) Run(Spec s, Action<double, double> progress)
        {
            double target = 20;
            var env = Environment.GetEnvironmentVariable("ZLCUT_WINDOW_SEC");
            if (!string.IsNullOrEmpty(env) && double.TryParse(env, System.Globalization.NumberStyles.Float, System.Globalization.CultureInfo.InvariantCulture, out var ev)) target = ev;
            bool eligible = target >= 3 && !s.AudioOnly && !s.Gif && s.RangeDur <= 0.01 && s.Dur > target * 1.6 &&
                            (s.Venc ?? "").Contains("264") && (s.Out ?? "").EndsWith(".mp4", StringComparison.OrdinalIgnoreCase) &&
                            s.Items.Count(Active) >= 12;
            if (!eligible) { LastPlan = "grafo único (projeto pequeno ou formato sem janelas)"; return RunSingle(s, progress); }
            long budget = BudgetMb(s);
            var (plan, par) = PlanForBudget(s, target, budget, Environment.ProcessorCount);
            if (plan.Count < 2) { LastPlan = "grafo único (sem pontos de corte seguros)"; return RunSingle(s, progress); }
            LastPlan = $"{plan.Count} janelas, {par} ao mesmo tempo, orçamento {budget} MB, perfil {Prof(s)}";

            var tmp = System.IO.Path.Combine(System.IO.Path.GetTempPath(), "evwin_" + Guid.NewGuid().ToString("N"));
            Directory.CreateDirectory(tmp);
            var sw = Stopwatch.StartNew();
            try
            {
                Cancelled = false;
                double wAudio = 0.06, done = 0;
                void Rep(double frac) => progress?.Invoke(Math.Min(1, frac), sw.Elapsed.TotalSeconds);

                // 1) áudio contínuo (uma passada só, mesma cadeia de antes)
                string audio = System.IO.Path.Combine(tmp, "audio.m4a");
                var sa = s.Clone(); sa.AudioOnly = true; sa.Out = audio; sa.Aenc = "aac"; sa.Par = 1;
                var ra = RunSingle(sa, (p, _) => Rep(p * wAudio), false);
                bool hasAudio = ra.ok && File.Exists(audio);
                if (!ra.ok && (ra.error ?? "").Contains("Cancelado")) return ra;
                if (!ra.ok && !(ra.error ?? "").Contains("Não há áudio")) return Fallback(s, progress, ra);
                done = wAudio;

                // 2) vídeo por janelas (até 'par' ao mesmo tempo)
                int n = plan.Count;
                var parts = new string[n]; var frac = new double[n];
                double span = 1 - wAudio - 0.02;
                var fw = plan.Select(w => span * (w.b - w.a) / s.Dur).ToArray();
                void RepAll() { double sum = done; lock (frac) { for (int k = 0; k < n; k++) sum += fw[k] * frac[k]; } Rep(sum); }
                (bool ok, string error) firstErr = (true, null); bool abort = false; var lk = new object();
                var sem = new SemaphoreSlim(par); var tasks = new List<Task>();
                for (int k = 0; k < n; k++)
                {
                    sem.Wait();
                    if (abort || Cancelled) { sem.Release(); break; }
                    int kk = k; var (wa, wb) = plan[kk];
                    tasks.Add(Task.Run(() =>
                    {
                        try
                        {
                            var ws = SliceWindow(s, wa, wb); ws.Par = par;
                            ws.Out = System.IO.Path.Combine(tmp, $"part{kk:D3}.mp4");
                            var r = RunSingle(ws, (p, _) => { lock (frac) frac[kk] = p; RepAll(); }, false);
                            if (!r.ok) { lock (lk) { if (firstErr.ok && !abort) { firstErr = r; } abort = true; } KillAllLive(); return; }
                            parts[kk] = ws.Out; lock (frac) frac[kk] = 1; RepAll();
                        }
                        catch (Exception ex) { lock (lk) { if (firstErr.ok) firstErr = (false, ex.Message); abort = true; } KillAllLive(); }
                        finally { sem.Release(); }
                    }));
                }
                Task.WaitAll(tasks.ToArray());
                if (Cancelled) return (false, "Cancelado.");
                if (abort || parts.Any(x => x == null)) return Fallback(s, progress, firstErr.ok ? (false, "janela sem resultado") : firstErr);
                done += fw.Sum();

                // 3) união sem recodificar (+ áudio)
                var list = System.IO.Path.Combine(tmp, "parts.txt");
                File.WriteAllText(list, string.Join("\n", parts.Select(x => "file '" + x.Replace('\\', '/').Replace("'", "'\\''") + "'")), new UTF8Encoding(false));
                var args = new List<string> { "-y", "-hide_banner", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", list };
                if (hasAudio) args.AddRange(new[] { "-i", audio, "-map", "0:v:0", "-map", "1:a:0" }); else args.AddRange(new[] { "-map", "0:v:0" });
                args.AddRange(new[] { "-c", "copy", "-movflags", "+faststart", s.Out });
                var rc = Exec(args, tmp);
                if (!rc.ok) { try { File.Delete(s.Out); } catch { } return Fallback(s, progress, rc); }
                Rep(1);
                return (true, null);
            }
            catch (Exception ex) { return (false, ex.Message); }
            finally { if (Environment.GetEnvironmentVariable("ZLCUT_KEEP_TMP") != "1") { try { Directory.Delete(tmp, true); } catch { } } }
        }

        static (bool ok, string error) RunSingle(Spec s, Action<double, double> progress, bool resetCancel = true)
        {
            var tmp = System.IO.Path.Combine(System.IO.Path.GetTempPath(), "evexp_" + Guid.NewGuid().ToString("N"));
            Directory.CreateDirectory(tmp);
            List<string> myArgs = new();
            try
            {
                if (resetCancel) Cancelled = false;
                var (args, graph, _) = Build(s, tmp); myArgs = args;
                var psi = new ProcessStartInfo(FfmpegPath) { UseShellExecute = false, CreateNoWindow = true, RedirectStandardOutput = true, RedirectStandardError = true, WorkingDirectory = tmp };
                foreach (var a in args) psi.ArgumentList.Add(a);
                var err = new StringBuilder();
                using var p = Process.Start(psi);
                Current = p; Program.Track(p); Live[p.Id] = p;
                try { p.PriorityClass = ProcessPriorityClass.BelowNormal; } catch { }
                p.ErrorDataReceived += (_, e) => { if (e.Data != null) lock (err) { err.AppendLine(e.Data); if (err.Length > 6000) err.Remove(0, err.Length - 6000); } };
                var sw = Stopwatch.StartNew();
                p.OutputDataReceived += (_, e) =>
                {
                    if (e.Data == null) return;
                    var m = Regex.Match(e.Data, @"^out_time_(?:us|ms)=(\d+)");
                    double pd = s.RangeDur > 0.01 ? Math.Min(s.RangeDur, Math.Max(0.05, s.Dur - s.RangeStart)) : s.Dur;
                    if (m.Success && pd > 0)
                    {
                        double t = long.Parse(m.Groups[1].Value) / 1e6;
                        progress?.Invoke(Math.Min(1, t / pd), sw.Elapsed.TotalSeconds);
                    }
                };
                p.BeginOutputReadLine(); p.BeginErrorReadLine();
                p.WaitForExit();
                Current = null; Live.TryRemove(p.Id, out _);
                if (Cancelled) { try { File.Delete(s.Out); } catch { } return (false, "Cancelado."); }
                if (p.ExitCode != 0)
                {
                    try { File.WriteAllText(System.IO.Path.Combine(System.IO.Path.GetTempPath(), "editor_export_graph.txt"), graph + "\n\n" + string.Join(" ", args)); } catch { }
                    string e; lock (err) e = err.ToString().Trim();
                    return (false, "ffmpeg falhou: " + (e.Length > 700 ? e.Substring(e.Length - 700) : e));
                }
                return (true, null);
            }
            catch (Exception ex) { return (false, ex.Message); }
            finally { if (Environment.GetEnvironmentVariable("ZLCUT_KEEP_TMP") != "1") { try { Directory.Delete(tmp, true); } catch { } } else { try { File.WriteAllText(System.IO.Path.Combine(tmp, "cmd.txt"), string.Join(" ", myArgs)); } catch { } } }
        }
    }
}
