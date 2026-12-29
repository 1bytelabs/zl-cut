using System;
using System.Collections.Concurrent;
using System.IO;
using System.Linq;
using System.Net;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Threading;
using System.Threading.Tasks;

namespace EditorVideo
{
    public static partial class Program
    {
        // Integração com IA: servidor MCP (Model Context Protocol) local, só neste computador (127.0.0.1), protegido por token.
        // O Claude Code, o Codex, o Gemini CLI e qualquer outro cliente MCP se conectam a ele. As ferramentas em si rodam no editor (JS).
        static HttpListener McpL;
        static CancellationTokenSource McpCts;
        static string McpMode = "off";
        static int McpPort;
        static string McpErr = "";
        static readonly ConcurrentDictionary<string, TaskCompletionSource<string>> McpWait = new();
        static string McpDir => Path.Combine(DataDir, "mcp");
        static string McpToken(bool regen = false)
        {
            var f = Path.Combine(McpDir, "token.txt");
            try
            {
                if (!regen && File.Exists(f)) { var t = File.ReadAllText(f).Trim(); if (t.Length >= 32) return t; }
                Directory.CreateDirectory(McpDir);
                var n = Convert.ToHexString(RandomNumberGenerator.GetBytes(24)).ToLowerInvariant();
                File.WriteAllText(f, n);
                return n;
            }
            catch { return Convert.ToHexString(RandomNumberGenerator.GetBytes(24)).ToLowerInvariant(); }
        }
        static object McpState() => new { type = "mcp-state", on = McpL != null && McpL.IsListening, mode = McpMode, port = McpPort, token = McpToken(), exe = Environment.ProcessPath, error = McpErr };

        static void McpStop()
        {
            try { McpCts?.Cancel(); } catch { }
            try { McpL?.Stop(); McpL?.Close(); } catch { }
            McpL = null; McpPort = 0;
            foreach (var w in McpWait.Values) w.TrySetResult("{\"content\":[{\"type\":\"text\",\"text\":\"O programa fechou a conexão.\"}],\"isError\":true}");
            McpWait.Clear();
        }

        static void McpStart(string mode)
        {
            McpErr = "";
            if (mode != "read" && mode != "edit") { McpMode = "off"; McpStop(); return; }
            McpMode = mode;
            if (McpL != null && McpL.IsListening) return;
            int pref = 47820;
            try { var pf = Path.Combine(McpDir, "port.txt"); if (File.Exists(pf) && int.TryParse(File.ReadAllText(pf).Trim(), out var pp) && pp > 1024 && pp < 65535) pref = pp; } catch { }
            for (int i = 0; i < 12; i++)
            {
                int port = pref + i;
                var l = new HttpListener();
                l.Prefixes.Add($"http://127.0.0.1:{port}/");
                try { l.Start(); McpL = l; McpPort = port; break; } catch { try { l.Close(); } catch { } }
            }
            if (McpL == null) { McpErr = "Não foi possível abrir uma porta local para a integração."; return; }
            try { Directory.CreateDirectory(McpDir); File.WriteAllText(Path.Combine(McpDir, "port.txt"), McpPort.ToString()); } catch { }
            McpCts = new CancellationTokenSource();
            var lis = McpL; var ct = McpCts.Token;
            Task.Run(async () =>
            {
                while (!ct.IsCancellationRequested && lis.IsListening)
                {
                    HttpListenerContext ctx;
                    try { ctx = await lis.GetContextAsync(); } catch { break; }
                    _ = Task.Run(() => McpHandle(ctx));
                }
            });
        }

        static void McpReply(HttpListenerContext c, int code, string body = null, string ctype = "application/json")
        {
            try
            {
                c.Response.StatusCode = code;
                c.Response.Headers["Cache-Control"] = "no-store";
                if (code == 401) c.Response.Headers["WWW-Authenticate"] = "Bearer";
                if (body != null)
                {
                    var b = Encoding.UTF8.GetBytes(body);
                    c.Response.ContentType = ctype + "; charset=utf-8";
                    c.Response.ContentLength64 = b.Length;
                    c.Response.OutputStream.Write(b, 0, b.Length);
                }
                c.Response.Close();
            }
            catch { }
        }

