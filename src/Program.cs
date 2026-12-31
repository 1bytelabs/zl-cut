using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using System.Net.Http;
using System.Threading.Tasks;
using System.Windows;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.Wpf;
using Microsoft.Win32;

namespace EditorVideo
{
    // Janela somente-leitura sobre um trecho de um stream (para respostas HTTP Range).
    class SubStream : Stream
    {
        readonly Stream s; long left;
        public SubStream(Stream s, long start, long len) { this.s = s; s.Seek(start, SeekOrigin.Begin); left = len; }
        public override bool CanRead => true; public override bool CanSeek => false; public override bool CanWrite => false;
        public override long Length => left; public override long Position { get => 0; set { } }
        public override void Flush() { }
        public override int Read(byte[] b, int o, int c) { if (left <= 0) return 0; int n = s.Read(b, o, (int)Math.Min(c, left)); left -= n; return n; }
        public override long Seek(long o, SeekOrigin so) => throw new NotSupportedException();
        public override void SetLength(long v) => throw new NotSupportedException();
        public override void Write(byte[] b, int o, int c) => throw new NotSupportedException();
        protected override void Dispose(bool d) { if (d) s.Dispose(); base.Dispose(d); }
    }

    public static partial class Program
    {
        // idioma inicial: o escolhido no instalador (lang.txt) ou o do Windows (pt/es; qualquer outro vira inglês)
        static string StartLang()
        {
            try
            {
                var f = Path.Combine(DataDir, "lang.txt");
                if (File.Exists(f)) { var v = File.ReadAllText(f).Trim().ToLowerInvariant(); if (v is "pt" or "en" or "es") return v; }
            }
            catch { }
            var two = CultureInfo.CurrentUICulture.TwoLetterISOLanguageName.ToLowerInvariant();
            return two is "pt" or "es" ? two : "en";
        }
        [System.Runtime.InteropServices.DllImport("dwmapi.dll")] static extern int DwmSetWindowAttribute(IntPtr hwnd, int attr, ref int val, int size);
        static bool SystemDark()
        {
            try { return Registry.GetValue(@"HKEY_CURRENT_USER\Software\Microsoft\Windows\CurrentVersion\Themes\Personalize", "AppsUseLightTheme", 1) is int v && v == 0; }
            catch { return true; }
        }
        static int Rgb(string hex, int dflt)
        {
            try { hex = hex.TrimStart('#'); if (hex.Length == 6) return Convert.ToInt32(hex, 16); } catch { }
            return dflt;
        }
        // barra de título e fundo da janela acompanham o tema do programa (Windows 10/11)
        static void ApplyChrome(Window w, bool dark, int bg, int tx)
        {
            try
            {
                w.Background = new System.Windows.Media.SolidColorBrush(System.Windows.Media.Color.FromRgb((byte)(bg >> 16), (byte)(bg >> 8), (byte)bg));
                var h = new System.Windows.Interop.WindowInteropHelper(w).EnsureHandle();
                int d = dark ? 1 : 0;
                if (DwmSetWindowAttribute(h, 20, ref d, 4) != 0) DwmSetWindowAttribute(h, 19, ref d, 4);
                int cap = ((bg & 0xFF) << 16) | (bg & 0xFF00) | ((bg >> 16) & 0xFF);   // COLORREF = 0x00BBGGRR
                int txt = ((tx & 0xFF) << 16) | (tx & 0xFF00) | ((tx >> 16) & 0xFF);
                DwmSetWindowAttribute(h, 35, ref cap, 4);   // cor da barra de título (Windows 11)
                DwmSetWindowAttribute(h, 36, ref txt, 4);   // cor do texto da barra
            }
            catch { }
        }
        static string UiLang = "pt";
        static string T(string pt) => UiLang == "pt" ? pt : (UiLang == "es" ? TEs : TEn).GetValueOrDefault(pt, pt);
        static readonly Dictionary<string, string> TEn = new() { ["Salvar"] = "Save", ["Abrir"] = "Open", ["Arquivo"] = "File", ["Importar mídia"] = "Import media", ["Mídia"] = "Media", ["Todos os arquivos"] = "All files", ["Todos"] = "All", ["Escolher pasta"] = "Choose folder" };
        static readonly Dictionary<string, string> TEs = new() { ["Salvar"] = "Guardar", ["Abrir"] = "Abrir", ["Arquivo"] = "Archivo", ["Importar mídia"] = "Importar medios", ["Mídia"] = "Medios", ["Todos os arquivos"] = "Todos los archivos", ["Todos"] = "Todos", ["Escolher pasta"] = "Elegir carpeta" };
        static readonly string[] AllowedHosts = { "1bytelabs.com.br", "www.1bytelabs.com.br", "livepix.gg" };
        internal static string DataDir => Environment.GetEnvironmentVariable("ZLCUT_DATA") is { Length: > 0 } ed ? ed : Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "EditorVideo");
        static string ModelsDir => Path.Combine(DataDir, "models");
        static string LastDirFile => Path.Combine(DataDir, "lastdir.txt");
        static readonly ConcurrentDictionary<string, string> Media = new();
        static readonly Dictionary<string, StringBuilder> Uploads = new();
        static readonly List<Process> Procs = new();
        static Process WhisperProc; static volatile bool TxCancelled;
        static List<string> Encoders;
        static CoreWebView2 Core; static Window MainWin; static volatile bool AllowClose, CloseAck;

        public static void Track(Process p) { lock (Procs) Procs.Add(p); }
        static void KillAll()
        {
            lock (Procs) foreach (var p in Procs) { try { if (!p.HasExited) p.Kill(true); } catch { } }
        }

