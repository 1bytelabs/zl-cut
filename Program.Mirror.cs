using System;
using System.Collections.Generic;
using System.Linq;
using System.Runtime.InteropServices;
using System.Text.Json;
using System.Windows;
using System.Windows.Interop;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.Wpf;

namespace EditorVideo
{
    public static partial class Program
    {
        // Preview em outro monitor: uma janela sem borda, em tela cheia no monitor escolhido, mostra a imagem do reprodutor.
        [StructLayout(LayoutKind.Sequential)] struct MonRect { public int L, T, R, B; }
        [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
        struct MonInfoEx { public int cbSize; public MonRect rcMonitor; public MonRect rcWork; public uint dwFlags; [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 32)] public string szDevice; }
        delegate bool MonEnumProc(IntPtr hMon, IntPtr hdc, ref MonRect r, IntPtr data);
        [DllImport("user32.dll")] static extern bool EnumDisplayMonitors(IntPtr hdc, IntPtr clip, MonEnumProc cb, IntPtr data);
        [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern bool GetMonitorInfo(IntPtr h, ref MonInfoEx mi);
        [DllImport("user32.dll")] static extern IntPtr MonitorFromWindow(IntPtr hwnd, uint flags);
        [DllImport("user32.dll")] static extern bool SetWindowPos(IntPtr h, IntPtr after, int x, int y, int cx, int cy, uint flags);
        [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h, out MonRect r);

        class MonItem { public string dev; public int n; public int x, y, w, h; public bool primary, cur; }
        static CoreWebView2Environment WvEnv;
        static Window MirWin; static WebView2 MirWeb; static string MirDev = "";
        static string MirStat = "";

        static List<MonItem> ListMonitors()
        {
            var res = new List<MonItem>();
            IntPtr curMon = IntPtr.Zero;
            try { if (MainWin != null) curMon = MonitorFromWindow(new WindowInteropHelper(MainWin).Handle, 2); } catch { }
            EnumDisplayMonitors(IntPtr.Zero, IntPtr.Zero, (IntPtr hm, IntPtr hdc, ref MonRect r, IntPtr d) =>
            {
                var mi = new MonInfoEx { cbSize = Marshal.SizeOf<MonInfoEx>() };
                if (GetMonitorInfo(hm, ref mi))
                {
                    var dev = mi.szDevice ?? "";
                    var digits = new string(dev.Where(char.IsDigit).ToArray());
                    res.Add(new MonItem
                    {
                        dev = dev, n = int.TryParse(digits, out var nn) ? nn : res.Count + 1,
                        x = mi.rcMonitor.L, y = mi.rcMonitor.T, w = mi.rcMonitor.R - mi.rcMonitor.L, h = mi.rcMonitor.B - mi.rcMonitor.T,
                        primary = (mi.dwFlags & 1) != 0, cur = hm == curMon
                    });
                }
                return true;
            }, IntPtr.Zero);
            return res.OrderBy(m => m.n).ToList();
        }

        static void MirrorState(bool open) => Post(new { type = "mirror-state", open, dev = MirDev });

        static void MirrorCloseNow()
        {
            try { var w = MirWin; MirWin = null; if (w != null) w.Close(); } catch { }
        }

        static void MirrorOpen(string dev)
        {
            Application.Current.Dispatcher.BeginInvoke(new Action(async () =>
            {
                try
                {
                    MirrorCloseNow();
                    var mon = ListMonitors().FirstOrDefault(m => m.dev == dev);
                    if (mon == null || WvEnv == null) { MirDev = ""; MirrorState(false); return; }
                    var web = new WebView2 { DefaultBackgroundColor = System.Drawing.Color.Black };
                    var win = new Window
                    {
                        Title = "ZL Cut", WindowStyle = WindowStyle.None, ResizeMode = ResizeMode.NoResize, ShowInTaskbar = false, Topmost = true,
                        Background = System.Windows.Media.Brushes.Black, Content = web, WindowStartupLocation = WindowStartupLocation.Manual,
                        Left = mon.x, Top = mon.y, Width = 640, Height = 360
                    };
                    MirWin = win; MirWeb = web; MirDev = dev;
                    var hwnd = IntPtr.Zero;
                    Action place = () => { if (hwnd != IntPtr.Zero) SetWindowPos(hwnd, new IntPtr(-1), mon.x, mon.y, mon.w, mon.h, 0x0040 | 0x0020); };
                    win.Closed += (_, __) =>
                    {
                        try { web.Dispose(); } catch { }
                        if (MirWin == win) { MirWin = null; MirWeb = null; }
                        MirDev = ""; try { MirrorState(false); } catch { }
                    };
                    win.Show();
                    hwnd = new WindowInteropHelper(win).Handle; place();
                    await web.EnsureCoreWebView2Async(WvEnv);
                    var core = web.CoreWebView2;
                    core.Settings.AreDevToolsEnabled = false; core.Settings.AreDefaultContextMenusEnabled = false;
                    core.Settings.IsZoomControlEnabled = false; core.Settings.IsStatusBarEnabled = false;
                    core.Settings.AreBrowserAcceleratorKeysEnabled = false;
                    core.SetVirtualHostNameToFolderMapping("editor.local", System.IO.Path.Combine(AppContext.BaseDirectory, "www"), CoreWebView2HostResourceAccessKind.Allow);
                    core.WebMessageReceived += (_, m) =>
                    {
                        try
                        {
                            using var d = JsonDocument.Parse(m.WebMessageAsJson); var t = Str(d.RootElement, "type");
                            if (t == "mirror-close") { MirrorCloseNow(); }
                            else if (t == "mirror-stat") { MirStat = m.WebMessageAsJson; Post(JsonSerializer.Deserialize<object>(m.WebMessageAsJson)); }
                        }
                        catch { }
                    };
                    core.NavigationCompleted += (_, __) => { place(); try { win.Activate(); web.Focus(); } catch { } };
                    core.Navigate("https://editor.local/mirror.html");
                    MirrorState(true);
                }
                catch (Exception ex) { MirDev = ""; Post(new { type = "error", text = ex.Message }); MirrorState(false); }
            }));
        }

        static void MirrorHandle(string t, JsonElement r, string id)
        {
            switch (t)
            {
                case "monitors":
                    Post(new { type = "monitors", id, items = ListMonitors().Select(m => new { m.dev, m.n, m.x, m.y, m.w, m.h, m.primary, m.cur }).ToList(), active = MirWin != null ? MirDev : "" });
                    break;
                case "mirror-open": MirrorOpen(Str(r, "dev")); break;
                case "mirror-close": Application.Current.Dispatcher.BeginInvoke(new Action(MirrorCloseNow)); break;
            }
        }
    }
}