        static string McpErrJson(JsonElement? id, int code, string msg) =>
            JsonSerializer.Serialize(new { jsonrpc = "2.0", id = id.HasValue ? (object)id.Value : null, error = new { code, message = msg } });

        static async Task<string> McpRelay(string name, string argsJson)
        {
            var call = Guid.NewGuid().ToString("N").Substring(0, 12);
            var tcs = new TaskCompletionSource<string>(TaskCreationOptions.RunContinuationsAsynchronously);
            McpWait[call] = tcs;
            try
            {
                UI(() => Post(new { type = "mcp-call", call, name, args = argsJson, mode = McpMode }));
                var done = await Task.WhenAny(tcs.Task, Task.Delay(TimeSpan.FromSeconds(90)));
                if (done != tcs.Task) return "{\"content\":[{\"type\":\"text\",\"text\":\"O ZL Cut não respondeu a tempo.\"}],\"isError\":true}";
                return tcs.Task.Result;
            }
            finally { McpWait.TryRemove(call, out _); }
        }

        static async Task McpHandle(HttpListenerContext c)
        {
            try
            {
                var rq = c.Request;
                // só este computador, sem navegador: o Origin só existe em requisições vindas de páginas da web
                if (!string.IsNullOrEmpty(rq.Headers["Origin"])) { McpReply(c, 403, "{\"error\":\"origin\"}"); return; }
                var host = (rq.Headers["Host"] ?? "").ToLowerInvariant();
                if (host != $"127.0.0.1:{McpPort}" && host != $"localhost:{McpPort}") { McpReply(c, 403, "{\"error\":\"host\"}"); return; }
                if (rq.Url.AbsolutePath != "/mcp") { McpReply(c, 404, "{\"error\":\"not found\"}"); return; }
                var auth = rq.Headers["Authorization"] ?? "";
                var want = "Bearer " + McpToken();
                if (!CryptographicOperations.FixedTimeEquals(Encoding.UTF8.GetBytes(auth), Encoding.UTF8.GetBytes(want))) { McpReply(c, 401, "{\"error\":\"unauthorized\"}"); return; }
                if (rq.HttpMethod == "DELETE") { McpReply(c, 200); return; }
                if (rq.HttpMethod != "POST") { c.Response.Headers["Allow"] = "POST"; McpReply(c, 405, "{\"error\":\"method\"}"); return; }
                if (rq.ContentLength64 > 2_000_000) { McpReply(c, 413, "{\"error\":\"too large\"}"); return; }
                string body;
                using (var sr = new StreamReader(rq.InputStream, Encoding.UTF8)) body = await sr.ReadToEndAsync();
                JsonDocument doc;
                try { doc = JsonDocument.Parse(body); } catch { McpReply(c, 400, McpErrJson(null, -32700, "JSON inválido")); return; }
                using (doc)
                {
                    var root = doc.RootElement;
                    if (root.ValueKind == JsonValueKind.Array)
                    {
                        var outs = new System.Collections.Generic.List<string>();
                        foreach (var it in root.EnumerateArray()) { var o = await McpOne(it); if (o != null) outs.Add(o); }
                        if (outs.Count == 0) McpReply(c, 202); else McpReply(c, 200, "[" + string.Join(",", outs) + "]");
                    }
                    else
                    {
                        var o = await McpOne(root);
                        if (o == null) McpReply(c, 202); else McpReply(c, 200, o);
                    }
                }
            }
            catch { McpReply(c, 500, "{\"error\":\"internal\"}"); }
        }

