/* =================== Configurações (modelo aprovado em preview-config.html) =================== */
{
const A={"css": ".cfg2 button,.cfg2 input,.cfg2 select{font:inherit;color:inherit}\n.cfg2 button{background:var(--panel2);border:1px solid var(--line);border-radius:9px;padding:6px 13px;cursor:pointer}\n.cfg2 button:hover{border-color:var(--ac)}\n.cfg2 button.p{background:var(--vio);border-color:var(--vio);color:#fff;font-weight:600}\n.cfg2{width:960px;max-width:100%;height:640px;max-height:100%;background:var(--panel);border:1px solid var(--line);border-radius:16px;display:flex;overflow:hidden;box-shadow:0 24px 70px #0009}\n.cfg2 nav{width:200px;flex:none;border-right:1px solid var(--line);padding:16px 10px;display:flex;flex-direction:column;gap:3px;background:color-mix(in srgb,var(--bg) 45%,var(--panel))}\n.cfg2 nav h2{font-size:15px;padding:0 10px 12px}\n.cfg2 nav button{display:flex;gap:10px;align-items:center;background:none;border:0;color:var(--mut);padding:8px 10px;text-align:left}\n.cfg2 nav button.on{background:color-mix(in srgb,var(--ac) 18%,transparent);color:var(--tx);font-weight:600}\n.cfg2 nav button.on svg{color:var(--ac)}\n.cfg2 .main{flex:1;min-width:0;display:flex;flex-direction:column}\n.cfg2 .scroll{flex:1;overflow:auto;padding:20px 22px}\n.cfg2 .act{display:flex;justify-content:flex-end;gap:8px;padding:12px 22px;border-top:1px solid var(--line)}\n.cfg2 section{display:none;flex-direction:column;gap:16px}\n.cfg2 section.on{display:flex}\n.cfg2 header h3{font-size:19px}\n.cfg2 header p,.cfg2 .note,.cfg2 small{color:var(--mut)}\n.cfg2 small{display:block;font-size:11.5px}\n.cfg2 .grp h4{font-size:10.5px;text-transform:uppercase;letter-spacing:.08em;color:var(--mut);margin:0 0 6px 2px}\n.cfg2 .note{margin:7px 2px 0}\n.cfg2 .card{border:1px solid var(--line);border-radius:12px;background:var(--panel2)}\n.cfg2 .row{display:flex;align-items:center;gap:14px;padding:11px 14px}\n.cfg2 .row+.row{border-top:1px solid var(--line)}\n.cfg2 .row .tx{flex:1;min-width:0}\n.cfg2 .row .tx b{font-weight:600}\n.cfg2 .row .ctl{display:flex;gap:6px;align-items:center;justify-content:flex-end;flex-wrap:wrap}\n.cfg2 .row.col{flex-direction:column;align-items:stretch;gap:8px}\n.cfg2 .row.col .ctl{justify-content:flex-start}\n.cfg2 select,.cfg2 .path input{background:var(--panel);border:1px solid var(--line);border-radius:9px;padding:7px 10px;outline:0}\n.cfg2 select{width:300px;max-width:100%}\n.cfg2 select:focus,.cfg2 select:hover{border-color:var(--ac)}\n.cfg2 .path{display:flex;gap:6px;width:100%}\n.cfg2 .path input{flex:1;min-width:0}\n.cfg2 .seg{display:flex;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:3px;gap:2px}\n.cfg2 .seg button{border:0;background:none;color:var(--mut);padding:4px 12px}\n.cfg2 .seg button.on{background:var(--vio);color:#fff}\n.cfg2 input.sw{appearance:none;width:38px;height:21px;border-radius:99px;background:var(--line);position:relative;cursor:pointer;flex:none}\n.cfg2 input.sw::after{content:\"\";position:absolute;width:15px;height:15px;border-radius:50%;background:#fff;left:3px;top:3px;transition:.15s}\n.cfg2 input.sw:checked{background:var(--vio)}\n.cfg2 input.sw:checked::after{left:20px}\n.cfg2 .step{display:flex;align-items:center;gap:4px;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:3px}\n.cfg2 .step button{border:0;background:none;width:28px;padding:3px}\n.cfg2 .step input{width:42px;text-align:right;background:none;border:0;outline:0}\n.cfg2 .step span{color:var(--mut);margin-right:4px}\n.cfg2 .themes{display:grid;grid-template-columns:repeat(auto-fill,minmax(108px,1fr));gap:9px}\n.cfg2 .th{padding:6px;border-radius:12px;display:flex;flex-direction:column;gap:5px}\n.cfg2 .th i{display:block;position:relative;height:54px;border-radius:8px;border:1px solid #8883}\n.cfg2 .th u{position:absolute;left:6px;top:7px;width:26px;height:6px;border-radius:4px}\n.cfg2 .th s{position:absolute;left:6px;top:19px;width:44%;height:4px;border-radius:4px;background:#8886}\n.cfg2 .th s+s{top:28px;width:30%}\n.cfg2 .th em{position:absolute;left:6px;right:6px;bottom:6px;height:9px;border-radius:4px;opacity:.85}\n.cfg2 .th.on{border-color:var(--ac);box-shadow:0 0 0 2px var(--ac)}\n.cfg2 .snds{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}\n.cfg2 .snd{cursor:pointer;display:flex;gap:9px;align-items:center;padding:8px;border:1px solid var(--line);border-radius:10px;background:var(--panel);cursor:pointer}\n.cfg2 .snd.on{border-color:var(--ac);background:color-mix(in srgb,var(--ac) 14%,transparent)}\n.cfg2 .pl{width:28px;height:28px;border-radius:50%;padding:0;font-size:10px}\n.cfg2 .gpu{display:flex;gap:12px;align-items:center;padding:13px 14px;border:1px solid var(--line);border-radius:12px;background:radial-gradient(120% 200% at 0 0,color-mix(in srgb,var(--vio) 32%,transparent),transparent 65%),var(--panel2)}\n.cfg2 .gpu b{font-size:14px}\n.cfg2 .ok{margin-left:auto;color:#4cd6a0;font-size:11.5px}\n.cfg2 .dot{width:36px;height:36px;border-radius:10px;display:grid;place-items:center;background:color-mix(in srgb,var(--ac) 18%,transparent);color:var(--ac);flex:none}\n.cfg2 .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}\n.cfg2 .stats div{border:1px solid var(--line);border-radius:12px;background:var(--panel2);padding:12px 14px}\n.cfg2 .stats b{font-size:20px}\n.cfg2 .search{display:flex;gap:9px;align-items:center;background:var(--panel2);border:1px solid var(--line);border-radius:11px;padding:9px 12px;color:var(--mut)}\n.cfg2 .search:focus-within{border-color:var(--ac);box-shadow:0 0 0 3px color-mix(in srgb,var(--ac) 25%,transparent);color:var(--ac)}\n.cfg2 .search input{flex:1;background:none;border:0;outline:0;color:var(--tx)}\n.cfg2 .pills{display:flex;gap:6px;flex-wrap:wrap}\n.cfg2 .pills button{border-radius:99px;padding:3px 13px}\n.cfg2 .pills button.on{background:var(--vio);border-color:var(--vio);color:#fff}\n.cfg2 .row.key{padding:8px 14px;cursor:pointer}\n.cfg2 .row.key:hover{background:color-mix(in srgb,var(--ac) 12%,transparent)}\n.cfg2 kbd{font:600 11px \"Segoe UI\";background:var(--panel);border:1px solid var(--line);border-bottom-width:2px;border-radius:6px;padding:2px 8px;min-width:24px;text-align:center}\n.cfg2 .ctl i{font-style:normal;color:var(--mut);font-size:11px}\n.cfg2 .none{color:var(--mut);font-size:11px}\n.cfg2 .apps{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}\n.cfg2 .app{border:1px solid var(--line);border-radius:12px;background:var(--panel2);padding:13px;display:flex;flex-direction:column;gap:6px;align-items:flex-start}\n.cfg2 .av{width:36px;height:36px;border-radius:10px;display:grid;place-items:center;background:var(--vio);color:#fff;font-weight:800}\n.cfg2 .app .ctl{display:flex;gap:6px;margin-top:4px}\n.cfg2 .hero{display:flex;gap:16px;align-items:center;padding:18px;border-radius:14px;border:1px solid var(--line);background:radial-gradient(120% 160% at 0 0,color-mix(in srgb,var(--vio) 45%,transparent),transparent 60%),var(--panel2)}\n.cfg2 .hero .zlogo{flex:none;width:88px;height:88px;filter:drop-shadow(0 8px 18px #0007)}\n.cfg2 .nm{font-size:28px;font-weight:800;letter-spacing:-.02em;display:flex;align-items:center;gap:10px}\n.cfg2 .nm span{color:var(--ac)}\n.cfg2 .ver{font-size:11px;font-weight:600;border:1px solid var(--line);background:#0004;border-radius:99px;padding:2px 10px;color:var(--mut)}\n.cfg2 .hero p{color:var(--mut)}\n.cfg2 .chips{display:flex;gap:6px;flex-wrap:wrap;margin-top:9px}\n.cfg2 .chips b{font-weight:500;font-size:11px;padding:2px 10px;border-radius:99px;background:color-mix(in srgb,var(--ac) 16%,transparent);border:1px solid color-mix(in srgb,var(--ac) 35%,transparent)}\n.cfg2 .card{border:1px solid var(--line);border-radius:12px;background:var(--panel2)}\n.cfg2 .up{display:flex;gap:12px;align-items:center;padding:13px 14px}\n.cfg2 .up .tx{flex:1}\n.cfg2 .up small,.cfg2 .sw small,.cfg2 .tile small{display:block;color:var(--mut);font-size:11.5px}\n.cfg2 .dot{width:36px;height:36px;border-radius:10px;display:grid;place-items:center;background:color-mix(in srgb,var(--ac) 18%,transparent);color:var(--ac);flex:none}\n.cfg2 .upsw{display:flex;align-items:center;gap:12px;padding:10px 14px;border-top:1px solid var(--line);cursor:pointer}\n.cfg2 .upsw .tx{flex:1}\n.cfg2 .upsw input{appearance:none;width:34px;height:19px;border-radius:99px;background:var(--line);position:relative;cursor:pointer}\n.cfg2 .upsw input::after{content:\"\";position:absolute;width:13px;height:13px;border-radius:50%;background:#fff;left:3px;top:3px;transition:.15s}\n.cfg2 .upsw input:checked{background:var(--vio)}\n.cfg2 .upsw input:checked::after{left:18px}\n.cfg2 .tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}\n.cfg2 .tile{display:flex;gap:11px;align-items:center;text-align:left;padding:12px;border-radius:12px}\n.cfg2 .tile b{display:block}\n.cfg2 .tile:hover{transform:translateY(-1px)}\n.cfg2 .tile img{width:26px;height:26px}\n.cfg2 .ft{display:flex;justify-content:center;align-items:center;gap:7px;color:var(--mut);font-size:11.5px}\n.cfg2 .ft img{width:16px;height:16px}\n.cfg2 .up button{flex:none}\n.cfg2,.cfg2 .row,.cfg2 .upsw,.cfg2 .gpu,.cfg2 .up{text-align:left}\n.cfg2{padding:0!important}\n.cfg2 .row{margin:0;justify-content:flex-start}\n.cfg2 .seg button,.cfg2 .pills button{white-space:nowrap}\n.cfg2 .row .ctl{flex:none;max-width:70%}.cfg2 .row.col .ctl{max-width:100%}\n.cfg2 nav{border-radius:0}\n.cfg2{padding:0;background:var(--panel);width:960px!important;max-width:96vw;height:640px;max-height:92vh}\n.cfg2 .pgx{display:flex;flex-direction:column;gap:16px}\n.cfg2 nav button.on{background:color-mix(in srgb,var(--ac) 18%,transparent)!important;color:var(--tx)!important}\n.cfg2 select{height:36px}\n.cfg2 .snds button.pl{width:28px;height:28px;flex:none}\n.cfg2 .st{color:var(--mut);font-size:11.5px;display:flex;flex-direction:column;gap:5px;align-items:flex-start}\n.cfg2 .st button{padding:5px 12px}\n.cfg2 .gpu b{display:block;line-height:1.5}\n.cfg2 .row.key .ctl{flex-wrap:nowrap}\n.cfg2 .hidden{display:none!important}\n.cfg2 .zlupd .up .tx b{display:block}\n.cfg2 pre{max-width:100%}\n.cfg2 details{border:1px solid var(--line);border-radius:12px;padding:10px 14px;background:var(--panel2)}\n.cfg2 .upn{white-space:pre-wrap;max-height:90px;overflow:auto;color:var(--mut);font-size:11.5px;padding:0 14px}\n", "icons": ["<svg viewBox=\"0 0 24 24\" width=\"17\" height=\"17\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4\"/></svg>", "<svg viewBox=\"0 0 24 24\" width=\"17\" height=\"17\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2s0-2 1.500-2H18a3 3 0 0 0 3-3c0-6-4-11-9-11zM7.500 11h.01M11 7h.01M16 9h.01\"/></svg>", "<svg viewBox=\"0 0 24 24\" width=\"17\" height=\"17\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 20h4L19 9l-4-4L4 16zM13 7l4 4\"/></svg>", "<svg viewBox=\"0 0 24 24\" width=\"17\" height=\"17\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M13 3 4 14h7l-1 7 9-11h-7z\"/></svg>", "<svg viewBox=\"0 0 24 24\" width=\"17\" height=\"17\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 7c0-5 16-5 16 0s-16 5-16 0v10c0 5 16 5 16 0V7M4 12c0 5 16 5 16 0\"/></svg>", "<svg viewBox=\"0 0 24 24\" width=\"17\" height=\"17\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 6h18v12H3zM7 10h.01M11 10h.01M15 10h.01M8 14h8\"/></svg>", "<svg viewBox=\"0 0 24 24\" width=\"17\" height=\"17\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 3v4M17 5h4\"/></svg>", "<svg viewBox=\"0 0 24 24\" width=\"17\" height=\"17\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5M12 8h.01\"/></svg>"], "logo": "<img src=\"img/zlcut.png\" class=\"zlogo\" alt=\"ZL Cut\">", "up": "<svg viewBox=\"0 0 24 24\" width=\"18\" height=\"18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 11a8 8 0 0 0-14-5L4 8M4 4v4h4M4 13a8 8 0 0 0 14 5l2-2M20 20v-4h-4\"/></svg>", "heart": "<svg viewBox=\"0 0 24 24\" width=\"18\" height=\"18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 20S4 15 4 9.5A4 4 0 0 1 12 7a4 4 0 0 1 8 2.500C20 15 12 20 12 20z\"/></svg>", "lic": "<svg viewBox=\"0 0 24 24\" width=\"18\" height=\"18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6\"/></svg>", "bolt": "<svg viewBox=\"0 0 24 24\" width=\"18\" height=\"18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M13 3 4 14h7l-1 7 9-11h-7z\"/></svg>", "shield": "<svg viewBox=\"0 0 24 24\" width=\"18\" height=\"18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 12l2 2 4-4\"/></svg>"};
const st=document.createElement('style');st.textContent=A.css;document.head.appendChild(st);
const T=s=>I18N.tr(s);
const TABS=[['proj','Geral'],['lang','Aparência'],['edit','Edição'],['perf','Desempenho'],['stor','Armazenamento'],['keys','Atalhos'],['ai','IA'],['about','Sobre']];
const opt=(arr,v)=>arr.map(([k,l])=>`<option value="${esc(String(k))}" ${String(k)===String(v)?'selected':''}>${esc(l)}</option>`).join('');
const sel_=(id,arr,v)=>`<select id="${id}">${opt(arr,v)}</select>`;
/* botões segmentados: um select escondido guarda o valor */
const seg=(id,arr,v)=>`<div class="seg" data-seg="${id}">${arr.map(([k,l])=>`<button type="button" data-v="${k}" class="${String(k)===String(v)?'on':''}">${l}</button>`).join('')}</div><select id="${id}" class="hidden">${opt(arr,v)}</select>`;
const sw=(id,on)=>`<input type="checkbox" class="sw" id="${id}" ${on?'checked':''}>`;
const step=(id,v,d,min,max)=>`<div class="step"><button type="button" data-st="${-d}">−</button><input id="${id}" type="text" value="${String(v).replace('.',',')}" data-min="${min}" data-max="${max}"><span>s</span><button type="button" data-st="${d}">+</button></div>`;
const row=(b,s,ctl,col)=>`<div class="row${col?' col':''}"><div class="tx"><b>${b}</b>${s?`<small>${s}</small>`:''}</div><div class="ctl">${ctl}</div></div>`;
const grp=(h,rows,note)=>`<div class="grp">${h?`<h4>${h}</h4>`:''}<div class="card">${rows}</div>${note?`<small class="note">${note}</small>`:''}</div>`;
const head=(t,p)=>`<header><h3>${t}</h3><p>${p}</p></header>`;
const num=s=>parseFloat(String(s).replace(',','.'));

window.aboutHtml=aboutHtml=function(){
  return `<div class="hero">${A.logo}<div><div class="nm">ZL <span>Cut</span><em class="ver" style="font-style:normal">${T('Versão')} ${VERSION}</em></div><p>${T('Editor de vídeo leve, feito para ser direto e rápido.')}</p></div></div>
  <div class="card zlupd"><div class="up"><div class="dot">${A.up}</div><div class="tx"><b id="upT"></b><small id="upS"></small></div><button type="button" id="upGo"></button></div><div class="upn" id="upN"></div>
    <label class="upsw"><div class="tx">${T('Procurar ao abrir o programa')}<small>${T('Só avisa; nada é instalado sem você mandar.')}</small></div><input type="checkbox" id="upAuto" ${CFG.upAuto!==false?'checked':''}></label></div>
  <div class="tiles"><button type="button" class="card tile" id="aSite"><div class="dot" style="background:none"><img src="img/1byte-labs.svg" alt="1B" style="width:32px;height:32px"></div><div><b>Site</b><small>1bytelabs.com.br</small></div></button>
  <button type="button" class="card tile" id="aSup" style="border-color:var(--ac)"><div class="dot" style="background:var(--vio);color:#fff">${A.heart}</div><div><b>${T('Apoiar o projeto')}</b><small>${T('Contribua pelo LivePix')}</small></div></button>
  <button type="button" class="card tile" id="aLic"><div class="dot">${A.lic}</div><div><b>${T('Licenças')}</b><small>${T('Componentes usados')}</small></div></button></div>
  <div class="ft"><img src="img/1byte-labs.svg" alt="">${T('Um produto 1Byte Labs')}</div>`;
};

openSettings=async function(){
  let tabId='proj',keyQ='',keyCat='';
  const draft=JSON.parse(JSON.stringify(CFG)),before={theme:CFG.theme,lang:I18N.lang};
  let saved=false;
  let mics=[{id:'',label:'Microfone padrão do sistema'}],outs=[{id:'',label:'Saída padrão do sistema'}];
  try{const d=await navigator.mediaDevices.enumerateDevices();for(const x of d){if(x.kind==='audioinput'&&x.deviceId&&x.deviceId!=='default'&&x.deviceId!=='communications')mics.push({id:x.deviceId,label:x.label||('Microfone '+mics.length)});if(x.kind==='audiooutput'&&x.deviceId&&x.deviceId!=='default'&&x.deviceId!=='communications')outs.push({id:x.deviceId,label:x.label||('Saída '+outs.length)})}}catch(e){}
  const m=modal('',960),bx=m.firstElementChild;bx.classList.add('cfg2');
  let tempMb=null,stor=null;
  if(HOST){hc({type:'temp-info'}).then(r=>{tempMb=r.mb;draw()});hc({type:'storage-info'}).then(r=>{stor=r;draw()})}
  const fmtMb=v=>v>=1024?(v/1024).toFixed(1).replace('.',',')+' GB':v+' MB';
  const fmtBytes=v=>v>=1048576?fmtMb(Math.round(v/104857.6)/10).replace('.',','):v>0?Math.max(1,Math.round(v/1024))+' KB':'0 KB';
  /* tema e idioma aparecem na hora; fechar sem salvar volta ao que era */
  const revert=()=>{if(saved)return;if(CFG.theme!==before.theme){CFG.theme=before.theme;applyTheme()}if(I18N.lang!==before.lang)I18N.set(before.lang)};
  new MutationObserver((_,o)=>{if(!m.isConnected){o.disconnect();revert()}}).observe(document.body,{childList:true});

  const PAGES={
    proj:()=>head('Geral','Como o programa abre e guarda o seu trabalho.')
      +grp('Ao iniciar',row('Reabrir o último projeto','Volta direto para onde você parou.',sw('sReopen',draft.reopen))+row('Escolher layout ao iniciar','Mostra a janela de plataforma e formato.',sw('sAsk',draft.askLayout)))
      +grp('Segurança do trabalho',row('Cópia de recuperação','Os projetos já são salvos sozinhos. Esta cópia extra serve se o programa fechar de repente.',seg('sAuto',[[0,'Desligado'],[30,'30 s'],[60,'1 min'],[300,'5 min']],draft.autosave),true)),
    lang:()=>{
      const cur=draft.theme||'light';
      const th=(k,n,c)=>{const bg=c[1],ac=c[7],back=k==='auto'?'linear-gradient(115deg,#121722 50%,#eef0f6 50%)':bg;
        return `<button type="button" class="th ${cur===k?'on':''}" data-thk="${k}"><i style="background:${back}"><u style="background:${ac}"></u><s></s><s></s><em style="background:${ac}"></em></i><span>${n}</span></button>`};
      const dark=THEMES.find(x=>x[0]==='dark')[3].split(' '),light=THEMES.find(x=>x[0]==='light')[3].split(' ');
      return head('Aparência','Cores e idioma. A mudança aparece na hora.')
      +`<div class="grp"><h4>Tema</h4><div class="themes">${th('auto','Automático',dark)}${THEMES.map(x=>th(x[0],x[1],(x[3]||light.join(' ')).split(' '))).join('')}</div><small class="note">Automático acompanha o tema do Windows, inclusive a barra de título.</small></div>`
      +grp('Idioma',row('Idioma do programa','',seg('sLang',[['pt','Português (Brasil)'],['en','English'],['es','Español']],draft.lang||I18N.lang)));
    },
    edit:()=>head('Edição','Valores usados em projetos e clipes novos.')
      +grp('Duração padrão',row('Imagem','Ao colocar uma foto na linha do tempo.',step('sImg',draft.imgDur,1,.5,60))+row('Transição','Entre dois clipes.',step('sTr',draft.transDur,.1,.1,3)))
      +grp('Projeto',row('Taxa de quadros','',seg('sFps',[[24,'24'],[25,'25'],[30,'30'],[50,'50'],[60,'60']],draft.fps))+row('Código de tempo','',seg('sTc',[['ms','MM:SS.cc'],['ff','HH:MM:SS+quadro']],draft.tcfmt)))
      +grp('Exportação',row('Aviso sonoro ao terminar','',sw('sBeep',draft.beep))
        +row('Som de exportação pronta','',`<div class="snds" style="width:100%">${Object.entries(SND).map(([k,s])=>`<div class="snd ${(draft.sound||'sininho')===k?'on':''}" data-snd="${k}"><b>${s.n}</b></div>`).join('')}</div><select id="sSound" class="hidden">${opt(Object.entries(SND).map(([k,s])=>[k,s.n]),draft.sound||'sininho')}</select>`,true)),
    perf:()=>head('Desempenho','Como o ZL Cut usa o computador.')
      +(GPUS.length?`<div class="gpu"><div class="dot">${A.bolt}</div><div><small>${T('Placas encontradas')}</small>${GPUS.map(g=>`<b>${esc(g.name)}${g.integrated?' ('+T('integrada')+')':''}</b>`).join('')}</div><span class="ok">● ${T('em uso')}</span></div>`:'')
      +grp('Vídeo',row('Qualidade do preview','Não afeta a exportação.',sel_('sPrev',[['auto','Automática'],['360','360p'],['540','540p'],['720','720p'],['1080','1080p'],['1440','2K'],['2160','4K'],['4320','8K']],draft.prevQ))
        +row('Codificação do vídeo','',sel_('sEnc',encOpts(),draft.encPref))
        +row('Memória para exportar','Menos memória deixa a exportação mais lenta.',sel_('sRam',[[0,'Automático (recomendado)'],[2,'2 GB'],[3,'3 GB'],[4,'4 GB'],[6,'6 GB'],[8,'8 GB'],[12,'12 GB'],[16,'16 GB'],[24,'24 GB'],[32,'32 GB']],draft.ramGb||0))
        +row('Perfil de exportação','Quanto do computador a exportação pode usar.',seg('sProf',[['light','Leve'],['balanced','Equilibrado'],['fast','Rápido']],draft.expProf||'balanced')))
      +grp('Legendas e áudio',row('Modelo de legendas','',sel_('sCap',[['gpu','Preciso na placa de vídeo (mais rápido)'],['precise','Preciso no processador'],['fast','Rápido (menos preciso)']],draft.capQ))
        +row('Microfone da locução','',sel_('sMic',mics.map(x=>[x.id,x.label]),draft.mic))
        +row('Saída de áudio','Onde você ouve o projeto, a prévia e os efeitos.',sel_('sOut',outs.map(x=>[x.id,x.label]),draft.out)))
      +grp('',row('Extras (modelos de IA)','Baixe ou remova o que o programa usa.','<button type="button" id="sExtras">Gerenciar extras…</button>')),
    stor:()=>head('Armazenamento','Onde ficam os arquivos e quanto ocupam.')
      +`<div class="stats"><div><b>${tempMb==null?'…':fmtMb(tempMb)}</b><small>Temporários</small></div><div><b>${stor?fmtMb(stor.models+stor.comps+stor.ai):'…'}</b><small>Modelos e componentes</small></div><div><b>${stor?fmtBytes(stor.projectsB||0):'…'}</b><small>Projetos salvos</small></div></div>`
      +grp('Pastas',row('Pasta padrão de exportação','',`<div class="path"><input type="text" id="sDir" value="${esc(draft.exportDir||'')}" readonly placeholder="Última pasta usada"><button type="button" id="sDirB">📁</button><button type="button" id="sDirX">✕</button></div>`,true)
        +(HOST?row('Pasta dos projetos',stor&&stor.projMissing?'A pasta escolhida não está disponível agora; usando a padrão.':'Projetos e salvamento automático. Pode ser uma pasta do Google Drive: ao reinstalar, aponte a mesma e os projetos voltam.',`<div class="path"><input type="text" id="sPrj" value="${esc(stor?stor.projPath:'')}" readonly><button type="button" id="sPrjB" title="Escolher outra pasta">📁</button><button type="button" id="sPrjX" title="Voltar para a pasta padrão">Padrão</button></div>`,true):''))
      +grp('Limpeza',row('Arquivos temporários','Áudios gerados e gravados que ainda não estão em projetos salvos.','<button type="button" id="sTmp">Limpar</button>')
        +(HOST?row('Modelos e componentes','ffmpeg e modelos de legenda e de IA baixados.','<button type="button" data-od="data">Abrir pasta</button><button type="button" id="sExtras2">Gerenciar…</button>')
        +row('Projetos salvos','','<button type="button" data-od="projects">Abrir pasta</button>'):'')),
    keys:()=>{
      const groups={};for(const a of ACT)(groups[a[2]]=groups[a[2]]||[]).push(a);
      return head('Atalhos','Clique em um atalho para trocar a tecla. Esc cancela.')
      +`<div class="search"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input type="text" id="sKQ" placeholder="${T('Pesquisar por função ou tecla')}" value="${esc(keyQ)}"></div>`
      +`<div class="pills">${['',...Object.keys(groups)].map(g=>`<button type="button" data-cat="${esc(g)}" class="${keyCat===g?'on':''}">${T(g||'Todos')}</button>`).join('')}</div>`
      +Object.entries(groups).map(([g,list])=>`<div class="grp sk" data-c="${esc(g)}"><h4>${g}</h4><div class="card">${list.map(a=>{const ks=draft.keys[a[0]]||a[3];
          return `<div class="row key krow" data-a="${a[0]}"><div class="tx">${a[1]}</div><div class="ctl">${ks.length?ks.map((k,i)=>(i?'<i>ou</i>':'')+keyParts(k).map(x=>`<kbd>${KSYM[x]||x}</kbd>`).join('')).join(''):'<span class="none">sem tecla</span>'}</div></div>`}).join('')}</div></div>`).join('')
      +`<small id="sKN" style="display:none">Nenhum atalho encontrado.</small><div><button type="button" id="sKR">Restaurar padrões</button></div>`;
    },
    ai:()=>{
      const S=AIST,url=`http://127.0.0.1:${S.port||47820}/mcp`,tk=S.token||'…',hide=s=>s.split(tk).join('••••••••');
      const box=(id,txt)=>`<div style="position:relative;margin:6px 0 12px"><pre id="${id}" data-full="${esc(txt)}" style="margin:0;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:8px 70px 8px 8px;font:11px/1.45 Consolas,monospace;white-space:pre-wrap;word-break:break-all;user-select:text">${esc(hide(txt))}</pre><button type="button" data-cp="${id}" style="position:absolute;right:6px;top:6px">Copiar</button></div>`;
      const on=S.on&&S.mode!=='off',desc={off:'A IA não acessa o programa.',read:'Somente leitura: a IA vê, mas não altera.',edit:'A IA vê e edita o projeto. Ctrl+Z desfaz.'};
      return head('IA','Uma IA instalada neste computador pode ver e editar o seu projeto.')
      +`<div class="gpu"><div class="dot">${A.shield}</div><div><b>${T('Funciona só neste computador')}</b><small>${T('Protegido por uma senha (token). Não passa pelo navegador.')}</small></div></div>`
      +grp('',row('Integração com IA',desc[S.mode]||desc.off,seg('aiMode',[['off','Desligada'],['read','Somente leitura'],['edit','Leitura e edição']],S.mode||'off')))
      +`<div class="grp"><h4>Aplicativos</h4><div class="apps">${['claude','codex','antigravity'].map(k=>`<div class="app"><div class="av">${k==='claude'?'C':AINAMES[k][0]}</div><b>${k==='claude'?'Claude Code':AINAMES[k]}</b><div id="aiS_${k}" class="st"></div></div>`).join('')}</div><small class="note">Conectar grava só o trecho do ZL Cut na configuração da IA, com cópia do arquivo anterior. Com o ZL Cut aberto, você pede a edição na própria IA.</small></div>`
      +(S.error?`<small style="color:#ff8a8a">${esc(S.error)}</small>`:'')
      +(on?grp('Acesso',row('Token (senha)','Não compartilhe.',`<code id="aiTk" style="font:11px Consolas,monospace;user-select:text">${esc(tk.slice(0,6))}••••••••••••••••</code><button type="button" id="aiShow">Mostrar</button><button type="button" id="aiNew">Gerar novo</button>`),`● ${T('Ativa neste computador, porta')} ${S.port}.`)
        +`<details><summary style="cursor:pointer">Configuração manual</summary><small style="margin:6px 0">O token fica escondido aqui; o botão Copiar leva o texto completo.</small><b>Claude Code</b>`+box('aiC1',`claude mcp add --transport http --scope user zlcut ${url} --header "Authorization: Bearer ${tk}"`)
        +`<b>Codex (~/.codex/config.toml)</b>`+box('aiC2',`[mcp_servers.zlcut]\nurl = "${url}"\nhttp_headers = { Authorization = "Bearer ${tk}" }`)
        +`<b>Antigravity (~/.gemini/config/mcp_config.json)</b>`+box('aiC3',`{\n  "mcpServers": {\n    "zlcut": {\n      "serverUrl": "${url}",\n      "headers": { "Authorization": "Bearer ${tk}" }\n    }\n  }\n}`)
        +`<b>Claude Desktop (claude_desktop_config.json)</b>`+box('aiC4',JSON.stringify({mcpServers:{zlcut:{command:S.exe||'ZLCut.exe',args:['--mcp-stdio']}}},null,2))
        +`<small>O ChatGPT (aplicativo de conversa) e o aplicativo Gemini não são suportados: eles só se conectam a servidores na internet.</small></details>`:'');
    },
    about:()=>aboutHtml()
  };

  function draw(){
    if(!m.isConnected)return;
    const sc=bx.querySelector('.scroll'),top=sc&&bx.dataset.tab===tabId?sc.scrollTop:0,focusKQ=document.activeElement&&document.activeElement.id==='sKQ';
    bx.dataset.tab=tabId;
    bx.innerHTML=`<nav><h2>Configurações</h2>${TABS.map(([k,l],i)=>`<button type="button" data-t="${k}" class="${k===tabId?'on':''}">${A.icons[i]}<span>${l}</span></button>`).join('')}</nav><div class="main"><div class="scroll"><div class="pgx">${PAGES[tabId]()}</div></div><div class="act"><button type="button" id="sCancel">Cancelar</button><button type="button" class="p" id="sSave">Salvar</button></div></div>`;
    bx.querySelector('.scroll').scrollTop=top;
    wire();
    if(focusKQ){const i=bx.querySelector('#sKQ');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}}
  }
  function wire(){
    const q=id=>bx.querySelector('#'+id);
    bx.querySelector('nav').onclick=e=>{const b=e.target.closest('button');if(b){collect();tabId=b.dataset.t;draw()}};
    q('sCancel').onclick=()=>closeModal(m);
    q('sSave').onclick=()=>{collect();saved=true;Object.assign(CFG,draft);saveCfg();applyCfg();closeModal(m);toast('Configurações salvas')};
    for(const g of bx.querySelectorAll('[data-seg]'))g.onclick=e=>{const b=e.target.closest('button');if(!b)return;const s=q(g.dataset.seg);s.value=b.dataset.v;g.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));
      s.dispatchEvent(new Event('change'));
      if(g.dataset.seg==='sLang'){draft.lang=s.value;I18N.set(s.value);draw()}};
    for(const b of bx.querySelectorAll('[data-st]'))b.onclick=()=>{const i=b.parentNode.querySelector('input'),v=clamp(Math.round(((num(i.value)||0)+ +b.dataset.st)*10)/10,+i.dataset.min,+i.dataset.max);i.value=String(v).replace('.',',')};
    for(const i of bx.querySelectorAll('.step input'))i.onkeydown=e=>e.stopPropagation();
    for(const b of bx.querySelectorAll('[data-thk]'))b.onclick=()=>{draft.theme=b.dataset.thk;CFG.theme=draft.theme;applyTheme();bx.querySelectorAll('[data-thk]').forEach(x=>x.classList.toggle('on',x===b))};
    for(const s of bx.querySelectorAll('[data-snd]'))s.onclick=()=>{beep(s.dataset.snd);q('sSound').value=s.dataset.snd;bx.querySelectorAll('[data-snd]').forEach(x=>x.classList.toggle('on',x===s))};
    if(tabId==='about')aboutWire(bx);
    if(tabId==='ai')aiWire(bx,draft,draw);
    if(q('aSite'))q('aSite').onclick=()=>openUrl('https://1bytelabs.com.br');
    if(q('aSup'))q('aSup').onclick=()=>openUrl('https://livepix.gg/1bytelabs');
    if(q('sDirB'))q('sDirB').onclick=async()=>{if(!HOST)return;const r=await hc({type:'pick-folder'});if(r.path){draft.exportDir=r.path;draw()}};
    if(q('sDirX'))q('sDirX').onclick=()=>{draft.exportDir='';draw()};
    const setPrj=async np=>{
      const old=stor&&stor.projPath;const s2=await hc({type:'proj-dir-set',path:np});
      if(!s2.ok){alert(T('Não foi possível usar essa pasta: ')+s2.error);return}
      if(old&&s2.path&&old.toLowerCase()!==s2.path.toLowerCase()&&confirm(T('Copiar os projetos atuais para a nova pasta?')))await hc({type:'proj-move',from:old,to:s2.path});
      HOME.dir=null;stor=await hc({type:'storage-info'});toast(T('Pasta dos projetos alterada.'));draw();
    };
    if(q('sPrjB'))q('sPrjB').onclick=async()=>{const r=await hc({type:'pick-folder'});if(r.path)setPrj(r.path)};
    if(q('sPrjX'))q('sPrjX').onclick=()=>setPrj('');
    if(q('sTmp'))q('sTmp').onclick=async()=>{if(!HOST)return;const r=await hc({type:'temp-clean'});tempMb=r.mb;draw()};
    for(const id of ['sExtras','sExtras2'])if(q(id))q(id).onclick=()=>{collect();saved=true;Object.assign(CFG,draft);saveCfg();applyCfg();closeModal(m);openExtras()};
    for(const b of bx.querySelectorAll('[data-od]'))b.onclick=()=>HOST.postMessage({type:'open-dir',which:b.dataset.od});
    if(q('sKQ')){
      const nz=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s*\+\s*/g,'+');
      const filt=()=>{const v=nz(keyQ).trim();let any=false;
        for(const g of bx.querySelectorAll('.sk')){let n=0;
          for(const r of g.querySelectorAll('.krow')){const a=ACT.find(x=>x[0]===r.dataset.a),ks=draft.keys[a[0]]||a[3];
            const ok=!v||nz(r.firstElementChild.textContent+' '+a[1]).includes(v)||ks.some(k=>nz(k).includes(v))||nz(r.lastElementChild.textContent).includes(v);
            r.style.display=ok?'':'none';if(ok)n++}
          const show=n&&(!keyCat||keyCat===g.dataset.c);g.style.display=show?'':'none';if(show)any=true}
        q('sKN').style.display=any?'none':''};
      q('sKQ').oninput=e=>{keyQ=e.target.value;filt()};q('sKQ').onkeydown=e=>e.stopPropagation();
      bx.querySelector('.pills').onclick=e=>{const b=e.target.closest('button');if(!b)return;keyCat=b.dataset.cat;bx.querySelectorAll('.pills button').forEach(x=>x.classList.toggle('on',x===b));filt()};
      filt();
    }
    if(q('sKR'))q('sKR').onclick=()=>{draft.keys={};draw()};
    for(const r of bx.querySelectorAll('.krow'))r.onclick=()=>capture(r.dataset.a);
  }
  function collect(){
    const g=id=>bx.querySelector('#'+id);
    if(g('sAuto'))draft.autosave=+g('sAuto').value;if(g('sReopen'))draft.reopen=g('sReopen').checked;if(g('sAsk'))draft.askLayout=g('sAsk').checked;
    if(g('sImg'))draft.imgDur=clamp(num(g('sImg').value)||5,0.5,60);if(g('sTr'))draft.transDur=clamp(num(g('sTr').value)||0.6,0.1,3);
    if(g('sLang'))draft.lang=g('sLang').value;if(g('sFps'))draft.fps=+g('sFps').value;if(g('sTc'))draft.tcfmt=g('sTc').value;if(g('sBeep'))draft.beep=g('sBeep').checked;if(g('sSound'))draft.sound=g('sSound').value;
    if(g('sPrev'))draft.prevQ=g('sPrev').value;if(g('sEnc'))draft.encPref=g('sEnc').value;if(g('sRam'))draft.ramGb=+g('sRam').value;if(g('sProf'))draft.expProf=g('sProf').value;if(g('sCap'))draft.capQ=g('sCap').value;if(g('sMic'))draft.mic=g('sMic').value;if(g('sOut'))draft.out=g('sOut').value;
  }
  function capture(id){
    const a=ACT.find(x=>x[0]===id);
    const r=bx.querySelector(`[data-a="${id}"]`);r.lastElementChild.innerHTML='<span class="none">Pressione a nova tecla… (Esc cancela)</span>';
    window.__capturing=true;
    const h=e=>{
      e.preventDefault();e.stopPropagation();
      const ks=keyStr(e);if(!ks)return;
      removeEventListener('keydown',h,true);setTimeout(()=>window.__capturing=false,50);
      const now=draft.keys[id]||a[3];
      if(ks==='Escape'||(now.length===1&&now[0]===ks)){draw();return}
      const used=ACT.filter(b=>b[0]!==id&&(draft.keys[b[0]]||b[3]).includes(ks));
      const c=modal(`<h3>${T('Trocar atalho?')}</h3><div style="margin-bottom:8px">${T('Usar')} ${kbHtml(ks)} ${T('para')} <b>${esc(T(a[1]))}</b>?</div>`+
        used.map(b=>`<div class="hint" style="color:#ffb454;margin-bottom:4px">${T('Essa tecla já é usada em')} <b>${esc(T(b[1]))}</b>. ${T('Se trocar, essa função fica sem ela.')}</div>`).join('')+
        `<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px"><button id="kcN">${T('Cancelar')}</button><button class="pri" id="kcY">${T('Trocar')}</button></div>`,430);
      c.style.zIndex=120;
      c.querySelector('#kcN').onclick=()=>{closeModal(c);draw()};
      c.querySelector('#kcY').onclick=()=>{for(const b of used)draft.keys[b[0]]=(draft.keys[b[0]]||b[3]).filter(x=>x!==ks);draft.keys[id]=[ks];closeModal(c);draw()};
    };
    addEventListener('keydown',h,true);
  }
  draw();
};
}

