using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.IO.Compression;
using System.Linq;
using System.Net.Http;
using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;
using System.Threading.Tasks;

namespace EditorVideo
{
    // Remoção de plano de fundo por IA: motor (ONNX Runtime + DirectML) e modelo são baixados sob demanda.
    public static partial class Program
    {
        const string OrtVer = "1.24.4";
        const string OrtUrl = "https://api.nuget.org/v3-flatcontainer/microsoft.ml.onnxruntime.directml/" + OrtVer + "/microsoft.ml.onnxruntime.directml." + OrtVer + ".nupkg";
        const string DmlUrl = "https://api.nuget.org/v3-flatcontainer/microsoft.ai.directml/1.15.4/microsoft.ai.directml.1.15.4.nupkg";
        const string MatteModelUrl = "https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2netp.onnx";
        const int MatteS = 320, MatteFps = 15;
        // impressão digital de cada arquivo usado: o que não bater é recusado
        static readonly Dictionary<string, string> AiSha = new(StringComparer.OrdinalIgnoreCase)
        {
            ["onnxruntime.dll"] = "e7eedec6a6f26dc39dc948276a75ef6d2bee3fff944d874ceed0bbd3b97bff40",
            ["onnxruntime_providers_shared.dll"] = "265c8daf29637cb259cac8be9f08f2cd45f3883f0f0e4949cbfddd5b4cbec3b6",
            ["DirectML.dll"] = "9c9e6d822561c6c41b90e6994b3e8857cf1d66dbfb1e0c4c799c7c89b4e92da1",
            ["u2netp.onnx"] = "309c8469258dda742793dce0ebea8e6dd393174f89934733ecc8b14c76f4ddd8"
        };

        static void AiAccept(string part, string name)
        {
            string hash;
            using (var fs = File.OpenRead(part)) hash = Convert.ToHexString(System.Security.Cryptography.SHA256.HashData(fs));
            if (!hash.Equals(AiSha[name], StringComparison.OrdinalIgnoreCase))
            {
                File.Delete(part);
                throw new Exception($"O arquivo {name} não passou na verificação de integridade e foi descartado.");
            }
            File.Move(part, Path.Combine(AiDir, name), true);
        }

        static string AiDir => Path.Combine(DataDir, "ai");
        static string MattesDir => Path.Combine(DataDir, "mattes");
        static string AiModel => Path.Combine(AiDir, "u2netp.onnx");
        static bool AiInstalled => File.Exists(Path.Combine(AiDir, "onnxruntime.dll")) && File.Exists(Path.Combine(AiDir, "DirectML.dll")) && File.Exists(AiModel);
        static volatile bool AiCancel; static string LastMatte, LastMatteInfo;
        static Process AiDec, AiEnc;

        static void AiStatus() => Post(new { type = "ai-status", installed = AiInstalled, mb = AiInstalled ? Math.Round(Directory.GetFiles(AiDir).Sum(f => new FileInfo(f).Length) / 1048576.0) : 0 });

        static void AiRemove()
        {
            try { if (Directory.Exists(AiDir)) Directory.Delete(AiDir, true); } catch { }
            AiStatus();
        }

        static void AiInstall()
        {
            try
            {
                Directory.CreateDirectory(AiDir);
                using var http = new HttpClient { Timeout = TimeSpan.FromMinutes(30) };
                var parts = new (string url, string label, double w)[] { (OrtUrl, "motor", 0.4), (DmlUrl, "DirectML", 0.4), (MatteModelUrl, "modelo", 0.2) };
                double acc = 0;
                foreach (var (url, label, w) in parts)
                {
                    var tmp = Path.Combine(AiDir, label + ".part");
                    using (var resp = http.GetAsync(url, HttpCompletionOption.ResponseHeadersRead).GetAwaiter().GetResult())
                    {
                        resp.EnsureSuccessStatusCode();
                        long total = resp.Content.Headers.ContentLength ?? 1, done = 0; var last = DateTime.MinValue;
                        using var src = resp.Content.ReadAsStream();
                        using var dst = File.Create(tmp);
                        var buf = new byte[1 << 20]; int n;
                        while ((n = src.Read(buf, 0, buf.Length)) > 0)
                        {
                            dst.Write(buf, 0, n); done += n;
                            if ((DateTime.Now - last).TotalMilliseconds > 300) { last = DateTime.Now; int pc = (int)((acc + w * done / Math.Max(1, total)) * 100); UI(() => Post(new { type = "ai-install", pc, label })); }
                        }
                    }
                    if (label == "modelo") AiAccept(tmp, "u2netp.onnx");
                    else
                    {
                        using (var zip = ZipFile.OpenRead(tmp))
                        {
                            foreach (var e in zip.Entries)
                            {
                                var nm = e.FullName.Replace('\\', '/');
                                bool take = label == "motor"
                                    ? nm.StartsWith("runtimes/win-x64/native/") && nm.EndsWith(".dll")
                                    : nm == "bin/x64-win/DirectML.dll";
                                var file = Path.GetFileName(nm);
                                if (!take || !AiSha.ContainsKey(file)) continue;
                                var part = Path.Combine(AiDir, file + ".part");
                                e.ExtractToFile(part, true);
                                AiAccept(part, file);
                            }
                        }
                        File.Delete(tmp);
                    }
                    acc += w;
                }
                if (!AiInstalled) throw new Exception("O pacote baixado não trouxe todos os arquivos esperados.");
                UI(() => { Post(new { type = "ai-install", pc = 100, label = "" }); AiStatus(); Post(new { type = "ai-installed", ok = true }); });
            }
            catch (Exception ex)
            {
                try { foreach (var p in Directory.GetFiles(AiDir, "*.part")) File.Delete(p); } catch { }
                UI(() => Post(new { type = "ai-installed", ok = false, error = ex.Message }));
            }
        }