        static readonly string[] McpVers = { "2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05" };
        static async Task<string> McpOne(JsonElement m)
        {
            JsonElement? id = m.TryGetProperty("id", out var i) ? i.Clone() : (JsonElement?)null;
            var method = Str(m, "method");
            if (id == null) return null; // notificações não têm resposta
            string Ok(object result) => JsonSerializer.Serialize(new { jsonrpc = "2.0", id = id.Value, result });
            switch (method)
            {
                case "initialize":
                    {
                        var pv = m.TryGetProperty("params", out var p) ? Str(p, "protocolVersion") : "";
                        if (!McpVers.Contains(pv)) pv = McpVers[1];
                        var ver = typeof(Program).Assembly.GetName().Version;
                        return Ok(new
                        {
                            protocolVersion = pv,
                            capabilities = new { tools = new { listChanged = false } },
                            serverInfo = new { name = "zlcut", title = "ZL Cut", version = ver == null ? "2" : ver.ToString(3) },
                            instructions = "ZL Cut é um editor de vídeo. Use get_project para ver a linha do tempo e get_frame para ver o preview. Tempos em segundos."
                        });
                    }
                case "ping": return Ok(new { });
                case "tools/list":
                    {
                        var res = await McpRelay("__list", "{}");
                        try { using var d = JsonDocument.Parse(res); return JsonSerializer.Serialize(new { jsonrpc = "2.0", id = id.Value, result = d.RootElement }); }
                        catch { return McpErrJson(id, -32603, "Falha ao listar as ferramentas"); }
                    }
                case "tools/call":
                    {
                        if (!m.TryGetProperty("params", out var p) || !p.TryGetProperty("name", out var nm) || nm.ValueKind != JsonValueKind.String) return McpErrJson(id, -32602, "Faltou o nome da ferramenta");
                        var args = p.TryGetProperty("arguments", out var a) ? a.GetRawText() : "{}";
                        var res = await McpRelay(nm.GetString(), args);
                        try { using var d = JsonDocument.Parse(res); return JsonSerializer.Serialize(new { jsonrpc = "2.0", id = id.Value, result = d.RootElement }); }
                        catch { return McpErrJson(id, -32603, "Resposta inválida do editor"); }
                    }
                default: return McpErrJson(id, -32601, "Método não suportado: " + method);
            }
        }

        // mensagens vindas do editor (JS)
        static void McpMsg(string type, JsonElement r, string id)
        {
            switch (type)
            {
                case "mcp-set": McpStart(Str(r, "mode")); Post(new { type = "mcp-state", id, on = McpL != null && McpL.IsListening, mode = McpMode, port = McpPort, token = McpToken(), exe = Environment.ProcessPath, error = McpErr }); break;
                case "mcp-info": Post(new { type = "mcp-state", id, on = McpL != null && McpL.IsListening, mode = McpMode, port = McpPort, token = McpToken(), exe = Environment.ProcessPath, error = McpErr }); break;
                case "mcp-regen": { var was = new[] { "claude", "codex", "antigravity" }.Where(AiConnected).ToList(); McpToken(true); Task.Run(() => { foreach (var a in was) try { AiConnect(a, true); } catch { } }); } Post(new { type = "mcp-state", id, on = McpL != null && McpL.IsListening, mode = McpMode, port = McpPort, token = McpToken(), exe = Environment.ProcessPath, error = McpErr }); break;
                case "mcp-result": if (McpWait.TryGetValue(Str(r, "call"), out var w)) w.TrySetResult(Str(r, "json")); break;
                case "mcp-register-media":
                    {
                        var path = Str(r, "path");
                        if (string.IsNullOrWhiteSpace(path) || !File.Exists(path)) { Post(new { type = "mcp-media", id, ok = false, error = "Arquivo não encontrado." }); break; }
                        var full = Path.GetFullPath(path);
                        var mid = Guid.NewGuid().ToString("N").Substring(0, 12);
                        Media[mid] = full; AudioProxy(mid, full);
                        Post(new { type = "mcp-media", id, ok = true, mid, name = Path.GetFileName(full), path = full, size = new FileInfo(full).Length });
                        break;
                    }
            }
        }
    }
}