/* =================== Extras (modelo aprovado em preview-extras.html) =================== */
{
const X={"css": ".exx button{font:inherit;color:inherit;background:var(--panel2);border:1px solid var(--line);border-radius:9px;padding:6px 14px;cursor:pointer}\n.exx button:hover{border-color:var(--ac)}\n.exx button.p{background:var(--vio);border-color:var(--vio);color:#fff;font-weight:600}\n.exx{width:720px;max-width:100%;max-height:100%;display:flex;flex-direction:column;background:var(--panel);border:1px solid var(--line);border-radius:16px;overflow:hidden;box-shadow:0 24px 70px #0009}\n.exx header{padding:18px 20px 14px;border-bottom:1px solid var(--line);background:radial-gradient(120% 200% at 0 0,color-mix(in srgb,var(--vio) 35%,transparent),transparent 65%);display:flex;gap:16px;align-items:center}\n.exx header div:first-child{flex:1}\n.exx h2{font-size:19px}\n.exx small{display:block;color:var(--mut);font-size:11.5px}\n.exx .use{text-align:right}\n.exx .use b{font-size:21px}\n.exx .scroll{overflow:auto;padding:16px 20px;display:flex;flex-direction:column;gap:15px}\n.exx h4{font-size:10.5px;text-transform:uppercase;letter-spacing:.08em;color:var(--mut);margin:0 0 6px 2px}\n.exx .card{border:1px solid var(--line);border-radius:12px;background:var(--panel2)}\n.exx .it{display:flex;gap:12px;align-items:center;padding:12px 14px}\n.exx .it+.it{border-top:1px solid var(--line)}\n.exx .dot{width:38px;height:38px;border-radius:11px;display:grid;place-items:center;flex:none;background:color-mix(in srgb,var(--ac) 16%,transparent);color:var(--ac)}\n.exx .tx{flex:1;min-width:0}\n.exx .tx b{font-weight:600}\n.exx .tg{font-style:normal;font-weight:600;font-size:10px;border-radius:99px;padding:1px 8px;margin-left:7px;border:1px solid var(--line);color:var(--mut)}\n.exx .tg.rec{color:#fff;background:var(--vio);border-color:var(--vio)}\n.exx .sz{color:var(--mut);font-size:11.5px;width:52px;text-align:right;flex:none}\n.exx .ac{width:126px;flex:none;display:flex;justify-content:flex-end;align-items:center;gap:8px}\n.exx .ok{color:#4cd6a0;font-size:12px;white-space:nowrap}\n.exx .x{padding:4px 9px;color:var(--mut)}\n.exx .pb{display:none;height:5px;border-radius:5px;background:var(--line);margin-top:7px;overflow:hidden}\n.exx .pb i{display:block;height:100%;width:0;background:var(--ac)}\n.exx footer{display:flex;gap:10px;align-items:center;padding:12px 20px;border-top:1px solid var(--line)}\n.exx footer small{flex:1}\n.exx{padding:0!important;text-align:left;max-width:96vw;max-height:92vh;overflow:hidden!important;display:flex;flex-direction:column;background:var(--panel)}.exx .scroll{flex:1;min-height:0}.exx small{display:block;color:var(--mut)}.exx .it,.exx .it .tx,.exx header div{text-align:left!important}.exx .use{text-align:right!important}.exx .sz{text-align:right!important}", "ff": "<svg viewBox=\"0 0 24 24\" width=\"19\" height=\"19\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 5h16v14H4zM8 5v14M16 5v14M4 10h4M16 10h4\"/></svg>", "cap": "<svg viewBox=\"0 0 24 24\" width=\"19\" height=\"19\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 5h16v14H4zM10 10c-3-2-3 6 0 4M17 10c-3-2-3 6 0 4\"/></svg>", "ai": "<svg viewBox=\"0 0 24 24\" width=\"19\" height=\"19\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z\"/></svg>"};
const st=document.createElement('style');st.textContent=X.css;document.head.appendChild(st);
const T=s=>I18N.tr(s);
let total=null;
const size=mb=>mb>=1024?(mb/1024).toFixed(1).replace('.',',')+' GB':Math.round(mb)+' MB';
const askTotal=()=>{if(HOST)hc({type:'storage-info'}).then(r=>{total=r.models+r.comps+r.ai;paintTot()})};
const paintTot=()=>{const e=extrasM&&extrasM.querySelector('#exTot');if(e)e.textContent=total==null?'…':size(total)};
window.refreshExtras=refreshExtras=function(){
  if(!extrasM||!extrasM.isConnected)return;
  const ai=typeof AI!=='undefined'?AI:{};
  const bar=p=>`<div class="pb" style="display:block"><i style="width:${p}%"></i></div>`;
  const ok='<span class="ok">✓ '+T('Instalado')+'</span>';
  const item=(icon,title,tag,desc,mb,right,progress)=>`<div class="it"><div class="dot">${icon}</div><div class="tx"><b>${T(title)}${tag?`<em class="tg ${tag==='recomendado'?'rec':''}">${T(tag)}</em>`:''}</b><small>${T(desc)}</small>${progress||''}</div><span class="sz">${mb}</span><div class="ac">${right}</div></div>`;
  const model=(q,title,tag,desc,mb)=>{
    const busy=modelBusy===q,p=busy?(parseInt((String(capStatus||'').match(/(\d+)\s*%/)||[])[1])||0):0;
    return item(X.cap,title,tag,desc,mb,
      busy?`<span>${p}%</span><button type="button" class="x" data-stop="1">${T('Cancelar')}</button>`:MODELS[q]?`${ok}<button type="button" class="x" data-rm="${q}" title="${T('Remover')}">🗑</button>`:`<button type="button" class="p" data-in="${q}">${T('Instalar')}</button>`,busy?bar(p):'');
  };
  const ffBusy=!!FFST&&!FFOK,fp=parseInt(FFST)||0;
  extrasM.querySelector('#exL').innerHTML=
    `<div class="grp"><h4>${T('Essencial')}</h4><div class="card">`+item(X.ff,'Motor de vídeo (ffmpeg)','necessário','Necessário para exportar e para a maior parte da edição. Baixado de gyan.dev.','75 MB',
      FFOK?ok:ffBusy?`<span>${fp}%</span><button type="button" class="x" data-stop="1">${T('Cancelar')}</button>`:`<button type="button" class="p" data-ff="1">${T('Instalar')}</button>`,ffBusy?bar(fp):'')+`</div></div>`+
    `<div class="grp"><h4>${T('Legendas automáticas · uma já basta')}</h4><div class="card">`+
      model('gpu','Preciso, na placa de vídeo','recomendado','Whisper turbo na placa (Vulkan): o mais rápido. Cerca de 1 GB de memória de vídeo; mesmo modelo do preciso no processador.','575 MB')+
      model('fast','Rápido, no processador','','Modelo pequeno: rápido, mas erra mais palavras.','190 MB')+
      model('precise','Preciso, no processador','','Modelo grande: mais lento e bem fiel.','575 MB')+`</div></div>`+
    `<div class="grp"><h4>${T('Inteligência artificial')}</h4><div class="card">`+item(X.ai,'Remover fundo (ONNX Runtime)','','Tira o fundo de vídeos e imagens, usando a placa de vídeo (DirectML). Baixado uma única vez.','210 MB',
      ai.inst!=null?`<span>${ai.inst}%</span>`:ai.installed?`${ok}<button type="button" class="x" data-aix="remove" title="${T('Remover')}">🗑</button>`:`<button type="button" class="p" data-aix="install">${T('Instalar')}</button>`,ai.inst!=null?bar(ai.inst):'')+`</div></div>`;
};
window.openExtras=openExtras=function(){
  if(!HOST){toast('Os extras são gerenciados pelo aplicativo instalado.');return}
  HOST.postMessage({type:'model-status'});HOST.postMessage({type:'ai-status'});
  extrasM=modal(`<header><div style="flex:1"><h2>Extras</h2><small>${T('Componentes baixados só quando você precisa, direto das fontes oficiais.')}</small></div><div class="use"><b id="exTot">…</b><small>${T('ocupados')}</small></div></header><div class="scroll" id="exL"></div><footer><button type="button" id="exLic">${T('Licenças')}</button><button type="button" id="exDir">${T('Abrir pasta')}</button><span style="flex:1"></span><button type="button" class="p" id="exX">${T('Concluir')}</button></footer>`,720);
  extrasM.firstElementChild.classList.add('exx');
  extrasM.querySelector('#exLic').onclick=openLicenses;
  extrasM.querySelector('#exDir').onclick=()=>HOST.postMessage({type:'open-dir',which:'data'});
  extrasM.querySelector('#exX').onclick=()=>{closeModal(extrasM);extrasM=null};
  extrasM.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    if(d.ff)ffPrompt(true);
    else if(d.stop)HOST.postMessage({type:'comp-cancel'});
    else if(d.in){if(modelBusy)return;if(!FFOK){ffPrompt(true);return}if(!confirm(modelConfirm(d.in)))return;modelBusy=d.in;capStatus='Iniciando download…';HOST.postMessage({type:'model-download',quality:d.in});refreshExtras()}
    else if(d.rm){if(confirm(T('Remover este modelo? Você poderá baixá-lo de novo depois.')))HOST.postMessage({type:'model-remove',quality:d.rm})}
    else if(d.aix==='install'){if(!confirm(T('Baixar o mecanismo de IA (cerca de 210 MB) de nuget.org e github.com? É feito uma única vez e roda no seu computador.')))return;AI.inst=0;HOST.postMessage({type:'ai-install'});refreshExtras()}
    else if(d.aix==='remove'){if(confirm(T('Remover este componente? Você poderá baixá-lo de novo depois.')))HOST.postMessage({type:'ai-remove'})}
    setTimeout(askTotal,800);
  });
  refreshExtras();askTotal();
};
/* o total ocupado acompanha instalações e remoções */
const _oh=onHost;onHost=function(m){_oh.apply(this,arguments);if(extrasM&&m&&['models','model-done','comp-done','ai-status','ai-installed'].includes(m.type))askTotal()};
}
