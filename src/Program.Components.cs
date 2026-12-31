using System;
using System.Collections.Generic;
using System.IO;
using System.IO.Compression;
using System.Linq;
using System.Net.Http;
using System.Security.Cryptography;
using System.Text.RegularExpressions;
using System.Threading;

namespace EditorVideo
{
    // Componentes de terceiros (ffmpeg, Whisper, modelos): NADA disso vai no instalador nem no repositório.
    // O programa baixa direto das fontes oficiais, confere o hash SHA-256 e guarda em %LOCALAPPDATA%\EditorVideo.
    public static partial class Program
    {
        internal static string CompDir => Path.Combine(DataDir, "components");
        internal static string FfmpegDir => Path.Combine(CompDir, "ffmpeg");
        static string CpuDir => Path.Combine(CompDir, "whisper-cpu");
        static string VadFile => Path.Combine(ModelsDir, "ggml-silero-v5.1.2.bin");

        sealed class Art
        {
            public string Label, Url, Fallback, Sha, Kind = "file", Dest, Pick, Marker;
            public long Size;
        }

        // ---- fontes oficiais (versões fixas + SHA-256) ----
        const string GyanV = "9.1";
        static Art ArtFfmpeg => new()
        {
            Label = "ffmpeg", Kind = "7z", Dest = FfmpegDir, Pick = @"(^|/)bin/ffmpeg\.exe$", Marker = Path.Combine(FfmpegDir, "ffmpeg.exe"), Size = 75452955,
            Url = $"https://www.gyan.dev/ffmpeg/builds/packages/ffmpeg-{GyanV}-full_build.7z",
            Fallback = $"https://github.com/GyanD/codexffmpeg/releases/download/{GyanV}/ffmpeg-{GyanV}-full_build.7z",
            Sha = "1a86f2c8b51b4990ae9a0b0f8bd4f345f5c79389d293ac3fda128a58ec507b16"
        };
        static Art ArtNoise => new()
        {
            Label = "modelo de ruído", Kind = "file", Dest = Path.Combine(FfmpegDir, "lq.rnnn"), Marker = Path.Combine(FfmpegDir, "lq.rnnn"), Size = 297041,
            Url = "https://raw.githubusercontent.com/GregorR/rnnoise-models/02f6084233c6586a7c635f8952bc362e21125b68/leavened-quisling-2018-08-31/lq.rnnn",
            Sha = "1957528b752799fddf06270bc5469af7cf54c3badc358544ae2abed730943ff9"
        };
        static Art ArtCpuEngine => new()
        {
            Label = "motor de legendas", Kind = "zip", Dest = CpuDir, Pick = @"^Release/(whisper-cli\.exe|whisper\.dll|ggml[^/]*\.dll)$", Marker = Path.Combine(CpuDir, "whisper-cli.exe"), Size = 9168428,
            Url = "https://github.com/ggml-org/whisper.cpp/releases/download/b5907/whisper-bin-x64.zip",
            Sha = "ecca07b277d943e9b9f4712856a144b857271a6b333104e511e1988e80db582b"
        };
        static Art ArtVad => new()
        {
            Label = "detector de voz", Kind = "file", Dest = VadFile, Marker = VadFile, Size = 885098,
            Url = "https://huggingface.co/ggml-org/whisper-vad/resolve/9ffd54a1e1ee413ddf265af9913beaf518d1639b/ggml-silero-v5.1.2.bin",
            Sha = "29940d98d42b91fbd05ce489f3ecf7c72f0a42f027e4875919a28fb4c04ea2cf"
        };
        static readonly Dictionary<string, (string sha, long size)> ModelSha = new()
        {
            ["fast"] = ("ae85e4a935d7a567bd102fe55afc16bb595bdb618e11b2fc7591bc08120411bb", 190085487),
            ["precise"] = ("394221709cd5ad1f40c46e6031ca61bce88931e6e088c188294c6d5a55ffa7e2", 574041195),
            ["gpu"] = ("394221709cd5ad1f40c46e6031ca61bce88931e6e088c188294c6d5a55ffa7e2", 574041195)
        };
        static Art ArtModel(string q) => new()
        {
            Label = "modelo de legendas", Kind = "file", Dest = Path.Combine(ModelsDir, Models[q].file), Marker = Path.Combine(ModelsDir, Models[q].file),
            Size = ModelSha[q].size, Url = Models[q].url, Sha = ModelSha[q].sha
        };
        static Art[] Bundle(string id) => id switch
        {
            "ffmpeg" => new[] { ArtFfmpeg, ArtNoise },
            "gpu" => new[] { ArtCpuEngine, ArtVad, ArtModel("gpu") },  // o motor da placa vem no programa; o do processador fica de reserva
            "fast" => new[] { ArtCpuEngine, ArtVad, ArtModel("fast") },
            "precise" => new[] { ArtCpuEngine, ArtVad, ArtModel("precise") },
            _ => null
        };

