using System;
using System.Net.Http;
using System.Text.Json;
using System.Threading.Tasks;

namespace EditorVideo
{
    // procura versão nova: só avisa. Nada é baixado nem instalado por aqui, e nenhum dado do usuário é enviado.
    public static partial class Program
    {
        // onde saem as versões novas
        const string UpdateRepo = "1bytelabs/zl-cut";

        static void UpdateMsg(string id)
        {
            if (UpdateRepo.Length == 0) { Post(new { type = "update", id, configured = false }); return; }
            Task.Run(async () =>
            {
                try
                {
                    using var http = new HttpClient { Timeout = TimeSpan.FromSeconds(12) };
                    http.DefaultRequestHeaders.UserAgent.ParseAdd("ZLCut");
                    var json = await http.GetStringAsync("https://api.github.com/repos/" + UpdateRepo + "/releases/latest");
                    using var d = JsonDocument.Parse(json);
                    var tag = d.RootElement.GetProperty("tag_name").GetString() ?? "";
                    var notes = d.RootElement.TryGetProperty("body", out var b) ? b.GetString() ?? "" : "";
                    var url = "https://github.com/" + UpdateRepo + "/releases/latest";
                    UI(() => Post(new { type = "update", id, configured = true, version = tag.TrimStart('v', 'V'), notes, url }));
                }
                catch (Exception ex) { UI(() => Post(new { type = "update", id, configured = true, error = ex.Message })); }
            });
        }
    }
}
