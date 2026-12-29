using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Net.Http;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;
using System.Windows;

namespace EditorVideo
{
    public static partial class Program
    {
        // ---------- ponte stdio (Claude Desktop e outros clientes que abrem o programa) ----------
        // ZLCut.exe --mcp-stdio : lê JSON-RPC (uma mensagem por linha) da entrada padrão, repassa ao servidor local do ZL Cut
        // (que precisa estar aberto) e escreve as respostas na saída padrão. Porta e token vêm dos arquivos locais.
        static int McpStdioBridge()
        {
            var stdin = new StreamReader(Console.OpenStandardInput(), new UTF8Encoding(false));
            var stdout = new StreamWriter(Console.OpenStandardOutput(), new UTF8Encoding(false)) { AutoFlush = true, NewLine = "\n" };
            using var http = new HttpClient { Timeout = TimeSpan.FromSeconds(120) };
            string line;
            while ((line = stdin.ReadLine()) != null)
            {
                line = line.Trim(); if (line.Length == 0) continue;
                string idJson = null;
                try { using var d = JsonDocument.Parse(line); if (d.RootElement.ValueKind == JsonValueKind.Object && d.RootElement.TryGetProperty("id", out var ie)) idJson = ie.GetRawText(); } catch { }
                try
                {
                    int port = 0; string tok = "";
                    try { port = int.Parse(File.ReadAllText(Path.Combine(McpDir, "port.txt")).Trim()); tok = File.ReadAllText(Path.Combine(McpDir, "token.txt")).Trim(); } catch { }
                    if (port == 0) throw new Exception("O ZL Cut não está aberto ou a integração com IA está desligada (Configurações → IA).");
                    var req = new HttpRequestMessage(HttpMethod.Post, $"http://127.0.0.1:{port}/mcp") { Content = new StringContent(line, Encoding.UTF8, "application/json") };
                    req.Headers.TryAddWithoutValidation("Authorization", "Bearer " + tok);
                    req.Headers.TryAddWithoutValidation("Accept", "application/json, text/event-stream");
                    var resp = http.SendAsync(req).GetAwaiter().GetResult();
                    var body = resp.Content.ReadAsStringAsync().GetAwaiter().GetResult();
                    if (!resp.IsSuccessStatusCode && (int)resp.StatusCode != 202) throw new Exception("O ZL Cut respondeu " + (int)resp.StatusCode + ". Confira se está aberto e com a integração ligada.");
                    if (!string.IsNullOrWhiteSpace(body)) stdout.WriteLine(body.Replace("\r", "").Replace("\n", " "));
                }
                catch (Exception ex0)
                {
                    var ex = ex0 is HttpRequestException ? new Exception("Não consegui falar com o ZL Cut. Abra o programa e ligue a integração em Configurações → IA.") : ex0;
                    if (idJson != null) stdout.WriteLine("{\"jsonrpc\":\"2.0\",\"id\":" + idJson + ",\"error\":{\"code\":-32000,\"message\":" + JsonSerializer.Serialize(ex.Message) + "}}");
                }
            }
            return 0;
        }