        static bool ortHooked;
        static void HookOrt()
        {
            if (ortHooked) return; ortHooked = true;
            NativeLibrary.SetDllImportResolver(typeof(Microsoft.ML.OnnxRuntime.OrtEnv).Assembly, (name, asm, sp) =>
            {
                if (name != "onnxruntime") return IntPtr.Zero;
                var dm = Path.Combine(AiDir, "DirectML.dll");
                if (File.Exists(dm)) NativeLibrary.TryLoad(dm, out _);
                var ox = Path.Combine(AiDir, "onnxruntime.dll");
                return File.Exists(ox) ? NativeLibrary.Load(ox) : IntPtr.Zero;
            });
        }

        static void AiCancelNow()
        {
            AiCancel = true;
            try { AiDec?.Kill(true); } catch { }
            try { AiEnc?.Kill(true); } catch { }
        }

        static void StartMatte(string id, string path, double start, double dur) =>
            Task.Run(() => { try { RunMatte(id, path, start, dur); } catch (Exception ex) { UI(() => Post(new { type = "ai-result", id, ok = false, error = ex.Message })); } });

        [MethodImpl(MethodImplOptions.NoInlining)]
        static void RunMatte(string id, string path, double start, double dur)
        {
            void Fail(string m) => UI(() => Post(new { type = "ai-result", id, ok = false, error = m }));
            if (!AiInstalled) { Fail("O mecanismo de IA não está instalado."); return; }
            if (!File.Exists(path)) { Fail("Arquivo de mídia não encontrado."); return; }
            AiCancel = false;
            HookOrt();
            Directory.CreateDirectory(MattesDir);
            var outPath = Path.Combine(MattesDir, "m_" + Guid.NewGuid().ToString("N").Substring(0, 10) + ".mp4");
            string prov = "DirectML";
            Microsoft.ML.OnnxRuntime.InferenceSession sess;
            try
            {
                var so = new Microsoft.ML.OnnxRuntime.SessionOptions();
                so.AppendExecutionProvider_DML(0);
                sess = new Microsoft.ML.OnnxRuntime.InferenceSession(AiModel, so);
            }
            catch
            {
                prov = "CPU";
                sess = new Microsoft.ML.OnnxRuntime.InferenceSession(AiModel, new Microsoft.ML.OnnxRuntime.SessionOptions());
            }
            using var _s = sess;
            var inName = sess.InputMetadata.Keys.First();
            var inv = CultureInfo.InvariantCulture;
            bool isImg = new[] { ".png", ".jpg", ".jpeg", ".webp", ".bmp", ".gif", ".tif", ".tiff", ".avif" }.Contains(Path.GetExtension(path).ToLowerInvariant());
            if (isImg) outPath = Path.ChangeExtension(outPath, ".png");
            int S = MatteS, F = MatteFps, Bpp = isImg ? 4 : 3, frameBytes = S * S * Bpp;
            long totalFrames = Math.Max(1, (long)Math.Round(dur * F));

            var dpsi = new ProcessStartInfo(ExportEngine.FfmpegPath) { UseShellExecute = false, CreateNoWindow = true, RedirectStandardOutput = true, RedirectStandardError = true };
            if (isImg) foreach (var a in new[] { "-hide_banner", "-loglevel", "error", "-i", path, "-frames:v", "1", "-vf", $"scale={S}:{S}:flags=area", "-f", "rawvideo", "-pix_fmt", "rgba", "-" }) dpsi.ArgumentList.Add(a);
            else foreach (var a in new[] { "-hide_banner", "-loglevel", "error", "-ss", start.ToString("0.###", inv), "-t", dur.ToString("0.###", inv), "-i", path, "-an", "-vf", $"fps={F},scale={S}:{S}:flags=area", "-f", "rawvideo", "-pix_fmt", "rgb24", "-" }) dpsi.ArgumentList.Add(a);
            var epsi = new ProcessStartInfo(ExportEngine.FfmpegPath) { UseShellExecute = false, CreateNoWindow = true, RedirectStandardInput = true, RedirectStandardError = true };
            if (isImg) foreach (var a in new[] { "-y", "-hide_banner", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "gray", "-s", $"{S}x{S}", "-i", "-", "-frames:v", "1", "-update", "1", outPath }) epsi.ArgumentList.Add(a);
            else foreach (var a in new[] { "-y", "-hide_banner", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "gray", "-s", $"{S}x{S}", "-r", F.ToString(), "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "12", "-pix_fmt", "yuv420p", "-movflags", "+faststart", outPath }) epsi.ArgumentList.Add(a);

            using var dec = Process.Start(dpsi); using var enc = Process.Start(epsi);
            AiDec = dec; AiEnc = enc; Track(dec); Track(enc);
            dec.ErrorDataReceived += (_, __) => { }; dec.BeginErrorReadLine();
            enc.ErrorDataReceived += (_, __) => { }; enc.BeginErrorReadLine();

            var input = new float[3 * S * S]; var prev = new float[S * S]; bool havePrev = false;
            var frame = new byte[frameBytes]; var outBytes = new byte[S * S];
            var mean = new[] { 0.485f, 0.456f, 0.406f }; var std = new[] { 0.229f, 0.224f, 0.225f };
            var sw = Stopwatch.StartNew(); var last = DateTime.MinValue; long n = 0;
            var stdout = dec.StandardOutput.BaseStream; var stdin = enc.StandardInput.BaseStream;
            while (!AiCancel)
            {
                int got = 0;
                while (got < frameBytes) { int r = stdout.Read(frame, got, frameBytes - got); if (r <= 0) break; got += r; }
                if (got < frameBytes) break;
                int mx = 1; for (int i = 0; i < frameBytes; i++) if ((Bpp == 3 || i % 4 != 3) && frame[i] > mx) mx = frame[i];
                float inv255 = 1f / mx;
                for (int p = 0, q = 0; p < S * S; p++, q += Bpp)
                    for (int ch = 0; ch < 3; ch++) input[ch * S * S + p] = (frame[q + ch] * inv255 - mean[ch]) / std[ch];
                var tensor = new Microsoft.ML.OnnxRuntime.Tensors.DenseTensor<float>(input, new[] { 1, 3, S, S });
                using var res = sess.Run(new[] { Microsoft.ML.OnnxRuntime.NamedOnnxValue.CreateFromTensor(inName, tensor) });
                var o = res.First().AsEnumerable<float>().ToArray();
                for (int p = 0; p < S * S; p++)
                {
                    float m = (o[p] - 0.25f) / 0.5f; m = m < 0 ? 0 : m > 1 ? 1 : m;
                    if (havePrev) m = 0.65f * m + 0.35f * prev[p];
                    prev[p] = m; outBytes[p] = (byte)(m * (Bpp == 4 ? frame[p * 4 + 3] : 255) + 0.5f);   // imagem: respeita a transparência que já existe
                }
                havePrev = true;
                stdin.Write(outBytes, 0, outBytes.Length); n++;
                if ((DateTime.Now - last).TotalMilliseconds > 500)
                {
                    last = DateTime.Now; double fps = n / Math.Max(0.1, sw.Elapsed.TotalSeconds); long done = n;
                    int pc = (int)Math.Min(99, done * 100 / totalFrames); int eta = (int)Math.Max(0, (totalFrames - done) / Math.Max(0.1, fps));
                    UI(() => Post(new { type = "ai-progress", id, pc, fps = Math.Round(fps, 1), eta, prov }));
                }
            }
            try { stdin.Close(); } catch { }
            try { dec.Kill(true); } catch { }
            enc.WaitForExit(60000);
            AiDec = null; AiEnc = null;
            if (AiCancel) { try { File.Delete(outPath); } catch { } Fail("Cancelado."); return; }
            if (n == 0 || !File.Exists(outPath)) { Fail("Não foi possível ler o vídeo para o recorte."); return; }
            var mid = Guid.NewGuid().ToString("N").Substring(0, 12); Media[mid] = outPath;
            double secs = sw.Elapsed.TotalSeconds; long frames = n;
            LastMatte = outPath; LastMatteInfo = $"{frames} quadros em {secs:0.0}s ({frames / Math.Max(0.1, secs):0.0} q/s) {prov}";
            UI(() => Post(new { type = "ai-result", id, ok = true, path = outPath, mid, name = Path.GetFileName(outPath), from = start, to = start + dur, secs = Math.Round(secs, 1), frames, prov }));
        }
    }
}