        // ---- onde estão os motores (componente baixado; instalações antigas ainda têm cópia ao lado do programa) ----
        static long DirSize(string d) { try { return Directory.Exists(d) ? new DirectoryInfo(d).EnumerateFiles("*", SearchOption.AllDirectories).Sum(f => f.Length) : 0; } catch { return 0; } }
        static long FileMb(string f) { try { return File.Exists(f) ? new FileInfo(f).Length / 1048576 : 0; } catch { return 0; } }
        static string CpuEngine()
        {
            var a = Path.Combine(CpuDir, "whisper-cli.exe"); if (File.Exists(a)) return a;
            var emb = Path.Combine(AppContext.BaseDirectory, "engine", "whisper-cpu", "whisper-cli.exe"); if (File.Exists(emb)) return emb; // vem no programa
            var wdir = Path.Combine(AppContext.BaseDirectory, "whisper");
            var b = Path.Combine(wdir, System.Runtime.Intrinsics.X86.Avx2.IsSupported && File.Exists(Path.Combine(wdir, "whisper-cli-avx2.exe")) ? "whisper-cli-avx2.exe" : "whisper-cli.exe");
            return File.Exists(b) ? b : null;
        }
        static string VadModel()
        {
            if (File.Exists(VadFile)) return VadFile;
            var emb = Path.Combine(AppContext.BaseDirectory, "engine", "whisper-cpu", "ggml-silero-v5.1.2.bin"); if (File.Exists(emb)) return emb;
            var wdir = Path.Combine(AppContext.BaseDirectory, "whisper");
            return Directory.Exists(wdir) ? Directory.GetFiles(wdir, "ggml-silero*.bin").FirstOrDefault() : null;
        }
        // motor Vulkan (vem junto no programa); sem driver Vulkan no computador ele não abre
        static string GpuEngine()
        {
            var e = Path.Combine(AppContext.BaseDirectory, "engine", "whisper-vk", "whisper-cli.exe");
            return File.Exists(e) && File.Exists(Path.Combine(Environment.SystemDirectory, "vulkan-1.dll")) ? e : null;
        }

        // ---- instalação ----
        static int CompBusy; static CancellationTokenSource CompCts;
        static readonly HttpClient CompHttp = MakeHttp();
        static HttpClient MakeHttp() { var h = new HttpClient { Timeout = Timeout.InfiniteTimeSpan }; h.DefaultRequestHeaders.UserAgent.ParseAdd("ZLCut"); return h; }

        static bool IsPresent(Art a) => File.Exists(a.Marker) && (a.Kind != "file" || a.Size <= 0 || new FileInfo(a.Marker).Length == a.Size);

        static void InstallBundle(string id)
        {
            var arts = Bundle(id); if (arts == null) return;
            if (Interlocked.Exchange(ref CompBusy, 1) == 1) return;
            bool isModel = id != "ffmpeg";
            void Prog(int pct, long done, string label) =>
                UI(() => Post(isModel ? (object)new { type = "model-progress", quality = id, pct, mb = done / 1048576, label } : new { type = "comp-progress", id, pct, mb = done / 1048576, label }));
            void Done(bool ok, string error, bool cancelled = false) =>
                UI(() => { Post(isModel ? (object)new { type = "model-done", quality = id, ok, error } : new { type = "comp-done", id, ok, error, cancelled }); });
            using var cts = new CancellationTokenSource(); CompCts = cts;
            try
            {
                // o que já vem no programa não é baixado de novo
                var todo = arts.Where(a => !IsPresent(a) && !(a.Label == "motor de legendas" && CpuEngine() != null) && !(a.Label == "detector de voz" && VadModel() != null)).ToList();
                long total = Math.Max(1, todo.Sum(a => a.Size)), acc = 0;
                foreach (var a in todo)
                {
                    long before = acc;
                    Prog((int)(acc * 100 / total), acc, a.Label);
                    Install(a, n => { var cur = before + n; Prog((int)Math.Min(99, cur * 100 / total), cur, a.Label); }, cts.Token);
                    acc = before + a.Size;
                }
                Prog(100, total, "");
                Done(true, null);
            }
            catch (OperationCanceledException) { Done(false, "Cancelado.", true); }
            catch (Exception ex) { Done(false, ex.Message); }
            finally { CompBusy = 0; CompCts = null; }
        }