        // ---------- pasta de mídia ----------
        static readonly HashSet<string> McpMediaExt = new(StringComparer.OrdinalIgnoreCase)
        {
            ".mp4",".mov",".mkv",".webm",".avi",".m4v",".wmv",".mp3",".wav",".m4a",".aac",".ogg",".flac",".opus",
            ".png",".jpg",".jpeg",".webp",".bmp",".gif",".srt"
        };
        static object McpListDir(string path, bool recursive)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(path) || !Directory.Exists(path)) return new { ok = false, error = "Pasta não encontrada." };
                var root = Path.GetFullPath(path);
                var files = new List<object>();
                var opt = recursive ? SearchOption.AllDirectories : SearchOption.TopDirectoryOnly;
                foreach (var f in Directory.EnumerateFiles(root, "*", opt))
                {
                    if (!McpMediaExt.Contains(Path.GetExtension(f))) continue;
                    var fi = new FileInfo(f);
                    files.Add(new { path = fi.FullName, name = fi.Name, size = fi.Length, modified = fi.LastWriteTime.ToString("yyyy-MM-dd HH:mm") });
                    if (files.Count >= 500) break;
                }
                return new { ok = true, folder = root, count = files.Count, files };
            }
            catch (Exception ex) { return new { ok = false, error = ex.Message }; }
        }

        // ---------- caminho seguro para exportação pela IA ----------
        static object McpExportPath(string dir, string name, string ext)
        {
            try
            {
                var d = string.IsNullOrWhiteSpace(dir) || !Directory.Exists(dir)
                    ? Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.MyVideos), "ZL Cut") : dir;
                Directory.CreateDirectory(d);
                var n = new string((name ?? "video").Select(ch => Path.GetInvalidFileNameChars().Contains(ch) ? '_' : ch).ToArray()).Trim();
                if (n.Length == 0) n = "video";
                if (n.Length > 80) n = n.Substring(0, 80);
                n = Path.GetFileNameWithoutExtension(n);
                var e = string.IsNullOrWhiteSpace(ext) ? "mp4" : ext.TrimStart('.');
                var full = Path.Combine(d, n + "." + e);
                for (int i = 2; File.Exists(full); i++) full = Path.Combine(d, n + " (" + i + ")." + e);
                return new { ok = true, path = full, folder = d };
            }
            catch (Exception ex) { return new { ok = false, error = ex.Message }; }
        }

        // ---------- caixa de prompt: roda o Claude Code (instalado no computador) ligado ao servidor local ----------
        static Process ClaudeProc;
        // eventos do processo chegam em threads de segundo plano; o WebView2 só aceita mensagens na thread da interface
        static void PostUI(object o) { try { Application.Current.Dispatcher.BeginInvoke(new Action(() => Post(o))); } catch { } }
        static string FindClaude()
        {
            var home = Environment.GetFolderPath(Environment.SpecialFolder.UserProfile);
            var cands = new List<string>
            {
                Path.Combine(home, ".local", "bin", "claude.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), "npm", "claude.cmd"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Programs", "claude", "claude.exe"),
            };
            foreach (var dir in (Environment.GetEnvironmentVariable("PATH") ?? "").Split(';', StringSplitOptions.RemoveEmptyEntries))
                foreach (var n in new[] { "claude.exe", "claude.cmd" })
                    try { cands.Add(Path.Combine(dir.Trim().Trim('"'), n)); } catch { }
            // Claude Code que acompanha o aplicativo Claude (pasta com versão e hash): usa a versão mais nova
            try
            {
                var roots = new List<string>();
                var la = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
                var ap = Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData);
                if (Directory.Exists(Path.Combine(la, "Claude-Data"))) roots.AddRange(Directory.GetDirectories(Path.Combine(la, "Claude-Data")).Select(d => Path.Combine(d, "claude-code")));
                roots.Add(Path.Combine(ap, "Claude", "claude-code"));
                roots.Add(Path.Combine(la, "Claude", "claude-code"));
                var bundled = new List<(Version v, string path)>();
                foreach (var r0 in roots.Where(Directory.Exists))
                    foreach (var vd in Directory.GetDirectories(r0))
                    {
                        if (!Version.TryParse(Path.GetFileName(vd), out var ver)) continue;
                        foreach (var f in Directory.EnumerateFiles(vd, "claude.exe", SearchOption.AllDirectories).Take(3)) bundled.Add((ver, f));
                    }
                foreach (var x in bundled.OrderByDescending(x => x.v)) cands.Add(x.path);
            }
            catch { }
            return cands.FirstOrDefault(File.Exists);
        }

        const string ClaudeSys =
            "Você está controlando o editor de vídeo ZL Cut por ferramentas (prefixo mcp__zlcut__). Responda em português do Brasil, de forma curta. " +
            "Comece com get_project e list_presets. Importe os arquivos que o usuário indicar com list_folder/import_folder/add_media, monte a edição na linha do tempo " +
            "e confira o resultado com get_frame em alguns pontos antes de dizer que terminou. Use apenas as ferramentas do ZL Cut; não use outras ferramentas nem peça confirmação para cada passo. " +
            "Nunca apague o que o usuário já tinha editado sem ele pedir. Tempos são em segundos. Se uma ferramenta falhar, leia a mensagem e tente outra abordagem.";

        static void McpClaudeRun(string prompt, string folder, string resume = "")
        {
            try
            {
                if (ClaudeProc != null && !ClaudeProc.HasExited) { Post(new { type = "mcp-claude", ev = "error", text = "Já existe um pedido em andamento." }); return; }
                if (McpL == null || !McpL.IsListening || McpMode != "edit") { Post(new { type = "mcp-claude", ev = "error", text = "Ligue a integração em \"Leitura e edição\" (Configurações → IA)." }); return; }
                var exe = FindClaude();
                if (exe == null) { Post(new { type = "mcp-claude", ev = "error", text = "Não encontrei o Claude Code neste computador. Instale-o (claude.com/claude-code) e abra de novo." }); return; }
                Directory.CreateDirectory(McpDir);
                var cfg = Path.Combine(McpDir, "claude-mcp.json");
                File.WriteAllText(cfg, JsonSerializer.Serialize(new Dictionary<string, object>
                {
                    ["mcpServers"] = new Dictionary<string, object>
                    {
                        ["zlcut"] = new Dictionary<string, object>
                        {
                            ["type"] = "http",
                            ["url"] = $"http://127.0.0.1:{McpPort}/mcp",
                            ["headers"] = new Dictionary<string, string> { ["Authorization"] = "Bearer " + McpToken() }
                        }
                    }
                }));
                var psi = new ProcessStartInfo
                {
                    FileName = exe, UseShellExecute = false, CreateNoWindow = true,
                    RedirectStandardOutput = true, RedirectStandardError = true, RedirectStandardInput = true,
                    StandardOutputEncoding = Encoding.UTF8, StandardErrorEncoding = Encoding.UTF8,
                    WorkingDirectory = Directory.Exists(folder ?? "") ? folder : Environment.GetFolderPath(Environment.SpecialFolder.UserProfile)
                };
                if (exe.EndsWith(".cmd", StringComparison.OrdinalIgnoreCase)) { psi.FileName = "cmd.exe"; psi.ArgumentList.Add("/c"); psi.ArgumentList.Add(exe); }
                if (!string.IsNullOrWhiteSpace(resume) && System.Text.RegularExpressions.Regex.IsMatch(resume, "^[A-Za-z0-9-]{8,64}$")) { psi.ArgumentList.Add("--resume"); psi.ArgumentList.Add(resume); }
                foreach (var a in new[]
                {
                    "-p", "--output-format", "stream-json", "--verbose",
                    "--mcp-config", cfg, "--strict-mcp-config",
                    "--allowedTools", "mcp__zlcut",
                    "--append-system-prompt", ClaudeSys,
                    "--max-turns", "120"
                }) psi.ArgumentList.Add(a);
                var p = new Process { StartInfo = psi, EnableRaisingEvents = true };
                ClaudeProc = p;
                p.OutputDataReceived += (_, e) => { if (!string.IsNullOrEmpty(e.Data)) PostUI(new { type = "mcp-claude", ev = "line", text = e.Data }); };
                var err = new StringBuilder();
                p.ErrorDataReceived += (_, e) => { if (!string.IsNullOrEmpty(e.Data) && err.Length < 4000) err.AppendLine(e.Data); };
                p.Exited += (_, __) => { try { PostUI(new { type = "mcp-claude", ev = "done", code = p.ExitCode, text = err.ToString() }); } catch { } };
                p.Start();
                p.BeginOutputReadLine(); p.BeginErrorReadLine();
                p.StandardInput.Write(prompt ?? ""); p.StandardInput.Close();
                Post(new { type = "mcp-claude", ev = "start", path = exe });
            }
            catch (Exception ex) { Post(new { type = "mcp-claude", ev = "error", text = ex.Message }); }
        }
        static void McpClaudeStop()
        {
            try { if (ClaudeProc != null && !ClaudeProc.HasExited) ClaudeProc.Kill(true); } catch { }
        }

        static void McpMsg2(string type, JsonElement r, string id)
        {
            switch (type)
            {
                case "mcp-list-dir":
                    { bool rec = r.TryGetProperty("recursive", out var re) && re.ValueKind == JsonValueKind.True; var o = McpListDir(Str(r, "path"), rec); Post(new { type = "mcp-dir", id, res = o }); break; }
                case "mcp-export-path":
                    { var o = McpExportPath(Str(r, "dir"), Str(r, "name"), Str(r, "ext")); Post(new { type = "mcp-xpath", id, res = o }); break; }
                case "mcp-claude-run": { var who = Str(r, "ai"); if (who == "codex" || who == "antigravity") AiRun(who, Str(r, "prompt"), Str(r, "resume")); else McpClaudeRun(Str(r, "prompt"), Str(r, "folder"), Str(r, "resume")); break; }
                case "mcp-claude-stop": McpClaudeStop(); break;
                case "mcp-claude-status":
                    Task.Run(() =>
                    {
                        var exe = FindClaude();
                        if (exe == null) { PostUI(new { type = "mcp-claude-st", id, found = false, loggedIn = false, path = "" }); return; }
                        bool li = false;
                        try
                        {
                            var psi = new ProcessStartInfo { FileName = exe, UseShellExecute = false, CreateNoWindow = true, RedirectStandardOutput = true, RedirectStandardError = true, StandardOutputEncoding = Encoding.UTF8 };
                            if (exe.EndsWith(".cmd", StringComparison.OrdinalIgnoreCase)) { psi.FileName = "cmd.exe"; psi.ArgumentList.Add("/c"); psi.ArgumentList.Add(exe); }
                            psi.ArgumentList.Add("auth"); psi.ArgumentList.Add("status");
                            using var pr = Process.Start(psi);
                            var outT = pr.StandardOutput.ReadToEndAsync();
                            if (!pr.WaitForExit(20000)) { try { pr.Kill(true); } catch { } }
                            else { using var d = JsonDocument.Parse(outT.GetAwaiter().GetResult()); li = d.RootElement.TryGetProperty("loggedIn", out var l) && l.ValueKind == JsonValueKind.True; }
                        }
                        catch { }
                        PostUI(new { type = "mcp-claude-st", id, found = true, loggedIn = li, path = exe });
                    });
                    break;
                case "mcp-claude-login":
                    try
                    {
                        var exe = FindClaude();
                        if (exe == null) break;
                        // janela de console visível: abre a tela de login do Claude no navegador e, se precisar, deixa colar o código
                        var psi = new ProcessStartInfo { UseShellExecute = true, WindowStyle = ProcessWindowStyle.Normal };
                        if (exe.EndsWith(".cmd", StringComparison.OrdinalIgnoreCase)) { psi.FileName = "cmd.exe"; psi.Arguments = "/c \"\"" + exe + "\" auth login\""; }
                        else { psi.FileName = exe; psi.Arguments = "auth login"; }
                        Process.Start(psi);
                    }
                    catch { }
                    break;
                case "mcp-claude-find": Post(new { type = "mcp-claude-found", id, path = FindClaude() ?? "" }); break;
            }
        }
    }
}