        static string[] Args;
        [STAThread]
        public static int Main(string[] args)
        {
            Args = args;
            if (args.Length >= 1 && args[0] == "--mcp-stdio") return McpStdioBridge();
            if (args.Length >= 2 && args[0] == "--export")
            {
                var spec = JsonSerializer.Deserialize<Spec>(File.ReadAllText(args[1]), new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
                var (ok, err) = ExportEngine.Run(spec, (p, s) => { });
                File.WriteAllText(args[1] + ".result.txt", (ok ? "OK" : err) + "\n" + ExportEngine.LastPlan);
                return ok ? 0 : 1;
            }
            if (args.Length >= 1 && args[0] == "--encoders")
            {
                File.WriteAllText(args.Length > 1 ? args[1] : "encoders.txt", string.Join("\n", ExportEngine.DetectEncoders()));
                return 0;
            }

            var app = new Application();
            var web = new WebView2 { AllowExternalDrop = true };
            var win = new Window { Title = "ZL Cut", Width = 1500, Height = 900, MinWidth = 1100, MinHeight = 680, Content = web, WindowStartupLocation = WindowStartupLocation.CenterScreen, Background = System.Windows.Media.Brushes.Black };
            MainWin = win;
            { bool sd = SystemDark(); ApplyChrome(win, sd, sd ? 0x0B1118 : 0xEEF1F6, sd ? 0xE6EDF3 : 0x1B2430); }
            win.Closing += (_, ev) =>
            {
                if (!AllowClose && Core != null)
                {
                    ev.Cancel = true; CloseAck = false;
                    Post(new { type = "close-request" });
                    Task.Delay(4000).ContinueWith(_ => { if (!CloseAck) UI(() => { AllowClose = true; MainWin.Close(); }); });
                    return;
                }
                MirrorCloseNow(); McpStop();
                KillAll();
            };
            app.Exit += (_, __) => KillAll();
            AppDomain.CurrentDomain.ProcessExit += (_, __) => KillAll();
            win.Loaded += async (s, e) =>
            {
                Directory.CreateDirectory(DataDir);
                var opts = new CoreWebView2EnvironmentOptions("--autoplay-policy=no-user-gesture-required --enable-gpu-rasterization --ignore-gpu-blocklist --enable-zero-copy --enable-features=CanvasOopRasterization");
                var env = await CoreWebView2Environment.CreateAsync(null, Path.Combine(DataDir, "WebView2"), opts);
                WvEnv = env;
                await web.EnsureCoreWebView2Async(env);
                var core = web.CoreWebView2; Core = core;
                core.Settings.AreDevToolsEnabled = false;
                core.Settings.AreDefaultContextMenusEnabled = false;
                core.Settings.IsZoomControlEnabled = false;
                core.Settings.IsPinchZoomEnabled = false;
                core.Settings.IsStatusBarEnabled = false;
                core.Settings.AreBrowserAcceleratorKeysEnabled = false;
                await core.AddScriptToExecuteOnDocumentCreatedAsync("window.__ZLLANG='" + StartLang() + "';");
                if (Args.Length >= 1 && Args[0].EndsWith(".zlcut", StringComparison.OrdinalIgnoreCase) && File.Exists(Args[0]))
                    await core.AddScriptToExecuteOnDocumentCreatedAsync("window.__ZLOPEN=" + JsonSerializer.Serialize(Path.GetFullPath(Args[0])) + ";");
                core.SetVirtualHostNameToFolderMapping("editor.local", Path.Combine(AppContext.BaseDirectory, "www"), CoreWebView2HostResourceAccessKind.Allow);

                // servidor de mídia local (com suporte a Range para o vídeo poder buscar quadros)
                core.AddWebResourceRequestedFilter("https://media.local/*", CoreWebView2WebResourceContext.All);
                core.WebResourceRequested += (_, ev) =>
                {
                    try { ServeMedia(env, ev); } catch { ev.Response = env.CreateWebResourceResponse(null, 500, "Error", ""); }
                };
                core.DownloadStarting += (_, d) =>
                {
                    var ext = Path.GetExtension(d.ResultFilePath);
                    var dlg = new SaveFileDialog { FileName = Path.GetFileName(d.ResultFilePath), Filter = T("Arquivo") + " (*" + ext + ")|*" + ext, DefaultExt = ext, Title = T("Salvar") };
                    if (dlg.ShowDialog() == true) { d.ResultFilePath = dlg.FileName; d.Handled = true; }
                    else d.Cancel = true;
                };
                core.WebMessageReceived += (_, m) => { try { OnMessage(m.WebMessageAsJson, m.AdditionalObjects); } catch (Exception ex) { Post(new { type = "error", text = ex.Message }); } };
                if (Args.Length >= 4 && Args[0] == "--fxtest")
                {
                    Media["selftest"] = Args[1];
                    core.NavigationCompleted += async (_, __) =>
                    {
                        string result;
                        try
                        {
                            string trf = "";
                            if (Args[3] != "comp" && Args[3] != "ffprompt" && Args[3] != "wave")
                            {
                                await Task.Run(() => RunStab("t", Args[1], 0, 4));
                                trf = Directory.GetFiles(StabDir, "*.trf").OrderByDescending(f => File.GetLastWriteTime(f)).FirstOrDefault();
                                if (trf == null) { File.WriteAllText(Path.Combine(Args[2], "selftest.txt"), "SEM TRF"); AllowClose = true; Application.Current.Shutdown(); return; }
                            }
                            var outp = Path.Combine(Args[2], "fx_out.mp4").Replace("\\", "\\\\");
                            var src = Args[1].Replace("\\", "\\\\");
                            var trfj = trf.Replace("\\", "\\\\");
                            var js = "(async()=>{try{await loadMedia([{name:'a.mp4',url:'https://media.local/selftest/a.mp4',path:'" + src + "',size:1,kind:'video'}]);"
                              + "const m=[...media.values()][0];const a=addMedia(m,2,0);a.dur=3;a.voiso=true;a.voisoAmt=1;a.stab={path:'" + trfj + "',from:0,to:4};a.stabOn=" + (Args[3] == "nostab" ? "false" : "true") + ";a.stabAmt=15;"
                              + "const b=addMedia(m,1,0);b.dur=3;b.sc=60;b.px=15;b.vol=0;" + (Args[3] == "multiply" ? "b.bm='multiply';" : "") + (Args[3] == "baseonly" ? "b.op=0;" : "") + ((Args[3] == "anim" || Args[3] == "combo" || Args[3] == "animout") ? "b.op=0;a.sc=50;a.px=0;" : "") + (Args[3] == "anim" ? "a.tin='zoom';a.tind=1;" : "") + (Args[3] == "animout" ? "a.tin='slideL';a.tind=1;a.tout='drop';a.toutd=1;a.tcb='zoomin';a.tcbs=100;" : "") + (Args[3] == "combo" ? "a.tcb='shake';a.tcbs=400;" : "") + "b.fi=0;"
                              + "const o={mode:'video',short:720,fps:30,venc:'h264_amf',rc:'crf',crf:23,kbps:12000,preset:'balanced',aenc:'aac',abr:192,gifW:480,path:'" + outp + "'};"
                              + "const spec=await buildSpec(o);window.__spec=JSON.stringify(spec.items.map(i=>({k:i.k,bm:i.bm,stab:!!i.stab,voiso:i.voiso})));const js=JSON.stringify(spec),id='exT';HOST.postMessage({type:'up-begin',id});"
                              + "for(let i=0;i<js.length;i+=400000)HOST.postMessage({type:'up-chunk',id,data:js.slice(i,i+400000)});HOST.postMessage({type:'export-run',id});"
                              + "}catch(e){window.__exportDone={ok:false,error:'JS: '+e.message}}})()";
                            if (Args[3] == "audfx")
                            {
                                js = "(async()=>{try{await loadMedia([{name:'a.mp4',url:'https://media.local/selftest/a.mp4',path:'" + src + "',size:1,kind:'video'}]);"
                                  + "const m=[...media.values()][0];const a=addMedia(m,0,0);a.in=0;a.dur=4;a.anorm=true;a.ans=true;a.ansAmt=80;a.anormAmt=100;"
                                  + "const nd=await normDbFor(a);"
                                  + "const oh=onHost;onHost=function(mm){if(mm&&mm.type==='audio-audition-result')window.__audRes=mm;return oh.apply(this,arguments)};"
                                  + "HOST.postMessage({type:'audio-audition',id:'t1',path:m.path,start:0.5,dur:3,fx:true,ans:true,ansAmt:0.8,anorm:true,anormDb:nd});"
                                  + "for(let i=0;i<300&&!window.__audRes;i++)await new Promise(r=>setTimeout(r,200));"
                                  + "const o={mode:'video',short:720,fps:30,venc:'h264_amf',rc:'crf',crf:18,kbps:12000,preset:'balanced',aenc:'aac',abr:192,gifW:480,path:'" + outp + "'};"
                                  + "const spec=await buildSpec(o);const it=spec.items.find(i=>i.k==='video');window.__spec=JSON.stringify({nd,aud:window.__audRes,anormDb:it.anormDb,has:it.hasAnormDb,ans:it.ansAmt});const js=JSON.stringify(spec),id='exT';HOST.postMessage({type:'up-begin',id});"
                                  + "for(let i=0;i<js.length;i+=400000)HOST.postMessage({type:'up-chunk',id,data:js.slice(i,i+400000)});HOST.postMessage({type:'export-run',id});"
                                  + "}catch(e){window.__exportDone={ok:false,error:'JS: '+e.message}}})()";
                            }
                            if (Args[3] == "maskanim")
                            {
                                js = "(async()=>{try{await loadMedia([{name:'a.mp4',url:'https://media.local/selftest/a.mp4',path:'" + src + "',size:1,kind:'video'}]);"
                                  + "const m=[...media.values()][0];const a=addMedia(m,0,0);a.in=0;a.dur=4;a.mk='rect';a.mx=-40;a.my=0;a.mw=20;a.mh=100;a.kf={mx:[[0,-40],[4,40]],my:[[0,0],[4,0]],mw:[[0,20],[4,20]],mh:[[0,100],[4,100]],mrot:[[0,0],[4,0]],mf:[[0,0],[4,0]]};"
                                  + "const o={mode:'video',short:720,fps:30,venc:'h264_amf',rc:'crf',crf:18,kbps:12000,preset:'balanced',aenc:'aac',abr:192,gifW:480,path:'" + outp + "'};"
                                  + "const spec=await buildSpec(o);const it=spec.items.find(i=>i.k==='video');window.__spec=JSON.stringify({seq:it.maskSeq&&it.maskSeq.length,fps:it.maskSeqFps,static:!!it.mask});const js=JSON.stringify(spec),id='exT';HOST.postMessage({type:'up-begin',id});"
                                  + "for(let i=0;i<js.length;i+=400000)HOST.postMessage({type:'up-chunk',id,data:js.slice(i,i+400000)});HOST.postMessage({type:'export-run',id});"
                                  + "}catch(e){window.__exportDone={ok:false,error:'JS: '+e.message}}})()";
                            }
                            if (Args[3] == "fxkf")
                            {
                                js = "(async()=>{try{await loadMedia([{name:'a.mp4',url:'https://media.local/selftest/a.mp4',path:'" + src + "',size:1,kind:'video'}]);"
                                  + "const m=[...media.values()][0];const a=addMedia(m,0,0);a.in=0;a.dur=4;applyFx('filter',FILTERS.find(x=>x.n==='P&B'));"
                                  + "const f=a.fxl[0];f.kf=[[0,0],[3,100]];"
                                  + "const o={mode:'video',short:720,fps:30,venc:'h264_amf',rc:'crf',crf:18,kbps:12000,preset:'balanced',aenc:'aac',abr:192,gifW:480,path:'" + outp + "'};"
                                  + "const spec=await buildSpec(o);window.__spec=JSON.stringify({n:spec.items.length,ops:spec.items.map(i=>i.ko&&i.ko.length)});const js=JSON.stringify(spec),id='exT';HOST.postMessage({type:'up-begin',id});"
                                  + "for(let i=0;i<js.length;i+=400000)HOST.postMessage({type:'up-chunk',id,data:js.slice(i,i+400000)});HOST.postMessage({type:'export-run',id});"
                                  + "}catch(e){window.__exportDone={ok:false,error:'JS: '+e.message}}})()";
                            }
                            if (Args[3] == "range")
                            {
                                js = "(async()=>{try{await loadMedia([{name:'a.mp4',url:'https://media.local/selftest/a.mp4',path:'" + src + "',size:1,kind:'video'}]);"
                                  + "const m=[...media.values()][0];const a=addMedia(m,0,0);a.in=0;a.dur=5;"
                                  + "const x=document.createElement('input');x.type='checkbox';x.id='xRange';x.checked=true;document.body.appendChild(x);window.RANGE={a:1,b:3};"
                                  + "const o={mode:'video',short:720,fps:30,venc:'h264_amf',rc:'crf',crf:18,kbps:12000,preset:'balanced',aenc:'aac',abr:192,gifW:480,path:'" + outp + "'};"
                                  + "const spec=await buildSpec(o);window.__spec=JSON.stringify({rs:spec.rangeStart,rd:spec.rangeDur,dur:spec.dur});const js=JSON.stringify(spec),id='exT';HOST.postMessage({type:'up-begin',id});"
                                  + "for(let i=0;i<js.length;i+=400000)HOST.postMessage({type:'up-chunk',id,data:js.slice(i,i+400000)});HOST.postMessage({type:'export-run',id});"
                                  + "}catch(e){window.__exportDone={ok:false,error:'JS: '+e.message}}})()";
                            }
                            if (Args[3] == "txt")
                            {
                                js = "(async()=>{try{await loadMedia([{name:'a.mp4',url:'https://media.local/selftest/a.mp4',path:'" + src + "',size:1,kind:'video'}]);"
                                  + "const m=[...media.values()][0];const a=addMedia(m,0,0);a.in=0;a.dur=3;"
                                  + "const t1=newClip({type:'text',track:trackFor('text'),start:0,dur:3,text:'Balao e brilho',size:9,bold:true,py:20,bal:'fala',color:'#111111',grad:'#E50914',ext:30,extC:'#000000',font:'Georgia',ital:true,und:true});clips.push(t1);"
                                  + "const t2=newClip({type:'text',track:trackFor('text'),start:0,dur:3,text:'Curvo animado',size:8,bold:true,py:-25,curve:60,color:'#FFE14D',outline:true,glow:'#FF2D95',ta:'type',tad:1});clips.push(t2);"
                                  + "const o={mode:'video',short:720,fps:30,venc:'h264_amf',rc:'crf',crf:18,kbps:12000,preset:'balanced',aenc:'aac',abr:192,gifW:480,path:'" + outp + "'};"
                                  + "const spec=await buildSpec(o);window.__spec=JSON.stringify({n:spec.items.length,k:spec.items.map(i=>i.k)});const js=JSON.stringify(spec),id='exT';HOST.postMessage({type:'up-begin',id});"
                                  + "for(let i=0;i<js.length;i+=400000)HOST.postMessage({type:'up-chunk',id,data:js.slice(i,i+400000)});HOST.postMessage({type:'export-run',id});"
                                  + "}catch(e){window.__exportDone={ok:false,error:'JS: '+e.message}}})()";
                            }
                            if (Args[3] == "trk")
                            {
                                js = "(async()=>{try{await homeNew('16:9');await loadMedia([{name:'a.mp4',url:'https://media.local/selftest/a.mp4',path:'" + src + "',size:1,kind:'video'}]);"
                                  + "const m=[...media.values()][0];const a=addMedia(m,0,0);a.dur=4;"
                                  + "const st=newClip({type:'text',track:trackFor('text'),start:0,dur:4,text:'\\ud83d\\ude00',sticker:true,size:10});clips.push(st);setMulti([st.id],st.id);refresh();"
                                  + "TTAB='r';renderInsp();const out={};"
                                  + "out.tabBtns=[...document.querySelectorAll('#ibody [data-trkm],#ibody [data-trkgo]')].map(x=>x.dataset.trkm||'go');"
                                  + "document.querySelector('#ibody [data-trkm=\\\"rect\\\"]').click();await new Promise(r=>setTimeout(r,200));"
                                  + "out.selAfterMark=sel().id===st.id;out.penOn=!!window.__pen||document.body.innerText.includes('retângulo');"
                                  + "TRK_BOX={clip:a.id,t:0,u0:0.40,v0:0.55,u1:0.60,v1:0.85};TRK_RES=null;renderInsp();"
                                  + "out.goEnabled=!document.querySelector('#ibody [data-trkgo]').disabled;"
                                  + "document.querySelector('#ibody [data-trkgo]').click();"
                                  + "for(let i=0;i<150&&(trkBusy||!TRK_RES);i++)await new Promise(r=>setTimeout(r,200));await new Promise(r=>setTimeout(r,300));"
                                  + "out.pts=TRK_RES&&TRK_RES.pts.length;out.kfx=st.kf&&st.kf.px&&st.kf.px.length;out.kfy=st.kf&&st.kf.py&&st.kf.py.length;out.selNow=sel().id===st.id;out.st=TRK_ST;"
                                  + "window.__spec=JSON.stringify(out);window.__exportDone={ok:true,type:'trk-done'};"
                                  + "}catch(e){window.__exportDone={ok:false,error:'JS: '+e.message}}})()";
                            }
                            if (Args[3] == "comp")
                            {
                                js = """
(async()=>{try{
const out={};
const w=(type,pred)=>new Promise(ok=>{const h=e=>{const m=e.data;if(m&&m.type===type&&(!pred||pred(m))){HOST.removeEventListener('message',h);ok(m)}};HOST.addEventListener('message',h)});
let prog=0;HOST.addEventListener('message',e=>{if(e.data&&(e.data.type==='comp-progress'||e.data.type==='model-progress'))prog++});
let p=w('models');HOST.postMessage({type:'model-status'});out.st0=await p;
p=w('comp-done');HOST.postMessage({type:'comp-install',id:'ffmpeg'});out.ff=await p;
p=w('model-done',m=>m.quality==='fast');HOST.postMessage({type:'model-download',quality:'fast'});out.fast=await p;
p=w('model-done',m=>m.quality==='gpu');HOST.postMessage({type:'model-download',quality:'gpu'});out.gpu=await p;
p=w('models');HOST.postMessage({type:'model-status'});out.st1=await p;
out.prog=prog;
const tx=async(q)=>{const t0=Date.now();const r=await txRequest({path:'__SRC__',start:0,dur:20,lang:'pt',ml:42,quality:q});return {q,secs:Math.round((Date.now()-t0)/1000),n:r.segments.length,text:r.segments.map(s=>s.text).join(' ').slice(0,140)}};
out.txFast=await tx('fast');out.txGpu=await tx('gpu');
window.__spec=JSON.stringify(out);window.__exportDone={ok:true,type:'comp-done'};
}catch(e){window.__exportDone={ok:false,error:'JS: '+e.message}}})()
""".Replace("__SRC__", src);
                            }
                            if ((Args[3] ?? "").StartsWith("enh"))
                            {
                                var ev = int.Parse(Args[3].Substring(3));
                                js = "(async()=>{try{await loadMedia([{name:'a.mp4',url:'https://media.local/selftest/a.mp4',path:'" + src + "',size:1,kind:'video'}]);"
                                  + "const m=[...media.values()][0];const a=addMedia(m,0,0);a.in=0;a.dur=4;a.enh=" + ev + ";"
                                  + "const o={mode:'video',short:720,fps:30,venc:'libx264',rc:'crf',crf:18,kbps:12000,preset:'fast',aenc:'aac',abr:192,gifW:480,path:'" + outp + "'};"
                                  + "const spec=await buildSpec(o);window.__spec=JSON.stringify({enh:spec.items.map(i=>i.enh)});const js=JSON.stringify(spec),id='exE';HOST.postMessage({type:'up-begin',id});"
                                  + "for(let i=0;i<js.length;i+=400000)HOST.postMessage({type:'up-chunk',id,data:js.slice(i,i+400000)});HOST.postMessage({type:'export-run',id});"
                                  + "}catch(e){window.__exportDone={ok:false,error:'JS: '+e.message}}})()";
                            }
                            if (Args[3] == "wave")
                            {
                                js = "(async()=>{try{await loadMedia([{name:'a.mp4',url:'https://media.local/selftest/a.mp4',path:'" + src + "',size:1,kind:'video'}]);"
                                  + "const m=[...media.values()][0];for(let i=0;i<60&&!(m.wave&&m.strip);i++)await new Promise(r=>setTimeout(r,500));"
                                  + "window.__spec=JSON.stringify({wave:!!m.wave,per:m.wavePer,strip:!!m.strip,K:m.stripK,dur:m.dur});window.__exportDone={ok:true,type:'wave'}}catch(e){window.__exportDone={ok:false,error:'JS: '+e.message}}})()";
                            }
                            if (Args[3] == "ffprompt")
                            {
                                js = "(async()=>{try{await new Promise(r=>setTimeout(r,3500));const ms=[...document.querySelectorAll('.modal .bx')].map(x=>x.innerText.slice(0,70));window.__spec=JSON.stringify({ms,ffok:FFOK,asked:FFASKED});window.__exportDone={ok:true,type:'ffprompt'}}catch(e){window.__exportDone={ok:false,error:'JS: '+e.message}}})()";
                            }
                            if (Args[3] == "volkf")
                            {
                                js = "(async()=>{try{await loadMedia([{name:'a.mp4',url:'https://media.local/selftest/a.mp4',path:'" + src + "',size:1,kind:'video'}]);"
                                  + "const m=[...media.values()][0];const a=addMedia(m,0,0);a.in=0;a.dur=4;a.vol=1;a.kf={vol:[[0,0],[2,1],[4,0.2]]};a.kfm='linear';"
                                  + "const o={mode:'video',short:360,fps:30,venc:'h264_amf',rc:'crf',crf:28,kbps:4000,preset:'speed',aenc:'aac',abr:192,gifW:480,path:'" + outp + "'};"
                                  + "const spec=await buildSpec(o);const it=spec.items.find(i=>i.k==='video');window.__spec=JSON.stringify({vk:it.volKf,vol:it.vol,lin:it.volLin});const js=JSON.stringify(spec),id='exT';HOST.postMessage({type:'up-begin',id});"
                                  + "for(let i=0;i<js.length;i+=400000)HOST.postMessage({type:'up-chunk',id,data:js.slice(i,i+400000)});HOST.postMessage({type:'export-run',id});"
                                  + "}catch(e){window.__exportDone={ok:false,error:'JS: '+e.message}}})()";
                            }
                            if (Args[3] == "home")
                            {
                                js = "(async()=>{try{await homeNew('9:16');await loadMedia([{name:'a.mp4',url:'https://media.local/selftest/a.mp4',path:'" + src + "',size:1,kind:'video'}]);"
                                  + "const m=[...media.values()][0];const a=addMedia(m,0,0);a.dur=2;"
                                  + "const t1=newClip({type:'text',track:trackFor('text'),start:0,dur:2,text:'Salvo',size:9});clips.push(t1);"
                                  + "const id=proj.id,nm=$('#pname').value;refresh();draw(0);const ok=await homeSaveCurrent();"
                                  + "resetProject();proj.id=null;await homeLoadIdx();const e=HOME.idx.find(p=>p.id===id);"
                                  + "const r1={ok,inIdx:!!e,name:e&&e.name===nm,ratio:e&&e.ratio,thumb:e&&e.thumb&&e.thumb.length>200};"
                                  + "await homeOpen(id);const r2={clips:clips.length,pname:$('#pname').value===nm,ratio:$('#selRatio').value,projId:proj.id===id};"
                                  + "e.trashed=true;await homeSaveIdx();await homeLoadIdx();const r3={trashed:!!(HOME.idx.find(p=>p.id===id)||{}).trashed};"
                                  + "const d=await homeDir();await hc({type:'file-del',path:d+'\\\\'+id+'.zlcut'});const rd=await hc({type:'read-text',path:d+'\\\\'+id+'.zlcut'});"
                                  + "window.__spec=JSON.stringify({r1,r2,r3,deleted:!rd.ok});window.__exportDone={ok:true,type:'home-done'};"
                                  + "}catch(e){window.__exportDone={ok:false,error:'JS: '+e.message}}})()";
                            }
                            if (Args[3] == "junc")
                            {
                                js = "(async()=>{try{await loadMedia([{name:'a.mp4',url:'https://media.local/selftest/a.mp4',path:'" + src + "',size:1,kind:'video'}]);"
                                  + "const m=[...media.values()][0];const a=addMedia(m,0,0);a.in=0;a.dur=2;const b=addMedia(m,2,0);b.in=3;b.dur=1.5;b.trj={type:'fade',d:1};"
                                  + "const o={mode:'video',short:720,fps:30,venc:'h264_amf',rc:'crf',crf:18,kbps:12000,preset:'balanced',aenc:'aac',abr:192,gifW:480,path:'" + outp + "'};"
                                  + "const spec=await buildSpec(o);window.__spec=JSON.stringify(spec.items.map(i=>({s:i.start,d:i.dur,in:i.in,eh:i.extH,et:i.extT,tin:i.tin,tind:i.tind})));const js=JSON.stringify(spec),id='exT';HOST.postMessage({type:'up-begin',id});"
                                  + "for(let i=0;i<js.length;i+=400000)HOST.postMessage({type:'up-chunk',id,data:js.slice(i,i+400000)});HOST.postMessage({type:'export-run',id});"
                                  + "}catch(e){window.__exportDone={ok:false,error:'JS: '+e.message}}})()";
                            }
                            await Task.Delay(1500);
                            await core.ExecuteScriptAsync(js);
                            result = "TIMEOUT";
                            for (int i = 0; i < 150; i++)
                            {
                                await Task.Delay(1000);
                                var r = await core.ExecuteScriptAsync("JSON.stringify(window.__exportDone||null)");
                                if (r != "null" && r != "\"null\"") { result = r + " SPEC=" + await core.ExecuteScriptAsync("window.__spec||''"); break; }
                            }
                        }
                        catch (Exception ex) { result = "ERRO " + ex; }
                        File.WriteAllText(Path.Combine(Args[2], "selftest.txt"), result);
                        AllowClose = true; Application.Current.Shutdown();
                    };
                }
                if (Args.Length >= 3 && Args[0] == "--aitest")
                {
                    core.NavigationCompleted += (_, __) => Task.Run(() =>
                    {
                        var rep = new StringBuilder();
                        try
                        {
                            var swa = Stopwatch.StartNew();
                            if (!AiInstalled) { AiInstall(); rep.AppendLine("instalou em " + (int)swa.Elapsed.TotalSeconds + "s"); }
                            rep.AppendLine("instalado=" + AiInstalled);
                            swa.Restart();
                            double dur = Args.Length > 3 ? double.Parse(Args[3], CultureInfo.InvariantCulture) : 5;
                            RunMatte("t1", Args[1], 0, dur);
                            rep.AppendLine("matte path=" + LastMatte + " info=" + LastMatteInfo + " tempo=" + (int)swa.Elapsed.TotalSeconds + "s");
                        }
                        catch (Exception ex) { rep.AppendLine("ERRO " + ex); }
                        File.WriteAllText(Path.Combine(Args[2], "aitest.txt"), rep.ToString());
                        UI(() => { AllowClose = true; Application.Current.Shutdown(); });
                    });
                }
                if (Args.Length >= 3 && Args[0] == "--selftest")
                {
                    Media["selftest"] = Args[1];
                    core.NavigationCompleted += async (_, __) =>
                    {
                        var outp = Path.Combine(Args[2], "selftest_out.mp4").Replace("\\", "\\\\");
                        var src = Args[1].Replace("\\", "\\\\");
                        bool pure = Args.Length > 4 && Args[4] == "pure";
                        var js = "(async()=>{try{await loadMedia([{name:'a.mp4',url:'https://media.local/selftest/a.mp4',path:'" + src + "',size:1,kind:'video'}]);"
                          + "const m=[...media.values()][0];const vc=addMedia(m);" + (pure ? "" : "vc.afx='cave';vc.afxAmt=50;vc.kf={sc:[[0,100],[2,160]],px:[[0,-10],[2,10]],rot:[[0,0],[2,15]],op:[[0,30],[2,100]]};vc.bd=1;vc.bdc='#ff00ff';vc.ck=true;vc.ckc='#00ff00';vc.cks=12;vc.anorm=true;vc.ans=true;vc.cv={m:[[0,0],[0.5,0.42],[1,1]],r:[[0,0],[1,0.9]]};") + (Args.Length > 3 ? "vc.ck=false;vc.aiOn=true;vc.ai={path:'" + Args[3].Replace("\\", "\\\\") + "',from:0,to:5,url:''};" : "") + "vc.hsl=HSL_B.map(()=>[0,0,0]);vc.hsl[3]=[20,-40,10];clips.push(newClip({type:'audio',media:vc.media,track:trackFor('audio'),start:0,dur:3,in:0,duck:60,vol:0.8}));"
                          + (pure ? "" : "addShape({shape:'rounded',fill:'#ff0000',bw:40,bh:9,label:'INSCREVA-SE',lsize:4.6,lcolor:'#ffffff'},3);clips[clips.length-1].kf={px:[[0,-20],[2,20]],rot:[[0,0],[2,-20]]};"
                          + "clips.push(newClip({type:'text',track:0,start:0.5,dur:3,text:'Olá mundo 🎬',size:10,py:30,sc:140,tin:'fade'}));")
                          + "const o={mode:'video',short:1080,fps:30,venc:'h264_amf',rc:'crf',crf:23,kbps:12000,preset:'balanced',aenc:'aac',abr:192,gifW:480,path:'" + outp + "'};"
                          + "const spec=await buildSpec(o);const js=JSON.stringify(spec),id='exT';HOST.postMessage({type:'up-begin',id});"
                          + "for(let i=0;i<js.length;i+=400000)HOST.postMessage({type:'up-chunk',id,data:js.slice(i,i+400000)});HOST.postMessage({type:'export-run',id});"
                          + "}catch(e){window.__exportDone={ok:false,error:'JS: '+e.message}}})()";
                        await Task.Delay(1500);
                        await core.ExecuteScriptAsync(js);
                        for (int i = 0; i < 120; i++)
                        {
                            await Task.Delay(1000);
                            var r = await core.ExecuteScriptAsync("JSON.stringify(window.__exportDone||null)");
                            if (r != "null" && r != "\"null\"") { File.WriteAllText(Path.Combine(Args[2], "selftest.txt"), r); AllowClose = true; Application.Current.Shutdown(); return; }
                        }
                        File.WriteAllText(Path.Combine(Args[2], "selftest.txt"), "TIMEOUT"); AllowClose = true; Application.Current.Shutdown();
                    };
                }
                if (Args.Length >= 5 && Args[0] == "--txtest")
                {
                    core.NavigationCompleted += async (_, __) =>
                    {
                        var src = Args[1].Replace("\\", "\\\\");
                        var js = "(async()=>{try{const r=await txRequest({path:'" + src + "',start:0,dur:" + Args[4] + ",lang:'pt',ml:42,quality:'" + Args[3] + "'});window.__tx=r}catch(e){window.__tx={ok:false,error:String(e&&e.message||e)}}})()";
                        await Task.Delay(1500);
                        await core.ExecuteScriptAsync(js);
                        for (int i = 0; i < 580; i++)
                        {
                            await Task.Delay(1000);
                            var r = await core.ExecuteScriptAsync("JSON.stringify(window.__tx||null)");
                            if (r != "null" && r != "\"null\"") { File.WriteAllText(Path.Combine(Args[2], "txtest.txt"), System.Text.Json.JsonSerializer.Deserialize<string>(r)); AllowClose = true; Application.Current.Shutdown(); return; }
                        }
                        File.WriteAllText(Path.Combine(Args[2], "txtest.txt"), "TIMEOUT"); AllowClose = true; Application.Current.Shutdown();
                    };
                }
                if (Args.Length >= 3 && Args[0] == "--scrubtest")
                {
                    Media["selftest"] = Args[1];
                    core.NavigationCompleted += async (_, __) =>
                    {
                        string res = "TIMEOUT";
                        try
                        {
                            await Task.Delay(2500);
                            var src = Args[1].Replace("\\", "\\\\");
                            var js = "(async()=>{try{const out={};const sl=ms=>new Promise(z=>setTimeout(z,ms));const t0=Date.now();"
                              + "await loadMedia([{name:'a.mp4',url:'https://media.local/selftest/a.mp4',path:'" + src + "',size:1,kind:'video'}]);"
                              + "window.__prog='loaded';const m=[...media.values()][0];for(let i=0;i<240&&!m.scrub;i++)await sl(500);window.__prog='scrub';out.scrub=!!m.scrub;out.secs=Math.round((Date.now()-t0)/1000);"
                              + "if(m.scrub){out.n=m.scrub.n;out.cols=m.scrub.cols;out.step=m.scrub.step;out.img=[m.scrub.img.naturalWidth,m.scrub.img.naturalHeight]}"
                              + "const a=addMedia(m,0,0);window.__prog='added';refresh();window.__prog='refreshed';await sl(1200);window.__prog='slept';let calls=0;const _st=scrubTile;scrubTile=function(){calls++;return _st.apply(this,arguments)};"
                              + "const o=getObj(a);const el=o.el;el.currentTime=Math.max(1,m.dur*0.6);t=m.dur*0.6;axisT=t;draw(t);"
                              + "window.__prog='drawn';out.seeking=el.seeking;out.calls=calls;"
                              + "let lum=0,err=null;try{const d=cx.getImageData(0,0,W,H).data;let s=0,k=0;for(let i=0;i<d.length;i+=4*97){s+=d[i]+d[i+1]+d[i+2];k+=3}lum=Math.round(s/k)}catch(e){err=e.name}"
                              + "out.lum=lum;out.err=err;try{const bm=await createImageBitmap(cv);const bc=new BroadcastChannel('zl-t');bc.postMessage({bmp:bm});out.clone='ok'}catch(e){out.clone=e.name}"
                              + "window.__sc=out}catch(e){window.__sc={err:e.message}}})()";
                            await core.ExecuteScriptAsync(js);
                            for (int i = 0; i < 300; i++)
                            {
                                await Task.Delay(1000);
                                try { File.AppendAllText(Path.Combine(Args[2], "scrubprog.txt"), i + " " + await core.ExecuteScriptAsync("window.__prog||''") + "\n"); } catch { }
                                var r2 = await core.ExecuteScriptAsync("JSON.stringify(window.__sc||null)");
                                if (r2 != "null" && r2 != "\"null\"") { res = System.Text.Json.JsonSerializer.Deserialize<string>(r2); break; }
                            }
                        }
                        catch (Exception ex) { res = "EX " + ex.Message; }
                        File.WriteAllText(Path.Combine(Args[2], "scrubtest.txt"), res);
                        AllowClose = true; Application.Current.Shutdown();
                    };
                }
                if (Args.Length >= 2 && Args[0] == "--aitest")
                {
                    core.NavigationCompleted += async (_, __) =>
                    {
                        try
                        {
                            await Task.Delay(1500);
                            UI(() => McpStart("edit"));
                            File.WriteAllText(Path.Combine(Args[1], "ai.txt"), McpPort + "\n" + McpToken());
                            for (int i = 0; i < 240 && !File.Exists(Path.Combine(Args[1], "stop")); i++) await Task.Delay(500);
                        }
                        catch (Exception ex) { try { File.WriteAllText(Path.Combine(Args[1], "ai.err"), ex.ToString()); } catch { } }
                        AllowClose = true; Application.Current.Shutdown();
                    };
                }
                if (Args.Length >= 2 && Args[0] == "--mirrortest")
                {
                    core.NavigationCompleted += async (_, __) =>
                    {
                        string res = "TIMEOUT";
                        try
                        {
                            await Task.Delay(2500);
                            var js = "(async()=>{try{const r=await hc({type:'monitors'});const list=r.items||[];const t=list.find(x=>!x.cur)||list[0];"
                              + "const tx=newClip({type:'text',track:trackFor('text'),start:0,dur:5,text:'ZL Cut espelho',size:22,color:'#ffffff'});clips.push(tx);refresh();await new Promise(z=>setTimeout(z,600));"
                              + "HOST.postMessage({type:'mirror-open',dev:t.dev});await new Promise(z=>setTimeout(z,4500));"
                              + "window.__mir={list,target:t.dev,on:!!(window.MIR&&MIR.on),stat:window.__mirStat||null}}catch(e){window.__mir={err:e.message}}})()";
                            await core.ExecuteScriptAsync(js);
                            for (int i = 0; i < 40; i++)
                            {
                                await Task.Delay(1000);
                                var r2 = await core.ExecuteScriptAsync("JSON.stringify(window.__mir||null)");
                                if (r2 != "null" && r2 != "\"null\"")
                                {
                                    var rect = "null";
                                    if (MirWin != null) { var hw = new System.Windows.Interop.WindowInteropHelper(MirWin).Handle; GetWindowRect(hw, out var rr); rect = "{\"x\":" + rr.L + ",\"y\":" + rr.T + ",\"w\":" + (rr.R - rr.L) + ",\"h\":" + (rr.B - rr.T) + "}"; }
                                    res = "{\"js\":" + System.Text.Json.JsonSerializer.Deserialize<string>(r2) + ",\"rect\":" + rect + ",\"stat\":" + (MirStat == "" ? "null" : MirStat) + "}";
                                    break;
                                }
                            }
                            if (MirWin != null) { try { await Task.Delay(300); } catch { } }
                        }
                        catch (Exception ex) { res = "EX " + ex.Message; }
                        File.WriteAllText(Path.Combine(Args[1], "mirrortest.txt"), res);
                        MirrorCloseNow(); McpStop(); AllowClose = true; Application.Current.Shutdown();
                    };
                }
                core.PermissionRequested += (_, pe) => { if (pe.PermissionKind == CoreWebView2PermissionKind.Microphone || pe.PermissionKind == CoreWebView2PermissionKind.Camera) pe.State = CoreWebView2PermissionState.Allow; };
                core.DocumentTitleChanged += (_, __) => { try { win.Title = core.DocumentTitle; } catch { } };
                core.Navigate("https://editor.local/index.html");
                Task.Run(() => { var gl = GpuList(); Encoders = ExportEngine.DetectEncoders(); UI(() => { Post(new { type = "gpus", list = gl, app = AppContext.BaseDirectory }); Post(new { type = "encoders", list = Encoders }); }); });
            };
            app.Run(win);
            return 0;
        }

        static readonly Dictionary<string, string> Mimes = new(StringComparer.OrdinalIgnoreCase)
        {
            [".mp4"] = "video/mp4", [".m4v"] = "video/mp4", [".mov"] = "video/quicktime", [".webm"] = "video/webm", [".mkv"] = "video/x-matroska",
            [".mp3"] = "audio/mpeg", [".wav"] = "audio/wav", [".m4a"] = "audio/mp4", [".aac"] = "audio/aac", [".flac"] = "audio/flac", [".ogg"] = "audio/ogg", [".opus"] = "audio/ogg",
            [".jpg"] = "image/jpeg", [".jpeg"] = "image/jpeg", [".png"] = "image/png", [".gif"] = "image/gif", [".webp"] = "image/webp", [".bmp"] = "image/bmp"
        };

        static void ServeMedia(CoreWebView2Environment env, CoreWebView2WebResourceRequestedEventArgs ev)
        {
            var uri = new Uri(ev.Request.Uri);
            var id = uri.AbsolutePath.Split('/', StringSplitOptions.RemoveEmptyEntries).FirstOrDefault();
            if (id != null && Proxies.TryGetValue(id, out var pxp) && File.Exists(pxp)) { Media.TryGetValue(id, out var orig0); if (orig0 != null && File.Exists(orig0)) { /* usa o proxy leve */ } else pxp = null; } else pxp = null;
            if (id == null || !Media.TryGetValue(id, out var path) || !File.Exists(path))
            { ev.Response = env.CreateWebResourceResponse(null, 404, "Not Found", "Access-Control-Allow-Origin: *"); return; }
            if (pxp != null) path = pxp;
            long len = new FileInfo(path).Length, start = 0, end = len - 1; bool range = false;
            string rh = null;
            foreach (var h in ev.Request.Headers) if (h.Key.Equals("Range", StringComparison.OrdinalIgnoreCase)) rh = h.Value;
            if (rh != null)
            {
                var m = Regex.Match(rh, @"bytes=(\d*)-(\d*)");
                if (m.Success)
                {
                    range = true;
                    if (m.Groups[1].Value != "") start = long.Parse(m.Groups[1].Value);
                    if (m.Groups[2].Value != "") end = Math.Min(len - 1, long.Parse(m.Groups[2].Value));
                    if (m.Groups[1].Value == "" && m.Groups[2].Value != "") { start = Math.Max(0, len - long.Parse(m.Groups[2].Value)); end = len - 1; }
                }
            }
            var fs = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.ReadWrite);
            var mime = Mimes.TryGetValue(Path.GetExtension(path), out var mt) ? mt : "application/octet-stream";
            var hd = $"Content-Type: {mime}\r\nAccept-Ranges: bytes\r\nAccess-Control-Allow-Origin: *\r\nCache-Control: no-store";
            if (range)
            {
                Stream body = new SubStream(fs, start, end - start + 1);
                ev.Response = env.CreateWebResourceResponse(body, 206, "Partial Content", hd + $"\r\nContent-Range: bytes {start}-{end}/{len}\r\nContent-Length: {end - start + 1}");
            }
            else ev.Response = env.CreateWebResourceResponse(fs, 200, "OK", hd + $"\r\nContent-Length: {len}");
        }