        static void Install(Art a, Action<long> onBytes, CancellationToken ct)
        {
            Directory.CreateDirectory(a.Kind == "file" ? Path.GetDirectoryName(a.Dest) : a.Dest);
            var tmp = Path.Combine(CompDir, "dl-" + Guid.NewGuid().ToString("N") + ".part");
            Directory.CreateDirectory(CompDir);
            try
            {
                Fetch(a, tmp, onBytes, ct);
                if (a.Kind == "file") { File.Move(tmp, a.Dest, true); return; }
                var re = new Regex(a.Pick, RegexOptions.IgnoreCase);
                int got = 0;
                if (a.Kind == "zip")
                {
                    using var zip = ZipFile.OpenRead(tmp);
                    foreach (var e in zip.Entries)
                    {
                        var nm = e.FullName.Replace('\\', '/'); if (e.Length == 0 || !re.IsMatch(nm)) continue;
                        ExtractTo(e.Open(), Path.Combine(a.Dest, Path.GetFileName(nm))); got++;
                    }
                }
                else
                {
                    using var arc = SharpCompress.Archives.SevenZip.SevenZipArchive.Open(tmp);
                    foreach (var e in arc.Entries)
                    {
                        if (e.IsDirectory) continue;
                        var nm = (e.Key ?? "").Replace('\\', '/'); if (!re.IsMatch(nm)) continue;
                        ExtractTo(e.OpenEntryStream(), Path.Combine(a.Dest, Path.GetFileName(nm))); got++;
                    }
                }
                if (got == 0) throw new Exception("O pacote baixado de " + a.Label + " não tem o conteúdo esperado.");
            }
            finally { try { File.Delete(tmp); } catch { } }
        }
        static void ExtractTo(Stream src, string dest)
        {
            using (src)
            {
                var part = dest + ".part";
                using (var fs = File.Create(part)) src.CopyTo(fs);
                File.Move(part, dest, true);
            }
        }

        static void Fetch(Art a, string tmp, Action<long> onBytes, CancellationToken ct)
        {
            Exception last = null;
            foreach (var url in new[] { a.Url, a.Fallback }.Where(u => !string.IsNullOrEmpty(u)))
                for (int attempt = 1; attempt <= 2; attempt++)
                {
                    try
                    {
                        using var resp = CompHttp.GetAsync(url, HttpCompletionOption.ResponseHeadersRead, ct).GetAwaiter().GetResult();
                        resp.EnsureSuccessStatusCode();
                        using var sha = IncrementalHash.CreateHash(HashAlgorithmName.SHA256);
                        long done = 0; var last0 = DateTime.MinValue;
                        using (var src = resp.Content.ReadAsStream(ct))
                        using (var dst = File.Create(tmp))
                        {
                            var buf = new byte[1 << 20]; int n;
                            while ((n = src.Read(buf, 0, buf.Length)) > 0)
                            {
                                dst.Write(buf, 0, n); sha.AppendData(buf, 0, n); done += n;
                                if ((DateTime.Now - last0).TotalMilliseconds > 300) { last0 = DateTime.Now; onBytes(done); }
                            }
                        }
                        var hex = Convert.ToHexString(sha.GetHashAndReset()).ToLowerInvariant();
                        if (!string.IsNullOrEmpty(a.Sha) && hex != a.Sha)
                            throw new Exception("A verificação de integridade falhou para " + a.Label + " (o arquivo baixado não confere).");
                        onBytes(done);
                        return;
                    }
                    catch (OperationCanceledException) { throw; }
                    catch (Exception ex) { last = ex; try { File.Delete(tmp); } catch { } }
                }
            throw new Exception("Não foi possível baixar " + a.Label + ". Verifique sua conexão com a internet. (" + (last?.Message ?? "erro") + ")");
        }
    }
}
