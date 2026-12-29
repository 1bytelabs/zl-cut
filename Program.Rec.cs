using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Runtime.InteropServices;
using System.Text.Json;
using System.Threading.Tasks;
using System.Windows;
using System.Windows.Interop;

namespace EditorVideo
{
    // gravação de tela, webcam e microfone: a página grava e manda os pedaços; aqui eles vão para o disco
    public static partial class Program
    {
        sealed class RecFile { public FileStream Fs; public string Tmp, Base; }
        static readonly Dictionary<string, RecFile> RecFiles = new();
        static bool RecHooked, RecMinimized;

        [DllImport("user32.dll")] static extern bool RegisterHotKey(IntPtr h, int id, uint mods, uint vk);
        [DllImport("user32.dll")] static extern bool UnregisterHotKey(IntPtr h, int id);

        static IntPtr RecHook(IntPtr h, int msg, IntPtr w, IntPtr l, ref bool handled)
        {
            if (msg == 0x0312 && (w.ToInt32() == 0x5A01 || w.ToInt32() == 0x5A02))
            {
                Post(new { type = "rec-key", key = w.ToInt32() == 0x5A01 ? "pause" : "stop" });
                handled = true;
            }
            return IntPtr.Zero;
        }

        /* contorno em volta do que está sendo gravado: 4 faixas finas, fora da captura */
        [DllImport("user32.dll")] static extern bool SetWindowDisplayAffinity(IntPtr h, uint a);
        [DllImport("user32.dll")] static extern int GetWindowLong(IntPtr h, int i);
        [DllImport("user32.dll")] static extern int SetWindowLong(IntPtr h, int i, int v);
        [DllImport("user32.dll")] static extern bool IsWindow(IntPtr h);
        [DllImport("user32.dll")] static extern bool IsIconic(IntPtr h);
        [DllImport("dwmapi.dll")] static extern int DwmGetWindowAttribute(IntPtr h, int a, out RecRect r, int size);
        [StructLayout(LayoutKind.Sequential)] struct RecRect { public int L, T, R, B; }
        [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
        struct RecDisplay
        {
            public int cb;
            [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 32)] public string Name;
            [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 128)] public string Text;
            public int Flags;
            [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 128)] public string Id;
            [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 128)] public string Key;
        }
        [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern bool EnumDisplayDevicesW(string dev, uint i, ref RecDisplay d, uint flags);
        static Window[] RecEdges;
        static System.Windows.Threading.DispatcherTimer RecEdgeTimer;

        static void RecBorderOff()
        {
            RecEdgeTimer?.Stop(); RecEdgeTimer = null;
            if (RecEdges != null) foreach (var w in RecEdges) try { w.Close(); } catch { }
            RecEdges = null;
        }

        static void RecBorder(JsonElement r)
        {
            var state = Str(r, "state");
            if (state == "off") { RecBorderOff(); return; }
            var color = state == "paused" ? System.Windows.Media.Color.FromRgb(0xF2, 0xC9, 0x4C) : System.Windows.Media.Color.FromRgb(0xE5, 0x38, 0x4B);
            var brush = new System.Windows.Media.SolidColorBrush(color);
            if (RecEdges != null) { foreach (var w in RecEdges) w.Background = brush; return; }
            var label = Str(r, "label", ""); var parts = label.Split(':');
            IntPtr hwnd = IntPtr.Zero; int screen = -1;
            if (parts.Length >= 2 && parts[0] == "window" && long.TryParse(parts[1], out var h)) hwnd = new IntPtr(h);
            else if (parts.Length >= 2 && parts[0] == "screen" && int.TryParse(parts[1], out var s)) screen = s;
            int gw = r.TryGetProperty("w", out var vw) ? vw.GetInt32() : 0, gh = r.TryGetProperty("h", out var vh) ? vh.GetInt32() : 0;
            var mons = ListMonitors().ToList();
            Func<RecRect?> where = () =>
            {
                if (hwnd != IntPtr.Zero)
                {
                    if (!IsWindow(hwnd) || IsIconic(hwnd) || DwmGetWindowAttribute(hwnd, 9, out var rc, 16) != 0) return null;
                    return rc;
                }
                if (mons.Count == 0) return null;
                var same = mons.Where(m => m.w == gw && m.h == gh).ToList();
                // o número da tela capturada é a posição do adaptador de vídeo no Windows
                var dd = new RecDisplay(); dd.cb = Marshal.SizeOf<RecDisplay>();
                var byId = screen >= 0 && EnumDisplayDevicesW(null, (uint)screen, ref dd, 0) ? mons.FirstOrDefault(m => m.dev == dd.Name) : null;
                var mon = byId ?? (same.Count > 0 ? same[0] : mons.FirstOrDefault(m => m.primary) ?? mons[0]);
                return new RecRect { L = mon.x, T = mon.y, R = mon.x + mon.w, B = mon.y + mon.h };
            };
            RecEdges = new Window[4];
            for (int i = 0; i < 4; i++)
            {
                var w = new Window { WindowStyle = WindowStyle.None, ResizeMode = ResizeMode.NoResize, ShowInTaskbar = false, Topmost = true, ShowActivated = false, Background = brush, Left = -32000, Top = -32000, Width = 1, Height = 1 };
                var hw = new WindowInteropHelper(w).EnsureHandle();
                SetWindowLong(hw, -20, GetWindowLong(hw, -20) | 0x08000000 | 0x80 | 0x20);   // não rouba o foco, fora do Alt+Tab
                SetWindowDisplayAffinity(hw, 0x11);                                          // não aparece na gravação
                w.Show(); RecEdges[i] = w;
            }
            Action put = () =>
            {
                if (RecEdges == null) return;
                var o = where();
                const int t = 4;
                for (int i = 0; i < 4; i++)
                {
                    var hw = new WindowInteropHelper(RecEdges[i]).Handle;
                    if (o is not RecRect c) { SetWindowPos(hw, new IntPtr(-1), -32000, -32000, 1, 1, 0x10); continue; }
                    int x = i == 3 ? c.R - t : c.L, y = i == 1 ? c.B - t : c.T, cx = i < 2 ? c.R - c.L : t, cy = i < 2 ? t : c.B - c.T;
                    SetWindowPos(hw, new IntPtr(-1), x, y, cx, cy, 0x10);
                }
            };
            put();
            RecEdgeTimer = new System.Windows.Threading.DispatcherTimer { Interval = TimeSpan.FromMilliseconds(200) };
            RecEdgeTimer.Tick += (_, __) => put();
            RecEdgeTimer.Start();
        }

        static void RecMsg(string type, JsonElement r, string id)
        {
            switch (type)
            {
                case "rec-open":
                    {
                        try
                        {
                            var dir = Path.Combine(ProjDir(), "Gravacoes"); Directory.CreateDirectory(dir);
                            var name = string.Join("_", Str(r, "name", "Gravacao").Split(Path.GetInvalidFileNameChars()));
                            var bas = Path.Combine(dir, name); var n = 1;
                            while (File.Exists(bas + ".mp4") || File.Exists(bas + ".m4a") || File.Exists(bas + ".webm")) bas = Path.Combine(dir, name + " (" + (++n) + ")");
                            var f = new RecFile { Base = bas, Tmp = bas + ".webm" };
                            f.Fs = new FileStream(f.Tmp, FileMode.Create, FileAccess.Write, FileShare.Read);
                            RecFiles[id] = f;
                            Post(new { type = "rec-opened", id, ok = true });
                        }
                        catch (Exception ex) { Post(new { type = "rec-opened", id, ok = false, error = ex.Message }); }
                        break;
                    }
                case "rec-chunk":
                    {
                        if (RecFiles.TryGetValue(Str(r, "rid"), out var f) && f.Fs != null)
                        {
                            try { var b = Convert.FromBase64String(Str(r, "data")); f.Fs.Write(b, 0, b.Length); f.Fs.Flush(); }
                            catch (Exception ex) { Post(new { type = "rec-key", key = "error", error = ex.Message }); }
                        }
                        break;
                    }
                case "rec-close":
                    {
                        if (!RecFiles.TryGetValue(Str(r, "rid"), out var f)) { Post(new { type = "rec-done", id, error = "arquivo não encontrado" }); break; }
                        RecFiles.Remove(Str(r, "rid"));
                        try { f.Fs.Dispose(); } catch { }
                        bool video = r.TryGetProperty("video", out var v) && v.ValueKind == JsonValueKind.True;
                        bool h264 = r.TryGetProperty("h264", out var h) && h.ValueKind == JsonValueKind.True;
                        Task.Run(() =>
                        {
                            // reempacota para o arquivo ter duração e permitir avançar e voltar; a imagem em H.264 não é recodificada
                            var outp = f.Base + (video ? ".mp4" : ".m4a");
                            var psi = new ProcessStartInfo(ExportEngine.FfmpegPath) { UseShellExecute = false, CreateNoWindow = true, RedirectStandardError = true };
                            void A(params string[] a) { foreach (var x in a) psi.ArgumentList.Add(x); }
                            A("-hide_banner", "-loglevel", "error", "-y", "-i", f.Tmp);
                            if (!video) A("-vn");
                            else if (h264) A("-c:v", "copy");
                            else A("-vf", "pad=ceil(iw/2)*2:ceil(ih/2)*2", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p");
                            A("-c:a", "aac", "-ac", "2", "-b:a", "160k", "-movflags", "+faststart", outp);   // 192k em voz mono trava o codificador AAC
                            string err = null;
                            try
                            {
                                using var p = Process.Start(psi);
                                var log = p.StandardError.ReadToEndAsync();
                                if (!p.WaitForExit(30 * 60 * 1000)) { p.Kill(); p.WaitForExit(); }
                                err = log.Result;
                                if (p.ExitCode != 0 || !File.Exists(outp)) outp = null;
                            }
                            catch (Exception ex) { err = ex.Message; outp = null; }
                            if (outp != null) try { File.Delete(f.Tmp); } catch { }
                            var use = outp ?? f.Tmp;   // se a conversão falhar, a gravação original continua guardada
                            UI(() =>
                            {
                                try
                                {
                                    var mid = Guid.NewGuid().ToString("N").Substring(0, 12); Media[mid] = use; AudioProxy(mid, use);
                                    Post(new { type = "rec-done", id, path = use, mid, name = Path.GetFileName(use), size = new FileInfo(use).Length, warn = outp == null ? err : null });
                                }
                                catch (Exception ex) { Post(new { type = "rec-done", id, error = ex.Message }); }
                            });
                        });
                        break;
                    }
                case "rec-arm":
                    {
                        var h = new WindowInteropHelper(MainWin).Handle;
                        if (!RecHooked) { HwndSource.FromHwnd(h)?.AddHook(RecHook); RecHooked = true; }
                        var a = RegisterHotKey(h, 0x5A01, 0x4006, 0x78);   // Ctrl+Shift+F9
                        var b = RegisterHotKey(h, 0x5A02, 0x4006, 0x79);   // Ctrl+Shift+F10
                        RecMinimized = r.TryGetProperty("minimize", out var m) && m.ValueKind == JsonValueKind.True;
                        if (RecMinimized) MainWin.WindowState = WindowState.Minimized;
                        Post(new { type = "rec-armed", id, keys = a && b });
                        break;
                    }
                case "rec-border": RecBorder(r); break;
                case "rec-disarm":
                    {
                        var h = new WindowInteropHelper(MainWin).Handle;
                        UnregisterHotKey(h, 0x5A01); UnregisterHotKey(h, 0x5A02);
                        if (RecMinimized) { RecMinimized = false; MainWin.WindowState = WindowState.Normal; MainWin.Activate(); }
                        break;
                    }
            }
        }
    }
}