        static void UI(Action a) => Application.Current.Dispatcher.Invoke(a);
        static void Post(object o) { if (Core != null) Core.PostWebMessageAsJson(JsonSerializer.Serialize(o)); }
        static string Str(JsonElement r, string k, string d = "") => r.TryGetProperty(k, out var v) && v.ValueKind == JsonValueKind.String ? v.GetString() : d;
        static double Num(JsonElement r, string k, double d = 0) => r.TryGetProperty(k, out var v) && v.ValueKind == JsonValueKind.Number ? v.GetDouble() : d;

        static void OnMessage(string json, IReadOnlyList<object> extra)
        {
            using var doc = JsonDocument.Parse(json);
            var r = doc.RootElement;
            var type = Str(r, "type");
            var id = Str(r, "id");
            switch (type)
            {
                case "pick-media":
                    {
                        var dlg = new OpenFileDialog { Multiselect = true, Title = T("Importar mídia"), Filter = T("Mídia") + "|*.mp4;*.mov;*.mkv;*.webm;*.avi;*.m4v;*.mp3;*.wav;*.m4a;*.aac;*.flac;*.ogg;*.opus;*.jpg;*.jpeg;*.png;*.gif;*.webp;*.bmp;*.srt|" + T("Todos os arquivos") + "|*.*" };
                        try { var ld = File.Exists(LastDirFile) ? File.ReadAllText(LastDirFile) : null; if (ld != null && Directory.Exists(ld)) dlg.InitialDirectory = ld; } catch { }
                        if (dlg.ShowDialog() != true) return;
                        try { File.WriteAllText(LastDirFile, Path.GetDirectoryName(dlg.FileName)); } catch { }
                        var list = new List<object>();
                        foreach (var f in dlg.FileNames)
                        {
                            var mid = Guid.NewGuid().ToString("N").Substring(0, 12);
                            Media[mid] = f; AudioProxy(mid, f);
                            list.Add(new { id = mid, path = f, name = Path.GetFileName(f), size = new FileInfo(f).Length });
                        }
                        Post(new { type = "picked", files = list });
                        break;
                    }
                case "drop":
                    {
                        var list = new List<object>();
                        if (extra != null)
                            foreach (var o in extra)
                                if (o is CoreWebView2File cf && File.Exists(cf.Path))
                                {
                                    var mid = Guid.NewGuid().ToString("N").Substring(0, 12);
                                    Media[mid] = cf.Path; AudioProxy(mid, cf.Path);
                                    list.Add(new { id = mid, path = cf.Path, name = Path.GetFileName(cf.Path), size = new FileInfo(cf.Path).Length });
                                }
                        if (list.Count > 0) Post(new { type = "picked", files = list });
                        break;
                    }
                case "stab-run": StartStab(id, Str(r, "path"), r.GetProperty("start").GetDouble(), r.GetProperty("dur").GetDouble()); break;
                case "stab-cancel": StabCancelNow(); break;
                case "audio-loud": StartLoud(id, Str(r, "path"), r.GetProperty("start").GetDouble(), r.GetProperty("dur").GetDouble()); break;
                case "audio-audition": StartAudition(id, r); break;
                case "ai-status": AiStatus(); break;
                case "ai-install": Task.Run(AiInstall); break;
                case "ai-remove": AiRemove(); break;
                case "ai-cancel": AiCancelNow(); break;
                case "ai-matte": StartMatte(id, Str(r, "path"), r.GetProperty("start").GetDouble(), r.GetProperty("dur").GetDouble()); break;
                case "ai-reg":
                    {
                        var ap = Str(r, "path");
                        if (!string.IsNullOrEmpty(ap) && File.Exists(ap)) { var am = Guid.NewGuid().ToString("N").Substring(0, 12); Media[am] = ap; Post(new { type = "ai-reg", path = ap, mid = am, name = Path.GetFileName(ap) }); }
                        else Post(new { type = "ai-reg", path = ap, mid = (string)null, name = "" });
                        break;
                    }
                case "model-status":
                    Post(ModelsMsg());
                    break;
                case "model-download":
                    {
                        var q = Str(r, "quality", "fast");
                        Task.Run(() => InstallBundle(q));
                        break;
                    }
                case "comp-install": { var cid = Str(r, "id", "ffmpeg"); Task.Run(() => InstallBundle(cid)); break; }
                case "comp-cancel": try { CompCts?.Cancel(); } catch { } break;
                case "pick-save":
                    {
                        var ext = Str(r, "ext", "mp4");
                        var dlg = new SaveFileDialog { FileName = Str(r, "name", "video") + "." + ext, DefaultExt = "." + ext, Filter = T("Arquivo") + " (*." + ext + ")|*." + ext, Title = Str(r, "title", T("Salvar")) };
                        var sdir = Str(r, "dir"); if (!string.IsNullOrEmpty(sdir) && Directory.Exists(sdir)) dlg.InitialDirectory = sdir;
                        try { var ld = File.Exists(LastDirFile) ? File.ReadAllText(LastDirFile) : null; if (ld != null && Directory.Exists(ld)) dlg.InitialDirectory = ld; } catch { }
                        if (dlg.ShowDialog() == true) { try { File.WriteAllText(LastDirFile, Path.GetDirectoryName(dlg.FileName)); } catch { } Post(new { type = "saved", id, path = dlg.FileName }); }
                        else Post(new { type = "saved", id, path = (string)null });
                        break;
                    }
                case "save-temp":
                    {
                        var dir = Path.Combine(DataDir, Str(r, "folder", "") == "mystickers" ? "mystickers" : "assets"); Directory.CreateDirectory(dir);
                        var fp = Path.Combine(dir, id + "_" + Path.GetFileName(Str(r, "name", "audio.wav")));
                        File.WriteAllBytes(fp, Convert.FromBase64String(Str(r, "data")));
                        Post(new { type = "tempsaved", id, path = fp });
                        break;
                    }
                case "update-check": UpdateMsg(id); break;
                case "rec-open": case "rec-chunk": case "rec-close": case "rec-arm": case "rec-disarm": case "rec-border": RecMsg(type, r, id); break;
                case "set-theme": { bool dk = r.TryGetProperty("dark", out var dv) && dv.ValueKind == JsonValueKind.True; UI(() => ApplyChrome(MainWin, dk, Rgb(Str(r, "bg"), dk ? 0x0B1118 : 0xEEF1F6), Rgb(Str(r, "tx"), dk ? 0xE6EDF3 : 0x1B2430))); break; }
                case "set-lang": { var lg = Str(r, "lang", "pt"); if (lg is "pt" or "en" or "es") UiLang = lg; break; }
                case "open-url":
                    {
                        // só abre endereços https de uma lista fixa, no navegador padrão
                        if (Uri.TryCreate(Str(r, "url"), UriKind.Absolute, out var u) && u.Scheme == Uri.UriSchemeHttps && Array.IndexOf(AllowedHosts, u.Host.ToLowerInvariant()) >= 0)
                            Process.Start(new ProcessStartInfo(u.AbsoluteUri) { UseShellExecute = true });
                        break;
                    }
                case "monitors": case "mirror-open": case "mirror-close": MirrorHandle(type, r, id); break;
                case "close-ack": CloseAck = true; break;
                case "close-ok": AllowClose = true; MainWin.Close(); break;
                case "write-text":
                    {
                        try { File.WriteAllText(Str(r, "path"), Str(r, "data"), new UTF8Encoding(false)); Post(new { type = "written", id, ok = true }); }
                        catch (Exception ex) { Post(new { type = "written", id, ok = false, error = ex.Message }); }
                        break;
                    }
                case "read-text":
                    {
                        try { Post(new { type = "readtext", id, ok = true, text = File.ReadAllText(Str(r, "path")) }); }
                        catch (Exception ex) { Post(new { type = "readtext", id, ok = false, error = ex.Message }); }
                        break;
                    }
                case "pick-open":
                    {
                        var ext = Str(r, "ext", "zlcut");
                        var dlg = new OpenFileDialog { Title = Str(r, "title", T("Abrir")), Filter = Str(r, "label", T("Arquivo")) + " (*." + ext + ")|*." + ext + "|" + T("Todos") + "|*.*" };
                        Post(new { type = "opened", id, path = dlg.ShowDialog() == true ? dlg.FileName : null });
                        break;
                    }
                case "pick-folder":
                    {
                        var dlg = new OpenFolderDialog { Title = T("Escolher pasta") };
                        Post(new { type = "folder", id, path = dlg.ShowDialog() == true ? dlg.FolderName : null });
                        break;
                    }
                case "reg-media":
                    {
                        var found = new List<object>(); var missing = new List<string>();
                        string searchDir = r.TryGetProperty("search", out var sv) && sv.ValueKind == JsonValueKind.String ? sv.GetString() : null;
                        if (r.TryGetProperty("paths", out var arr))
                            foreach (var e in arr.EnumerateArray())
                            {
                                var orig = e.GetString();
                                var pth = ResolveMedia(orig, searchDir);
                                if (pth != null)
                                {
                                    var mid = Guid.NewGuid().ToString("N").Substring(0, 12); Media[mid] = pth; AudioProxy(mid, pth);
                                    found.Add(new { id = mid, path = pth, orig, name = Path.GetFileName(pth), size = new FileInfo(pth).Length });
                                }
                                else missing.Add(orig);
                            }
                        Post(new { type = "media-registered", id, files = found, missing });
                        break;
                    }
                case "silence-detect": StartSilence(id, Str(r, "path"), Dbl(r, "start"), Dbl(r, "dur"), Dbl(r, "thr", -35), Dbl(r, "min", 0.5)); break;
                case "wave-peaks": StartWave(id, Str(r, "path")); break;
                case "scrub-sprite": StartScrub(id, Str(r, "path"), Num(r, "dur")); break;
                case "mcp-set": case "mcp-info": case "mcp-regen": case "mcp-result": case "mcp-register-media": McpMsg(type, r, id); break;
                case "mcp-list-dir": case "mcp-export-path": case "mcp-claude-run": case "mcp-claude-stop": case "mcp-claude-find": case "mcp-claude-status": case "mcp-claude-login": McpMsg2(type, r, id); break;
                case "agent-status": case "agent-connect": case "agent-login": case "img-gen": case "img-status": AiMsg(type, r, id); break;
                case "storage-info":
                    {
                        long M(string d) => DirSize(d) / 1048576;
                        Post(new { type = "storage", id, models = M(ModelsDir), comps = M(CompDir), ai = M(AiDir), projects = M(ProjDir()), projectsB = DirSize(ProjDir()), projPath = ProjDir(out var pcu, out var pms), projCustom = pcu, projMissing = pms, dir = DataDir });
                        break;
                    }
                case "open-dir":
                    {
                        var d = Str(r, "which") == "models" ? ModelsDir : Str(r, "which") == "projects" ? ProjDir() : DataDir;
                        try { Directory.CreateDirectory(d); Process.Start("explorer.exe", "\"" + d + "\""); } catch { }
                        break;
                    }
                case "temp-info":
                    {
                        long sz = 0;
                        foreach (var d in new[] { Path.Combine(DataDir, "assets"), Path.Combine(Path.GetTempPath(), "evmedia") })
                            if (Directory.Exists(d)) foreach (var f in Directory.GetFiles(d)) try { sz += new FileInfo(f).Length; } catch { }
                        Post(new { type = "tempinfo", id, mb = Math.Round(sz / 1048576.0, 1) });
                        break;
                    }
                case "temp-clean":
                    {
                        var d = Path.Combine(Path.GetTempPath(), "evmedia");
                        if (Directory.Exists(d)) foreach (var f in Directory.GetFiles(d)) try { File.Delete(f); } catch { }
                        Post(new { type = "tempinfo", id, mb = 0 });
                        break;
                    }
                case "model-remove":
                    {
                        var q = Str(r, "quality", "fast");
                        string rmErr = null;
                        try { var pth = Path.Combine(ModelsDir, Models[q].file); if (File.Exists(pth)) File.Delete(pth); } catch (Exception ex) { rmErr = ex.Message; }
                        Post(ModelsMsg());
                        if (rmErr != null) Post(new { type = "model-rm-fail", error = rmErr });
                        break;
                    }
                case "autosave":
                    { try { File.WriteAllText(Path.Combine(DataDir, "recovery.zlcut"), Str(r, "data"), new UTF8Encoding(false)); } catch { } break; }
                case "recovery-get":
                    {
                        var rp = Path.Combine(DataDir, "recovery.zlcut");
                        Post(new { type = "recovery", id, text = File.Exists(rp) ? File.ReadAllText(rp) : null });
                        break;
                    }
                case "proj-dir": case "proj-dir-set": case "proj-move": case "proj-scan": case "dir-resolve": ProjMsg(type, r, id); break;
                case "file-del":
                    {
                        // só apaga arquivos dentro da pasta de projetos
                        try
                        {
                            var fp = Path.GetFullPath(Str(r, "path"));
                            var root = Path.GetFullPath(ProjDir()) + Path.DirectorySeparatorChar;
                            if (fp.StartsWith(root, StringComparison.OrdinalIgnoreCase) && File.Exists(fp)) File.Delete(fp);
                        }
                        catch { }
                        Post(new { type = "deleted", id, ok = true });
                        break;
                    }
                case "recovery-clear":
                    { try { File.Delete(Path.Combine(DataDir, "recovery.zlcut")); } catch { } break; }
                case "gpu-list":
                    Post(new { type = "gpus", list = GpuList(), app = AppContext.BaseDirectory });
                    break;
                case "enc-list":
                    Post(new { type = "gpus", list = GpuList(), app = AppContext.BaseDirectory });
                    if (Encoders != null) Post(new { type = "encoders", list = Encoders });
                    break;
                case "up-begin": Uploads[id] = new StringBuilder(); break;
                case "up-chunk": Uploads[id].Append(Str(r, "data")); break;
                case "export-run":
                    {
                        var js = Uploads[id].ToString(); Uploads.Remove(id);
                        var spec = JsonSerializer.Deserialize<Spec>(js, new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
                        Task.Run(() =>
                        {
                            var (ok, err) = ExportEngine.Run(spec, (p, secs) => UI(() => Post(new { type = "export-progress", id, pct = p, secs })));
                            UI(() => Post(new { type = "export-done", id, ok, error = err, path = spec.Out }));
                        });
                        break;
                    }
                case "export-cancel":
                    ExportEngine.CancelAll();
                    break;
                case "play-file":
                    { var p = Str(r, "path"); var ext = Path.GetExtension(p).ToLowerInvariant();
                      if (File.Exists(p) && new[] { ".mp4", ".webm", ".mov", ".mkv", ".gif", ".mp3", ".wav", ".flac", ".m4a", ".opus", ".aac" }.Contains(ext)) Process.Start(new ProcessStartInfo(p) { UseShellExecute = true });
                      break; }
                case "file-size":
                    { var p = Str(r, "path"); Post(new { type = "file-size", id, size = File.Exists(p) ? new FileInfo(p).Length : 0 }); break; }
                case "reveal":
                    { var p = Str(r, "path"); if (File.Exists(p)) Process.Start("explorer.exe", "/select,\"" + p + "\""); break; }
                case "transcribe":
                    {
                        var path = Str(r, "path"); var lang = Str(r, "lang", "pt"); var q = Str(r, "quality", "fast");
                        int ml = (int)Num(r, "ml", 38);
                        // vários clipes viram um áudio só (uma transcrição); "path" sozinho continua valendo
                        var parts = new List<(string path, double start, double dur)>();
                        if (r.TryGetProperty("parts", out var pa) && pa.ValueKind == JsonValueKind.Array)
                            foreach (var x in pa.EnumerateArray()) parts.Add((Str(x, "path"), Num(x, "start"), Num(x, "dur")));
                        else parts.Add((path, Num(r, "start"), Num(r, "dur")));
                        Task.Run(() => Transcribe(id, parts, lang, ml, q));
                        break;
                    }
                case "tx-cancel":
                    TxCancelled = true; try { WhisperProc?.Kill(true); } catch { }
                    break;
            }
        }

        static readonly Dictionary<string, (string file, string url, long mb)> Models = new()
        {
            ["fast"] = ("ggml-small-q5_1.bin", "https://huggingface.co/ggerganov/whisper.cpp/resolve/5359861c739e955e79d9a303bcbc70fb988958b1/ggml-small-q5_1.bin", 190),
            ["precise"] = ("ggml-large-v3-turbo-q5_0.bin", "https://huggingface.co/ggerganov/whisper.cpp/resolve/5359861c739e955e79d9a303bcbc70fb988958b1/ggml-large-v3-turbo-q5_0.bin", 574),
            ["gpu"] = ("ggml-large-v3-turbo-q5_0.bin", "https://huggingface.co/ggerganov/whisper.cpp/resolve/5359861c739e955e79d9a303bcbc70fb988958b1/ggml-large-v3-turbo-q5_0.bin", 574)
        };
        static string ModelPath(string quality)
        {
            var f = Models[quality].file;
            foreach (var d in new[] { ModelsDir, Path.Combine(AppContext.BaseDirectory, "whisper") })
            { var p = Path.Combine(d, f); if (File.Exists(p)) return p; }
            return null;
        }

        static object ModelsMsg() => new
        {
            type = "models",
            fast = ModelPath("fast") != null && CpuEngine() != null,
            precise = ModelPath("precise") != null && CpuEngine() != null,
            gpu = ModelPath("gpu") != null && (GpuEngine() != null || CpuEngine() != null),
            gpuOk = true,
            ffmpeg = ExportEngine.FfmpegFound,
            mb = new { fast = FileMb(ModelPath("fast")), precise = FileMb(ModelPath("precise")), gpu = FileMb(ModelPath("gpu")) }
        };

        static void Transcribe(string id, List<(string path, double start, double dur)> parts, string lang, int maxLen, string quality)
        {
            void Fail(string msg) => UI(() => Post(new { type = "tx-result", id, ok = false, error = msg }));
            string tmp = null;
            try
            {
                var exe = CpuEngine();
                var vk = quality == "gpu" ? GpuEngine() : null;
                if (exe == null && vk == null) { Fail("O mecanismo de legendas ainda não foi baixado. Baixe-o na aba Legendas."); return; }
                var model = ModelPath(quality == "gpu" ? "gpu" : quality == "precise" ? "precise" : "fast");
                if (model == null) { Fail("Modelo não instalado. Use o botão para baixá-lo na aba Legendas."); return; }
                TxCancelled = false;
                tmp = Path.Combine(Path.GetTempPath(), "evid_" + Guid.NewGuid().ToString("N"));

                var swX = Stopwatch.StartNew();
                // cada trecho é extraído como PCM 16 kHz mono e juntado, com 1,5 s de silêncio entre eles
                const int Rate = 32000; // bytes por segundo
                var offsets = new List<object>();
                double dur = 0; int got = 0;
                using (var wav = File.Create(tmp + ".wav"))
                {
                    wav.Position = 44;
                    for (int i = 0; i < parts.Count; i++)
                    {
                        var (path, start, len) = parts[i];
                        var label = parts.Count > 1 ? $"Extraindo o áudio ({i + 1}/{parts.Count})…" : "Extraindo o áudio…";
                        UI(() => Post(new { type = "tx-progress", text = label }));
                        var raw = tmp + ".pcm";
                        var fp = new ProcessStartInfo(ExportEngine.FfmpegPath) { UseShellExecute = false, CreateNoWindow = true, RedirectStandardError = true };
                        foreach (var a in new[] { "-y", "-hide_banner", "-loglevel", "error", "-ss", start.ToString("0.###", CultureInfo.InvariantCulture), "-t", len.ToString("0.###", CultureInfo.InvariantCulture), "-i", path, "-map", "0:a:0", "-vn", "-sn", "-dn", "-ac", "1", "-ar", "16000", "-f", "s16le", "-c:a", "pcm_s16le", raw }) fp.ArgumentList.Add(a);
                        using (var fpr = Process.Start(fp)) { Track(fpr); WhisperProc = fpr; fpr.StandardError.ReadToEnd(); fpr.WaitForExit(); }
                        if (TxCancelled) { Fail("Cancelado."); return; }
                        long bytes = File.Exists(raw) ? new FileInfo(raw).Length : 0;
                        if (bytes > 0)
                        {
                            if (got++ > 0) wav.Write(new byte[Rate * 3 / 2]);
                            offsets.Add(new { off = (wav.Position - 44) / (double)Rate, len = bytes / (double)Rate });
                            using (var src = File.OpenRead(raw)) src.CopyTo(wav);
                            dur += bytes / (double)Rate;
                        }
                        else offsets.Add(new { off = 0.0, len = 0.0 }); // trecho sem áudio: fica de fora
                        try { File.Delete(raw); } catch { }
                    }
                    int data = (int)(wav.Length - 44);
                    wav.Position = 0;
                    using var w = new BinaryWriter(wav, Encoding.ASCII, true);
                    w.Write(Encoding.ASCII.GetBytes("RIFF")); w.Write(36 + Math.Max(0, data)); w.Write(Encoding.ASCII.GetBytes("WAVEfmt "));
                    w.Write(16); w.Write((short)1); w.Write((short)1); w.Write(16000); w.Write(Rate); w.Write((short)2); w.Write((short)16);
                    w.Write(Encoding.ASCII.GetBytes("data")); w.Write(Math.Max(0, data));
                }
                int extractSecs = (int)swX.Elapsed.TotalSeconds;
                if (got == 0) { Fail("Não foi possível extrair o áudio (o clipe tem áudio?)."); return; }

                // tentativas em ordem: placa de vídeo; se falhar, processador (ou o próprio motor novo sem a placa)
                var tries = new List<(string exe, bool noGpu)>();
                if (vk != null) tries.Add((vk, false));
                if (exe != null) tries.Add((exe, false)); else if (vk != null) tries.Add((vk, true));
                var sw = Stopwatch.StartNew(); string errTail = ""; string used = "";
                foreach (var (tryExe, noGpu) in tries)
                {
                    bool onGpu = tryExe == vk && !noGpu;
                    var psi = new ProcessStartInfo(tryExe) { UseShellExecute = false, CreateNoWindow = true, RedirectStandardError = true, RedirectStandardOutput = true, WorkingDirectory = Path.GetDirectoryName(tryExe) };
                    var args = new List<string> { "-m", model, "-f", tmp + ".wav", "-l", lang, "-oj", "-of", tmp, "-ml", maxLen.ToString(), "-sow", "-bs", "1", "-nf", "-mc", "0", "-pp", "-t", Math.Max(2, Environment.ProcessorCount - 1).ToString() };
                    if (tryExe == vk) { args.Add("-bo"); args.Add("1"); if (noGpu) args.Add("-ng"); }
                    else
                    {
                        var vad = VadModel();
                        if (vad != null) { args.Add("--vad"); args.Add("-vm"); args.Add(vad); }
                    }
                    foreach (var a in args) psi.ArgumentList.Add(a);
                    try { File.Delete(tmp + ".json"); } catch { }
                    using var p = Process.Start(psi);
                    WhisperProc = p; Track(p);
                    p.OutputDataReceived += (_, __) => { };
                    p.ErrorDataReceived += (_, ev) =>
                    {
                        if (ev.Data == null) return;
                        var mm = Regex.Match(ev.Data, @"progress\s*=\s*(\d+)%");
                        if (mm.Success) { var pct = int.Parse(mm.Groups[1].Value); UI(() => Post(new { type = "tx-progress", pct, secs = (int)sw.Elapsed.TotalSeconds })); }
                        else errTail = ev.Data;
                    };
                    p.BeginOutputReadLine(); p.BeginErrorReadLine();
                    p.WaitForExit();
                    WhisperProc = null;
                    if (TxCancelled) { Fail("Cancelado."); return; }
                    used = onGpu ? "placa" : "processador";
                    if (p.ExitCode == 0 && File.Exists(tmp + ".json")) break;
                    try { File.AppendAllText(Path.Combine(DataDir, "log.txt"), $"{DateTime.Now:s} legendas: falhou na {used} (codigo {p.ExitCode}) {errTail}\n"); } catch { }
                    try { File.Delete(tmp + ".json"); } catch { }
                }
                if (!File.Exists(tmp + ".json")) { Fail("Falha ao transcrever. " + errTail); return; }
                using var jd = JsonDocument.Parse(File.ReadAllText(tmp + ".json"));
                var segs = new List<object>();
                foreach (var s in jd.RootElement.GetProperty("transcription").EnumerateArray())
                {
                    var off = s.GetProperty("offsets");
                    segs.Add(new { s = off.GetProperty("from").GetInt32() / 1000.0, e = off.GetProperty("to").GetInt32() / 1000.0, text = s.GetProperty("text").GetString() });
                }
                int whisperSecs = (int)sw.Elapsed.TotalSeconds;
                try { File.AppendAllText(Path.Combine(DataDir, "log.txt"), $"{DateTime.Now:s} legendas({used}): audio={extractSecs}s whisper={whisperSecs}s dur={dur:0}s modelo={Path.GetFileName(model)}\n"); } catch { }
                UI(() => Post(new { type = "tx-progress", pct = 100, secs = whisperSecs }));
                UI(() => Post(new { type = "tx-result", id, ok = true, segments = segs, parts = offsets, extractSecs, whisperSecs }));
            }
            catch (Exception ex) { Fail(ex.Message); }
            finally { if (tmp != null) try { File.Delete(tmp + ".wav"); File.Delete(tmp + ".json"); File.Delete(tmp + ".pcm"); } catch { } }
        }
    }
}
