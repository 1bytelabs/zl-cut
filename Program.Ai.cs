using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;
using System.Threading.Tasks;

namespace EditorVideo
{
    public static partial class Program
    {
        // IAs além do Claude: Codex (OpenAI) e Antigravity (Google). Tudo local: o ZL Cut chama o programa de terminal de cada uma,
        // liberando só as ferramentas do próprio editor, e não instala nada sozinho.
        static string Home => Environment.GetFolderPath(Environment.SpecialFolder.UserProfile);
        static string LocalApp => Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
        static string CodexHome => Environment.GetEnvironmentVariable("CODEX_HOME") is { Length: > 0 } h ? h : Path.Combine(Home, ".codex");
        static string CodexCfg => Path.Combine(CodexHome, "config.toml");
        static string AgyCfg => Path.Combine(Home, ".gemini", "config", "mcp_config.json");
        static string McpUrl => $"http://127.0.0.1:{(McpPort > 0 ? McpPort : 47820)}/mcp";

        static IEnumerable<string> OnPath(params string[] names)
        {
            foreach (var dir in (Environment.GetEnvironmentVariable("PATH") ?? "").Split(';', StringSplitOptions.RemoveEmptyEntries))
                foreach (var n in names)
                {
                    string p; try { p = Path.Combine(dir.Trim().Trim('"'), n); } catch { continue; }
                    yield return p;
                }
        }
        static string FindCodex()
        {
            try
            {
                var root = Path.Combine(LocalApp, "OpenAI", "Codex", "bin");
                if (Directory.Exists(root))
                {
                    var f = Directory.EnumerateFiles(root, "codex.exe", SearchOption.AllDirectories).OrderByDescending(File.GetLastWriteTimeUtc).FirstOrDefault();
                    if (f != null) return f;
                }
            }
            catch { }
            var cands = new List<string> { Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), "npm", "codex.cmd") };
            cands.AddRange(OnPath("codex.exe", "codex.cmd"));
            return cands.FirstOrDefault(File.Exists) ?? StoreCodex();
        }
        // Codex instalado pela Microsoft Store (o app do ChatGPT/Codex): o executável fica dentro do pacote,
        // numa pasta que muda a cada atualização e não pode ser listada; o registro do usuário diz onde está.
        static string StoreCodex()
        {
            try
            {
                using var k = Microsoft.Win32.Registry.CurrentUser.OpenSubKey(@"Software\Classes\Local Settings\Software\Microsoft\Windows\CurrentVersion\AppModel\Repository\Packages");
                return k?.GetSubKeyNames().Where(n => n.StartsWith("OpenAI.Codex_", StringComparison.OrdinalIgnoreCase))
                    .Select(n => { using var p = k.OpenSubKey(n); return p?.GetValue("PackageRootFolder") as string; })
                    .Where(r => !string.IsNullOrEmpty(r)).Select(r => Path.Combine(r, "app", "resources", "codex.exe"))
                    .Where(File.Exists).OrderByDescending(File.GetLastWriteTimeUtc).FirstOrDefault();
            }
            catch { return null; }
        }
        static string FindAgy() =>
            new[] { Path.Combine(LocalApp, "agy", "bin", "agy.exe") }.Concat(OnPath("agy.exe")).FirstOrDefault(File.Exists);

        static ProcessStartInfo CliStart(string exe, string workDir = null)
        {
            var psi = new ProcessStartInfo
            {
                FileName = exe, UseShellExecute = false, CreateNoWindow = true,
                RedirectStandardOutput = true, RedirectStandardError = true, RedirectStandardInput = true,
                StandardOutputEncoding = Encoding.UTF8, StandardErrorEncoding = Encoding.UTF8,
                StandardInputEncoding = new UTF8Encoding(false),
                WorkingDirectory = workDir ?? Home
            };
            if (exe.EndsWith(".cmd", StringComparison.OrdinalIgnoreCase)) { psi.FileName = "cmd.exe"; psi.ArgumentList.Add("/c"); psi.ArgumentList.Add(exe); }
            return psi;
        }
        // roda um comando curto e devolve o código de saída (-1 se não rodou ou demorou demais)
        static (int code, string text) CliRun(string exe, int ms, params string[] args)
        {
            try
            {
                var psi = CliStart(exe);
                foreach (var a in args) psi.ArgumentList.Add(a);
                using var p = Process.Start(psi);
                p.StandardInput.Close();
                var o = p.StandardOutput.ReadToEndAsync(); var e = p.StandardError.ReadToEndAsync();
                if (!p.WaitForExit(ms)) { try { p.Kill(true); } catch { } return (-1, ""); }
                return (p.ExitCode, o.GetAwaiter().GetResult() + e.GetAwaiter().GetResult());
            }
            catch { return (-1, ""); }
        }

        // ---------- configuração de cada IA para usar o ZL Cut de fora (botão Conectar) ----------
        static void SaveWithBackup(string file, string text)
        {
            Directory.CreateDirectory(Path.GetDirectoryName(file));
            if (File.Exists(file)) File.Copy(file, file + ".zlcut-backup", true);
            File.WriteAllText(file, text, new UTF8Encoding(false));
        }
        // tira só o trecho [mcp_servers.zlcut] (e sub-tabelas); o resto do arquivo fica como estava
        static string TomlWithoutZlcut(string text)
        {
            var keep = new List<string>(); bool skip = false;
            foreach (var line in text.Replace("\r\n", "\n").Split('\n'))
            {
                var t = line.TrimStart();
                if (t.StartsWith("[")) skip = Regex.IsMatch(t, "^\\[\\s*mcp_servers\\s*\\.\\s*\"?zlcut\"?\\s*[\\].]");
                if (!skip) keep.Add(line);
            }
            return string.Join("\n", keep).TrimEnd() + "\n";
        }
        static JsonObject AgyJson()
        {
            if (!File.Exists(AgyCfg)) return new JsonObject();
            var raw = File.ReadAllText(AgyCfg);
            if (string.IsNullOrWhiteSpace(raw)) return new JsonObject();
            return JsonNode.Parse(raw, documentOptions: new JsonDocumentOptions { CommentHandling = JsonCommentHandling.Skip, AllowTrailingCommas = true }) as JsonObject
                   ?? throw new Exception("O arquivo de configuração do Antigravity tem um formato inesperado; não alterei nada.");
        }
        static bool AiConnected(string ai)
        {
            try
            {
                var tok = "Bearer " + McpToken();
                if (ai == "codex")
                {
                    if (!File.Exists(CodexCfg)) return false;
                    var t = File.ReadAllText(CodexCfg);
                    return t.Contains("[mcp_servers.zlcut]") && t.Contains(McpUrl) && t.Contains(tok);
                }
                if (ai == "antigravity")
                {
                    var z = AgyJson()["mcpServers"]?["zlcut"];
                    return (string)z?["serverUrl"] == McpUrl && (string)z?["headers"]?["Authorization"] == tok;
                }
                var f = Path.Combine(Environment.GetEnvironmentVariable("CLAUDE_CONFIG_DIR") is { Length: > 0 } cd ? cd : Home, ".claude.json");
                if (!File.Exists(f)) return false;
                using var d = JsonDocument.Parse(File.ReadAllText(f));
                return d.RootElement.TryGetProperty("mcpServers", out var m) && m.TryGetProperty("zlcut", out var s)
                    && Str(s, "url") == McpUrl && s.TryGetProperty("headers", out var h) && Str(h, "Authorization") == tok;
            }
            catch { return false; }
        }
        static void AiConnect(string ai, bool on)
        {
            var tok = McpToken();
            if (ai == "codex")
            {
                if (!on && !File.Exists(CodexCfg)) return;
                var t = TomlWithoutZlcut(File.Exists(CodexCfg) ? File.ReadAllText(CodexCfg) : "");
                if (on) t += $"\n[mcp_servers.zlcut]\nurl = \"{McpUrl}\"\nhttp_headers = {{ Authorization = \"Bearer {tok}\" }}\n";
                SaveWithBackup(CodexCfg, t);
            }
            else if (ai == "antigravity")
            {
                if (!on && !File.Exists(AgyCfg)) return;
                var root = AgyJson();
                if (root["mcpServers"] is not JsonObject servers) root["mcpServers"] = servers = new JsonObject();
                servers.Remove("zlcut");
                if (on) servers["zlcut"] = new JsonObject { ["serverUrl"] = McpUrl, ["headers"] = new JsonObject { ["Authorization"] = "Bearer " + tok } };
                SaveWithBackup(AgyCfg, root.ToJsonString(new JsonSerializerOptions { WriteIndented = true }));
            }
            else
            {
                var exe = FindClaude() ?? throw new Exception("Não encontrei o Claude Code neste computador.");
                CliRun(exe, 30000, "mcp", "remove", "--scope", "user", "zlcut");
                if (on)
                {
                    var r = CliRun(exe, 30000, "mcp", "add", "--transport", "http", "--scope", "user", "zlcut", McpUrl, "--header", "Authorization: Bearer " + tok);
                    if (r.code != 0) throw new Exception("O Claude Code não aceitou a configuração.");
                }
            }
        }

        static object AiState(string ai)
        {
            if (ai == "claude")
            {
                var exe = FindClaude();
                bool li = false;
                if (exe != null)
                {
                    var r = CliRun(exe, 20000, "auth", "status");
                    li = Regex.IsMatch(r.text, "\"loggedIn\"\\s*:\\s*true");
                }
                return new { ai, installed = exe != null, cli = exe != null, logged = exe == null ? (bool?)null : li, connected = AiConnected(ai) };
            }
            if (ai == "codex")
            {
                var exe = FindCodex();
                bool? li = exe == null ? null : CliRun(exe, 20000, "login", "status").code == 0;
                return new { ai, installed = exe != null, cli = exe != null, logged = li, connected = AiConnected(ai) };
            }
            var agy = FindAgy();
            bool app = File.Exists(Path.Combine(LocalApp, "Programs", "antigravity", "Antigravity.exe"));
            // o Antigravity não tem um comando para dizer se há login: só se descobre no primeiro pedido
            return new { ai, installed = app || agy != null, cli = agy != null, logged = (bool?)null, connected = AiConnected(ai) };
        }

        static void AiLogin(string ai)
        {
            var exe = ai == "codex" ? FindCodex() : ai == "antigravity" ? FindAgy() : FindClaude();
            if (exe == null) return;
            var args = ai == "codex" ? "login" : ai == "antigravity" ? "" : "auth login";
            // janela de terminal visível: o login é feito na própria IA; o ZL Cut não vê a senha
            var psi = new ProcessStartInfo { UseShellExecute = true, WindowStyle = ProcessWindowStyle.Normal, WorkingDirectory = Home };
            if (exe.EndsWith(".cmd", StringComparison.OrdinalIgnoreCase)) { psi.FileName = "cmd.exe"; psi.Arguments = $"/c \"\"{exe}\" {args}\""; }
            else { psi.FileName = exe; psi.Arguments = args; }
            Process.Start(psi);
        }

        // ---------- pedido de edição ao Codex ou ao Antigravity ----------
        static readonly string[] CodexOff = { "shell_tool", "apps", "plugins", "computer_use", "browser_use", "browser_use_external", "browser_use_full_cdp_access", "in_app_browser" };
        static void CodexIsolate(ProcessStartInfo psi)
        {
            // não carrega a configuração pessoal do Codex (outros conectores e plugins) e desliga comandos, navegador e controle da tela
            foreach (var a in new[] { "--json", "--skip-git-repo-check", "--ignore-user-config", "-c", "sandbox_mode=\"read-only\"" }) psi.ArgumentList.Add(a);
            foreach (var f in CodexOff) { psi.ArgumentList.Add("--disable"); psi.ArgumentList.Add(f); }
        }
        static void AiRun(string ai, string prompt, string resume)
        {
            try
            {
                if (ClaudeProc != null && !ClaudeProc.HasExited) { Post(new { type = "mcp-claude", ev = "error", text = "Já existe um pedido em andamento." }); return; }
                if (McpL == null || !McpL.IsListening || McpMode != "edit") { Post(new { type = "mcp-claude", ev = "error", text = "Ligue a integração em \"Leitura e edição\" (Configurações → IA)." }); return; }
                bool res = !string.IsNullOrWhiteSpace(resume) && Regex.IsMatch(resume, "^[A-Za-z0-9-]{8,64}$");
                var full = res ? prompt : ClaudeSys.Replace("(prefixo mcp__zlcut__)", "(servidor MCP zlcut)") + " Não rode comandos no computador nem grave arquivos.\n\nPedido do usuário:\n" + prompt;
                var work = Path.Combine(DataDir, "ai", ai == "codex" ? "codex" : "agy");
                Directory.CreateDirectory(work);
                ProcessStartInfo psi;
                if (ai == "codex")
                {
                    var exe = FindCodex();
                    if (exe == null) { Post(new { type = "mcp-claude", ev = "error", text = "Não encontrei o Codex neste computador. Veja em Configurações → IA como instalar." }); return; }
                    psi = CliStart(exe, work);
                    psi.ArgumentList.Add("exec");
                    if (res) { psi.ArgumentList.Add("resume"); psi.ArgumentList.Add(resume); }
                    CodexIsolate(psi);
                    foreach (var c in new[] { $"mcp_servers.zlcut.url=\"{McpUrl}\"", "mcp_servers.zlcut.bearer_token_env_var=\"ZLCUT_MCP_TOKEN\"", "mcp_servers.zlcut.default_tools_approval_mode=\"approve\"" })
                    { psi.ArgumentList.Add("-c"); psi.ArgumentList.Add(c); }
                    psi.ArgumentList.Add("-");
                    psi.Environment["ZLCUT_MCP_TOKEN"] = McpToken();
                }
                else
                {
                    var exe = FindAgy();
                    if (exe == null) { Post(new { type = "mcp-claude", ev = "error", text = "Para pedir edições ao Antigravity é preciso o Antigravity CLI. Veja em Configurações → IA como instalar." }); return; }
                    Directory.CreateDirectory(Path.Combine(work, ".agents"));
                    File.WriteAllText(Path.Combine(work, ".agents", "mcp_config.json"), JsonSerializer.Serialize(new
                    {
                        mcpServers = new { zlcut = new { serverUrl = McpUrl, headers = new { Authorization = "Bearer " + McpToken() } } }
                    }), new UTF8Encoding(false));
                    psi = CliStart(exe, work);
                    foreach (var a in new[] { "-p", full, "--output-format", "stream-json", "--print-timeout", "20m",
                        "--settings", "{\"permissions\":{\"allow\":[\"mcp(zlcut/*)\"],\"deny\":[\"command(*)\",\"write_file(*)\"]}}" }) psi.ArgumentList.Add(a);
                    if (res) { psi.ArgumentList.Add("--conversation"); psi.ArgumentList.Add(resume); }
                }
                var p = new Process { StartInfo = psi, EnableRaisingEvents = true };
                ClaudeProc = p;
                p.OutputDataReceived += (_, e) => { if (!string.IsNullOrEmpty(e.Data) && e.Data.Length < 200_000) PostUI(new { type = "mcp-claude", ev = "line", ai, text = e.Data }); };
                var err = new StringBuilder();
                p.ErrorDataReceived += (_, e) => { if (!string.IsNullOrEmpty(e.Data) && err.Length < 4000) err.AppendLine(e.Data); };
                p.Exited += (_, __) => { try { p.WaitForExit(); PostUI(new { type = "mcp-claude", ev = "done", ai, code = p.ExitCode, text = err.ToString() }); } catch { } };
                p.Start();
                p.BeginOutputReadLine(); p.BeginErrorReadLine();
                if (ai == "codex") p.StandardInput.Write(full);
                p.StandardInput.Close();
                Post(new { type = "mcp-claude", ev = "start", ai, path = psi.FileName });
            }
            catch (Exception ex) { Post(new { type = "mcp-claude", ev = "error", text = ex.Message }); }
        }

        // ---------- imagens geradas pelo Codex (usadas por qualquer IA que esteja editando) ----------
        sealed class ImgJob { public volatile bool Done; public string Path = "", Error = ""; public Task Task; }
        static readonly ConcurrentDictionary<string, ImgJob> ImgJobs = new();
        static readonly List<DateTime> ImgTimes = new();
        static string ImgStart(string prompt, string name)
        {
            var exe = FindCodex() ?? throw new Exception("Para gerar imagens é preciso o Codex instalado e conectado à sua conta.");
            if (string.IsNullOrWhiteSpace(prompt)) throw new Exception("Descreva a imagem.");
            lock (ImgTimes)
            {
                ImgTimes.RemoveAll(x => (DateTime.UtcNow - x).TotalHours > 1);
                if (ImgTimes.Count >= 8) throw new Exception("Limite de 8 imagens por hora atingido (cada uma gasta a sua cota do Codex).");
                if (ImgJobs.Values.Count(j => !j.Done) >= 2) throw new Exception("Já há 2 imagens sendo geradas. Espere uma terminar.");
                ImgTimes.Add(DateTime.UtcNow);
            }
            var id = Guid.NewGuid().ToString("N").Substring(0, 8);
            var job = ImgJobs[id] = new ImgJob();
            job.Task = Task.Run(() =>
            {
                try
                {
                    var work = System.IO.Path.Combine(DataDir, "ai", "img");
                    Directory.CreateDirectory(work);
                    var psi = CliStart(exe, work);
                    psi.ArgumentList.Add("exec");
                    CodexIsolate(psi);
                    psi.ArgumentList.Add("-");
                    var t0 = DateTime.UtcNow;
                    using var p = Process.Start(psi);
                    Track(p);
                    p.StandardInput.Write("Gere exatamente uma imagem com a sua ferramenta de geração de imagens, seguindo a descrição abaixo. Não faça mais nada e não rode comandos.\n\n" + prompt);
                    p.StandardInput.Close();
                    var outT = p.StandardOutput.ReadToEndAsync(); var errT = p.StandardError.ReadToEndAsync();
                    if (!p.WaitForExit(600_000)) { try { p.Kill(true); } catch { } throw new Exception("O Codex demorou demais."); }
                    var text = outT.GetAwaiter().GetResult();
                    var th = Regex.Match(text, "\"thread_id\"\\s*:\\s*\"([A-Za-z0-9-]{8,64})\"");
                    var root = System.IO.Path.Combine(CodexHome, "generated_images");
                    var dir = th.Success ? System.IO.Path.Combine(root, th.Groups[1].Value) : null;
                    var img = dir != null && Directory.Exists(dir)
                        ? Directory.EnumerateFiles(dir).Where(f => Regex.IsMatch(f, "\\.(png|jpe?g|webp)$", RegexOptions.IgnoreCase) && File.GetLastWriteTimeUtc(f) >= t0.AddSeconds(-5)).OrderByDescending(File.GetLastWriteTimeUtc).FirstOrDefault()
                        : null;
                    if (img == null)
                    {
                        var all = text + errT.GetAwaiter().GetResult();
                        throw new Exception(Regex.IsMatch(all, "401|not logged in|log in", RegexOptions.IgnoreCase) ? "O Codex não está conectado à sua conta." : "O Codex não devolveu nenhuma imagem.");
                    }
                    var outDir = System.IO.Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.MyVideos), "ZL Cut", "Imagens IA");
                    Directory.CreateDirectory(outDir);
                    var n = Regex.Replace(name ?? "", "[^\\p{L}\\p{N} _-]", "").Trim();
                    if (n.Length == 0) n = "imagem-" + DateTime.Now.ToString("yyyyMMdd-HHmmss");
                    if (n.Length > 60) n = n.Substring(0, 60);
                    var ext = System.IO.Path.GetExtension(img);
                    var dest = System.IO.Path.Combine(outDir, n + ext);
                    for (int i = 2; File.Exists(dest); i++) dest = System.IO.Path.Combine(outDir, n + " (" + i + ")" + ext);
                    File.Copy(img, dest);
                    job.Path = dest;
                }
                catch (Exception ex) { job.Error = ex.Message; }
                finally { job.Done = true; }
            });
            return id;
        }

        static void AiMsg(string type, JsonElement r, string id)
        {
            var ai = Str(r, "ai");
            if (ai != "codex" && ai != "antigravity") ai = "claude";
            switch (type)
            {
                case "agent-status":
                    Task.Run(() => { object s; try { s = AiState(ai); } catch { s = new { ai, installed = false }; } PostUI(new { type = "agent-state", id, state = s }); });
                    break;
                case "agent-connect":
                    {
                        bool on = !(r.TryGetProperty("on", out var o) && o.ValueKind == JsonValueKind.False);
                        Task.Run(() =>
                        {
                            try { AiConnect(ai, on); PostUI(new { type = "agent-state", id, ok = true }); }
                            catch (Exception ex) { PostUI(new { type = "agent-state", id, ok = false, error = ex.Message }); }
                        });
                        break;
                    }
                case "agent-login": try { AiLogin(ai); } catch { } break;
                case "img-gen":
                    try { Post(new { type = "img-job", id, ok = true, job = ImgStart(Str(r, "prompt"), Str(r, "name")) }); }
                    catch (Exception ex) { Post(new { type = "img-job", id, ok = false, error = ex.Message }); }
                    break;
                case "img-status":
                    {
                        if (!ImgJobs.TryGetValue(Str(r, "job"), out var job)) { Post(new { type = "img-state", id, ok = false, error = "Pedido de imagem não encontrado." }); break; }
                        Task.Run(async () =>
                        {
                            await Task.WhenAny(job.Task, Task.Delay(20000));
                            PostUI(new { type = "img-state", id, ok = job.Error.Length == 0, done = job.Done, path = job.Path, error = job.Error });
                        });
                        break;
                    }
            }
        }
    }
}
