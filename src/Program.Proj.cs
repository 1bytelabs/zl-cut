using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace EditorVideo
{
    public static partial class Program
    {
        // ---------- pasta dos projetos escolhida pelo usuário (ex.: dentro do Google Drive) ----------
        static string ProjDirFile => Path.Combine(DataDir, "projdir.txt");
        static string ProjDirDefault()
        {
            var d = Path.Combine(DataDir, "projects");
            try { Directory.CreateDirectory(d); } catch { }
            return d;
        }
        // devolve a pasta em uso, se é personalizada e se a personalizada está indisponível (ex.: Drive ainda não montado)
        static string ProjDir(out bool custom, out bool missing)
        {
            custom = false; missing = false;
            try
            {
                if (File.Exists(ProjDirFile))
                {
                    var p = File.ReadAllText(ProjDirFile).Trim();
                    if (p.Length > 0)
                    {
                        custom = true;
                        try { Directory.CreateDirectory(p); } catch { }
                        if (Directory.Exists(p)) return p;
                        missing = true;
                    }
                }
            }
            catch { }
            return ProjDirDefault();
        }
        static string ProjDir() => ProjDir(out _, out _);

        static void ProjMsg(string type, JsonElement r, string id)
        {
            switch (type)
            {
                case "proj-dir":
                    {
                        var p = ProjDir(out var custom, out var missing);
                        Post(new { type = "projdir", id, path = p, custom, missing });
                        break;
                    }
                case "proj-dir-set":
                    {
                        var np = Str(r, "path");
                        string err = null; var ok = false;
                        try
                        {
                            if (string.IsNullOrWhiteSpace(np)) { try { File.Delete(ProjDirFile); } catch { } ok = true; }
                            else
                            {
                                np = Path.GetFullPath(np);
                                Directory.CreateDirectory(np);
                                var probe = Path.Combine(np, ".zlcut-teste");
                                File.WriteAllText(probe, "ok"); File.Delete(probe);
                                Directory.CreateDirectory(DataDir);
                                File.WriteAllText(ProjDirFile, np);
                                ok = true;
                            }
                        }
                        catch (Exception ex) { err = ex.Message; }
                        Post(new { type = "projdirset", id, ok, error = err, path = ProjDir() });
                        break;
                    }
                case "dir-resolve":
                    {
                        // pasta guardada no projeto: se sumiu (letra do disco mudou), procura o mesmo caminho nas outras unidades
                        string found = null;
                        try
                        {
                            var p = Str(r, "path");
                            if (Directory.Exists(p)) found = p;
                            else if (p != null && p.Length > 3 && p[1] == ':')
                                foreach (var d in DriveInfo.GetDrives())
                                {
                                    try { var c = Path.Combine(d.Name, p.Substring(3)); if (d.IsReady && Directory.Exists(c)) { found = c; break; } } catch { }
                                }
                        }
                        catch { }
                        Post(new { type = "dirresolved", id, path = found });
                        break;
                    }
                case "proj-scan":
                    {
                        var list = new List<object>();
                        try
                        {
                            foreach (var f in Directory.EnumerateFiles(ProjDir(), "*.zlcut"))
                                list.Add(new { name = Path.GetFileName(f), mtime = new DateTimeOffset(File.GetLastWriteTimeUtc(f)).ToUnixTimeMilliseconds() });
                        }
                        catch { }
                        Post(new { type = "projscan", id, files = list });
                        break;
                    }
                case "proj-move":
                    {
                        // copia os projetos (e o índice) da pasta antiga para a nova; não apaga nada na antiga
                        int n = 0; string err = null;
                        try
                        {
                            var from = Str(r, "from"); var to = Str(r, "to");
                            if (Directory.Exists(from) && !string.IsNullOrEmpty(to))
                            {
                                Directory.CreateDirectory(to);
                                if (!string.Equals(Path.GetFullPath(from).TrimEnd('\\'), Path.GetFullPath(to).TrimEnd('\\'), StringComparison.OrdinalIgnoreCase))
                                    foreach (var f in Directory.EnumerateFiles(from))
                                    {
                                        var ext = Path.GetExtension(f).ToLowerInvariant();
                                        if (ext != ".zlcut" && !f.EndsWith("index.json", StringComparison.OrdinalIgnoreCase)) continue;
                                        var dst = Path.Combine(to, Path.GetFileName(f));
                                        if (File.Exists(dst)) continue;
                                        File.Copy(f, dst); n++;
                                    }
                            }
                        }
                        catch (Exception ex) { err = ex.Message; }
                        Post(new { type = "projmoved", id, n, error = err });
                        break;
                    }
            }
        }

        // ---------- reencontra mídias quando a letra da unidade ou a pasta mudou ----------
        static string ResolveMedia(string p, string search)
        {
            if (string.IsNullOrEmpty(p)) return null;
            try
            {
                if (File.Exists(p)) return p;
                var name = Path.GetFileName(p);
                var root = Path.GetPathRoot(p);
                string tail = null;
                if (!string.IsNullOrEmpty(root) && root.Length >= 2 && root[1] == ':') tail = p.Substring(root.Length);
                if (tail != null)
                {
                    var drives = new List<string>();
                    foreach (var d in DriveInfo.GetDrives()) { try { if (d.IsReady) drives.Add(d.Name); } catch { } }
                    // 1) mesmo caminho, outra letra de unidade
                    foreach (var d in drives) { var c = Path.Combine(d, tail); if (File.Exists(c)) return c; }
                    // 2) perfil de usuário diferente (C:\Users\Antigo\... -> perfil atual)
                    var m = Regex.Match(p, @"^[A-Za-z]:\\Users\\[^\\]+\\(.*)$", RegexOptions.IgnoreCase);
                    if (m.Success)
                    {
                        var c = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile), m.Groups[1].Value);
                        if (File.Exists(c)) return c;
                    }
                    // 3) a pasta raiz do Drive pode ter outro nome ("Meu Drive" x "My Drive"): tenta cada pasta de primeiro nível
                    var parts = tail.Split(new[] { '\\', '/' }, StringSplitOptions.RemoveEmptyEntries);
                    for (int k = 1; k < parts.Length; k++)
                    {
                        var sub = string.Join("\\", parts, k, parts.Length - k);
                        foreach (var d in drives)
                        {
                            try
                            {
                                var c0 = Path.Combine(d, sub); if (File.Exists(c0)) return c0;
                                foreach (var top in Directory.EnumerateDirectories(d).Take(80))
                                {
                                    var c1 = Path.Combine(top, sub); if (File.Exists(c1)) return c1;
                                }
                            }
                            catch { }
                        }
                    }
                }
                // 4) pasta indicada pelo usuário: procura pelo nome do arquivo
                if (!string.IsNullOrEmpty(search) && Directory.Exists(search) && !string.IsNullOrEmpty(name))
                {
                    try
                    {
                        var opt = new EnumerationOptions { RecurseSubdirectories = true, IgnoreInaccessible = true, MaxRecursionDepth = 8 };
                        foreach (var f in Directory.EnumerateFiles(search, name, opt)) return f;
                    }
                    catch { }
                }
            }
            catch { }
            return null;
        }
    }
}
