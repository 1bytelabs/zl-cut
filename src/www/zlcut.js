'use strict';
/* ===== ZL Cut: configurações, atalhos, projeto, layout inicial, extras e barra da timeline ===== */
const VERSION='2.45.0';
function encOpts(){
  const o=[['auto','Automática — usa a melhor placa de vídeo (recomendado)']];
  for(const [v,e] of Object.entries(ENC_V)){
    if(!(ENC&&ENC.includes(e)))continue;
    const g=GPUS.filter(x=>x.vendor===v).sort((a,b)=>a.integrated-b.integrated)[0];
    o.push([v,(g?g.name:({nvidia:'NVIDIA',amd:'AMD',intel:'Intel'})[v])+(g&&g.integrated?' (integrada)':g?' (dedicada)':'')]);
  }
  o.push(['cpu','Processador (x264) — mais lento e usa mais o computador']);
  return o;
}
function encHint(){return GPUS.length?'Placas encontradas: '+GPUS.map(g=>g.name+(g.integrated?' (integrada)':'')).join(' · '):''}
const CFG_DEF={autosave:60,reopen:false,askLayout:true,exportDir:'',imgDur:5,transDur:0.6,fps:30,tcfmt:'ms',beep:true,sound:'sininho',prevQ:'auto',encPref:'auto',ramGb:0,expProf:'balanced',capQ:'gpu',out:'',recCount:5,recPlay:false,mic:'',keys:{},lastProject:'',projQ:1080,theme:'auto',aiMode:'off'};
let CFG=Object.assign({},CFG_DEF);
try{Object.assign(CFG,JSON.parse(localStorage.getItem('zlcut.cfg')||'{}'))}catch(e){}
/* ---------- tema (claro / escuro / automático) ---------- */
const THEME_MQ=window.matchMedia?matchMedia('(prefers-color-scheme: dark)'):null;
/* chave, nome, claro?, e as cores: fundo, painel, painel2, painel3, linha, texto, apagado, destaque, botão, palco, fundo das faixas, mais escuro */
const TVARS=['bg','panel','panel2','panel3','line','tx','mut','ac','vio','stage','deep','deeper'];
const THEMES=[['dark','ZL Roxo',0,'#0a0d13 #121722 #19202e #232c3d #283145 #e9edf6 #8b96ab #a98bf2 #7454e0 #05070b #0f131c #0a0d13'],['ocean','Oceano',0,'#07111C #0E1E30 #14283E #1D3652 #284766 #E4F0FA #86A0B8 #4FB3FF #1F7AD6 #05090f #0a1624 #06101a'],
 ['emerald','Esmeralda',0,'#08130F #10221B #162D24 #1F3D31 #2C5243 #E3F3EC #86A89A #4FD8A4 #148A62 #050b08 #0b1913 #06100c'],
 ['sunset','Pôr do sol',0,'#150E0A #241812 #2F2018 #402C21 #55392A #F8ECE2 #B29A88 #FF9F5A #D9601F #0c0806 #1b120d #100a07'],
 ['carmine','Carmim',0,'#140A0E #231218 #2E1820 #40212C #55303D #F7E8EC #B0909A #FF6B7D #C92F47 #0c0608 #1a0d12 #10080b'],
 ['pink','Rosa neon',0,'#120A18 #1F1129 #2A1736 #3A214A #4E2F62 #F6E9FA #A993B5 #FF6FD1 #C2359E #0a060d #180d20 #0e0813'],
 ['graphite','Grafite',0,'#101112 #1A1C1E #222527 #2E3134 #3B3F43 #ECEDEE #979CA1 #C8CDD3 #5D646C #0a0a0a #151617 #0c0d0e'],
 ['black','Preto puro',0,'#000000 #0B0B0D #131316 #1D1D22 #2A2A31 #F0F0F4 #8C8C97 #8FA8FF #4A63D8 #000000 #060607 #000000'],
 ['gold','Dourado',0,'#0F0E0A #1B1912 #242118 #322E21 #453F2D #F4EFE0 #A89F88 #E9C15A #9C7415 #090806 #15130e #0b0a07'],
 ['light','Claro',1,'#eef0f5 #ffffff #f5f6fa #e9ebf3 #e1e4ee #1b2030 #646e85 #6b46e5 #6b46e5 #cfd3e0 #f8f9fc #eef0f5'],['sand','Claro areia',1,'#F3EEE6 #FFFCF7 #F6F1E9 #EAE2D5 #D6CBB9 #2B2419 #7A6E5C #B35A1F #B35A1F #E4DCCD #FAF6EF #EDE6DA']];
const sysDark=()=>(THEME_MQ&&THEME_MQ.matches)||!THEME_MQ;
function themeDef(){const k=CFG.theme||'light';return THEMES.find(x=>x[0]===(k==='auto'?(sysDark()?'dark':'light'):k))||THEMES[0]}
function effTheme(){return themeDef()[2]?'light':'dark'}
function applyTheme(){
  const e=effTheme(),d=themeDef(),st=document.documentElement.style,cols=d[3]?d[3].split(' '):null;document.documentElement.dataset.theme=e;
  TVARS.forEach((v,i)=>{if(cols)st.setProperty('--'+v,cols[i]);else st.removeProperty('--'+v)});
  const h=window.chrome&&window.chrome.webview;
  if(h){const bg=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();h.postMessage({type:'set-theme',dark:e==='dark',bg,tx:getComputedStyle(document.documentElement).getPropertyValue('--tx').trim()})}
}
applyTheme();if(THEME_MQ&&THEME_MQ.addEventListener)THEME_MQ.addEventListener('change',()=>{if(CFG.theme==='auto')applyTheme()});
const saveCfg=()=>{try{localStorage.setItem('zlcut.cfg',JSON.stringify(CFG))}catch(e){}};

/* ---------- ponte com o aplicativo ---------- */
const W2=new Map();let zid=1;
function hc(msg){return new Promise(ok=>{const id='z'+(zid++);W2.set(id,ok);if(msg.title)msg.title=I18N.tr(msg.title);if(msg.label)msg.label=I18N.tr(msg.label);HOST.postMessage(Object.assign({id},msg))})}
document.addEventListener('i18n',()=>{const pn=$('#pname');if(pn&&DEFNAMES.includes(pn.value)){pn.value=I18N.tr('Meu projeto');titleUpd()}else if(pn)titleUpd();if(HOST)HOST.postMessage({type:'set-lang',lang:I18N.lang})});if(HOST)HOST.postMessage({type:'set-lang',lang:I18N.lang});
const _onHost=onHost;
onHost=function(m){
  if(m&&m.id&&W2.has(m.id)){const f=W2.get(m.id);W2.delete(m.id);f(m);return}
  if(m.type==='close-request'){closeRequest();return}
  if(m.type==='export-done'&&m.ok&&CFG.beep)beep();
  _onHost(m);
  if(['models','model-progress','model-done'].includes(m.type))refreshExtras();
};

/* ---------- janelas ---------- */
function modal(html,w=480){const m=document.createElement('div');m.className='modal';m.style.display='flex';m.style.zIndex=90;m.innerHTML=`<div class="bx" style="width:${w}px">${html}</div>`;document.body.appendChild(m);return m}
const closeModal=m=>m&&m.remove();
const anyModal=()=>[...document.querySelectorAll('.modal')].some(m=>m.style.display==='flex');

/* ---------- projeto ---------- */
var MARKERS=[];
const proj={path:null};
const DEFNAMES=['Meu projeto','My project','Mi proyecto'];
function titleUpd(){document.title=(dirty?'• ':'')+($('#pname').value||I18N.tr('Projeto'))+' — ZL Cut';const h=$('#dirtyHint');if(h)h.textContent=dirty?'● alterações não salvas':''}
window.__titleUpd=titleUpd;$('#pname').addEventListener('input',titleUpd);
function resetProject(){
  stop();endSrc();clips=[];MARKERS=[];AICONV={sid:'',cwd:'',reqs:[]};setTracks();renderLabels();media.clear();cleanObjs();hist.length=0;redo.length=0;selId=null;t=0;
  $('#pname').value=I18N.tr('Meu projeto');proj.path=null;proj.id=null;dirty=false;renderPanel();refresh();titleUpd();
}
async function projectData(){
  const used=new Set(clips.map(c=>c.media).filter(Boolean));
  for(const m of media.values())if(used.has(m.id)&&!m.path&&HOST){try{await saveTemp(m)}catch(e){}}
  return{app:'zlcut',v:1,name:$('#pname').value,ratio:$('#selRatio').value,fps:FPS,uid,clips,mk:MARKERS,ai:AICONV,tl:TL,trk:TRK,
    media:[...media.values()].filter(m=>used.has(m.id)&&m.path).map(m=>({id:m.id,path:m.path,name:m.name,kind:m.kind}))};
}
async function saveProject(as){
  if(!HOST){toast('Salvar projeto funciona no aplicativo instalado.');return false}
  let path=proj.path;
  if(!path||as){const r=await hc({type:'pick-save',name:$('#pname').value||'Projeto',ext:'zlcut',title:'Salvar projeto',dir:''});if(!r.path)return false;path=r.path}
  const w=await hc({type:'write-text',path,data:JSON.stringify(await projectData())});
  if(!w.ok){alert('Não foi possível salvar: '+w.error);return false}
  if(path!==proj.path)await linkExt(path);
  proj.path=path;CFG.lastProject=path;saveCfg();dirty=false;titleUpd();HOST.postMessage({type:'recovery-clear'});toast('Projeto salvo');return true;
}
async function loadProject(o,path){
  resetProject();
  let r=await hc({type:'reg-media',paths:(o.media||[]).map(m=>m.path)});
  if(r.missing.length&&HOST){
    // arquivos em outro lugar (ex.: a letra do disco mudou depois de formatar): o programa já tentou outras unidades; agora pergunta uma vez onde estão
    if(confirm(I18N.tr('Alguns arquivos de mídia não foram encontrados')+' ('+r.missing.length+').\n\n'+I18N.tr('Quer apontar a pasta onde eles estão agora? O programa procura os arquivos pelo nome e religa todos de uma vez.'))){
      const f=await hc({type:'pick-folder'});
      if(f.path){const r2=await hc({type:'reg-media',paths:r.missing,search:f.path});r={files:r.files.concat(r2.files),missing:r2.missing}}
    }
  }
  const idmap=new Map();
  for(const f of r.files){
    const kind=kindOf(f.name);if(!kind)continue;
    await loadMedia([{name:f.name,url:`https://media.local/${f.id}/${encodeURIComponent(f.name)}`,path:f.path,size:f.size,kind}]);
    const nm=[...media.values()].find(m=>m.path===f.path),old=o.media.find(m=>m.path===(f.orig||f.path));
    if(nm&&old)idmap.set(old.id,nm.id);
  }
  let dropped=0;clips=[];setTracks(o.tl,o.trk);renderLabels();
  for(const c of o.clips){if(c.media){const nid=idmap.get(c.media);if(!nid){dropped++;continue}c.media=nid}clips.push(c)}
  MARKERS=Array.isArray(o.mk)?o.mk:[];
  AICONV=(o.ai&&Array.isArray(o.ai.reqs))?{sid:String(o.ai.sid||''),cwd:String(o.ai.cwd||''),reqs:o.ai.reqs.slice(-100),ai:o.ai.ai||'claude',by:o.ai.by||{},folder:String(o.ai.folder||'')}:{sid:'',cwd:'',reqs:[]};
  uid=Math.max(uid,o.uid||0)+1;
  $('#pname').value=o.name||I18N.tr('Meu projeto');
  if(o.ratio){ensureRatio(o.ratio);$('#selRatio').value=o.ratio;$('#selRatio').dispatchEvent(new Event('change'))}
  FPS=o.fps||30;
  cleanObjs();hist.length=0;redo.length=0;selId=null;t=0;refresh();renderPanel();
  proj.path=path||null;dirty=false;
  {const le=path&&HOME.idx.find(p=>samePath(p.ext,path)&&!p.trashed);if(le)proj.id=le.id}
  titleUpd();aiFolderCheck(true);
  if(r.missing.length||dropped)alert(`Algumas mídias não foram encontradas e os clipes delas foram removidos (${dropped}):\n\n`+r.missing.join('\n'));
}
function askSave(){
  return new Promise(ok=>{
    const m=modal(`<h3>Salvar alterações?</h3><div class="hint" style="margin-bottom:16px">O projeto "${esc($('#pname').value||'Meu projeto')}" tem alterações não salvas.</div>
      <div style="display:flex;gap:8px;justify-content:flex-end"><button id="asC">Cancelar</button><button id="asN">Não salvar</button><button class="pri" id="asS">Salvar</button></div>`,440);
    m.querySelector('#asC').onclick=()=>{closeModal(m);ok('cancel')};
    m.querySelector('#asN').onclick=()=>{closeModal(m);ok('discard')};
    m.querySelector('#asS').onclick=async()=>{closeModal(m);ok(await saveProject(false)?'saved':'cancel')};
  });
}
async function guardDirty(){if(!dirty)return true;const r=await askSave();return r!=='cancel'}
async function newProject(){if(!await guardDirty())return;resetProject();if(HOST)HOST.postMessage({type:'recovery-clear'});showLayout(false)}
async function openProject(){
  if(!HOST){toast('Abrir projeto funciona no aplicativo instalado.');return}
  if(!await guardDirty())return;
  const o=await hc({type:'pick-open',ext:'zlcut',label:'Projeto ZL Cut',title:'Abrir projeto'});if(!o.path)return;
  const rd=await hc({type:'read-text',path:o.path});if(!rd.ok){alert('Não foi possível abrir: '+rd.error);return}
  try{const obj=JSON.parse(rd.text);if(obj.app!=='zlcut')throw new Error('não é um projeto do ZL Cut');await loadProject(obj,o.path);CFG.lastProject=o.path;saveCfg()}
  catch(e){alert('Arquivo de projeto inválido: '+e.message)}
}
async function closeRequest(){
  HOST.postMessage({type:'close-ack'});
  if(exporting&&!confirm('Há uma exportação em andamento. Fechar mesmo assim?'))return;
  if(dirty){const r=await askSave();if(r==='cancel')return}
  HOST.postMessage({type:'recovery-clear'});HOST.postMessage({type:'close-ok'});
}
let autoTimer=null;
function startAutosave(){
  clearInterval(autoTimer);if(!HOST||!CFG.autosave)return;
  autoTimer=setInterval(async()=>{if(dirty&&!exporting&&clips.length){try{HOST.postMessage({type:'autosave',data:JSON.stringify(Object.assign(await projectData(),{rid:proj.id||'',rpath:proj.path||'',rts:Date.now()}))})}catch(e){}}},CFG.autosave*1000);
}

/* ---------- novo projeto: formato, destino e qualidade ---------- */
const NFMT=[
  {n:'Horizontal',r:'16:9',d:'YouTube · TV · Facebook'},
  {n:'Vertical',r:'9:16',d:'Reels · Shorts · TikTok'},
  {n:'Quadrado',r:'1:1',d:'Posts e carrosséis'},
  {n:'Retrato',r:'4:5',d:'Feed do Instagram'},
  {n:'Clássico',r:'4:3',d:'Apresentações'},
  {n:'Cinema',r:'21:9',d:'Widescreen de filme'}];
const NDEST=[
  ['YouTube','16:9',1080,'#FF4D4D'],['Shorts','9:16',1080,'#FF4D4D'],['Reels','9:16',1080,'#E1306C'],['TikTok','9:16',1080,'#5EE6C4'],
  ['Stories','9:16',1080,'#F3B95F'],['Feed Instagram','4:5',1080,'#E1306C'],['Facebook','16:9',1080,'#5B8DEF'],['Post quadrado','1:1',1080,'#A98BF2'],['Filme / TV','21:9',1440,'#F3B95F']];
const NQ=[[720,'HD','720p'],[1080,'Full HD','1080p'],[1440,'2K','1440p'],[2160,'4K','2160p']];
const NFPS=[24,25,30,50,60];
function showLayout(first){
  let fi=Math.max(0,NFMT.findIndex(x=>x.r===($('#selRatio').value||'16:9'))),dest=-1,qi=Math.max(0,NQ.findIndex(x=>x[0]===(CFG.projQ||1080)));
  let nameV=DEFNAMES.includes($('#pname').value)?'':$('#pname').value;
  let fpi=Math.max(0,NFPS.indexOf(CFG.fps||30));
  const m=modal('',780);const bx=m.firstElementChild;
  const dims=(r,sd)=>{const [a,b]=r.split(':').map(Number);return a>=b?[Math.round(sd*a/b/2)*2,sd]:[sd,Math.round(sd*b/a/2)*2]};
  const shape=(r,maxW,maxH)=>{const [a,b]=r.split(':').map(Number);const k=Math.min(maxW/a,maxH/b);return [a*k,b*k]};
  const draw=()=>{
    const f=NFMT[fi],[w,h]=dims(f.r,NQ[qi][0]);const [pw,ph]=shape(f.r,190,150);
    bx.innerHTML=`<style>
      .nl{display:grid;grid-template-columns:1fr 230px;gap:22px}
      .nl h4{margin:0 0 8px;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--ac)}
      .nl-fm{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
      .nl-t{border:1px solid var(--line);background:var(--deep);border-radius:12px;padding:10px 8px 9px;cursor:pointer;text-align:center;transition:.15s}
      .nl-t:hover{border-color:color-mix(in srgb,var(--vio) 53%,transparent);transform:translateY(-1px)}
      .nl-t.on{border-color:var(--ac);background:color-mix(in srgb,var(--vio) 12%,transparent);box-shadow:0 0 0 1px var(--ac),0 6px 22px color-mix(in srgb,var(--vio) 25%,transparent)}
      .nl-t .scr{height:64px;display:grid;place-items:center}
      .nl-t .scr i{display:block;border-radius:4px;background:linear-gradient(135deg,var(--vio),#5EE6C4);opacity:.85}
      .nl-t.on .scr i{opacity:1}
      .nl-t b{display:block;font-size:12px;margin-top:6px}.nl-t span{display:block;font-size:10.5px;color:var(--mut)}
      .nl-d{display:flex;flex-wrap:wrap;gap:6px}
      .nl-c{border:1px solid var(--line);background:var(--deep);border-radius:99px;padding:5px 11px 5px 8px;font-size:11.5px;cursor:pointer;display:flex;align-items:center;gap:6px;color:var(--tx)}
      .nl-c u{width:8px;height:8px;border-radius:50%;display:block}
      .nl-c:hover{border-color:color-mix(in srgb,var(--vio) 53%,transparent)}.nl-c.on{border-color:var(--ac);background:color-mix(in srgb,var(--vio) 16%,transparent)}
      .nl-q{position:relative;padding:4px 6px 0}
      .nl-q input{width:100%}
      .nl-fp{display:flex;gap:6px}.nl-fp b{flex:1;text-align:center;border:1px solid var(--line);background:var(--deep);border-radius:9px;padding:7px 0;font-size:12px;cursor:pointer;font-weight:600;color:var(--tx)}.nl-fp b:hover{border-color:color-mix(in srgb,var(--vio) 53%,transparent)}.nl-fp b.on{border-color:var(--ac);background:color-mix(in srgb,var(--vio) 16%,transparent);color:var(--ac)}
      .nl-ql{display:flex;justify-content:space-between;margin-top:2px}.nl-ql span{font-size:11px;color:var(--mut);text-align:center;width:25%}.nl-ql span.on{color:var(--ac);font-weight:700}
      .nl-pv{background:var(--deeper);border:1px solid var(--line);border-radius:14px;padding:16px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:10px;min-height:260px}
      .nl-pv .mon{display:grid;place-items:center;height:156px}
      .nl-pv .mon div{background:linear-gradient(135deg,#1b2736,#0b1118);border:2px solid var(--ac);border-radius:8px;box-shadow:0 0 28px color-mix(in srgb,var(--vio) 33%,transparent);display:grid;place-items:center;color:var(--ac)}
    </style>
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px">
      <img src="img/zlcut.png" width="38" height="38" style="border-radius:9px">
      <div style="flex:1"><h3 style="margin:0">Novo projeto</h3><div class="hint">Escolha o formato da tela. Dá para trocar a qualquer momento pelo seletor de proporção do reprodutor.</div></div>
      <input id="nlName" placeholder="Nome do projeto" maxlength="60" value="${esc(nameV)}" style="width:190px">
    </div>
    <div class="nl"><div>
      <h4>Formato da tela</h4>
      <div class="nl-fm" id="nlF">${NFMT.map((x,i)=>{const [sw,sh]=shape(x.r,64,52);return `<div class="nl-t${i===fi?' on':''}" data-i="${i}"><div class="scr"><i style="width:${sw}px;height:${sh}px"></i></div><b>${x.n} · ${x.r}</b><span>${x.d}</span></div>`}).join('')}</div>
      <h4 style="margin-top:16px">Onde vai ser publicado? <span style="text-transform:none;letter-spacing:0;color:var(--mut)">(opcional, só ajusta o formato)</span></h4>
      <div class="nl-d" id="nlD">${NDEST.map((x,i)=>`<div class="nl-c${i===dest?' on':''}" data-i="${i}"><u style="background:${x[3]}"></u>${x[0]}</div>`).join('')}</div>
      <h4 style="margin-top:16px">Qualidade de trabalho</h4>
      <div class="nl-q"><input type="range" id="nlQ" min="0" max="3" step="1" value="${qi}"><div class="nl-ql">${NQ.map((x,i)=>`<span class="${i===qi?'on':''}">${x[1]}<br>${x[2]}</span>`).join('')}</div></div>
      <h4 style="margin-top:16px">Quadros por segundo</h4>
      <div class="nl-fp" id="nlFp">${NFPS.map((x,i)=>`<b class="${i===fpi?'on':''}" data-i="${i}">${x}</b>`).join('')}</div>
    </div>
    <div class="nl-pv"><div class="mon"><div style="width:${pw}px;height:${ph}px"><span style="font-size:11px;opacity:.9">${f.r}</span></div></div>
      <div><b style="font-size:15px">${f.n}</b><div style="font-size:20px;font-weight:800;margin:4px 0">${w} × ${h}</div><div class="hint">${NQ[qi][1]} · ${NFPS[fpi]} fps${dest>=0?`<br>Pronto para ${NDEST[dest][0]}`:''}</div></div>
    </div></div>
    <label class="chk" style="margin-top:14px"><input type="checkbox" id="nlAsk" ${CFG.askLayout?'':'checked'}> Não mostrar esta janela ao abrir o programa</label>
    <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px"><button id="nlL">Decidir depois</button><button class="pri" id="nlOk">Criar projeto</button></div>`;
    bx.querySelector('#nlF').onclick=e=>{const d=e.target.closest('[data-i]');if(d){fi=+d.dataset.i;dest=-1;draw()}};
    bx.querySelector('#nlD').onclick=e=>{const d=e.target.closest('[data-i]');if(!d)return;dest=+d.dataset.i;const [,r,qq]=NDEST[dest];fi=Math.max(0,NFMT.findIndex(x=>x.r===r));qi=Math.max(qi,NQ.findIndex(x=>x[0]===qq));draw()};
    bx.querySelector('#nlQ').oninput=e=>{qi=+e.target.value;draw()};
    bx.querySelector('#nlFp').onclick=e=>{const d=e.target.closest('[data-i]');if(d){fpi=+d.dataset.i;draw()}};
    const nm=bx.querySelector('#nlName');nm.oninput=()=>nameV=nm.value;
    bx.querySelector('#nlL').onclick=()=>{CFG.askLayout=!bx.querySelector('#nlAsk').checked;saveCfg();closeModal(m)};
    bx.querySelector('#nlOk').onclick=()=>{
      CFG.askLayout=!bx.querySelector('#nlAsk').checked;CFG.projQ=NQ[qi][0];CFG.fps=NFPS[fpi];FPS=CFG.fps;saveCfg();
      $('#selRatio').value=f.r;$('#selRatio').dispatchEvent(new Event('change'));
      if(nm.value.trim()){$('#pname').value=nm.value.trim();$('#pname').dispatchEvent(new Event('input'))}
      closeModal(m);toast(`Projeto ${f.n} (${f.r}) · ${w}×${h} · ${NFPS[fpi]} fps`);
    };
  };
  draw();
}

/* ---------- Extras ---------- */
let extrasM=null;
function extraRow(name,desc,mb,state,actions){return `<div style="display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--line)"><div style="flex:1"><b>${name}</b> <span class="hint">${mb}</span><div class="hint">${desc}</div></div><div>${state}</div><div>${actions}</div></div>`}
function refreshExtras(){
  if(!extrasM||!extrasM.isConnected)return;
  const st=(k)=>MODELS[k]?'<span style="color:var(--mint)">● Instalado'+(MODMB[k]?' · '+(MODMB[k]>=1024?(MODMB[k]/1024).toFixed(1).replace('.',',')+' GB':MODMB[k]+' MB'):'')+'</span>':'<span class="hint">Não instalado</span>';
  const act=(k)=>modelBusy===k?`<span class="hint">${capStatus||'Baixando…'}</span>`:(MODELS[k]?`<button data-rm="${k}">Remover</button>`:`<button class="pri" data-in="${k}">Instalar</button>`);
  extrasM.querySelector('#exL').innerHTML=
    extraRow('Motor de vídeo (ffmpeg)','Necessário para exportar vídeo e para a maior parte da edição. Baixado do site oficial (gyan.dev).','≈ 75 MB',FFOK?'<span style="color:var(--mint)">● Instalado</span>':'<span style="color:#ffb454">● Necessário</span>',FFOK?'':'<button class="pri" data-ff="1">Baixar</button>')+
    extraRow('Legendas automáticas · Preciso na placa de vídeo (recomendado)','Whisper grande (turbo) na placa de vídeo (Vulkan): o jeito mais rápido. Usa o mesmo modelo do "Preciso no processador" e precisa de cerca de 1 GB de memória de vídeo.','≈ 575 MB',st('gpu'),act('gpu'))+
    extraRow('Legendas automáticas · Rápido (processador)','Whisper pequeno no processador. Rápido, mas erra mais palavras. Só o modelo: o motor já vem no programa.','≈ 190 MB',st('fast'),act('fast'))+
    extraRow('Legendas automáticas · Preciso no processador','Whisper grande no processador. Mais lento, bem fiel. Só o modelo: o motor já vem no programa.','≈ 575 MB',st('precise'),act('precise'))+
    extraRow('Mecanismo de IA (ONNX Runtime)','Remove o fundo de vídeos e imagens, usando a placa de vídeo (DirectML). Baixado uma única vez.','≈ 210 MB',(typeof AI!=='undefined'&&AI.installed)?'<span style="color:var(--mint)">● Instalado</span>':'<span class="hint">Não instalado</span>',(typeof AI==='undefined')?'':(AI.inst!=null?`<span class="hint">${I18N.tr('Baixando…')} ${AI.inst}%</span>`:(AI.installed?'<button data-aix="remove">Remover</button>':'<button class="pri" data-aix="install">Instalar</button>')));
}
function openExtras(){
  if(!HOST){toast('Os extras são gerenciados pelo aplicativo instalado.');return}
  HOST.postMessage({type:'model-status'});
  extrasM=modal(`<h3>Extras</h3><div class="hint" style="margin-bottom:6px">Componentes opcionais, baixados só quando você precisa. Tudo é baixado direto das fontes oficiais e fica em AppData\\Local\\EditorVideo.</div><div id="exL"></div><div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px"><button id="exLic">Licenças</button><button class="pri" id="exX">Concluir</button></div>`,640);
  extrasM.querySelector('#exLic').onclick=openLicenses;
  extrasM.querySelector('#exX').onclick=()=>{closeModal(extrasM);extrasM=null};
  extrasM.addEventListener('click',e=>{
    const i=e.target.closest('[data-in]'),r=e.target.closest('[data-rm]'),ff=e.target.closest('[data-ff]');
    if(ff){ffPrompt(true);return}
    if(i){const q=i.dataset.in;if(modelBusy)return;if(!FFOK){ffPrompt(true);return}if(!confirm(modelConfirm(q)))return;modelBusy=q;capStatus='Iniciando download…';HOST.postMessage({type:'model-download',quality:q});refreshExtras()}
    if(r){if(confirm('Remover este modelo? Você poderá baixá-lo de novo depois.'))HOST.postMessage({type:'model-remove',quality:r.dataset.rm})}
  });
  refreshExtras();
}

/* ---------- atalhos ---------- */
function splitAllAt(){
  const cs=clips.filter(k=>t>k.start+0.02&&t<k.start+k.dur-0.02);if(!cs.length)return;snap();
  for(const c of cs){const l=t-c.start;const r=Object.assign({},c,{id:'c'+uid++,start:t,in:c.in+l*c.speed,dur:c.dur-l,fi:0,tin:''});r.kf=kfClone(c.kf);if(r.kf)kfSplit(c,r,l);fxlSplit(c,r,l);c.dur=l;c.fo=0;c.tout='';clips.push(r)}
  refresh();
}
function edges(){const s=new Set([0]);for(const c of clips){s.add(+c.start.toFixed(3));s.add(+(c.start+c.dur).toFixed(3))}return[...s].sort((a,b)=>a-b)}
let CLIPB=null;
function copyClip(){
  const S=msel(),arr=S.size>1?clips.filter(k=>S.has(k.id)):[sel()].filter(Boolean);
  if(!arr.length){toast('Selecione um clipe');return false}
  CLIPB=JSON.stringify(arr);return true;
}
function pasteClip(){
  if(!CLIPB)return;let a=JSON.parse(CLIPB);if(!Array.isArray(a))a=[a];
  snap();const t0=Math.min(...a.map(o=>o.start));
  // cola o grupo inteiro mantendo a distância entre os clipes; se algum cair em cima de outro na mesma faixa, o grupo todo anda para frente
  let d=0;
  for(let g=0;g<6;g++){let moved=false;for(const o of a){const s0=t+(o.start-t0)+d,f=freeStart(o.track,s0);if(f>s0+1e-6){d+=f-s0;moved=true}}if(!moved)break}
  const cnt={};for(const o of a)if(o.link)cnt[o.link]=(cnt[o.link]||0)+1;
  const lm={};const ids=[];const cmm={};
  for(const o of a){
    if(o.comp)o.comp=cmm[o.comp]||(cmm[o.comp]='P'+(uid++));
    if(o.link&&cnt[o.link]>1){if(!lm[o.link])lm[o.link]='L'+(uid++);o.link=lm[o.link]}else o.link='';
    o.id='c'+uid++;o.start=t+(o.start-t0)+d;clips.push(o);ids.push(o.id);
  }
  setMulti(ids,ids[ids.length-1]);refresh();
}
/* repete um áudio curto (cópias coladas uma na frente da outra) até o instante "endT" */
function repeatClip(c,endT){
  const out=[];let s=c.start+c.dur;const fo=+c.fo||0;
  while(s<endT-0.02){
    const n=Object.assign({},c,{id:'c'+uid++,link:'',start:s,dur:Math.min(c.dur,endT-s),kf:kfClone(c.kf),fxl:fxlClone(c.fxl),fi:0,fo:0});
    clips.push(n);out.push(n);s+=c.dur;
  }
  if(!out.length)return 0;
  const last=out[out.length-1];last.fo=Math.min(fo,last.dur*0.9);c.fo=0;
  setMulti([c.id,...out.map(k=>k.id)],c.id);
  return out.length;
}
function repeatToEnd(c){
  const ends=clips.filter(k=>k.type==='video'||k.type==='image').map(k=>k.start+k.dur);
  const end=ends.length?Math.max(...ends):total();
  if(end<=c.start+c.dur+0.05){toast('Este áudio já cobre até o fim do vídeo');return}
  snap();const n=repeatClip(c,end);refresh();toast('Áudio repetido '+n+'x até o fim do vídeo');
}
function toggleClipOff(){const c=sel();if(!c)return;snap();c.off=!c.off;refresh()}
function splitCaption(){
  const c=sel();if(!c||c.type!=='text'||t<=c.start+0.1||t>=c.start+c.dur-0.1)return;
  const w=c.text.split(/\s+/).filter(Boolean);if(w.length<2){split();return}
  snap();const k=clamp(Math.round(w.length*(t-c.start)/c.dur),1,w.length-1);
  const r=Object.assign({},c,{id:'c'+uid++,start:t,dur:c.start+c.dur-t,text:w.slice(k).join(' '),fi:0,tin:'',kf:null});
  c.text=w.slice(0,k).join(' ');c.dur=t-c.start;c.fo=0;c.tout='';clips.push(r);selId=r.id;refresh();
}
const ACT=[
 // [id,rótulo,grupo,teclas padrão,função]
 ['play','Play / Pausa','Reprodutor',['Space'],()=>togglePlay()],
 ['full','Tela cheia do reprodutor','Reprodutor',['Ctrl+Shift+F'],()=>$('#bFull').click()],
 ['split','Dividir','Linha do tempo',['S'],()=>split()],
 ['splitAll','Dividir tudo','Linha do tempo',['Ctrl+Shift+B'],()=>splitAllAt()],
 ['delete','Excluir','Linha do tempo',['Delete','Backspace'],()=>del()],
 ['dup','Duplicar clipe','Linha do tempo',['Ctrl+D'],()=>dup()],
 ['snap','Encaixe automático','Linha do tempo',['N'],()=>$('#bSnap').click()],
 ['main','Ímã da faixa principal','Linha do tempo',['P'],()=>$('#bMain').click()],
 ['link','Vinculação de vídeo e áudio','Linha do tempo',['~'],()=>$('#bLink').click()],
 ['axis','Eixo de pré-visualização','Linha do tempo',['Ctrl+B'],()=>$('#bAxis').click()],
 ['zin','Aproximar','Linha do tempo',['Ctrl+=','Ctrl++'],()=>setZoom(pps*1.25)],
 ['zout','Afastar','Linha do tempo',['Ctrl+-'],()=>setZoom(pps*0.8)],
 ['fit','Ajustar zoom ao projeto','Linha do tempo',['Shift+Z','Ctrl+0'],()=>fitTL()],
 ['pf','Quadro anterior','Linha do tempo',['ArrowLeft'],()=>seek(t-1/FPS)],
 ['nf','Próximo quadro','Linha do tempo',['ArrowRight'],()=>seek(t+1/FPS)],
 ['pf10','Voltar vários quadros','Linha do tempo',['Shift+ArrowLeft'],()=>seek(t-10/FPS)],
 ['nf10','Avançar vários quadros','Linha do tempo',['Shift+ArrowRight'],()=>seek(t+10/FPS)],
 ['first','Ir para o primeiro quadro','Linha do tempo',['Home'],()=>seek(0)],
 ['last','Ir para o último quadro','Linha do tempo',['End'],()=>seek(total())],
 ['pcut','Ponto de corte anterior','Linha do tempo',['ArrowUp'],()=>{const e=edges().filter(x=>x<t-0.01);seek(e.length?e[e.length-1]:0)}],
 ['ncut','Próximo ponto de corte','Linha do tempo',['ArrowDown'],()=>{const e=edges().filter(x=>x>t+0.01);seek(e.length?e[0]:total())}],
 ['off','Ativar/desativar clipe','Linha do tempo',['V'],()=>toggleClipOff()],
 ['extract','Extrair áudio do vídeo','Linha do tempo',['Ctrl+Shift+S'],()=>extractAudio(sel())],
 ['mark','Adicionar marcador no cursor','Linha do tempo',['M'],()=>addMarker(t)],
 ['lnk','Vincular clipes selecionados','Linha do tempo',['Ctrl+Alt+K'],()=>linkSel()],
 ['ulk','Desvincular clipes selecionados','Linha do tempo',['Ctrl+Alt+Shift+K'],()=>unlinkSel()],
 ['jb','Voltar 2 segundos','Linha do tempo',['J'],()=>seek(t-2)],
 ['kp','Parar','Linha do tempo',['K'],()=>stop()],
 ['lp','Reproduzir','Linha do tempo',['L'],()=>play()],
 ['mic','Gravar locução','Linha do tempo',['Alt+R'],()=>toggleMic()],
 ['copy','Copiar','Básico',['Ctrl+C'],()=>copyClip()],
 ['cut','Cortar','Básico',['Ctrl+X'],()=>{if(copyClip())del()}],
 ['paste','Colar','Básico',['Ctrl+V'],()=>pasteClip()],
 ['undo','Desfazer','Básico',['Ctrl+Z'],()=>undo()],
 ['redo','Refazer','Básico',['Ctrl+Shift+Z','Ctrl+Y'],()=>redoF()],
 ['import','Importar mídia','Básico',['Ctrl+I'],()=>pickFiles()],
 ['export','Exportar','Básico',['Ctrl+E'],()=>$('#bExport').click()],
 ['new','Novo projeto','Básico',['Ctrl+N'],()=>newProject()],
 ['open','Abrir projeto','Básico',['Ctrl+O'],()=>openProject()],
 ['save','Salvar projeto','Básico',['Ctrl+S'],()=>saveProject(false)],
 ['saveAs','Salvar projeto como','Básico',['Ctrl+Alt+S'],()=>saveProject(true)],
 ['cfg','Configurações','Básico',['Ctrl+,'],()=>openSettings()],
 ['capSplit','Dividir legenda no cursor','Legendas',['Enter'],()=>splitCaption()],
];
let KEYMAP=new Map();
function keysOf(a){return CFG.keys[a[0]]||a[3]}
function buildKeymap(){KEYMAP=new Map();for(const a of ACT)for(const k of keysOf(a))KEYMAP.set(k,a)}
function keyStr(e){
  let k=e.key;if(k===' ')k='Space';else if(k.length===1)k=k.toUpperCase();
  if(['Control','Shift','Alt','Meta','Dead','CapsLock'].includes(k))return null;
  let s='';if(e.ctrlKey||e.metaKey)s+='Ctrl+';
  if(e.shiftKey&&!(k.length===1&&!/[A-Z0-9]/.test(k)))s+='Shift+';
  if(e.altKey)s+='Alt+';
  return s+k;
}
function keyParts(ks){const p=[];let r=ks,m;while((m=r.match(/^(Ctrl|Shift|Alt)\+(.+)$/))){p.push(m[1]);r=m[2]}p.push(r);return p}
const KSYM={ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',Delete:'Del',Backspace:'⌫',Space:'Espaço'};
const kbHtml=ks=>`<span class="kb">${keyParts(ks).map(x=>`<kbd>${KSYM[x]||x}</kbd>`).join('')}</span>`;
window.addEventListener('keydown',e=>{
  if(window.__capturing)return;
  const ks=keyStr(e);if(!ks)return;
  if(ks==='Ctrl+0'||ks==='Ctrl+='||ks==='Ctrl++'||ks==='Ctrl+-')e.preventDefault();
  const tg=e.target;
  if(ks==='Space'){ /* só campo de escrever fica com o espaço; lista, cor e caixa de marcar não roubam o Play */
    if(tg.isContentEditable||tg.tagName==='TEXTAREA'||(tg.tagName==='INPUT'&&/^(text|number|search|password|email|url|tel)$/.test(tg.type))||anyModal())return;
    const a=KEYMAP.get(ks);if(!a)return;e.preventDefault();e.stopPropagation();if(tg.blur&&tg!==document.body)tg.blur();if(!e.repeat)a[4]();return;
  }
  if(/INPUT|TEXTAREA|SELECT/.test(tg.tagName)&&tg.type!=='range'&&tg.type!=='checkbox'&&!/^Ctrl\+/.test(ks))return;
  if(/INPUT|TEXTAREA/.test(tg.tagName)&&tg.type!=='range'&&tg.type!=='checkbox'&&/^Ctrl\+[CXVAZY]$/.test(ks))return; // edição de texto normal
  if(anyModal()&&ks!=='Escape')return;
  const a=KEYMAP.get(ks);if(!a)return;
  if(a[0]==='capSplit'&&/INPUT|TEXTAREA|SELECT|BUTTON/.test(tg.tagName))return;
  e.preventDefault();a[4]();
},true);

/* clicar no reprodutor ou na linha do tempo tira o foco do campo que ficou ativo (os arrastes usam preventDefault, que mantém o foco) */
document.addEventListener('pointerdown',e=>{const a=document.activeElement;
  if(a&&a!==e.target&&/INPUT|SELECT|TEXTAREA/.test(a.tagName)&&e.target.closest&&e.target.closest('#stage,#tls,#labels')&&!/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))a.blur()},true);
window.addEventListener('keyup',e=>{if(e.code==='Space'&&e.target.tagName==='BUTTON')e.preventDefault()},true);

/* ---------- barra da timeline: ímã principal, vinculação, eixo, microfone ---------- */
linkOn=true;$('#bLink').classList.add('on');
$('#bMain').onclick=e=>{mainMag=!mainMag;e.currentTarget.classList.toggle('on',mainMag);if(mainMag){snap();compactMain();refresh();toast('Ímã da faixa principal ligado')}};
$('#bLink').onclick=e=>{linkOn=!linkOn;e.currentTarget.classList.toggle('on',linkOn);toast(linkOn?'Vinculação ligada: vídeo e áudio extraído andam juntos':'Vinculação desligada')};
let axisOn=false;
$('#bAxis').onclick=e=>{axisOn=!axisOn;e.currentTarget.classList.toggle('on',axisOn);if(!axisOn){axisT=null;$('#axisLine').style.display='none'}};
$('#tls').addEventListener('mousemove',e=>{
  if(!axisOn||e.buttons)return;
  const r=$('#tli').getBoundingClientRect(),x=e.clientX-r.left;
  axisT=clamp(x/pps,0,Math.max(total(),0));const l=$('#axisLine');l.style.left=x+'px';l.style.display='block';
});
$('#tls').addEventListener('mouseleave',()=>{axisT=null;$('#axisLine').style.display='none'});
let recMic=null,micN=0,recModal=null;
function tickBeep(hi){try{ensureAudio();const o=actx.createOscillator(),g=actx.createGain();o.type='sine';o.frequency.value=hi?1320:880;g.gain.setValueAtTime(.0001,actx.currentTime);g.gain.exponentialRampToValueAtTime(.3,actx.currentTime+.02);g.gain.exponentialRampToValueAtTime(.0001,actx.currentTime+(hi?.4:.15));o.connect(g);g.connect(actx.destination);o.start();o.stop(actx.currentTime+.45)}catch(e){}}
async function toggleMic(){
  if(recMic){recMic.stop();return}
  if(recModal)return;
  openRecorder();
}
async function openRecorder(){
  let devs=[{id:'',label:'Microfone padrão do sistema'}];
  let stream=null,an=null,raf=0,rec=null,busy=false;
  const m=modal(`<h3>Gravar locução</h3>
    <div class="f"><label>Microfone</label><select id="rcDev"></select></div>
    <div class="f"><label>Nível de entrada</label>
      <div id="rcMeter" style="height:16px;border-radius:8px;background:var(--deeper);border:1px solid var(--line);overflow:hidden;position:relative"><i id="rcBar" style="display:block;height:100%;width:0;background:linear-gradient(90deg,#22C55E,#F3B95F 75%,#FF5A66)"></i></div>
      <div class="hint" id="rcHint" style="margin-top:4px">Fale para testar o microfone.</div></div>
    <div class="f"><label>Contagem regressiva</label><select id="rcCount"><option value="0">Sem contagem</option><option value="3">3 segundos</option><option value="5">5 segundos</option><option value="10">10 segundos</option></select></div>
    <label class="chk"><input type="checkbox" id="rcPlay"> Tocar o projeto enquanto grava (use fones de ouvido)</label>
    <div id="rcBig" style="text-align:center;font-size:54px;font-weight:900;color:var(--ac);height:64px;line-height:64px"></div>
    <div id="rcTime" class="hint" style="text-align:center;margin-bottom:8px">Pronto para gravar a partir de ${fmt(t)}</div>
    <div style="display:flex;gap:8px;justify-content:flex-end"><button id="rcClose">Fechar</button><button class="pri" id="rcGo" style="background:#E5384B;border-color:#ff7b88">● Gravar</button></div>`,460);
  recModal=m;const q=id=>m.querySelector('#'+id);
  q('rcCount').value=String(CFG.recCount==null?5:CFG.recCount);q('rcPlay').checked=!!CFG.recPlay;
  const stopMeter=()=>{cancelAnimationFrame(raf);if(stream&&!recMic)stream.getTracks().forEach(x=>x.stop());};
  const closeAll=()=>{stopMeter();if(stream)stream.getTracks().forEach(x=>x.stop());closeModal(m);recModal=null};
  async function openStream(){
    if(stream)stream.getTracks().forEach(x=>x.stop());
    try{
      stream=await navigator.mediaDevices.getUserMedia({audio:CFG.mic?{deviceId:{exact:CFG.mic}}:true});
    }catch(e){q('rcHint').textContent='Não foi possível usar o microfone: '+e.message;stream=null;return}
    try{const d=await navigator.mediaDevices.enumerateDevices();devs=[{id:'',label:'Microfone padrão do sistema'}];for(const x of d)if(x.kind==='audioinput'&&x.deviceId&&x.deviceId!=='default'&&x.deviceId!=='communications')devs.push({id:x.deviceId,label:x.label||('Microfone '+devs.length)})}catch(e){}
    q('rcDev').innerHTML=devs.map(x=>`<option value="${esc(x.id)}" ${x.id===CFG.mic?'selected':''}>${esc(x.label)}</option>`).join('');
    ensureAudio();const src=actx.createMediaStreamSource(stream);an=actx.createAnalyser();an.fftSize=1024;src.connect(an);
    const buf=new Uint8Array(an.fftSize);
    const loop=()=>{an.getByteTimeDomainData(buf);let pk=0;for(const v of buf)pk=Math.max(pk,Math.abs(v-128));const lv=Math.min(1,pk/128*1.4);q('rcBar').style.width=(lv*100)+'%';recPeak=lv;raf=requestAnimationFrame(loop)};
    loop();
  }
  let recPeak=0;
  await openStream();
  q('rcDev').onchange=async()=>{CFG.mic=q('rcDev').value;saveCfg();await openStream()};
  q('rcClose').onclick=()=>{if(recMic)return;closeAll()};
  q('rcGo').onclick=async()=>{
    if(busy||!stream)return;
    if(recMic){recMic.stop();return}
    busy=true;CFG.recCount=+q('rcCount').value;CFG.recPlay=q('rcPlay').checked;saveCfg();
    q('rcGo').disabled=true;q('rcDev').disabled=true;q('rcCount').disabled=true;q('rcPlay').disabled=true;
    for(let n=CFG.recCount;n>0;n--){q('rcBig').textContent=n;q('rcTime').textContent='A gravação começa em '+n+'…';tickBeep(false);await new Promise(r=>setTimeout(r,1000))}
    if(!stream||!recModal){busy=false;return}
    q('rcBig').textContent='●';q('rcBig').style.color='#FF5A66';if(CFG.recCount)tickBeep(true);
    // clipe ao vivo na timeline
    const startT=t,t0=performance.now(),chunks=[],peaks=[];
    snap();
    const tm={id:'rec'+(uid++),kind:'audio',name:'Gravando…',url:'',dur:0.1,wave:null,live:true};media.set(tm.id,tm);
    const lc=newClip({type:'audio',media:tm.id,track:trackFor('audio'),start:startT,in:0,dur:0.1,rec:true,vol:1});clips.push(lc);selId=lc.id;
    const mr=new MediaRecorder(stream);recMic=mr;
    mr.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
    $('#bMic').classList.add('rec');
    const wv=document.createElement('canvas');
    const tick=()=>{
      const el=(performance.now()-t0)/1000;lc.dur=Math.max(0.1,el);tm.dur=lc.dur;
      peaks.push(recPeak);
      const w=Math.max(8,Math.ceil(lc.dur*pps)),h=40;wv.width=w;wv.height=h;const g=wv.getContext('2d');g.fillStyle='#FFE2A8';
      const per=Math.max(1,w/Math.max(1,peaks.length));
      for(let i=0;i<peaks.length;i++){const a=Math.max(0.03,peaks[i])*h*0.9;g.fillRect(i*per,(h-a)/2,Math.max(1,per-0.5),a)}
      tm.wave=wv.toDataURL();
      q('rcTime').textContent='Gravando '+fmt(el);
      if(!playing)seek(startT+el);
      const sc=$('#tls'),x=(startT+el)*pps;if(x>sc.scrollLeft+sc.clientWidth-60)sc.scrollLeft=x-sc.clientWidth+120;
      renderTL();
    };
    const iv=setInterval(tick,120);
    q('rcGo').disabled=false;q('rcGo').textContent='■ Parar';
    if(CFG.recPlay)play();
    mr.onstop=async()=>{
      clearInterval(iv);recMic=null;$('#bMic').classList.remove('rec');stop();
      const dur=(performance.now()-t0)/1000,blob=new Blob(chunks,{type:mr.mimeType||'audio/webm'}),name=`Locução ${++micN}.webm`;
      media.delete(tm.id);
      await loadMedia([{name,url:URL.createObjectURL(blob),file:blob,kind:'audio',size:blob.size}]);
      const rm=[...media.values()].pop();
      if(rm){if(!isFinite(rm.dur)||rm.dur<=0)rm.dur=dur;lc.media=rm.id;lc.rec=false;lc.dur=Math.min(dur,rm.dur);selId=lc.id;toast('Locução gravada e adicionada à faixa de Áudio')}
      else{clips=clips.filter(k=>k!==lc);toast('A gravação falhou')}
      markDirty();refresh();closeAll();
    };
    mr.start();busy=false;
  };
}
$('#bMic').onclick=toggleMic;

/* ---------- exportação: legendas .srt ---------- */
const hasCaps=()=>clips.some(c=>c.caption);
const xSrtOn=()=>{const x=$('#xSrt');return !!(x&&x.checked&&hasCaps())};
const xKeepOn=()=>{const x=$('#xKeep');return !!(x&&x.checked)};
const skipCap=()=>xSrtOn()&&!xKeepOn();
const srtT=s=>{s=Math.max(0,s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60),sc=Math.floor(s%60),ms=Math.round((s-Math.floor(s))*1000);return String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')+':'+String(sc).padStart(2,'0')+','+String(Math.min(999,ms)).padStart(3,'0')};
function srtText(){
  return clips.filter(c=>c.caption&&!c.off).sort((a,b)=>a.start-b.start).map((c,i)=>`${i+1}\r\n${srtT(c.start)} --> ${srtT(c.start+c.dur)}\r\n${c.text.trim()}\r\n`).join('\r\n');
}
async function writeSrt(path){
  if(!xSrtOn())return;
  const sp=path.replace(/\.[^.\\/]+$/,'')+'.srt';
  const w=await hc({type:'write-text',path:sp,data:srtText()});
  if(!w.ok)throw new Error(w.error);
}
function downloadSrt(name){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([srtText()],{type:'text/plain'}));a.download=name+'.srt';document.body.appendChild(a);a.click();a.remove()}
function syncKeep(){$('#xKeepL').style.display=$('#xSrt').checked?'flex':'none';$('#xSrtHint').textContent=$('#xSrt').checked?($('#xKeep').checked?'As legendas ficam no vídeo e também no arquivo .srt.':'O vídeo sai sem legendas; elas vão só no arquivo .srt (ex.: enviar ao YouTube).'):'Sem essa opção, as legendas ficam gravadas no vídeo.'}
$('#xSrt').onchange=syncKeep;$('#xKeep').onchange=syncKeep;
const _be=$('#bExport').onclick;
$('#bExport').onclick=()=>{
  _be();
  const has=hasCaps();$('#xSrtRow').style.display=has&&xMode!=='gif'?'':'none';if(!has)$('#xSrt').checked=false;
  $('#xRes').value=String(CFG.projQ||1080);if($('#xRes').value!==String(CFG.projQ||1080))$('#xRes').value='1080';
  $('#xFps').value=String(CFG.fps);
  syncKeep();updInfo();
};

/* ---------- configurações ---------- */
function applySink(){try{if(actx&&actx.setSinkId)actx.setSinkId(CFG.out||'').catch(()=>{});document.querySelectorAll('audio,video').forEach(e=>{if(e.setSinkId)e.setSinkId(CFG.out||'').catch(()=>{})})}catch(e){}}
const _ea=ensureAudio;ensureAudio=function(){_ea();if(actx&&!actx.__sk){actx.__sk=1;applySink()}};
function applyCfg(){
  FPS=CFG.fps||30;applySink();applyTheme();if(CFG.lang&&CFG.lang!==I18N.lang)I18N.set(CFG.lang);
  $('#selPrev').value=CFG.prevQ;$('#selPrev').dispatchEvent(new Event('change'));
  buildKeymap();startAutosave();
}
function openUrl(u){if(HOST)HOST.postMessage({type:'open-url',url:u});else window.open(u,'_blank','noopener')}
async function openSettings(){
  let keyQ='';
  let tabId='proj';const draft=JSON.parse(JSON.stringify(CFG));
  let mics=[{id:'',label:'Microfone padrão do sistema'}];
  let outs=[{id:'',label:'Saída padrão do sistema'}];
  try{const d=await navigator.mediaDevices.enumerateDevices();for(const x of d){if(x.kind==='audioinput'&&x.deviceId&&x.deviceId!=='default'&&x.deviceId!=='communications')mics.push({id:x.deviceId,label:x.label||('Microfone '+mics.length)});if(x.kind==='audiooutput'&&x.deviceId&&x.deviceId!=='default'&&x.deviceId!=='communications')outs.push({id:x.deviceId,label:x.label||('Saída '+outs.length)})}}catch(e){}
  const m=modal('',860);const bx=m.firstElementChild;bx.classList.add('cfgbx');
  const TABS=[['proj','Geral'],['lang','Aparência'],['edit','Edição'],['perf','Desempenho'],['stor','Armazenamento'],['keys','Atalhos'],['ai','IA'],['about','Sobre']];
  let tempMb='…',stor=null;
  if(HOST)hc({type:'temp-info'}).then(r=>{tempMb=r.mb+' MB';draw()});
  if(HOST)hc({type:'storage-info'}).then(r=>{stor=r;draw()});
  const fmtBytes=v=>v>=1048576?fmtMb(Math.round(v/104857.6)/10).replace('.',','):v>0?Math.max(1,Math.round(v/1024))+' KB':'0 KB';
  const fmtMb=v=>v>=1024?(v/1024).toFixed(1).replace('.',',')+' GB':v+' MB';
  const opt=(arr,v)=>arr.map(([k,l])=>`<option value="${k}" ${String(k)===String(v)?'selected':''}>${l}</option>`).join('');
  const row=(l,c,h)=>`<div class="row" style="align-items:flex-start"><label style="width:200px">${l}${h?`<div class="hint" style="margin-top:2px">${h}</div>`:''}</label><div style="flex:1;display:flex;gap:8px;align-items:center">${c}</div></div>`;
  const tog=(id,v)=>`<input type="checkbox" class="sw" id="${id}" ${v?'checked':''}>`;
  function draw(){
    let body='';
    if(tabId==='proj')body=
      row('Cópia de recuperação',`<select id="sAuto">${opt([[0,'Desligado'],[30,'A cada 30 segundos'],[60,'A cada 1 minuto'],[300,'A cada 5 minutos']],draft.autosave)}</select>`,'Os projetos já são salvos sozinhos. Esta cópia extra serve para recuperar o trabalho se o programa fechar de repente.')+
      row('Reabrir o último projeto',tog('sReopen',draft.reopen),'Ao iniciar o programa.')+
      row('Escolher layout ao iniciar',tog('sAsk',draft.askLayout),'Mostra a janela de plataforma e formato.');
    if(tabId==='stor')body=
      row('Pasta padrão de exportação',`<input type="text" id="sDir" value="${esc(draft.exportDir)}" readonly placeholder="Última pasta usada" style="flex:1;background:var(--panel2);border:1px solid var(--line);border-radius:5px;padding:5px 7px"><button id="sDirB">📁</button><button id="sDirX">✕</button>`)+
      row('Arquivos temporários',`<span class="hint">${tempMb}</span><button id="sTmp">Limpar</button>`,'Áudios gerados e gravados que ainda não estão em projetos salvos podem ficar aqui.')+
      (HOST?
      row('Modelos e componentes',`<span class="hint">${stor?fmtMb(stor.models+stor.comps+stor.ai):'…'}</span><button data-od="data">Abrir pasta</button><button id="sExtras2">Gerenciar…</button>`,'ffmpeg, motores e modelos de legenda e de IA baixados. Dá para remover o que você não usa em Extras.')+
      row('Pasta dos projetos',`<input type="text" id="sPrj" value="${esc(stor?stor.projPath:'')}" readonly style="flex:1;min-width:0;background:var(--panel2);border:1px solid var(--line);border-radius:5px;padding:5px 7px"><button id="sPrjB" title="Escolher outra pasta">📁</button><button id="sPrjX" title="Voltar para a pasta padrão">Padrão</button>`,stor&&stor.projMissing?'A pasta escolhida não está disponível agora (o Google Drive está conectado?). Usando a pasta padrão até ela voltar.':'Os projetos e o salvamento automático ficam aqui. Pode ser uma pasta do Google Drive: ao reinstalar, aponte a mesma pasta e os projetos voltam à tela inicial.')+
      row('Projetos salvos',`<span class="hint">${stor?fmtBytes(stor.projectsB||0):'…'}</span><button data-od="projects">Abrir pasta</button>`):'');
    if(tabId==='edit')body=
      row('Duração padrão de imagem',`<input type="number" id="sImg" min="0.5" max="60" step="0.5" value="${draft.imgDur}" style="width:90px;background:var(--panel2);border:1px solid var(--line);border-radius:5px;padding:5px 7px"> s`)+
      row('Duração padrão de transição',`<input type="number" id="sTr" min="0.1" max="3" step="0.1" value="${draft.transDur}" style="width:90px;background:var(--panel2);border:1px solid var(--line);border-radius:5px;padding:5px 7px"> s`)+
      row('Taxa de quadros do projeto',`<select id="sFps">${opt([[24,'24 fps'],[25,'25 fps'],[30,'30 fps'],[50,'50 fps'],[60,'60 fps']],draft.fps)}</select>`)+
      row('Código de tempo',`<select id="sTc">${opt([['ms','MM:SS.cc'],['ff','HH:MM:SS+quadro']],draft.tcfmt)}</select>`)+
      row('Aviso sonoro ao exportar',tog('sBeep',draft.beep))+
      row('Som de exportação pronta',`<select id="sSound">${opt(Object.entries(SND).map(([k,s])=>[k,s.n]),draft.sound||'sininho')}</select><button type="button" id="sPlay" title="Ouvir">▶</button>`,'Toca quando o vídeo termina de ser exportado.');
    if(tabId==='perf')body=
      row('Qualidade do preview',`<select id="sPrev">${opt([['auto','Automática'],['360','360p'],['540','540p'],['720','720p'],['1080','1080p'],['1440','2K'],['2160','4K'],['4320','8K']],draft.prevQ)}</select>`,'Não afeta a exportação.')+
      row('Codificação do vídeo',`<select id="sEnc">${opt(encOpts(),draft.encPref)}</select>`,encHint())+
      row('Memória para exportar',`<select id="sRam">${opt([[0,'Automático (recomendado)'],[2,'2 GB'],[3,'3 GB'],[4,'4 GB'],[6,'6 GB'],[8,'8 GB'],[12,'12 GB'],[16,'16 GB'],[24,'24 GB'],[32,'32 GB']],draft.ramGb||0)}</select>`,'Mínimo de 2 GB. Menos memória deixa a exportação mais lenta; a edição não muda.')+
      row('Perfil de exportação',`<select id="sProf">${opt([['light','Leve (usa menos o computador)'],['balanced','Equilibrado (recomendado)'],['fast','Rápido (usa mais o computador)']],draft.expProf||'balanced')}</select>`)+
      row('Modelo de legendas',`<select id="sCap">${opt([['gpu','Preciso na placa de vídeo (mais rápido)'],['precise','Preciso no processador'],['fast','Rápido (menos preciso)']],draft.capQ)}</select>`)+
      row('Microfone da locução',`<select id="sMic">${mics.map(x=>`<option value="${esc(x.id)}" ${x.id===draft.mic?'selected':''}>${esc(x.label)}</option>`).join('')}</select>`)+
      row('Saída de áudio',`<select id="sOut">${outs.map(x=>`<option value="${esc(x.id)}" ${x.id===draft.out?'selected':''}>${esc(x.label)}</option>`).join('')}</select>`,'Onde você ouve o projeto, a prévia e os efeitos.')+
      row('Extras (modelos de IA)',`<button id="sExtras">Gerenciar extras…</button>`);
    if(tabId==='keys'){
      const groups={};for(const a of ACT)(groups[a[2]]=groups[a[2]]||[]).push(a);
      body=`<input type="text" id="sKQ" placeholder="${I18N.tr('Pesquisar por função ou tecla')}" value="${esc(keyQ)}" style="width:100%;box-sizing:border-box;margin-bottom:8px"><div class="hint" style="margin-bottom:8px">Clique em um atalho para trocar a tecla. Esc cancela.</div>`+Object.entries(groups).map(([g,list])=>`<div class="kgrp"><div class="sub2">${g}</div>`+list.map(a=>{const ks=draft.keys[a[0]]||a[3];return `<div data-a="${a[0]}" class="krow" style="display:flex;justify-content:space-between;align-items:center;padding:6px 8px;border-radius:6px;cursor:pointer"><span>${a[1]}</span><span>${ks.map(kbHtml).join(' <span class="hint">ou</span> ')}</span></div>`}).join('')+'</div>').join('')+`<div class="hint" id="sKN" style="display:none">${I18N.tr('Nenhum atalho encontrado')}</div><div style="margin-top:10px"><button id="sKR">Redefinir atalhos</button></div>`;
    }
    if(tabId==='ai')body=aiTab();
    if(tabId==='lang')body=row('Tema',`<select id="sTheme">${[['auto','Automático (segue o sistema)'],...THEMES].map(([k,l])=>`<option value="${k}" ${(draft.theme||'light')===k?'selected':''}>${l}</option>`).join('')}</select>`,'Automático acompanha o tema do Windows, inclusive a barra de título.')+`<div class="thgrid">${THEMES.map(([k,l,,c])=>{const p=c?c.split(' '):(k==='light'?['#EEF1F6','#FFFFFF','','','','','','#6D4AE0']:['#0B1118','#16202C','','','','','','#A98BF2']);return `<button type="button" data-th="${k}" class="${draft.theme===k?'on':''}"><i style="background:${p[0]}"><em style="background:${p[1]}"></em><em style="background:${p[7]}"></em></i><span>${l}</span></button>`}).join('')}</div>`+row('Idioma do programa',`<select id="sLang">${[['pt','Português (Brasil)'],['en','English'],['es','Español']].map(([k,l])=>`<option value="${k}" ${(draft.lang||I18N.lang)===k?'selected':''}>${l}</option>`).join('')}</select>`);
    if(tabId==='about')body=aboutHtml();
    bx.innerHTML=`<h3>Configurações</h3><div class="cfg"><nav id="sTabs">${TABS.map(([k,l])=>`<button data-t="${k}" class="${k===tabId?'on':''}">${l}</button>`).join('')}</nav><div class="pg">${body}</div></div><div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px"><button id="sCancel">Cancelar</button><button class="pri" id="sSave">Salvar</button></div>`;
    bx.querySelector('#sTabs').onclick=e=>{const b=e.target.closest('button');if(b){collect();tabId=b.dataset.t;draw()}};
    bx.querySelector('#sCancel').onclick=()=>closeModal(m);
    bx.querySelector('#sSave').onclick=()=>{collect();Object.assign(CFG,draft);saveCfg();applyCfg();closeModal(m);toast('Configurações salvas')};
    const q=id=>bx.querySelector('#'+id);
    if(tabId==='about')aboutWire(bx);
    if(q('sPlay'))q('sPlay').onclick=()=>beep(q('sSound').value);
    if(q('sDirB'))q('sDirB').onclick=async()=>{if(!HOST)return;const r=await hc({type:'pick-folder'});if(r.path){draft.exportDir=r.path;draw()}};
    if(q('sDirX'))q('sDirX').onclick=()=>{draft.exportDir='';draw()};
    const setPrj=async np=>{
      const old=stor&&stor.projPath;const s2=await hc({type:'proj-dir-set',path:np});
      if(!s2.ok){alert(I18N.tr('Não foi possível usar essa pasta: ')+s2.error);return}
      if(old&&s2.path&&old.toLowerCase()!==s2.path.toLowerCase()&&confirm(I18N.tr('Copiar os projetos atuais para a nova pasta?')))await hc({type:'proj-move',from:old,to:s2.path});
      HOME.dir=null;stor=await hc({type:'storage-info'});toast(I18N.tr('Pasta dos projetos alterada.'));draw();
    };
    if(q('sPrjB'))q('sPrjB').onclick=async()=>{if(!HOST)return;const r=await hc({type:'pick-folder'});if(r.path)setPrj(r.path)};
    if(q('sPrjX'))q('sPrjX').onclick=()=>{if(HOST)setPrj('')};
    if(q('sTmp'))q('sTmp').onclick=async()=>{if(!HOST)return;const r=await hc({type:'temp-clean'});tempMb=r.mb+' MB';draw()};
    if(q('sExtras'))q('sExtras').onclick=()=>{collect();Object.assign(CFG,draft);saveCfg();applyCfg();closeModal(m);openExtras()};
    if(q('sExtras2'))q('sExtras2').onclick=()=>{collect();Object.assign(CFG,draft);saveCfg();applyCfg();closeModal(m);openExtras()};
    bx.querySelectorAll('[data-od]').forEach(b=>b.onclick=()=>HOST.postMessage({type:'open-dir',which:b.dataset.od}));
    if(tabId==='ai')aiWire(bx,draft,draw);
    if(q('aSite'))q('aSite').onclick=()=>openUrl('https://1bytelabs.com.br');
    if(q('aSup'))q('aSup').onclick=()=>openUrl('https://livepix.gg/1bytelabs');
    if(q('sKQ')){
      const nz=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s*\+\s*/g,'+');
      const filt=()=>{const v=nz(keyQ).trim();let any=false;
        for(const g of bx.querySelectorAll('.kgrp')){let n=0;
          for(const r of g.querySelectorAll('.krow')){const a=ACT.find(x=>x[0]===r.dataset.a),ks=draft.keys[a[0]]||a[3];
            const ok=!v||nz(r.firstElementChild.textContent+' '+a[1]).includes(v)||ks.some(k=>nz(k).includes(v)||nz(r.lastElementChild.textContent).includes(v));
            r.style.display=ok?'flex':'none';if(ok)n++}
          g.style.display=n?'':'none';if(n)any=true}
        q('sKN').style.display=any?'none':''};
      q('sKQ').oninput=e=>{keyQ=e.target.value;filt()};filt();
    }
    if(q('sKR'))q('sKR').onclick=()=>{draft.keys={};draw()};
    bx.querySelectorAll('.krow').forEach(r=>{r.onmouseenter=()=>r.style.background='var(--panel3)';r.onmouseleave=()=>r.style.background='';r.onclick=()=>capture(r.dataset.a)});
  }
  function collect(){
    const g=id=>bx.querySelector('#'+id);
    if(g('sAuto'))draft.autosave=+g('sAuto').value;if(g('sReopen'))draft.reopen=g('sReopen').checked;if(g('sAsk'))draft.askLayout=g('sAsk').checked;
    if(g('sImg'))draft.imgDur=clamp(+g('sImg').value||5,0.5,60);if(g('sTr'))draft.transDur=clamp(+g('sTr').value||0.6,0.1,3);
    if(g('sLang'))draft.lang=g('sLang').value;if(g('sTheme'))draft.theme=g('sTheme').value;if(g('sFps'))draft.fps=+g('sFps').value;if(g('sTc'))draft.tcfmt=g('sTc').value;if(g('sBeep'))draft.beep=g('sBeep').checked;if(g('sSound'))draft.sound=g('sSound').value;
    if(g('sPrev'))draft.prevQ=g('sPrev').value;if(g('sEnc'))draft.encPref=g('sEnc').value;if(g('sRam'))draft.ramGb=+g('sRam').value;if(g('sProf'))draft.expProf=g('sProf').value;if(g('sCap'))draft.capQ=g('sCap').value;if(g('sMic'))draft.mic=g('sMic').value;if(g('sOut'))draft.out=g('sOut').value;
  }
  function capture(id){
    const a=ACT.find(x=>x[0]===id);
    const row=bx.querySelector(`[data-a="${id}"]`);row.lastElementChild.innerHTML='<span class="hint">Pressione a nova tecla… (Esc cancela)</span>';
    window.__capturing=true;
    const h=e=>{
      e.preventDefault();e.stopPropagation();
      const ks=keyStr(e);if(!ks)return;
      removeEventListener('keydown',h,true);setTimeout(()=>window.__capturing=false,50);
      const now=draft.keys[id]||a[3];
      if(ks==='Escape'||(now.length===1&&now[0]===ks)){draw();return}
      const used=ACT.filter(b=>b[0]!==id&&(draft.keys[b[0]]||b[3]).includes(ks)),tr=s=>I18N.tr(s);
      const c=modal(`<h3>${tr('Trocar atalho?')}</h3><div style="margin-bottom:8px">${tr('Usar')} ${kbHtml(ks)} ${tr('para')} <b>${esc(tr(a[1]))}</b>?</div>`+
        used.map(b=>`<div class="hint" style="color:#ffb454;margin-bottom:4px">${tr('Essa tecla já é usada em')} <b>${esc(tr(b[1]))}</b>. ${tr('Se trocar, essa função fica sem ela.')}</div>`).join('')+
        `<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px"><button id="kcN">${tr('Cancelar')}</button><button class="pri" id="kcY">${tr('Trocar')}</button></div>`,430);
      c.style.zIndex=120;
      c.querySelector('#kcN').onclick=()=>{closeModal(c);draw()};
      c.querySelector('#kcY').onclick=()=>{for(const b of used)draft.keys[b[0]]=(draft.keys[b[0]]||b[3]).filter(x=>x!==ks);draft.keys[id]=[ks];closeModal(c);draw()};
    };
    addEventListener('keydown',h,true);
  }
  draw();
}

/* ---------- menus do topo ---------- */
function dropdown(btn,items){
  document.querySelectorAll('.dd').forEach(d=>d.remove());
  const r=btn.getBoundingClientRect(),d=document.createElement('div');d.className='dd';d.style.left=r.left+'px';d.style.top=(r.bottom+4)+'px';
  d.innerHTML=items.map((it,i)=>it==='-'?'<div style="padding:0;height:1px;background:var(--line);margin:4px 0;cursor:default"></div>':`<div data-i="${i}">${it[0]}<i>${it[1]||''}</i></div>`).join('');
  d.onclick=e=>{const x=e.target.closest('[data-i]');if(x){d.remove();items[+x.dataset.i][2]()}};
  document.body.appendChild(d);
  setTimeout(()=>addEventListener('pointerdown',function f(e){if(!d.contains(e.target)){d.remove()}removeEventListener('pointerdown',f,true)},true),0);
}
const mk=(label,fn)=>{const b=document.createElement('button');b.textContent=label;b.onclick=e=>fn(e.currentTarget);$('#menus').appendChild(b);return b};
mk('Projeto',b=>dropdown(b,[['Novo projeto','Ctrl+N',newProject],['Abrir…','Ctrl+O',openProject],'-',['Salvar','Ctrl+S',()=>saveProject(false)],['Salvar como…','Ctrl+Alt+S',()=>saveProject(true)],'-',['Escolher layout…','',()=>showLayout(false)]]));
mk('Extras',()=>openExtras());
/* "Apoiar o projeto" discreto, ao lado do menu */
{const b=mk('',()=>openUrl('https://livepix.gg/1bytelabs'));b.id='bSup';const name=()=>{b.innerHTML='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 20S4 15 4 9.5A4 4 0 0 1 12 7a4 4 0 0 1 8 2.500C20 15 12 20 12 20z"/></svg><span></span>';b.lastChild.textContent=I18N.tr('Apoiar o projeto');b.title='LivePix · livepix.gg/1bytelabs'};name();document.addEventListener('i18n',name)}
const ICO=p=>`<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const mkIco=(b,path,label)=>{b.innerHTML=ICO(path)+'<span></span>';b.lastChild.textContent=label};
mkIco(mk('Configurações',()=>openSettings()),'<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.4M12 18.8v2.4M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M2.8 12h2.4M18.8 12h2.4M4.9 19.1l1.7-1.7M17.4 6.6l1.7-1.7"/><circle cx="12" cy="12" r="7"/>','Configurações');
{const br=document.createElement('span');br.className='brand';br.innerHTML='ZL <b>Cut</b>';br.setAttribute('translate','no');$('#top').insertBefore(br,$('#menus'))}
document.addEventListener('click',e=>{const x=e.target.closest&&e.target.closest('[data-th]');if(!x)return;const s=document.getElementById('sTheme');if(!s)return;s.value=x.dataset.th;s.dispatchEvent(new Event('change',{bubbles:true}));x.parentNode.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===x))});
{const st=document.createElement('style');st.textContent=`.brand{color:var(--tx);white-space:pre;gap:0;margin-right:6px}#menus button{font-weight:700;display:inline-flex;align-items:center;gap:6px}
#bExport{background:linear-gradient(90deg,var(--vio),var(--ac))}
.dz{border-color:var(--ac);background:var(--panel2)}.dz:hover{background:color-mix(in srgb,var(--vio) 16%,var(--panel2))}
#bPlay.ico{width:34px;height:34px;border-radius:50%;background:var(--vio);color:#fff;border:0;font-size:14px!important;padding:0;display:inline-flex;align-items:center;justify-content:center;margin:0 4px}#bPlay.ico:hover{filter:brightness(1.15);background:var(--vio)}
.itabs button.on{background:var(--vio)!important;color:#fff!important}
.thgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px;margin:2px 0 14px}.thgrid button{padding:6px;display:flex;flex-direction:column;gap:5px;align-items:center;font-size:11px}.thgrid button.on{border-color:var(--ac);box-shadow:0 0 0 1px var(--ac) inset}.thgrid i{width:100%;height:30px;border-radius:5px;display:flex;align-items:flex-end;gap:4px;padding:5px}.thgrid em{display:block;height:100%;border-radius:3px;flex:1}`;document.head.appendChild(st)}

/* ---------- ajustes de painéis ---------- */
const _rp=renderPanel;
renderPanel=function(){_rp.apply(this,arguments);const q=$('#cQual');if(q&&!q.dataset.z){q.dataset.z=1;q.value=CFG.capQ;q.addEventListener('change',()=>{CFG.capQ=q.value;saveCfg()})}};
{ // código de tempo configurável
  const f0=fmt;
  fmt=function(s){
    if(CFG.tcfmt!=='ff')return f0(s);
    s=Math.max(0,s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60),sc=Math.floor(s%60),fr=Math.floor((s-Math.floor(s))*FPS);
    return String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')+':'+String(sc).padStart(2,'0')+'+'+String(fr).padStart(2,'0');
  };
}


/* ---------- ícones vetoriais ---------- */
const IC=(d,extra='')=>`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ${extra}>${d}</svg>`;
const ICONS={
 bStart:IC('<path d="M6 5v14"/><path d="M19 6v12l-9-6z" fill="currentColor"/>'),
 bEnd:IC('<path d="M18 5v14"/><path d="M5 6v12l9-6z" fill="currentColor"/>'),
 bMark:IC('<path d="M6 21V4"/><path d="M6 5h11l-2.5 4L17 13H6" fill="currentColor" fill-opacity=".25"/>'),
 bFull:IC('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
 bMon:IC('<rect x="2.5" y="4" width="13" height="9" rx="1.5"/><path d="M6 17h6M9 13v4"/><rect x="15.5" y="8" width="6" height="10" rx="1.2" fill="currentColor" fill-opacity=".25"/>'),
 bUndo:IC('<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/>'),
 bRedo:IC('<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 000 12h3"/>'),
 bSplit:IC('<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.1 8.1 20 20M8.1 15.9 20 4"/>'),
 bDel:IC('<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v6M14 11v6"/>'),
 bDup:IC('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 012-2h9"/>'),
 bMic:IC('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>'),
 bMain:IC('<path d="M4 12h9"/><path d="M9 8l4 4-4 4"/><path d="M20 5v14"/>'),
 bSnap:IC('<path d="M6 3v9a6 6 0 0012 0V3"/><path d="M6 7h4M14 7h4"/>'),
 bLink:IC('<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>'),
 bAxis:IC('<path d="M12 3v18"/><path d="M8 7l4-4 4 4M8 17l4 4 4-4"/>'),
 bFit:IC('<path d="M4 9V5h4M20 9V5h-4M4 15v4h4M20 15v4h-4"/><rect x="9" y="9" width="6" height="6" rx="1"/>'),
};
for(const[id,svg]of Object.entries(ICONS)){const b=document.getElementById(id);if(b)b.innerHTML=svg}
document.getElementById('bSplit').title='Dividir no cursor (S)';document.getElementById('bDel').title='Excluir clipe (Del)';document.getElementById('bDup').title='Duplicar clipe (Ctrl+D)';
document.getElementById('bUndo').title='Desfazer (Ctrl+Z)';document.getElementById('bRedo').title='Refazer (Ctrl+Shift+Z)';
const EYE=IC('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>','width="13" height="13"');
const EYEX=IC('<path d="M3 3l18 18"/><path d="M10.6 6.1A9.8 9.8 0 0112 5c6 0 10 7 10 7a17 17 0 01-3.2 4M6.5 6.8C3.6 8.7 2 12 2 12s4 7 10 7a9.6 9.6 0 004-.9"/>','width="13" height="13"');
const LOCK=IC('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>','width="13" height="13"');
const UNLK=IC('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 017.5-2"/>','width="13" height="13"');
const SPK=IC('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11"/>','width="13" height="13"');
const SPKX=IC('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/>','width="13" height="13"');

/* ---------- painéis redimensionáveis (arraste a borda) ---------- */
(function(){
  const app=$('#app');
  let lw=CFG.leftW||0,rw=CFG.rightW||0;
  const apply=()=>{
    const L=lw?lw+'px':'minmax(380px,1.15fr)',R=rw?rw+'px':'300px';
    app.style.gridTemplateColumns=`${L} minmax(280px,1fr) ${R}`;place();
  };
  const mkH=(cls)=>{const d=document.createElement('div');d.className='rsz '+cls;document.body.appendChild(d);return d};
  const hl=mkH('hl'),hr=mkH('hr');
  function place(){
    const l=document.getElementById('left'),i=document.getElementById('insp');
    const a=(l||app.children[1]).getBoundingClientRect(),b=(i||app.children[3]).getBoundingClientRect();
    hl.style.left=(a.right+1)+'px';hl.style.top=a.top+'px';hl.style.height=a.height+'px';
    hr.style.left=(b.left-5)+'px';hr.style.top=b.top+'px';hr.style.height=b.height+'px';
  }
  function drag(h,isLeft){
    h.addEventListener('pointerdown',e=>{
      e.preventDefault();h.setPointerCapture(e.pointerId);
      const start=e.clientX,l0=document.getElementById('left').getBoundingClientRect().width,r0=document.getElementById('insp').getBoundingClientRect().width;
      const mv=ev=>{const dx=ev.clientX-start;if(isLeft)lw=clamp(Math.round(l0+dx),300,Math.round(innerWidth*0.55));else rw=clamp(Math.round(r0-dx),240,Math.round(innerWidth*0.45));apply()};
      const up=()=>{h.removeEventListener('pointermove',mv);h.removeEventListener('pointerup',up);CFG.leftW=lw;CFG.rightW=rw;saveCfg()};
      h.addEventListener('pointermove',mv);h.addEventListener('pointerup',up);
    });
    h.addEventListener('dblclick',()=>{if(isLeft)lw=0;else rw=0;CFG.leftW=lw;CFG.rightW=rw;saveCfg();apply()});
  }
  drag(hl,true);drag(hr,false);
  addEventListener('resize',place);new ResizeObserver(place).observe(app);
  apply();setTimeout(place,300);
})();


/* ---------- faixas dinâmicas: nome, tipo, travar, ocultar, silenciar, adicionar, excluir, mover ---------- */
const TKI={
  text:'<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
  video:'<rect x="3" y="6" width="14" height="12" rx="2"/><path d="M17 10l4-2v8l-4-2"/>',
  audio:'<path d="M3 12h2M7 7v10M11 4v16M15 8v8M19 10v4"/>'};
let trkSel=-1;
/* faixas principais: Vídeo 1 (a de vídeo mais baixa) e Áudio 1 (a de áudio mais alta); a numeração sai do meio. Nomes escolhidos pela pessoa não mudam. */
function renumberTracks(){
  const auto=/^(Vídeo|Áudio)( \d+)?$/;let v=0,a=0;
  for(let i=TL.length-1;i>=0;i--)if(TL[i].k==='video'){v++;if(auto.test(TL[i].name))TL[i].name='Vídeo '+v}
  for(const tr of TL)if(tr.k==='audio'){a++;if(auto.test(tr.name))tr.name='Áudio '+a}
}
const isMainTrk=i=>i===mainTrack()||i===TL.findIndex(x=>x.k==='audio');
function renderLabels(){
  const L=$('#labels');if(!L)return;renumberTracks();
  let rows='';
  TL.forEach((tr,i)=>{
    rows+=`<div class="trk${i===trkSel?' sel':''}${tr.k==='video'?' vt':''} k-${tr.k}${isMainTrk(i)?' main':''}" data-i="${i}"><span class="ti">${IC(TKI[tr.k],'width="15" height="15"')}</span><span class="lblt" title="${esc(tr.name)} (duplo clique para renomear · botão direito para mais opções)">${esc(tr.name)}</span><button class="tb${TRK.lock[i]?' on':''}" data-l="${i}" title="Travar/destravar faixa">${TRK.lock[i]?LOCK:UNLK}</button><button class="tb${TRK.hide[i]?' on':''}" data-h="${i}" title="Ocultar/mostrar faixa">${TRK.hide[i]?EYEX:EYE}</button>${tr.k==='text'?'':`<button class="tb${TRK.mute[i]?' on':''}" data-m="${i}" title="Silenciar/ativar o som da faixa">${TRK.mute[i]?SPKX:SPK}</button>`}</div>`;
  });
  L.innerHTML='<div id="lblin">'+rows+'</div>';
  syncLabelScroll();
}
function syncLabelScroll(){const s=$('#tls'),i=document.getElementById('lblin');if(s&&i)i.style.transform=`translateY(${-s.scrollTop}px)`}
$('#tls').addEventListener('scroll',syncLabelScroll);
$('#labels').addEventListener('wheel',e=>{e.preventDefault();$('#tls').scrollTop+=e.deltaY},{passive:false});
function trkAdd(k,at){
  snap();const idx=insertTrack(at,k);trkSel=idx;renderLabels();refresh();toast('Faixa adicionada: '+TL[idx].name);return idx;
}
function trkDelete(i){
  if(TL.length<=1){toast('É preciso manter pelo menos uma faixa');return}
  const n=clips.filter(c=>c.track===i).length;
  const go=()=>{
    snap();clips=clips.filter(c=>c.track!==i);for(const c of clips){if(c.track>i)c.track--;if(c.compHome===i)delete c.compHome;else if(c.compHome>i)c.compHome--}
    TL.splice(i,1);for(const a of ['hide','lock','mute'])TRK[a].splice(i,1);
    if(selId&&!sel())selId=null;trkSel=-1;cleanObjs();renderLabels();refresh();toast('Faixa excluída');
  };
  if(!n){go();return}
  const m=modal(`<h3>Excluir faixa "${esc(TL[i].name)}"?</h3><p class="hint">A faixa tem ${n} clipe${n>1?'s':''}, que serão excluídos junto. Você pode desfazer com Ctrl+Z.</p><div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px"><button id="tdN">Cancelar</button><button class="pri" id="tdY">Excluir faixa</button></div>`,420);
  m.querySelector('#tdN').onclick=()=>closeModal(m);m.querySelector('#tdY').onclick=()=>{closeModal(m);go()};
}
function trkMove(i,d){
  const j=i+d;if(j<0||j>=TL.length)return;snap();
  [TL[i],TL[j]]=[TL[j],TL[i]];for(const a of ['hide','lock','mute'])[TRK[a][i],TRK[a][j]]=[TRK[a][j],TRK[a][i]];
  for(const c of clips){if(c.track===i)c.track=j;else if(c.track===j)c.track=i}
  trkSel=j;renderLabels();refresh();
}
function trkRename(i){
  const row=document.querySelector(`#labels .trk[data-i="${i}"] .lblt`);if(!row)return;
  const inp=document.createElement('input');inp.value=TL[i].name;inp.maxLength=24;inp.style.cssText='width:100%;min-width:0;background:var(--deeper);color:var(--tx);border:1px solid var(--ac);border-radius:5px;padding:2px 4px;font:inherit;font-size:11px';
  row.replaceWith(inp);inp.focus();inp.select();let done=false;
  const ok=save=>{if(done)return;done=true;if(save){const v=inp.value.trim();if(v&&v!==TL[i].name){snap();TL[i].name=v}}renderLabels();markDirty()};
  inp.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')ok(true);else if(e.key==='Escape')ok(false)};
  inp.onblur=()=>ok(true);inp.onpointerdown=e=>e.stopPropagation();
}
function trkMenu(x,y,items){
  cm.innerHTML='';
  for(const it of items){
    if(it==='-'){const h=document.createElement('div');h.style.cssText='height:1px;background:var(--line);margin:4px 2px';cm.appendChild(h);continue}
    const [l,fn,ok=true]=it;if(!ok)continue;
    const b=document.createElement('div');b.textContent=l;b.style.cssText='padding:7px 12px;border-radius:5px;cursor:pointer';b.onmouseenter=()=>b.style.background='color-mix(in srgb,var(--vio) 20%,transparent)';b.onmouseleave=()=>b.style.background='';b.onclick=()=>{cm.style.display='none';fn()};cm.appendChild(b);
  }
  cm.style.left=Math.min(x,innerWidth-220)+'px';cm.style.top=Math.min(y,innerHeight-cm.childElementCount*34-10)+'px';cm.style.display='block';
}
function addMenu(x,y,at){
  const base=at==null?(trkSel>=0?trkSel:TL.length):at;
  trkMenu(x,y,[['＋ Faixa de vídeo',()=>trkAdd('video',base)],['＋ Faixa de áudio',()=>trkAdd('audio',base)],['＋ Faixa de texto',()=>trkAdd('text',base)]]);
}
(function(){
  const L=$('#labels');
  L.addEventListener('click',e=>{
    const h=e.target.closest('[data-h]'),l=e.target.closest('[data-l]'),mu=e.target.closest('[data-m]'),row=e.target.closest('.trk');
    if(h){const i=+h.dataset.h;TRK.hide[i]=TRK.hide[i]?0:1;syncMedia(t);markDirty();renderLabels();refresh();return}
    if(l){const i=+l.dataset.l;TRK.lock[i]=TRK.lock[i]?0:1;markDirty();renderLabels();return}
    if(mu){const i=+mu.dataset.m;TRK.mute[i]=TRK.mute[i]?0:1;syncMedia(t);markDirty();renderLabels();return}
    if(row&&!e.target.closest('input')){trkSel=+row.dataset.i;L.querySelectorAll('.trk').forEach(r=>r.classList.toggle('sel',+r.dataset.i===trkSel))}
  },true);
  L.addEventListener('dblclick',e=>{const n=e.target.closest('.lblt');if(n){const r=n.closest('.trk');trkRename(+r.dataset.i)}});
  L.addEventListener('contextmenu',e=>{
    e.preventDefault();const r=e.target.closest('.trk');
    if(!r){addMenu(e.clientX,e.clientY);return}
    const i=+r.dataset.i;trkSel=i;L.querySelectorAll('.trk').forEach(q=>q.classList.toggle('sel',+q.dataset.i===i));
    trkMenu(e.clientX,e.clientY,[['✎ Renomear faixa',()=>trkRename(i)],'-',...grpItems(i),
      ['＋ Faixa de vídeo acima',()=>trkAdd('video',i)],['＋ Faixa de áudio acima',()=>trkAdd('audio',i)],['＋ Faixa de texto acima',()=>trkAdd('text',i)],
      ['＋ Faixa de vídeo abaixo',()=>trkAdd('video',i+1)],['＋ Faixa de áudio abaixo',()=>trkAdd('audio',i+1)],'-',
      ['▲ Mover para cima',()=>trkMove(i,-1),i>0],['▼ Mover para baixo',()=>trkMove(i,1),i<TL.length-1],'-',
      ['🗑 Excluir faixa',()=>trkDelete(i),TL.length>1]]);
  });
  // botão + no canto da régua
  const add=document.createElement('button');add.id='addTrk';add.title='Adicionar faixa';add.innerHTML=IC('<path d="M12 5v14M5 12h14"/>','width="14" height="14"');
  add.onclick=e=>{e.stopPropagation();const r=add.getBoundingClientRect();addMenu(r.left,r.bottom+4)};
  {const bar=$('#tlbar'),sep=document.createElement('span');sep.className='vs';bar.prepend(add,sep)}   /* começo da barra, à esquerda; os comandos ficam juntos ao lado */
  // arrastar a borda da coluna de nomes
  const rz=document.createElement('div');rz.id='lblRsz';rz.title='Arraste para alargar ou estreitar os nomes das faixas';L.parentElement.appendChild(rz);
  const setW=w=>{w=Math.max(150,Math.min(380,w));document.documentElement.style.setProperty('--lw',w+'px');CFG.labW=w;placeRz()};
  function placeRz(){rz.style.left=(L.offsetLeft+L.offsetWidth-4)+'px'}
  rz.addEventListener('pointerdown',e=>{
    e.preventDefault();rz.setPointerCapture(e.pointerId);const x0=e.clientX,w0=L.offsetWidth;
    const mv=ev=>setW(w0+(ev.clientX-x0));const up=()=>{rz.removeEventListener('pointermove',mv);rz.removeEventListener('pointerup',up);saveCfg()};
    rz.addEventListener('pointermove',mv);rz.addEventListener('pointerup',up);
  });
  rz.addEventListener('dblclick',()=>{setW(172);saveCfg()});
  if(CFG.labW)document.documentElement.style.setProperty('--lw',(CFG.labW===134?172:Math.max(150,CFG.labW))+'px');
  window.addEventListener('resize',placeRz);
  const st=document.createElement('style');
  st.textContent='#tlwrap{position:relative}#lblRsz{position:absolute;top:0;bottom:0;width:8px;cursor:col-resize;z-index:20}#lblRsz:hover,#lblRsz:active{background:linear-gradient(90deg,transparent 3px,var(--ac) 3px,var(--ac) 5px,transparent 5px)}#addTrk{width:24px;height:24px;padding:0;display:grid;place-items:center;background:color-mix(in srgb,var(--vio) 20%,transparent);border:1px solid color-mix(in srgb,var(--vio) 53%,transparent);color:var(--ac);border-radius:6px;cursor:pointer}#addTrk:hover{background:color-mix(in srgb,var(--vio) 40%,transparent)}#labels .trk{cursor:default;user-select:none}#labels .trk.sel{background:color-mix(in srgb,var(--vio) 11%,transparent);box-shadow:inset 2px 0 0 var(--ac)}#labels .lblt{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#labels .ti{color:var(--mut);display:grid;place-items:center;flex:none}';
  document.head.appendChild(st);
  setTimeout(placeRz,0);
  renderLabels();placeRz();
})();

/* ---------- polimento no estilo do mockup: ícones de linha, abas do painel Detalhes, ícones de faixa ---------- */
(function(){
  const I=(d)=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const TI={
   media:I('<path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>'),
   audio:I('<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>'),
   text:I('<path d="M5 6V4h14v2M12 4v16M9 20h6"/>'),
   stickers:I('<circle cx="12" cy="12" r="9"/><path d="M8.5 14a4 4 0 007 0"/><path d="M9 9.5h.01M15 9.5h.01"/>'),
   shapes:I('<rect x="4" y="4" width="16" height="16" rx="2"/>'),
   fx:I('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>'),
   trans:I('<path d="M3 5l8 7-8 7zM21 5l-8 7 8 7z"/>'),
   captions:I('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M8 10.5a2 2 0 100 3M15 10.5a2 2 0 100 3"/>'),
   filters:I('<circle cx="9" cy="9" r="5"/><circle cx="15" cy="9" r="5"/><circle cx="12" cy="15" r="5"/>'),
   color:I('<path d="M12 3a9 9 0 100 18c1.5 0 2-1 1.4-2.2-.6-1.2.1-2.3 1.4-2.3H17a4 4 0 004-4c0-5-4-9.5-9-9.5z"/><path d="M7.5 11h.01M10 7.5h.01M14.5 7.5h.01"/>'),
   adjust:I('<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>'),
  };
  for(const t of TABS)if(TI[t[0]])t[2]=TI[t[0]];
  const st=document.createElement('style');
  st.textContent='#tabs button i{height:24px;display:grid;place-items:center}#tabs button{gap:3px}.itabs{display:flex;gap:2px;border-bottom:1px solid var(--line);margin:-2px 0 10px;overflow-x:auto;scrollbar-width:none}.itabs::-webkit-scrollbar{display:none}.itabs button{background:none;border:0;border-bottom:2px solid transparent;border-radius:0;padding:7px 9px;color:var(--mut);font-weight:600;white-space:nowrap;flex:none}.itabs button.on{color:var(--ac);border-bottom-color:var(--ac)}.itabs button:hover{color:var(--tx)}#labels .ti{color:var(--mut);display:grid;place-items:center;flex:none}';
  document.head.appendChild(st);
  renderPanel();
  // ícones de tipo nas faixas
  const TT=[I('<path d="M5 6V4h14v2M12 4v16M9 20h6"/>'),I('<rect x="3" y="6" width="14" height="12" rx="2"/><path d="M17 10l4-2v8l-4-2"/>'),I('<rect x="3" y="6" width="14" height="12" rx="2"/><path d="M17 10l4-2v8l-4-2"/>'),I('<path d="M3 12h2M7 7v10M11 4v16M15 8v8M19 10v4"/>')];
  document.getElementById('bExport').innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px;margin-right:6px"><path d="M12 15V4M7 9l5-5 5 5"/><path d="M4 15v4h16v-4"/></svg>Exportar';
  // abas Vídeo / Áudio / Imagem para clipes de mídia
  let ITAB='v',ASUB2='b';
  const _ri=renderInsp;
  renderInsp=function(){
    _ri.apply(this,arguments);
    const c=sel(),p=document.getElementById('ibody');
    if(!c||!(c.type==='video'||c.type==='audio'||c.type==='image'))return;
    // abas no estilo CapCut: Básico · Áudio · Velocidade · Animação · Ajustes
    const GRP={'Imagem':'v','Mistura':'v','Áudio':'a','Qualidade do áudio':'a','Velocidade avançada':'s','Animações':'n','Fade':'n','Chroma key':'j','Remover plano de fundo (IA)':'j','Máscara':'j','Estabilização':'j','Rastreamento':'j','Predefinições':'j'};
    let g='v',first=true;
    for(const el of [...p.children]){
      if(el.classList.contains('sec')){
        if(first){g=c.type==='audio'?'a':'v';first=false}
        else{const t=el.textContent.trim();g=GRP[t]||'v';if(t==='Fade'&&c.type==='audio')g='a'}
      }
      el.dataset.g=g;
      if(c.type!=='audio'&&el.querySelector&&el.querySelector('[data-k="speed"]'))el.dataset.g='s';
    }
    if(c.type!=='audio'){const hh=document.createElement('div');hh.id='colorHost';hh.dataset.g='c';p.appendChild(hh);colorPanel(hh,c)}
    const hasAud=(c.type==='video'&&!c.noAudio)||c.type==='audio';
    if(hasAud){
      for(const el of p.children)if(el.dataset.g==='a'&&!el.dataset.sub)el.dataset.sub='b';
      const eh=document.createElement('div');eh.dataset.g=c.type==='audio'?'e':'a';eh.dataset.sub='e';eh.innerHTML=apPanel(c,'e');p.appendChild(eh);
      const dh=document.createElement('div');dh.dataset.g=c.type==='audio'?'d':'a';dh.dataset.sub='d';dh.innerHTML=apPanel(c,'d');p.appendChild(dh);
    }
    const has=x=>[...p.children].some(e=>e.dataset.g===x);
    if(has('a')&&((c.type==='video'&&!c.noAudio)||c.type==='audio')&&!p.querySelector('.silcard')){
      const f0=[...p.children].find(e=>e.dataset.g==='a');
      const card=document.createElement('div');card.className='silcard';card.dataset.g='a';
      card.innerHTML=`<button class="silbtn"><b>${I18N.tr('Remover silêncios')}</b><span>${I18N.tr('Corta as pausas e deixa só a fala. Veja a prévia antes de aplicar.')}</span></button>`;
      card.firstChild.onclick=()=>silOpen();
      p.insertBefore(card,f0);
    }
    if(has('s')){const f=[...p.children].find(e=>e.dataset.g==='s');if(f&&!f.classList.contains('sec')){const h=document.createElement('div');h.className='sec';h.textContent='Velocidade';h.dataset.g='s';p.insertBefore(h,f)}}
    let tabs;
    if(c.type==='audio')tabs=[['a','Básico'],['e','Equalizador'],['d','Dinâmica'],['s','Velocidade'],['n','Animação'],['j','Ajustes']].filter(([k])=>has(k));
    else tabs=[['v','Básico'],['a','Áudio'],['s','Velocidade'],['n','Animação'],['c','Cor'],['j','Ajustes']].filter(([k])=>has(k)||k==='v');
    if(!tabs.some(([k])=>k===ITAB))ITAB=tabs[0][0];
    if(c.type==='audio'&&ITAB==='v')ITAB='a';
    if(!['b','e','d'].includes(ASUB2))ASUB2='b';
    for(const el of p.children){
      let show=el.dataset.g===ITAB;
      if(show&&c.type!=='audio'&&ITAB==='a'&&el.dataset.sub)show=el.dataset.sub===ASUB2;
      el.style.display=show?'':'none';
    }
    const bar=document.createElement('div');bar.className='itabs';
    bar.innerHTML=tabs.map(([k,n])=>`<button data-it="${k}" class="${k===ITAB?'on':''}">${n}</button>`).join('');
    bar.onclick=e=>{const b=e.target.closest('[data-it]');if(b){ITAB=b.dataset.it;renderInsp()}};
    p.insertBefore(bar,p.firstChild);
    if(c.type!=='audio'&&ITAB==='a'&&hasAud){
      const sb=document.createElement('div');sb.className='itabs sub2b';
      sb.innerHTML=[['b','Básico'],['e','Equalizador'],['d','Dinâmica']].map(([k,n])=>`<button data-as="${k}" class="${k===ASUB2?'on':''}">${I18N.tr(n)}</button>`).join('');
      sb.onclick=e=>{const b=e.target.closest('[data-as]');if(b){ASUB2=b.dataset.as;renderInsp()}};
      bar.after(sb);
    }
  };
  renderInsp();
})();


/* ---------- bibliotecas ampliadas: transições, efeitos, textos, stickers ---------- */
(function(){
  TRANS.push(['slideL','Deslizar da esquerda','⇤'],['slideU','Deslizar de cima','⤒'],['slideD','Deslizar de baixo','⤓'],
   ['wipeR','Revelar da direita','◨'],['wipeD','Revelar de cima','⬒'],['wipeU','Revelar de baixo','⬓'],['iris','Íris (círculo)','◉'],
   ['grow','Crescer','⤢'],['bounce','Quicar','⛹'],['drop','Cair','⤵'],['rise','Subir suave','⤴'],['blur','Desfoque','🌫'],
   ['flip','Virar','⇋'],['shakeT','Tremer','〰'],['swing','Balançar','⚖'],['twist','Giro total','🌀'],['flash','Flash','⚡'],['squeeze','Espremer','⇹']);
  /* deslizar e revelar ficam juntos, sempre na mesma ordem: esquerda, direita, cima, baixo */
  {const ord=['','fade','slideL','slide','slideU','slideD','wipe','wipeR','wipeD','wipeU'],g=new Map(TRANS.map(x=>[x[0],x]));
   const head=ord.filter(k=>g.has(k)).map(k=>g.get(k)),rest=TRANS.filter(x=>!ord.includes(x[0]));TRANS.length=0;TRANS.push(...head,...rest)}
  FXS.push(
   {n:'Sépia',v:{sp:80},i:'🟤'},{n:'Preto e branco',v:{gr:100},i:'⚫'},{n:'Alto contraste',v:{ct:160,sa:120},i:'◐'},
   {n:'Esmaecido',v:{ct:80,br:110,sa:70},i:'☁'},{n:'Brilho forte',v:{br:135},i:'☀'},{n:'Escuro',v:{br:68},i:'🌑'},
   {n:'Super saturado',v:{sa:210},i:'🌈'},{n:'Tremor forte',v:{shk:8},i:'📳'},{n:'Desfoque forte',v:{bl:16},i:'💧'},
   {n:'Vinheta forte',v:{vg:100},i:'⬤'},{n:'Pulso + zoom',v:{pls:50,zp:10},i:'💓'},{n:'Sonho',v:{bl:2,br:115,sa:130},i:'💭'},
   {n:'Retrô',v:{sp:50,ct:110,vg:60,sa:90},i:'📼'},{n:'Mudar cor 90°',v:{hu:90},i:'🎨'},{n:'Mudar cor 180°',v:{hu:180},i:'🎨'},
   {n:'Mudar cor 270°',v:{hu:270},i:'🎨'},{n:'Dramático',v:{ct:140,sa:70,br:90,vg:70},i:'🎭'},{n:'Neon forte',v:{ct:150,sa:260,br:105},i:'💜'},
   {n:'Câmera tremida',v:{shk:4,zp:4},i:'🎥'},{n:'Alerta pulsante',v:{pls:90,sa:150},i:'🚨'},
   {n:'Lavado',v:{sa:40,br:118,ct:90},i:'🫧'},{n:'Filme antigo',v:{gr:70,sp:60,ct:120,vg:80},i:'🎞'},{n:'Frio intenso',v:{hu:-25,sa:120,br:104},i:'🧊'});
  const T=(n,o)=>TEXTS.push({n,o});
  T('Comic',{size:10,color:'#FFE14D',bold:true,outline:true,py:0});
  T('Dourado',{size:10,color:'#F3B95F',bold:true,outline:true,glow:'#F3B95F',py:0});
  T('Fogo',{size:10,color:'#FF8A3D',bold:true,outline:true,glow:'#FF3D00',py:0,tl:'pulse'});
  T('Gelo',{size:10,color:'#C9ECFF',bold:true,outline:false,glow:'#4FC3F7',py:0});
  T('Glitch',{size:10,color:'#5EE6C4',bold:true,outline:false,glow:'#FF5A66',py:0,tl:'shake'});
  T('Rosa choque',{size:10,color:'#FF2D95',bold:true,outline:false,glow:'#FF2D95',py:0});
  T('Matrix',{size:8,color:'#00FF66',bold:true,outline:false,glow:'#00FF66',py:0,ta:'type',tad:1.2});
  T('Manchete',{size:6,color:'#ffffff',bold:true,outline:false,bgOn:true,bg:'#E50914',py:34,ta:'rise',tad:0.5});
  T('Marca-texto',{size:6.5,color:'#000000',bold:true,outline:false,bgOn:true,bg:'#FFE14D',py:30});
  T('Tarja preta',{size:6,color:'#ffffff',bold:true,outline:false,bgOn:true,bg:'#000000',py:36});
  T('Destaque menta',{size:6.5,color:'#06231c',bold:true,outline:false,bgOn:true,bg:'#5EE6C4',py:32,ta:'pop',tad:0.5});
  T('Destaque roxo',{size:6.5,color:'#ffffff',bold:true,outline:false,bgOn:true,bg:'#7C5CE0',py:32,ta:'pop',tad:0.5});
  T('Âmbar suave',{size:8,color:'#F3B95F',bold:true,outline:true,py:0,ta:'blur',tad:1});
  T('Título épico',{size:14,color:'#ffffff',bold:true,outline:true,glow:'#7C5CE0',py:-5,ta:'drop',tad:0.7});
  T('Legenda limpa',{size:5,color:'#ffffff',bold:false,outline:true,py:40});
  T('Legenda amarela',{size:5.5,color:'#FFE14D',bold:true,outline:true,py:40,kar:'hl',hl:'#ffffff'});
  T('Karaokê menta',{size:6,color:'#ffffff',bold:true,outline:true,py:38,kar:'hl',hl:'#5EE6C4'});
  T('Karaokê roxo',{size:6,color:'#ffffff',bold:true,outline:true,py:38,kar:'jump',hl:'#A98BF2'});
  T('Chamada (CTA)',{size:7,color:'#ffffff',bold:true,outline:false,bgOn:true,bg:'#E1306C',py:20,ta:'pop',tad:0.5,tl:'pulse'});
  T('Palavra por palavra',{size:8,color:'#ffffff',bold:true,outline:true,py:0,ta:'words',tad:1.4});
  T('Letra por letra',{size:8,color:'#ffffff',bold:true,outline:true,py:0,ta:'fadechar',tad:1.6});
  T('Onda neon',{size:9,color:'#5EE6C4',bold:true,outline:false,glow:'#5EE6C4',py:0,tl:'wave'});
  T('Quicar rosa',{size:9,color:'#FF5A9D',bold:true,outline:true,py:0,tl:'bounce'});
  T('Sombra forte',{size:9,color:'#ffffff',bold:true,outline:false,glow:'#000000',py:0});
  T('Rodapé informativo',{size:4.2,color:'#ffffff',bold:false,outline:false,bgOn:true,bg:'#16202C',py:44});
  const S=(label,fill,bw,bh,ls,lc,extra={})=>({n:label.replace(/\n/g,' '),o:Object.assign({shape:'rounded',fill,bw,bh,label,lsize:ls,lcolor:lc||'#ffffff'},extra)});
  Object.assign(VSTICK,{
   'Reações':[S('LOL','#FFCC00',22,10,5,'#000'),S('WOW!','#FF5A66',24,10,5),S('OMG','#7C5CE0',24,10,5),S('TOP!','#22C55E',22,10,5),S('SIM','#22C55E',18,9,4.6),S('NÃO','#FF3B3B',18,9,4.6),S('BOA!','#F3B95F',22,10,5,'#000'),S('FAIL','#E50914',22,10,5),S('KKKK','#FFCC00',28,10,5,'#000'),S('?!','#5EE6C4',16,12,6,'#06231c'),S('AI!','#FF5A66',16,10,5),S('PARABÉNS','#7C5CE0',38,10,4.4)],
   'Promoção':[S('50% OFF','#E50914',32,12,6),S('GRÁTIS','#22C55E',30,11,5.5),S('NOVO!','#FFCC00',26,11,5.5,'#000'),S('OFERTA','#FF7A29',30,11,5.5),S('ÚLTIMAS\nUNIDADES','#E50914',34,16,4.4),S('LANÇAMENTO','#7C5CE0',46,10,4.6),S('DESTAQUE','#F3B95F',34,10,4.8,'#000'),S('MAIS VENDIDO','#E50914',48,10,4.4),S('FRETE GRÁTIS','#22C55E',44,10,4.4),S('PROMOÇÃO','#FF2D95',38,11,5),S('COMPRE JÁ','#1877F2',34,10,5),S('SÓ HOJE','#E50914',28,10,5.2)],
   'Contagem':[1,2,3,4,5,6,7,8,9,10].map(n=>({n:String(n),o:{shape:'circle',fill:'#7C5CE0',bw:14,bh:14,label:String(n),lsize:7,lcolor:'#fff',stroke:'#A98BF2',strokeW:0.5}})).concat([S('3 DICAS','#7C5CE0',30,10,5),S('TOP 10','#F3B95F',24,10,5.5,'#000'),S('PARTE 1','#16202C',28,9,4.6,'#fff',{stroke:'#A98BF2',strokeW:0.4}),S('PARTE 2','#16202C',28,9,4.6,'#fff',{stroke:'#A98BF2',strokeW:0.4}),S('FINAL','#E50914',22,9,4.6)]),
   'Redes+':[S('@usuario','#16202C',28,9,4.4,'#fff',{stroke:'#A98BF2',strokeW:0.4}),S('#hashtag','#7C5CE0',28,9,4.4),S('LINK NA BIO','#E1306C',34,9,4.4),S('NOVO VÍDEO','#E50914',34,9,4.6),S('ASSISTA AGORA','#FF0000',42,9,4.4),S('COMENTE ↓','#1877F2',32,9,4.6),S('SALVE 🔖','#F3B95F',26,9,4.6,'#000'),S('ATIVE O SINO 🔔','#FFCC00',42,9,4.2,'#000'),S('DEIXE O LIKE 👍','#1877F2',42,9,4.2),S('COMPARTILHE','#25A244',38,9,4.4),S('SIGA-ME','#E1306C',26,9,4.8),S('LIVE','#E50914',18,8,4.4)],
   'Balões+':[{n:'Oi!',o:{shape:'speech',fill:'#ffffff',bw:22,bh:14,label:'Oi!',lsize:5,lcolor:'#000'}},{n:'...',o:{shape:'speech',fill:'#ffffff',bw:20,bh:14,label:'...',lsize:6,lcolor:'#000'}},{n:'?!',o:{shape:'speech',fill:'#FFCC00',bw:20,bh:14,label:'?!',lsize:6,lcolor:'#000'}},{n:'Pensando',o:{shape:'thought',fill:'#ffffff',bw:26,bh:18,label:'hmm...',lsize:4.4,lcolor:'#000'}},{n:'Grito',o:{shape:'burst',fill:'#FF5A66',bw:30,bh:22,label:'AAAH!',lsize:5.5,lcolor:'#fff'}},{n:'Bum!',o:{shape:'burst',fill:'#FFCC00',bw:30,bh:22,label:'BUM!',lsize:6,lcolor:'#000'}},{n:'Ideia',o:{shape:'thought',fill:'#FFF3A8',bw:26,bh:18,label:'💡',lsize:7,lcolor:'#000'}},{n:'Coração',o:{shape:'heart',fill:'#FF2D95',bw:14,bh:13}}],
   'Marcadores':[{n:'Círculo',o:{shape:'ellipse',fill:'',stroke:'#FF3B3B',strokeW:0.9,bw:20,bh:14}},{n:'Retângulo',o:{shape:'rect',fill:'',stroke:'#FFE14D',strokeW:0.9,bw:30,bh:16}},{n:'Sublinhado',o:{shape:'line',fill:'#FFE14D',stroke:'#FFE14D',strokeW:0,bw:30,bh:6}},{n:'Seta vermelha',o:{shape:'arrow',fill:'#FF3B3B',stroke:'#fff',strokeW:0.4,bw:22,bh:12,rot:-30}},{n:'Seta amarela',o:{shape:'arrow',fill:'#FFE14D',stroke:'#000',strokeW:0.4,bw:22,bh:12,rot:30}},{n:'Certo ✓',o:{shape:'check',fill:'#22C55E',stroke:'#fff',strokeW:0.3,bw:12,bh:12}},{n:'Errado ✗',o:{shape:'xmark',fill:'#FF3B3B',stroke:'#fff',strokeW:0.3,bw:12,bh:12}},{n:'Estrela',o:{shape:'star',fill:'#FFCC00',stroke:'#000',strokeW:0.4,bw:14,bh:14}},{n:'Explosão',o:{shape:'burst',fill:'#FF7A29',stroke:'#fff',strokeW:0.4,bw:20,bh:20}},{n:'Foco quadrado',o:{shape:'rect',fill:'',stroke:'#5EE6C4',strokeW:0.6,bw:26,bh:26}}]
  });
  // stickers personalizados
  CFG.mySt=CFG.mySt||[];
  VSTICK['Meus stickers']=CFG.mySt;
  window.saveMySticker=function(c){
    const o={};for(const k of ['shape','fill','stroke','strokeW','bw','bh','label','lsize','lcolor','lfont','rot','mk','mx','my','mw','mh','mrot','mf','minv'])o[k]=c[k];
    CFG.mySt.push({n:(c.label||c.shape||'Meu sticker').replace(/\n/g,' ').slice(0,18),o,my:1});saveCfg();toast('Salvo em Stickers → Meus stickers');renderPanel();
  };
  // painel de stickers: botões extras
  const _rp2=renderPanel;
  renderPanel=function(){
    _rp2.apply(this,arguments);
    if(tab!=='stickers')return;
    const P=document.getElementById('panel');
    const row=document.createElement('div');row.style.cssText='display:flex;gap:6px;margin:8px 0';
    row.innerHTML='<button id="stImp" style="flex:1">＋ Meu sticker (PNG)</button>';
    P.insertBefore(row,P.children[1]||null);
    if(stickCat!=='Meus stickers'){row.remove();return}
    row.insertAdjacentHTML('afterend','<p class="sub" style="margin:0 0 8px">Melhor resultado: PNG transparente de 512 a 1024 px</p>');
    row.querySelector('#stImp').onclick=()=>{
      const inp=document.createElement('input');inp.type='file';inp.accept='image/png,image/webp,image/jpeg,image/gif';inp.multiple=true;
      inp.onchange=async()=>{for(const f of inp.files)await addMySticker(f);renderPanel()};inp.click();
    };
    if(!CFG.mySt.length)P.insertAdjacentHTML('beforeend','<div class="hint" style="margin-top:10px">Nenhum sticker salvo ainda. Envie um PNG acima, ou selecione uma forma na linha do tempo e use "Salvar como meu sticker" em Detalhes.</div>');
    const cards=[...P.querySelectorAll('[data-my]')];
    CFG.mySt.forEach((st,i)=>{
      const d=cards.find(e=>+e.dataset.my===i);if(!d)return;d.style.position='relative';
      if(st.img){const sw=d.querySelector('.sw');if(sw)sw.innerHTML=`<img src="${st.th}" style="width:100%;height:100%;object-fit:contain;pointer-events:none">`;d.onclick=()=>useMySticker(st)}
      const x=document.createElement('button');x.type='button';x.className='stx';x.textContent='✕';x.title='Excluir da lista';
      x.onpointerdown=e=>e.stopPropagation();x.onclick=e=>{e.stopPropagation();CFG.mySt.splice(CFG.mySt.indexOf(st),1);saveCfg();renderPanel()};d.appendChild(x);
    });
  };
  /* PNG enviado: cópia fica na pasta de dados do programa, para não depender do arquivo original */
  window.addMySticker=async function(f){
    if(!HOST){toast('Disponível no aplicativo instalado.');return}
    const bytes=new Uint8Array(await f.arrayBuffer());let s='';for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode.apply(null,bytes.subarray(i,i+8192));
    const id='st'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),r=await hostCall({type:'save-temp',id,folder:'mystickers',name:f.name,data:btoa(s)},id);
    if(!r||!r.path){toast('Não foi possível salvar o sticker');return}
    const bm=await createImageBitmap(f),k=Math.min(1,128/Math.max(bm.width,bm.height)),c=document.createElement('canvas');c.width=Math.max(1,bm.width*k|0);c.height=Math.max(1,bm.height*k|0);c.getContext('2d').drawImage(bm,0,0,c.width,c.height);
    CFG.mySt.push({n:f.name.replace(/\.[^.]+$/,'').slice(0,18),img:r.path,th:c.toDataURL('image/png'),my:1});saveCfg();
  };
  window.useMySticker=async function(st,at,trk){
    let m=[...media.values()].find(x=>x.path===st.img);
    if(!m){const r=await hc({type:'reg-media',paths:[st.img]}),f=r.files&&r.files[0];if(!f){toast('O arquivo deste sticker não foi encontrado');return}
      await loadMedia([{kind:'image',name:f.name,path:f.path,size:f.size,url:`https://media.local/${f.id}/${encodeURIComponent(f.name)}`}]);m=[...media.values()].find(x=>x.path===f.path);if(!m)return}
    snap();const c=newClip({type:'image',media:m.id,track:trk==null?trackFor('video'):trk,start:at==null?t:at,dur:4,sc:40,tin:'pop',tind:.35});clips.push(c);selId=c.id;refresh();
  };
  // botão no inspetor para salvar sticker
  const _ri2=renderInsp;
  renderInsp=function(){
    _ri2.apply(this,arguments);
    const c=sel(),p=document.getElementById('ibody');
    if(c&&c.type==='shape'){
      const b=document.createElement('button');b.textContent='★ Salvar como meu sticker';b.style.cssText='margin-top:12px;width:100%';b.onclick=()=>saveMySticker(c);p.appendChild(b);
    }
  };
  renderPanel();
})();


document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-bgfit]');if(!b)return;const c=sel();if(!c)return;snap();c.bgX=10;c.bgY=5;refresh();renderInsp()});
/* ---------- inicialização ---------- */
(async function boot(){
  await I18N.ready;{const pn=$('#pname');if(pn&&DEFNAMES.includes(pn.value))pn.value=I18N.tr('Meu projeto')}
  applyCfg();titleUpd();
  if(HOST){
    HOST.postMessage({type:'enc-list'});
    const rc=await hc({type:'recovery-get'});
    if(rc.text){
      let o=null,e=null;try{o=JSON.parse(rc.text);await homeLoadIdx();e=o.rid?HOME.idx.find(p=>p.id===o.rid&&!p.trashed):null}catch(x){}
      /* se o salvamento automático do projeto é mais novo que a cópia de recuperação, não há nada a recuperar */
      const velha=!!(o&&e&&o.rts&&e.updated>=o.rts);
      if(o&&!velha&&confirm(I18N.tr('Foi encontrado um projeto não salvo de uma sessão anterior. Deseja recuperá-lo?'))){
        try{
          await loadProject(o,null);
          /* volta ligado ao mesmo projeto, para continuar salvando sozinho */
          proj.id=o.rid||newProjId();proj.path=(e&&e.ext)||o.rpath||null;
          if(o.rpath&&!e)await linkExt(o.rpath);
          dirty=true;titleUpd();return;
        }catch(x){}
      }
      HOST.postMessage({type:'recovery-clear'});
    }
    /* duplo clique num arquivo .zlcut no Windows */
    if(window.__ZLOPEN){
      const rd=await hc({type:'read-text',path:window.__ZLOPEN});
      if(rd.ok){try{const o=JSON.parse(rd.text);if(o.app!=='zlcut')throw 0;await loadProject(o,window.__ZLOPEN);CFG.lastProject=window.__ZLOPEN;saveCfg();return}catch(e){alert(I18N.tr('Arquivo de projeto inválido: ')+window.__ZLOPEN)}}
    }
    if(CFG.reopen&&CFG.lastProject){
      const rd=await hc({type:'read-text',path:CFG.lastProject});
      if(rd.ok){try{await loadProject(JSON.parse(rd.text),CFG.lastProject);return}catch(e){}}
    }
  }
  if(!window.__noLayout){if(HOST&&window.homeBoot)window.homeBoot();else if(CFG.askLayout)showLayout(true)}
})();


/* =================== keyframes (interface) e gizmo de transformação no reprodutor =================== */
let lastKfKey='';
function updKfUi(){
  const c=sel();if(!c||!c.kf)return;const key=c.id+':'+t.toFixed(3);if(key===lastKfKey)return;lastKfKey=key;
  for(const k of KFALL){
    const inp=document.querySelector(`#ibody [data-k="${k}"]`);if(!inp)continue;
    const v=kv(c,k,t);if(document.activeElement!==inp)inp.value=v;
    const sp=document.querySelector(`#ibody [data-v="${k}"]`);if(sp)sp.textContent=(+v).toFixed(inp.step<1?2:0)+(inp.dataset.u||'');
    const b=document.querySelector(`#ibody [data-kf="${k}"]`),a=c.kf[k];
    if(b){b.classList.toggle('has',!!(a&&a.length));b.classList.toggle('on',!!(a&&a.some(p=>Math.abs(p[0]-clamp(t-c.start,0,c.dur))<0.034)))}
  }
}
function kfToggle(c,k){
  snap();const lt=clamp(t-c.start,0,c.dur);c.kf=c.kf||{};const a=c.kf[k]||[];
  const i=a.findIndex(p=>Math.abs(p[0]-lt)<0.034);
  if(i>=0){if(a.length===1){c[k]=a[0][1];delete c.kf[k]}else{a.splice(i,1);c.kf[k]=a}}
  else{a.push([lt,kv(c,k,t)]);a.sort((x,y)=>x[0]-y[0]);c.kf[k]=a}
  if(!Object.keys(c.kf).length)c.kf=null;
  lastKfKey='';refresh();
}
$('#ibody').addEventListener('click',e=>{
  const c=sel();if(!c)return;
  const b=e.target.closest('[data-kf]');if(b){kfToggle(c,b.dataset.kf);return}
  if(e.target.closest('[data-kfadd]')){snap();const lt=clamp(t-c.start,0,c.dur);c.kf=c.kf||{};for(const k of KFKEYS)kfSet(c,k,lt,kv(c,k,t));lastKfKey='';refresh();return}
  const n=e.target.closest('[data-kfnav]');
  if(n&&c.kf){const dir=+n.dataset.kfnav,lt=t-c.start,ts=[...new Set(Object.values(c.kf).flat().map(p=>p[0]))].sort((x,y)=>x-y);
    const nx=dir>0?ts.find(x=>x>lt+0.04):[...ts].reverse().find(x=>x<lt-0.04);if(nx!=null)seek(c.start+nx);return}
  if(e.target.closest('[data-kfclear]')){snap();for(const k in c.kf)c[k]=kv(c,k,t);c.kf=null;lastKfKey='';refresh()}
});

/* caixa do clipe em unidades do canvas */
const _m0=document.createElement('canvas').getContext('2d');
function clipBox(c,tt){
  const Sc=kv(c,'sc',tt);let w,h;
  if(c.type==='shape'){[w,h]=shapeBox(c,H);const sw=(c.strokeW||0)/100*H;w=(w+sw)*Sc/100;h=(h+sw)*Sc/100}
  else if(c.type==='text'){
    const px=c.size/100*H;_m0.font=`${c.bold?'700':'400'} ${px}px "Segoe UI Emoji","Segoe UI",system-ui,Arial,sans-serif`;
    const L=(c.text||'').split('\n');w=Math.max(...L.map(l=>_m0.measureText(l).width));h=L.length*px*1.2;
    if(c.bgOn){w+=px*(c.bgX||0)/50;h+=px*(c.bgY||0)/50}
    w=w*Sc/100+px*0.2;h=h*Sc/100+px*0.1;
  }else{
    const o=getObj(c);if(!o)return null;const vw=o.el.videoWidth||o.el.naturalWidth,vh=o.el.videoHeight||o.el.naturalHeight;if(!vw)return null;
    const s=Math.min(W/vw,H/vh)*Sc/100;w=vw*s;h=vh*s;
    if(c.cam){[w,h]=camSize(c.cam,Sc/100,W,H)}
  }
  w*=(c.sx||100)/100;h*=(c.sy||100)/100;
  return {x:W/2+kv(c,'px',tt)/100*W,y:H/2+kv(c,'py',tt)/100*H,w:Math.max(8,w),h:Math.max(8,h),r:kv(c,'rot',tt)};
}
const gz=document.createElement('div');gz.id='gz';
gz.innerHTML='<div class="gz-b"></div><i class="gz-l"></i><i class="gz-r" data-h="rot"></i>'+['nw','ne','sw','se'].map(h=>`<i class="gz-h" data-h="${h}"></i>`).join('');
$('#stage').style.position='relative';$('#stage').appendChild(gz);
let gzOn=false;
function gzUpdate(){
  const c=sel();let ok=!!c&&!window.__pen&&!playing&&!exporting&&!src&&c.type!=='audio'&&!c.off&&!TRK.hide[c.track]&&!TRK.lock[c.track]&&t>=c.start&&t<c.start+c.dur;
  const b=ok&&clipBox(c,t);
  if(!b){if(gzOn){gz.style.display='none';gzOn=false}return}
  const r=cv.getBoundingClientRect(),sr=$('#stage').getBoundingClientRect(),k=r.width/W;
  gz.style.display='block';gzOn=true;
  gz.style.width=(b.w*k)+'px';gz.style.height=(b.h*k)+'px';
  gz.style.left=(r.left-sr.left+b.x*k-b.w*k/2)+'px';gz.style.top=(r.top-sr.top+b.y*k-b.h*k/2)+'px';
  gz.style.transform=`rotate(${b.r}deg)`;
}
function gzSet(c,k,v){
  if(c.kf&&c.kf[k]&&c.kf[k].length)kfSet(c,k,clamp(t-c.start,0,c.dur),v);else c[k]=v;
  const inp=document.querySelector(`#ibody [data-k="${k}"]`);
  if(inp){inp.value=v;const sp=document.querySelector(`#ibody [data-v="${k}"]`);if(sp)sp.textContent=(+v).toFixed(inp.step<1?2:0)+(inp.dataset.u||'')}
  markDirty();lastKfKey='';
}
gz.addEventListener('pointerdown',e=>{
  const c=sel();if(!c)return;const h=e.target.dataset.h||(e.target.classList.contains('gz-b')?'move':null);if(!h)return;
  e.preventDefault();e.stopPropagation();gz.setPointerCapture(e.pointerId);snap();
  const r=cv.getBoundingClientRect(),k=r.width/W,b=clipBox(c,t);
  const cxs=r.left+b.x*k,cys=r.top+b.y*k;
  const bw0=c.bw,bh0=c.bh,sx0=c.sx||100,sy0=c.sy||100,p0=[kv(c,'px',t),kv(c,'py',t)],sc0=kv(c,'sc',t),d0=Math.hypot(e.clientX-cxs,e.clientY-cys)||1,sx=e.clientX,sy=e.clientY;
  const ra=-b.r*Math.PI/180,axl=(ex,ey)=>{const dx=ex-cxs,dy=ey-cys;return[dx*Math.cos(ra)-dy*Math.sin(ra),dx*Math.sin(ra)+dy*Math.cos(ra)]},ax0=axl(e.clientX,e.clientY);
  gz.onpointermove=ev=>{
    if(h==='move'){
      let nx=p0[0]+(ev.clientX-sx)/k/W*100,ny=p0[1]+(ev.clientY-sy)/k/H*100,gX=null,gY=null;
      if(!ev.altKey){
        const A=b.r*Math.PI/180,hx=(Math.abs(b.w*Math.cos(A))+Math.abs(b.h*Math.sin(A)))/2,hy=(Math.abs(b.w*Math.sin(A))+Math.abs(b.h*Math.cos(A)))/2,thr=9/k;
        let X=W/2+nx/100*W,Y=H/2+ny/100*H;
        const sn=(v,h2,L)=>{let best=null;for(const [off,g] of [[-h2,0],[0,L/2],[h2,L]]){const d=g-(v+off);if(Math.abs(d)<thr&&(best==null||Math.abs(d)<Math.abs(best.d)))best={d,g}}return best};
        const bx=sn(X,hx,W),by=sn(Y,hy,H);
        if(bx){X+=bx.d;gX=bx.g}if(by){Y+=by.d;gY=by.g}
        nx=(X-W/2)/W*100;ny=(Y-H/2)/H*100;
      }
      window.showGuides&&showGuides(gX,gY);
      gzSet(c,'px',+nx.toFixed(2));gzSet(c,'py',+ny.toFixed(2));
    }else if(h==='rot'){
      let a=Math.atan2(ev.clientY-cys,ev.clientX-cxs)*180/Math.PI+90;a=((a+540)%360)-180;
      if(ev.shiftKey)a=Math.round(a/15)*15;else if(Math.abs(a)<2)a=0;
      gzSet(c,'rot',Math.round(a));
    }else if((h==='e'||h==='w'||h==='n'||h==='s')&&ev.shiftKey&&!ev.altKey&&c.type!=='audio'){
      /* Shift numa alça do meio: move só aquela aresta; a oposta fica onde está */
      const l=axl(ev.clientX,ev.clientY),hz=(h==='e'||h==='w'),sg=(h==='e'||h==='s')?1:-1,box=(c.lt||c.tk||(c.type==='shape'&&c.shape!=='square'&&c.shape!=='circle'));
      const size0=(hz?b.w:b.h)*k,r=Math.max(.05,(size0+sg*(l[hz?0:1]-ax0[hz?0:1]))/size0);
      if(hz){if(box)c.bw=+clamp(bw0*r,c.tk?20:2,400).toFixed(1);else c.sx=Math.round(clamp(sx0*r,10,400));if(box&&c.tk)c.tkFull=c.bw>=RATIO*98}
      else{if(box)c.bh=+clamp(bh0*r,1,150).toFixed(1);else c.sy=Math.round(clamp(sy0*r,10,400))}
      const b2=clipBox(c,t);if(!b2)return;
      const d=sg*((hz?b2.w:b2.h)-(hz?b.w:b.h))/2,A=b.r*Math.PI/180,dx=hz?d*Math.cos(A):-d*Math.sin(A),dy=hz?d*Math.sin(A):d*Math.cos(A);
      gzSet(c,'px',+(p0[0]+dx/W*100).toFixed(2));gzSet(c,'py',+(p0[1]+dy/H*100).toFixed(2));
    }else if((h==='e'||h==='w'||h==='n'||h==='s')&&ev.altKey&&ev.shiftKey&&c.type!=='audio'){
      /* Alt+Shift numa alça do meio: estica ou espreme só a largura (e/w) ou só a altura (n/s), pelos dois lados */
      const l=axl(ev.clientX,ev.clientY),box=(c.lt||c.tk||(c.type==='shape'&&c.shape!=='square'&&c.shape!=='circle'));
      if(h==='e'||h==='w'){const r=Math.abs(l[0])/Math.max(4,Math.abs(ax0[0]));
        if(box)c.bw=+clamp(bw0*r,c.tk?20:2,400).toFixed(1);else c.sx=Math.round(clamp(sx0*r,10,400));if(box&&c.tk)c.tkFull=c.bw>=RATIO*98}
      else{const r=Math.abs(l[1])/Math.max(4,Math.abs(ax0[1]));
        if(box)c.bh=+clamp(bh0*r,1,150).toFixed(1);else c.sy=Math.round(clamp(sy0*r,10,400))}
      markDirty();
    }else{
      let ns;
      if(h==='e'||h==='w'||h==='n'||h==='s'){const l=axl(ev.clientX,ev.clientY);ns=sc0*((h==='e'||h==='w')?Math.abs(l[0])/Math.max(4,Math.abs(ax0[0])):Math.abs(l[1])/Math.max(4,Math.abs(ax0[1])))}
      else{const d=Math.hypot(ev.clientX-cxs,ev.clientY-cys);ns=sc0*d/d0}
      ns=Math.round(ns);if(!ev.altKey&&Math.abs(ns-100)<=2)ns=100;
      gzSet(c,'sc',clamp(ns,5,400));
    }
  };
  gz.onpointerup=()=>{gz.onpointermove=null;gz.onpointerup=null;window.showGuides&&showGuides(null,null);refresh()};
});
/* clicar no reprodutor seleciona o clipe visível sob o cursor */
cv.addEventListener('pointerdown',e=>{
  if(src||exporting)return;const r=cv.getBoundingClientRect(),k=r.width/W,mx=(e.clientX-r.left)/k,my=(e.clientY-r.top)/k;
  const order=drawOrder().slice().reverse();
  for(const tr of order){
    for(const c of clips.filter(c=>c.track===tr).reverse()){
      if(c.type==='audio'||c.off||TRK.hide[c.track]||t<c.start||t>=c.start+c.dur)continue;
      const b=clipBox(c,t);if(!b)continue;
      const a=-b.r*Math.PI/180,dx=mx-b.x,dy=my-b.y,lx=dx*Math.cos(a)-dy*Math.sin(a),ly=dx*Math.sin(a)+dy*Math.cos(a);
      if(Math.abs(lx)<=b.w/2&&Math.abs(ly)<=b.h/2){if(selId!==c.id){selId=c.id;refresh()}return}
    }
  }
});
addEventListener('resize',()=>gzUpdate());
setInterval(()=>{gzUpdate();updKfUi()},60);


/* =================== rastreamento, reenquadramento, chroma key, rampa de velocidade, congelar quadro =================== */
const hexRgb=h=>{h=(h||'#000000').replace('#','');return [parseInt(h.slice(0,2),16)||0,parseInt(h.slice(2,4),16)||0,parseInt(h.slice(4,6),16)||0]};
const rgbUV=(r,g,b)=>[128-0.168736*r-0.331264*g+0.5*b,128+0.5*r-0.418688*g-0.081312*b];

/* ---- chroma key (prévia: mesma fórmula do filtro chromakey do ffmpeg) ---- */
const ckCache=new Map();
function ckParams(c){return {sim:0.01+(c.cks==null?30:c.cks)/100*0.4,bl:(c.ckb==null?10:c.ckb)/100*0.3+0.001}}
function chromaFrame(c,el,w,h){
  let o=ckCache.get(c.id);if(!o){o={cv:document.createElement('canvas')};ckCache.set(c.id,o)}
  const k=Math.min(1,960/Math.max(w,h)),cw=Math.max(2,Math.round(w*k)),ch=Math.max(2,Math.round(h*k));
  if(o.cv.width!==cw||o.cv.height!==ch){o.cv.width=cw;o.cv.height=ch;o.g=o.cv.getContext('2d',{willReadFrequently:true})}
  o.g.drawImage(el,0,0,cw,ch);
  const im=o.g.getImageData(0,0,cw,ch),d=im.data,[kr,kg,kb]=hexRgb(c.ckc||'#00ff00'),[ku,kv2]=rgbUV(kr,kg,kb),{sim,bl}=ckParams(c),den=255*Math.SQRT2;
  const mkOn=maskActive(c);
  if(c.ck&&!mkOn)for(let i=0;i<d.length;i+=4){
    const r=d[i],g=d[i+1],b=d[i+2],u=128-0.168736*r-0.331264*g+0.5*b,v=128+0.5*r-0.418688*g-0.081312*b;
    const diff=Math.hypot(u-ku,v-kv2)/den,a=Math.min(1,Math.max(0,(diff-sim)/bl));
    d[i+3]=d[i+3]*a;
  }
  if(mkOn){const mv=(objs.get(c.id)||{}).mv;
    if(mv&&(mv.tagName==='IMG'?mv.complete&&mv.naturalWidth:mv.readyState>=2)){
      if(!o.mg){o.mg=document.createElement('canvas');o.mgx=o.mg.getContext('2d',{willReadFrequently:true})}
      if(o.mg.width!==cw||o.mg.height!==ch){o.mg.width=cw;o.mg.height=ch}
      o.mgx.drawImage(mv,0,0,cw,ch);if(c.ai.manual){o.mgx.fillStyle='#fff';o.mgx.fillRect(0,0,cw,ch)}const ed=window.zlEditImg&&zlEditImg(c);if(ed)o.mgx.drawImage(ed,0,0,cw,ch);const md=o.mgx.getImageData(0,0,cw,ch).data;o.md=md;o.mdw=cw;o.mdh=ch;
      for(let i=0;i<d.length;i+=4)d[i+3]=d[i+3]*md[i]/255;
    }}
  if(hasHsl(c)){const T=hslTables(c);for(let i=0;i<d.length;i+=4){const q=hslAdj(d[i]/255,d[i+1]/255,d[i+2]/255,T);d[i]=q[0]*255;d[i+1]=q[1]*255;d[i+2]=q[2]*255}}
  o.g.putImageData(im,0,0);return o.cv;
}

/* ---- ferramentas do inspetor ---- */
const RAMPS=[['accel','Acelerar',[0.5,0.7,1,1.4,2,2.8,3.6,4]],['decel','Desacelerar',[4,3.6,2.8,2,1.4,1,0.7,0.5]],['pulse','Pulso (rápido, lento, rápido)',[3,2,1,0.5,0.5,1,2,3]],['mid','Câmera lenta no meio',[1,1,0.4,0.25,0.25,0.4,1,1]],['hit','Impacto (lento no fim)',[1.5,1.5,1.5,1,0.5,0.3,0.25,0.25]]];
function speedTools(c){
  return `<div class="sec">Velocidade avançada</div><div class="f"><label>Rampa de velocidade</label><select id="rampSel">${RAMPS.map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></div><div class="f kfrow"><button data-ramp="1" title="Divide o clipe em 8 trechos com velocidades diferentes">Aplicar rampa</button><button data-freeze="1" title="Mantém o quadro do cursor parado por 2 segundos">❄ Congelar quadro</button></div>`;
}
function chromaTools(c){
  if(c.cks==null)c.cks=30;if(c.ckb==null)c.ckb=10;
  return `<div class="sec">Chroma key</div><div class="f"><label><span>Remover cor de fundo</span><input type="checkbox" data-k="ck" ${c.ck?'checked':''}></label></div><div class="f"><label><span>Cor</span></label><input type="color" data-k="ckc" value="${c.ckc||'#00ff00'}"></div>`+(c.ck?R(c,'cks','Tolerância',0,100,1,'%')+R(c,'ckb','Suavidade da borda',0,100,1,'%'):'');
}
function trkTools(c){
  const tg=clips.filter(k=>k.type==='text'||k.type==='shape');
  const hasBox=TRK_BOX&&TRK_BOX.clip===c.id,hasRes=TRK_RES&&TRK_RES.clip===c.id;
  let h=`<div class="sec">Rastreamento</div>`;
  h+=`<ol class="steps"><li class="${hasBox?'ok':''}">Marque o objeto no reprodutor</li><li class="${hasRes?'ok':''}">Deixe o cursor onde o objeto começa e clique em Rastrear</li><li>Escolha o texto ou sticker que vai seguir o objeto</li></ol>`;
  h+=`<div class="hint" id="trkSt">${TRK_ST||(hasBox?'Objeto marcado. Posicione o cursor no início do trecho e clique em Rastrear.':'Escolha como marcar o objeto: com um retângulo ou desenhando em volta dele com a caneta.')}</div>`;
  h+=`<div class="f kfrow mkbtns"><button data-trk="mark" title="Arraste um retângulo em volta do objeto no reprodutor">▭ Marcar com retângulo</button><button data-trk="markpen" title="Desenhe em volta do objeto no reprodutor">✎ Marcar com a caneta</button></div>`;
  h+=`<div class="f kfrow mkbtns"><button data-trk="run" ${hasBox&&!trkBusy?'':'disabled'}>Rastrear</button>${trkBusy?'<button data-trk="cancel">Parar</button>':''}</div>`;
  if(hasRes&&tg.length){
    h+=`<div class="f"><label>Fazer seguir o objeto</label><select id="trkTgt">${tg.map(k=>`<option value="${k.id}">${esc((k.type==='text'?k.text:k.label||k.shape).replace(/\n/g,' ').slice(0,28))}</option>`).join('')}</select></div><div class="f"><button data-trk="apply" style="width:100%">Aplicar movimento ao clipe</button></div>`;
  }else if(hasRes)h+=`<div class="hint">Adicione um texto, sticker ou forma para usar o movimento rastreado.</div>`;
  h+=`<div class="f"><button data-reframe="1" style="width:100%" title="Aproxima o vídeo para preencher o quadro e acompanha o movimento (útil para 16:9 em 9:16)">Reenquadrar automaticamente</button></div>`;
  return h;
}
let TRK_BOX=null,TRK_RES=null,TRK_MARK=false,TRK_ST='',trkBusy=false,trkCancel=false;
const setTrkSt=s=>{TRK_ST=s;const e=document.getElementById('trkSt');if(e)e.textContent=s};

/* ---- análise de vídeo em miniatura ---- */
async function anVideo(c){
  const m=media.get(c.media);const v=document.createElement('video');if(m.remote)v.crossOrigin='anonymous';v.muted=true;v.preload='auto';v.src=m.url;
  await new Promise((res,rej)=>{v.onloadeddata=res;v.onerror=()=>rej(new Error('não foi possível abrir o vídeo'));setTimeout(()=>rej(new Error('tempo esgotado ao abrir o vídeo')),15000)});return v;
}
function anSeek(v,x){return new Promise(res=>{let d=false;const f=()=>{if(d)return;d=true;v.removeEventListener('seeked',f);res()};v.addEventListener('seeked',f);v.currentTime=Math.max(0,Math.min(x,(v.duration||x+1)-0.02));setTimeout(f,1500)})}
function anGray(v,g,w,h){g.drawImage(v,0,0,w,h);const d=g.getImageData(0,0,w,h).data,o=new Uint8Array(w*h);for(let i=0,j=0;j<o.length;i+=4,j++)o[j]=(d[i]*77+d[i+1]*150+d[i+2]*29)>>8;return o}
function rdp(pts,eps){ /* pts: [[t,v],...] -> simplificado */
  if(pts.length<3)return pts;let mx=0,ix=0;const a=pts[0],b=pts[pts.length-1];
  for(let i=1;i<pts.length-1;i++){const u=(pts[i][0]-a[0])/(b[0]-a[0]||1),ev=a[1]+(b[1]-a[1])*u,d=Math.abs(pts[i][1]-ev);if(d>mx){mx=d;ix=i}}
  if(mx<=eps)return [a,b];const l=rdp(pts.slice(0,ix+1),eps),r=rdp(pts.slice(ix),eps);return l.slice(0,-1).concat(r);
}
function movAvg(a,n){return a.map((v,i)=>{let s=0,k=0;for(let j=i-n;j<=i+n;j++)if(j>=0&&j<a.length){s+=a[j];k++}return s/k})}
/* ponto do canvas -> coordenadas (0..1) do quadro do vídeo c no instante tt */
function canvasToVideo(c,tt,mx,my){const b=clipBox(c,tt);if(!b)return null;const a=-b.r*Math.PI/180,dx=mx-b.x,dy=my-b.y;return [0.5+(dx*Math.cos(a)-dy*Math.sin(a))/b.w,0.5+(dx*Math.sin(a)+dy*Math.cos(a))/b.h]}
function videoToCanvas(c,tt,u,v){const b=clipBox(c,tt);if(!b)return null;const lx=(u-0.5)*b.w,ly=(v-0.5)*b.h,a=b.r*Math.PI/180;return [b.x+lx*Math.cos(a)-ly*Math.sin(a),b.y+lx*Math.sin(a)+ly*Math.cos(a)]}

/* ---- rastrear objeto: busca do trecho marcado em cada quadro (miniatura 192 px, comparação de pixels) ---- */
async function trkRun(c){
  if(!TRK_BOX||TRK_BOX.clip!==c.id)return;
  trkBusy=true;trkCancel=false;TRK_RES=null;renderInsp();setTrkSt('Abrindo o vídeo…');
  try{
    const v=await anVideo(c),aw=192,ah=Math.max(8,Math.round(aw*v.videoHeight/v.videoWidth));
    const cvs=document.createElement('canvas');cvs.width=aw;cvs.height=ah;const g=cvs.getContext('2d',{willReadFrequently:true});
    const t0=TRK_BOX.t,end=Math.min(c.start+c.dur,t0+120),step=1/12;
    const bw=Math.max(10,Math.round((TRK_BOX.u1-TRK_BOX.u0)*aw)),bh=Math.max(10,Math.round((TRK_BOX.v1-TRK_BOX.v0)*ah));
    let px=clamp(Math.round(TRK_BOX.u0*aw),0,aw-bw),py=clamp(Math.round(TRK_BOX.v0*ah),0,ah-bh);
    await anSeek(v,c.in+(t0-c.start)*c.speed);let fr=anGray(v,g,aw,ah);
    const tpl=new Float32Array(bw*bh);for(let y=0;y<bh;y++)for(let x=0;x<bw;x++)tpl[y*bw+x]=fr[(py+y)*aw+px+x];
    const pts=[[t0-c.start,(px+bw/2)/aw,(py+bh/2)/ah]];let lost=null;const R=Math.round(aw*0.12);
    for(let tt=t0+step,n=0;tt<=end&&!trkCancel;tt+=step,n++){
      await anSeek(v,c.in+(tt-c.start)*c.speed);fr=anGray(v,g,aw,ah);
      let best=1e18,bx=px,by=py;
      for(let dy=-R;dy<=R;dy++){const yy=py+dy;if(yy<0||yy+bh>ah)continue;
        for(let dx=-R;dx<=R;dx++){const xx=px+dx;if(xx<0||xx+bw>aw)continue;let sad=0;
          for(let y=0;y<bh;y+=2){const ro=(yy+y)*aw+xx,to=y*bw;for(let x=0;x<bw;x+=2){const d=fr[ro+x]-tpl[to+x];sad+=d<0?-d:d}if(sad>=best)break}
          if(sad<best){best=sad;bx=xx;by=yy}}}
      const avg=best/(Math.ceil(bh/2)*Math.ceil(bw/2));
      if(avg>42){lost=tt-c.start;break}
      px=bx;py=by;for(let y=0;y<bh;y++)for(let x=0;x<bw;x++){const i=y*bw+x;tpl[i]=tpl[i]*0.9+fr[(py+y)*aw+px+x]*0.1}
      pts.push([tt-c.start,(px+bw/2)/aw,(py+bh/2)/ah]);
      if(n%6===0){setTrkSt(`Rastreando… ${Math.round((tt-t0)/Math.max(0.1,end-t0)*100)}%`);await new Promise(r=>setTimeout(r,0))}
    }
    TRK_RES={clip:c.id,pts,lost,bw:bw/aw,bh:bh/ah};
    setTrkSt(trkCancel?`Parado em ${fmt(pts[pts.length-1][0])}.`:lost!=null?`Objeto perdido em ${fmt(lost)}. Use a parte rastreada ou marque de novo mais adiante.`:`Pronto: ${pts.length} pontos. Escolha o clipe que vai seguir o objeto.`);
  }catch(e){setTrkSt('Erro no rastreamento: '+e.message)}
  trkBusy=false;renderInsp();
}
function trkApply(c,tg){
  const res=TRK_RES;if(!res||res.pts.length<2||!tg)return;snap();
  const t0=c.start+res.pts[0][0];
  const P=res.pts.map(p=>{const tt=c.start+p[0],q=videoToCanvas(c,tt,p[1],p[2]);return [tt,q[0],q[1]]});
  const sx=movAvg(P.map(p=>p[1]),1),sy=movAvg(P.map(p=>p[2]),1);
  const gx=W/2+kv(tg,'px',t0)/100*W,gy=H/2+kv(tg,'py',t0)/100*H,ox=gx-sx[0],oy=gy-sy[0];
  const X=[],Y=[];P.forEach((p,i)=>{const lt=p[0]-tg.start;if(lt<-0.2||lt>tg.dur+0.2)return;X.push([clamp(lt,0,tg.dur),(sx[i]+ox-W/2)/W*100]);Y.push([clamp(lt,0,tg.dur),(sy[i]+oy-H/2)/H*100])});
  if(X.length<2){toast('O clipe de destino não cobre o trecho rastreado');return}
  tg.kf=tg.kf||{};tg.kf.px=rdp(X,0.25);tg.kf.py=rdp(Y,0.25);tg.kfm='linear';
  selId=tg.id;lastKfKey='';refresh();toast(`Movimento aplicado: ${tg.kf.px.length} keyframes`);
}

/* ---- reenquadramento automático: acompanha o movimento da cena ---- */
async function reframeRun(c){
  const m=media.get(c.media),vw=m&&m.vw,vh=m&&m.vh;if(!vw){toast('Dimensões do vídeo indisponíveis');return}
  const fit=Math.min(W/vw,H/vh),cover=Math.max(W/vw,H/vh);
  const Sc=clamp(Math.round(cover/fit*100),100,400);
  if(Sc<=101){toast('O vídeo já preenche o quadro; nada a reenquadrar');return}
  trkBusy=true;trkCancel=false;setTrkSt('Analisando o movimento…');renderInsp();
  try{
    const v=await anVideo(c),aw=160,ah=Math.max(8,Math.round(aw*vh/vw));
    const cvs=document.createElement('canvas');cvs.width=aw;cvs.height=ah;const g=cvs.getContext('2d',{willReadFrequently:true});
    const span=Math.min(c.dur,180),step=0.5,U=[],V=[],T=[];let lu=0.5,lv=0.5;
    for(let lt=0;lt<=span&&!trkCancel;lt+=step){
      const s0=c.in+lt*c.speed;await anSeek(v,s0);const a=anGray(v,g,aw,ah);await anSeek(v,s0+0.2);const b=anGray(v,g,aw,ah);
      let sw=0,sxm=0,sym=0;for(let y=0;y<ah;y++)for(let x=0;x<aw;x++){const d=Math.abs(a[y*aw+x]-b[y*aw+x]);if(d>22){sw+=d;sxm+=d*x;sym+=d*y}}
      if(sw>aw*ah*0.6){lu=lu*0.5+0.5*(sxm/sw/aw);lv=lv*0.5+0.5*(sym/sw/ah)}
      U.push(lu);V.push(lv);T.push(lt);
      if(T.length%6===0){setTrkSt(`Analisando… ${Math.round(lt/span*100)}%`);await new Promise(r=>setTimeout(r,0))}
    }
    const su=movAvg(U,2),sv=movAvg(V,2),s=fit*Sc/100,ex=Math.max(0,(vw*s-W)/2),ey=Math.max(0,(vh*s-H)/2);
    snap();c.sc=Sc;if(c.kf)delete c.kf.sc;
    c.kf=c.kf||{};
    c.kf.px=rdp(T.map((t,i)=>[t,clamp(-(su[i]-0.5)*vw*s,-ex,ex)/W*100]),0.3);
    c.kf.py=rdp(T.map((t,i)=>[t,clamp(-(sv[i]-0.5)*vh*s,-ey,ey)/H*100]),0.3);
    c.kfm='';lastKfKey='';
    setTrkSt(`Reenquadrado em ${Sc}% com ${c.kf.px.length+c.kf.py.length} keyframes${span<c.dur?' (primeiros 3 minutos)':''}.`);
  }catch(e){setTrkSt('Erro no reenquadramento: '+e.message)}
  trkBusy=false;refresh();
}

/* ---- rampa de velocidade e congelar quadro ---- */
function applyRamp(c,key){
  const r=RAMPS.find(x=>x[0]===key);if(!r||c.type!=='video')return;
  const sp=r[2],N=sp.length,sd=c.dur*c.speed/N,hadKf=!!c.kf,oldEnd=c.start+c.dur,in0=c.in,st0=c.start;snap();
  const parts=[];let x=st0;
  for(let i=0;i<N;i++){
    const p=i===0?c:Object.assign({},c,{id:'c'+uid++,link:''});
    p.in=in0+i*sd;p.speed=sp[i];p.dur=sd/sp[i];p.start=x;x+=p.dur;
    if(i>0){p.fi=0;p.tin=''}if(i<N-1){p.fo=0;p.tout=''}p.kf=null;parts.push(p);
  }
  const delta=x-oldEnd;
  for(const k of clips)if(!parts.includes(k)&&k.start>=oldEnd-1e-6)k.start=Math.max(0,k.start+delta);
  for(const p of parts.slice(1))clips.push(p);
  refresh();toast(`Rampa aplicada: ${N} trechos${hadKf?' (keyframes removidos)':''}${c.noAudio?'. O áudio extraído não acompanha a rampa':''}`);
}
function freezeFrame(c){
  const lt=t-c.start;if(c.type!=='video'||lt<=0.05||lt>=c.dur-0.05){toast('Posicione o cursor dentro do clipe');return}
  const D=2;snap();const at=t;
  const vid=c;splitAllAt();
  const right=clips.find(k=>k.type==='video'&&Math.abs(k.start-at)<0.02&&k.in>=vid.in-1e-6&&k.track===c.track);
  if(!right){toast('Não foi possível congelar aqui');return}
  for(const k of clips)if(k.start>=at-0.015)k.start+=D;
  const f=Object.assign({},right,{id:'c'+uid++,start:at,dur:D,speed:0.02,vol:0,fi:0,fo:0,tin:'',tout:'',link:'',kf:null,afx:''});
  clips.push(f);selId=f.id;refresh();toast('Quadro congelado por 2 s');
}

/* ---- eventos do inspetor ---- */
$('#ibody').addEventListener('click',e=>{
  const c=sel();if(!c)return;
  if(e.target.closest('[data-ramp]')){applyRamp(c,document.getElementById('rampSel').value);return}
  if(e.target.closest('[data-freeze]')){freezeFrame(c);return}
  if(e.target.closest('[data-reframe]')){if(!trkBusy)reframeRun(c);return}
  const b=e.target.closest('[data-trk]');if(!b)return;const a=b.dataset.trk;
  if(a==='mark'||a==='markpen'){TRK_MARK=true;setTrkSt(a==='mark'?'Arraste um retângulo em volta do objeto no reprodutor.':'Desenhe em volta do objeto no reprodutor.');window.zlTrackMark(c,a==='mark'?'rect':'pen');renderInsp()}
  else if(a==='run'&&!trkBusy)trkRun(c);
  else if(a==='cancel')trkCancel=true;
  else if(a==='apply'){const tg=clips.find(k=>k.id===document.getElementById('trkTgt').value);trkApply(c,tg)}
});
$('#ibody').addEventListener('change',e=>{if(e.target.dataset&&['ck','anorm','ans','voiso'].includes(e.target.dataset.k))renderInsp()});

/* ---- marcar objeto no reprodutor ---- */
const trkBoxEl=document.createElement('div');trkBoxEl.id='trkbox';trkBoxEl.style.cssText='position:absolute;display:none;pointer-events:none;border:2px dashed var(--mint);box-shadow:0 0 0 1px #0008;z-index:6';
$('#stage').appendChild(trkBoxEl);
let trkDrag=null;
cv.addEventListener('pointerdown',e=>{
  if(!TRK_MARK)return;const c=sel();if(!c||c.type!=='video')return;
  e.stopImmediatePropagation();e.preventDefault();cv.setPointerCapture(e.pointerId);
  const r=cv.getBoundingClientRect(),k=r.width/W;trkDrag={c,k,r,x0:(e.clientX-r.left)/k,y0:(e.clientY-r.top)/k,x1:0,y1:0};trkDrag.x1=trkDrag.x0;trkDrag.y1=trkDrag.y0;
},true);
cv.addEventListener('pointermove',e=>{if(!trkDrag)return;trkDrag.x1=(e.clientX-trkDrag.r.left)/trkDrag.k;trkDrag.y1=(e.clientY-trkDrag.r.top)/trkDrag.k;
  const sr=$('#stage').getBoundingClientRect(),k=trkDrag.k,L=Math.min(trkDrag.x0,trkDrag.x1),T=Math.min(trkDrag.y0,trkDrag.y1);
  Object.assign(trkBoxEl.style,{display:'block',transform:'none',left:(trkDrag.r.left-sr.left+L*k)+'px',top:(trkDrag.r.top-sr.top+T*k)+'px',width:Math.abs(trkDrag.x1-trkDrag.x0)*k+'px',height:Math.abs(trkDrag.y1-trkDrag.y0)*k+'px'})});
cv.addEventListener('pointerup',e=>{
  if(!trkDrag)return;const d=trkDrag;trkDrag=null;TRK_MARK=false;
  if(Math.abs(d.x1-d.x0)<8||Math.abs(d.y1-d.y0)<8){setTrkSt('Retângulo muito pequeno; tente de novo.');renderInsp();return}
  const a=canvasToVideo(d.c,t,Math.min(d.x0,d.x1),Math.min(d.y0,d.y1)),b=canvasToVideo(d.c,t,Math.max(d.x0,d.x1),Math.max(d.y0,d.y1));
  if(!a||!b){renderInsp();return}
  TRK_BOX={clip:d.c.id,t,u0:clamp(Math.min(a[0],b[0]),0,1),v0:clamp(Math.min(a[1],b[1]),0,1),u1:clamp(Math.max(a[0],b[0]),0,1),v1:clamp(Math.max(a[1],b[1]),0,1)};TRK_RES=null;
  setTrkSt('Objeto marcado. Deixe o cursor no início do trecho e clique em Rastrear.');renderInsp();
});
/* o retângulo acompanha o objeto: na posição rastreada (se houver) ou na marcada */
setInterval(()=>{
  let c=sel();if(c&&c.type!=='video'&&TRK_BOX)c=clips.find(k=>k.id===TRK_BOX.clip)||c;
  if(!c||c.type!=='video'||!TRK_BOX||TRK_BOX.clip!==c.id||trkDrag||playing||exporting){if(!trkDrag)trkBoxEl.style.display='none';return}
  let u=(TRK_BOX.u0+TRK_BOX.u1)/2,v=(TRK_BOX.v0+TRK_BOX.v1)/2,bw=TRK_BOX.u1-TRK_BOX.u0,bh=TRK_BOX.v1-TRK_BOX.v0;
  if(TRK_RES&&TRK_RES.clip===c.id){const lt=t-c.start,p=TRK_RES.pts;if(lt<p[0][0]-0.01||lt>p[p.length-1][0]+0.01){trkBoxEl.style.display='none';return}
    let i=0;while(i<p.length-2&&p[i+1][0]<lt)i++;const q=p[i],r=p[i+1],f=r[0]>q[0]?clamp((lt-q[0])/(r[0]-q[0]),0,1):0;u=q[1]+(r[1]-q[1])*f;v=q[2]+(r[2]-q[2])*f}
  else if(Math.abs(t-TRK_BOX.t)>0.04){trkBoxEl.style.display='none';return}
  const b=clipBox(c,t);if(!b){trkBoxEl.style.display='none';return}
  const cr=cv.getBoundingClientRect(),sr=$('#stage').getBoundingClientRect(),k=cr.width/W,cc=videoToCanvas(c,t,u,v);
  const w=bw*b.w*k,h=bh*b.h*k;
  Object.assign(trkBoxEl.style,{display:'block',left:(cr.left-sr.left+cc[0]*k-w/2)+'px',top:(cr.top-sr.top+cc[1]*k-h/2)+'px',width:w+'px',height:h+'px',transform:`rotate(${b.r}deg)`});
},80);


/* =================== curvas de cor e HSL por faixa de cor =================== */
const CV_CH=[['m','Luma','#e6edf3'],['r','Vermelho','#ff5a66'],['g','Verde','#5EE6C4'],['b','Azul','#6aa0ff']];
const cvPts=(c,ch)=>(c.cv&&c.cv[ch])||[[0,0],[1,1]];
const cvIdent=p=>p.length===2&&p[0][0]===0&&p[0][1]===0&&p[1][0]===1&&p[1][1]===1;
function hasCurves(c){return !!c.cv&&CV_CH.some(([k])=>c.cv[k]&&!cvIdent(c.cv[k]))}
function natSpline(p){ /* spline cúbica natural: a mesma interpolação do filtro curves do ffmpeg */
  const n=p.length;if(n<2)return x=>x;
  if(n===2)return x=>p[0][1]+(p[1][1]-p[0][1])*(x-p[0][0])/(p[1][0]-p[0][0]);
  const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),y2=new Array(n).fill(0),u=new Array(n).fill(0);
  for(let i=1;i<n-1;i++){const sig=(xs[i]-xs[i-1])/(xs[i+1]-xs[i-1]),pp=sig*y2[i-1]+2;y2[i]=(sig-1)/pp;const d=(ys[i+1]-ys[i])/(xs[i+1]-xs[i])-(ys[i]-ys[i-1])/(xs[i]-xs[i-1]);u[i]=(6*d/(xs[i+1]-xs[i-1])-sig*u[i-1])/pp}
  for(let k=n-2;k>=0;k--)y2[k]=y2[k]*y2[k+1]+u[k];
  return x=>{if(x<=xs[0])return ys[0];if(x>=xs[n-1])return ys[n-1];let lo=0,hi=n-1;while(hi-lo>1){const m=(hi+lo)>>1;if(xs[m]>x)hi=m;else lo=m}
    const h=xs[hi]-xs[lo],a=(xs[hi]-x)/h,b=(x-xs[lo])/h;return a*ys[lo]+b*ys[hi]+((a*a*a-a)*y2[lo]+(b*b*b-b)*y2[hi])*(h*h)/6};
}
const cl01=v=>v<0?0:v>1?1:v;
function cvTables(c){ /* canal -> mestre, como na exportação (canais primeiro, depois a curva mestre) */
  const fm=natSpline(cvPts(c,'m')),out={};
  for(const k of ['r','g','b']){const f=natSpline(cvPts(c,k)),t=[];for(let i=0;i<256;i++)t.push(cl01(fm(cl01(f(i/255)))).toFixed(4));out[k]=t.join(' ')}
  return out;
}
const _gcBase=gradeCss;
gradeCss=function(c){
  const r=_gcBase(c);
  if(r&&hasCurves(c)){
    const f=gdefs.querySelector('#g_'+c.id);
    if(f){const key=JSON.stringify(c.cv);if(f.__ck!==key){f.__ck=key;f.__cx=cvTables(c)}const T=f.__cx;
      f.innerHTML+=`<feComponentTransfer><feFuncR type="table" tableValues="${T.r}"/><feFuncG type="table" tableValues="${T.g}"/><feFuncB type="table" tableValues="${T.b}"/></feComponentTransfer>`}
  }
  return r;
};
const _hgBase=hasGrade;
hasGrade=function(c){return _hgBase(c)||hasCurves(c)};
function curvesFilter(c){
  const pt=k=>cvPts(c,k).map(p=>p[0].toFixed(4)+'/'+p[1].toFixed(4)).join(' '),parts=[];
  if(['r','g','b'].some(k=>c.cv[k]&&!cvIdent(c.cv[k])))parts.push(`curves=red='${pt('r')}':green='${pt('g')}':blue='${pt('b')}'`);
  if(c.cv.m&&!cvIdent(c.cv.m))parts.push(`curves=master='${pt('m')}'`);
  return parts.join(',');
}

/* ---- HSL por faixa de cor ---- */
const HSL_B=[['Vermelho',0,'#ff4d4d'],['Laranja',30,'#ff9a3c'],['Amarelo',60,'#ffe14d'],['Verde',120,'#4dd964'],['Ciano',180,'#4dd9d9'],['Azul',240,'#4d7dff'],['Roxo',275,'#a55dff'],['Magenta',320,'#ff4dc8']];
const hasHsl=c=>!!c.hsl&&c.hsl.some(b=>b&&(b[0]||b[1]||b[2]));
const HSLC=new Map();
function hslTables(c){
  const key=JSON.stringify(c.hsl),o=HSLC.get(c.id);if(o&&o.k===key)return o.t;
  const dh=new Float32Array(360),ds=new Float32Array(360),dl=new Float32Array(360);
  for(let h=0;h<360;h++){let sw=0,a=0,b=0,l=0;
    for(let i=0;i<8;i++){const bd=c.hsl[i]||[0,0,0];let d=Math.abs(h-HSL_B[i][1]);d=Math.min(d,360-d);const w=Math.max(0,1-d/45),ww=w*w*(3-2*w);sw+=ww;a+=ww*bd[0];b+=ww*bd[1];l+=ww*bd[2]}
    const n=Math.max(1,sw);dh[h]=a/n*0.3;ds[h]=b/n/100;dl[h]=l/n/100}
  const t=[dh,ds,dl];HSLC.set(c.id,{k:key,t});return t;
}
function rgb2hsl(r,g,b){const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;let h=0,s=0;
  if(d>1e-6){s=l>0.5?d/(2-mx-mn):d/(mx+mn);if(mx===r)h=(g-b)/d+(g<b?6:0);else if(mx===g)h=(b-r)/d+2;else h=(r-g)/d+4;h*=60}return [h,s,l]}
function hsl2rgbv(h,s,l){h=((h%360)+360)%360/360;if(s<1e-6)return [l,l,l];const q=l<0.5?l*(1+s):l+s-l*s,p=2*l-q;
  const f=t=>{t=((t%1)+1)%1;return t<1/6?p+(q-p)*6*t:t<1/2?q:t<2/3?p+(q-p)*(2/3-t)*6:p};return [f(h+1/3),f(h),f(h-1/3)]}
function hslAdj(r,g,b,T){
  const [h,s,l]=rgb2hsl(r,g,b),eff=Math.min(1,s*4),i=Math.round(h)%360;
  return hsl2rgbv(h+T[0][i]*eff,cl01(s*(1+T[1][i]*eff)),cl01(l+T[2][i]*0.3*eff*(1-Math.abs(2*l-1))));
}
function hslCube(c){
  const T=hslTables(c),N=21,L=['TITLE "zlcut"','LUT_3D_SIZE '+N];
  for(let bi=0;bi<N;bi++)for(let gi=0;gi<N;gi++)for(let ri=0;ri<N;ri++){const o=hslAdj(ri/(N-1),gi/(N-1),bi/(N-1),T);L.push(o[0].toFixed(5)+' '+o[1].toFixed(5)+' '+o[2].toFixed(5))}
  return L.join('\n');
}

/* ---- interface na aba Cor ---- */
let CVSEL='m',HSLSEL=0;
function curvesHsl(P,c){
  P.insertAdjacentHTML('beforeend',`<div class="sec" style="margin-top:14px">Curvas</div>
    <div class="f kfrow" id="cvBtns">${CV_CH.map(([k,n,col])=>`<button data-cvch="${k}" style="${CVSEL===k?'border-color:'+col+';color:'+col:''}">${n}</button>`).join('')}</div>
    <canvas id="cvEd" width="240" height="240" style="width:100%;max-width:240px;display:block;margin:6px auto;background:var(--deeper);border:1px solid var(--line);border-radius:8px;touch-action:none;cursor:crosshair"></canvas>
    <div class="hint">Clique para criar um ponto, arraste para ajustar e dê duplo clique num ponto para removê-lo.</div>
    <div class="f"><button id="cvRst" style="width:100%">Redefinir curvas</button></div>
    <div class="sec" style="margin-top:14px">HSL</div>
    <div class="f kfrow" id="hslBtns">${HSL_B.map(([n,h,col],i)=>`<button data-hslb="${i}" title="${n}" style="flex:0 0 26px;height:26px;padding:0;border-radius:50%;background:${col};border:2px solid ${HSLSEL===i?'#fff':'transparent'}"></button>`).join('')}</div>
    <div id="hslSl"></div>
    <div class="f"><button id="hslRst" style="width:100%">Redefinir HSL</button></div>`);
  setupCurves(c,P);setupHsl(c,P);
}
/* ---- aba Cor única (nos Detalhes): fusão das antigas abas Cor e Ajuste ---- */
function colorPanel(P,c){
  P.innerHTML='<div class="sec">Qualidade</div>'+R(c,'enh','Aprimorar imagem',0,100,1,'%')+'<p class="sub">Afina os contornos e limpa o ruído e os blocos da compressão. Aplicado na exportação; a prévia mostra só uma aproximação.</p>'+'<div class="sec">Básico</div>'+R(c,'br','Brilho',0,250,1,'%')+R(c,'exp','Exposição',-2,2,0.05)+R(c,'ct','Contraste',0,250,1,'%')+R(c,'sa','Saturação',0,300,1,'%')+R(c,'hu','Matiz (giro de cor)',-180,180,1,'°')+
    '<div class="sec">Temperatura</div>'+R(c,'temp','Temperatura',-100,100,1)+R(c,'tint','Tint (verde ↔ magenta)',-100,100,1)+
    '<div class="sec">Rodas de cor</div><p class="sub">Arraste o ponto; duplo clique zera.</p><div id="wheels" style="display:flex;gap:6px;justify-content:space-between"></div>';
  const W_=P.querySelector('#wheels');
  for(const [key,lab] of [['l','Sombras'],['m','Meios-tons'],['h','Realces']]){
    const box=document.createElement('div');box.style.textAlign='center';box.innerHTML=`<canvas width="116" height="116" style="width:92px;height:92px;cursor:crosshair"></canvas><div class="hint">${lab}</div>`;W_.appendChild(box);
    const cvw=box.querySelector('canvas'),g=cvw.getContext('2d');
    const draw=()=>{
      g.clearRect(0,0,116,116);
      const gr=g.createConicGradient(0,58,58);for(let i=0;i<=12;i++){gr.addColorStop(i/12,`hsl(${i*30},85%,55%)`)}
      g.fillStyle=gr;g.beginPath();g.arc(58,58,54,0,Math.PI*2);g.fill();
      const rg=g.createRadialGradient(58,58,0,58,58,54);rg.addColorStop(0,'rgba(128,128,128,1)');rg.addColorStop(1,'rgba(128,128,128,0)');g.fillStyle=rg;g.beginPath();g.arc(58,58,54,0,Math.PI*2);g.fill();
      g.strokeStyle='#000a';g.lineWidth=2;g.stroke();
      const x=58+c[key+'x']*54,y=58+c[key+'y']*54;g.fillStyle='#fff';g.strokeStyle='#000';g.beginPath();g.arc(x,y,6,0,Math.PI*2);g.fill();g.stroke();
    };
    const set=(px,py)=>{let x=px,y=py;const r=Math.hypot(x,y);if(r>1){x/=r;y/=r}c[key+'x']=x;c[key+'y']=y;const rgb=wheelRgb(x,y);c[key+'r']=rgb[0];c[key+'g']=rgb[1];c[key+'b']=rgb[2];draw();markDirty()};
    const ev=e=>{const r=cvw.getBoundingClientRect();set((e.clientX-r.left)/r.width*2-1,(e.clientY-r.top)/r.height*2-1)};
    cvw.addEventListener('pointerdown',e=>{snap();cvw.setPointerCapture(e.pointerId);ev(e);cvw.onpointermove=ev;});
    cvw.addEventListener('pointerup',()=>{cvw.onpointermove=null});
    cvw.addEventListener('dblclick',()=>{snap();set(0,0)});
    draw();
  }
  curvesHsl(P,c);
  P.insertAdjacentHTML('beforeend','<div class="sec">Looks</div>'+R(c,'sp','Sépia',0,100,1,'%')+R(c,'gr','Preto e branco',0,100,1,'%')+R(c,'bl','Desfoque',0,20,0.5)+R(c,'vg','Vinheta',0,100,1,'%')+'<button id="cRst" style="width:100%;margin-top:10px">Redefinir cor</button>');
  P.querySelector('#cRst').onclick=()=>{snap();Object.assign(c,{br:100,ct:100,sa:100,sp:0,gr:0,hu:0,bl:0,vg:0,temp:0,tint:0,exp:0,lx:0,ly:0,mx:0,my:0,hx:0,hy:0,lr:0,lg:0,lb:0,mr:0,mg:0,mb:0,hr:0,hg:0,hb:0,cv:null,hsl:null});refresh()};
}
function setupCurves(c,P){
  const cvEl=P.querySelector('#cvEd'),g=cvEl.getContext('2d'),S=240;
  const col=()=>CV_CH.find(x=>x[0]===CVSEL)[2];
  const pts=()=>{c.cv=c.cv||{};if(!c.cv[CVSEL])c.cv[CVSEL]=[[0,0],[1,1]];return c.cv[CVSEL]};
  const toXY=p=>[p[0]*S,(1-p[1])*S];
  const draw=()=>{
    g.clearRect(0,0,S,S);g.strokeStyle='#ffffff14';g.lineWidth=1;
    for(let i=1;i<4;i++){g.beginPath();g.moveTo(i*S/4,0);g.lineTo(i*S/4,S);g.moveTo(0,i*S/4);g.lineTo(S,i*S/4);g.stroke()}
    g.strokeStyle='#ffffff22';g.beginPath();g.moveTo(0,S);g.lineTo(S,0);g.stroke();
    const p=cvPts(c,CVSEL),f=natSpline(p);g.strokeStyle=col();g.lineWidth=2;g.beginPath();
    for(let i=0;i<=S;i++){const y=cl01(f(i/S));i?g.lineTo(i,(1-y)*S):g.moveTo(i,(1-y)*S)}g.stroke();
    g.fillStyle='#fff';g.strokeStyle=col();for(const q of p){const [x,y]=toXY(q);g.beginPath();g.arc(x,y,5,0,Math.PI*2);g.fill();g.stroke()}
  };
  const pos=e=>{const r=cvEl.getBoundingClientRect();return [cl01((e.clientX-r.left)/r.width),cl01(1-(e.clientY-r.top)/r.height)]};
  const near=(e)=>{const p=cvPts(c,CVSEL),r=cvEl.getBoundingClientRect(),m=pos(e);let bi=-1,bd=1e9;p.forEach((q,i)=>{const d=Math.hypot((q[0]-m[0])*r.width,(q[1]-m[1])*r.height);if(d<bd){bd=d;bi=i}});return bd<12?bi:-1};
  let drag=-1;
  cvEl.addEventListener('pointerdown',e=>{
    snap();cvEl.setPointerCapture(e.pointerId);const m=pos(e);let i=near(e);
    if(i<0){const p=pts();if(m[0]<=0.01||m[0]>=0.99){drag=-1;return}p.push([m[0],m[1]]);p.sort((a,b)=>a[0]-b[0]);i=p.findIndex(q=>q[0]===m[0]&&q[1]===m[1])}
    drag=i;markDirty();draw();
  });
  cvEl.addEventListener('pointermove',e=>{
    if(drag<0)return;const p=pts(),m=pos(e);
    if(drag===0||drag===p.length-1)p[drag][1]=m[1];
    else{p[drag][0]=Math.min(p[drag+1][0]-0.02,Math.max(p[drag-1][0]+0.02,m[0]));p[drag][1]=m[1]}
    markDirty();draw();
  });
  cvEl.addEventListener('pointerup',()=>{drag=-1;if(c.cv&&c.cv[CVSEL]&&cvIdent(c.cv[CVSEL]))delete c.cv[CVSEL];if(c.cv&&!Object.keys(c.cv).length)c.cv=null});
  cvEl.addEventListener('dblclick',e=>{const i=near(e),p=cvPts(c,CVSEL);if(i>0&&i<p.length-1){snap();p.splice(i,1);if(cvIdent(p))delete c.cv[CVSEL];if(!Object.keys(c.cv||{}).length)c.cv=null;markDirty();draw()}});
  P.querySelector('#cvBtns').onclick=e=>{const b=e.target.closest('[data-cvch]');if(b){CVSEL=b.dataset.cvch;renderInsp()}};
  P.querySelector('#cvRst').onclick=()=>{snap();c.cv=null;markDirty();renderInsp()};
  draw();
}
function setupHsl(c,P){
  const box=P.querySelector('#hslSl'),i=HSLSEL;
  const cur=()=>{c.hsl=c.hsl||HSL_B.map(()=>[0,0,0]);return c.hsl};
  const v=(c.hsl&&c.hsl[i])||[0,0,0];
  box.innerHTML=[['Matiz',0],['Saturação',1],['Luminosidade',2]].map(([n,k])=>`<div class="f"><label>${n}<span data-hv="${k}">${Math.round(v[k])}</span></label><input type="range" min="-100" max="100" step="1" value="${v[k]}" data-hk="${k}"></div>`).join('');
  box.oninput=e=>{const k=+e.target.dataset.hk;if(isNaN(k))return;if(!box.__sn){snap();box.__sn=1}const a=cur();a[i]=a[i]||[0,0,0];a[i][k]=+e.target.value;box.querySelector(`[data-hv="${k}"]`).textContent=e.target.value;markDirty()};
  box.onchange=()=>{box.__sn=0;if(!hasHsl(c))c.hsl=null};
  P.querySelector('#hslBtns').onclick=e=>{const b=e.target.closest('[data-hslb]');if(b){HSLSEL=+b.dataset.hslb;renderInsp()}};
  P.querySelector('#hslRst').onclick=()=>{snap();c.hsl=null;markDirty();renderInsp()};
}


/* =================== remover plano de fundo por IA =================== */
const AI={installed:null,inst:null,job:null,busyMsg:''};
const maskCovers=c=>!!(c&&c.ai&&(c.type==='image'||(c.type==='video'&&c.in>=c.ai.from-0.05&&c.in+c.dur*c.speed<=c.ai.to+0.05)));
const maskActive=c=>!!(c&&c.aiOn&&maskCovers(c));
if(HOST)HOST.postMessage({type:'ai-status'});
const _ctBase=chromaTools;
chromaTools=function(c){return _ctBase(c)+(c.type==='video'||c.type==='image'?aiTools(c):'')};
function aiTools(c){
  let h='<div class="sec">Remover plano de fundo (IA)</div>';
  if(!HOST)return h+'<div class="hint">Disponível no aplicativo instalado.</div>';
  if(AI.installed===false){
    if(AI.inst!=null)return h+`<div class="hint" id="aiSt">${I18N.tr('Baixando o mecanismo de IA…')} ${AI.inst}%</div>`;
    return h+'<div class="hint">Recorta a pessoa do fundo sem precisar de tela verde. Roda no seu computador, usando a placa de vídeo. É preciso baixar o mecanismo uma única vez (cerca de 210 MB).</div><div class="f"><button data-ai="install" style="width:100%">Baixar mecanismo de IA</button></div>';
  }
  if(AI.installed==null)return h+'<div class="hint">Verificando…</div>';
  if(AI.job&&AI.job.clip===c.id){
    const j=AI.job;return h+`<div class="hint" id="aiSt">${esc(aiJobText(j))}</div><div class="f"><div style="height:6px;background:var(--deeper);border-radius:4px;overflow:hidden"><div id="aiBar" style="height:100%;width:${j.pc}%;background:var(--accent)"></div></div></div><div class="f"><button data-ai="cancel" style="width:100%">Cancelar</button></div>`;
  }
  if(AI.job)return h+'<div class="hint">Outro clipe está sendo processado. Aguarde terminar.</div>';
  const m=media.get(c.media);if(!m||!m.path)return h+'<div class="hint">O recorte precisa do arquivo original.</div>';
  if(c.ai&&maskCovers(c))
    return h+`<div class="f"><label><span>Fundo removido</span><input type="checkbox" data-ai="toggle" ${c.aiOn?'checked':''}></label></div><div class="hint">O recorte vale para o trecho que você processou. Mexer em cor, texto ou posição não precisa refazer.</div><div class="f kfrow"><button data-ai="adj" class="pri" style="grid-column:1/-1;width:100%">🖌 Ajustar recorte</button><button data-ai="run">Refazer</button><button data-ai="clear">Remover recorte</button></div>`;
  return h+(c.type==='image'?'<div class="hint">Recorta o que está em primeiro plano na imagem. O arquivo original não é alterado.</div>':c.ai?'<div class="hint">O recorte existente cobre só parte deste clipe (o trecho foi estendido). Refaça para cobrir tudo.</div>':'<div class="hint">Processa só o trecho que está na linha do tempo. Corte o que não vai usar antes, para ser mais rápido. Dá para continuar editando enquanto processa.</div>')+'<div class="f"><button data-ai="run" style="width:100%">Remover plano de fundo</button></div>';
}
const aiJobText=j=>`${I18N.tr(j.img?'Analisando a imagem…':'Analisando o vídeo…')} ${j.pc}%`+(j.fps?` · ${j.fps} ${I18N.tr('quadros/s')}`:'')+(j.eta?` · ${I18N.tr('faltam')} ~${j.eta>=60?Math.round(j.eta/60)+' min':j.eta+' s'}`:'');
function aiRun(c){
  const m=media.get(c.media);if(!m||!m.path)return;
  const img=c.type==='image',dur=img?0:c.dur*c.speed;AI.job={clip:c.id,pc:0,fps:0,eta:0,img};
  HOST.postMessage({type:'ai-matte',id:c.id,path:m.path,start:img?0:c.in,dur});renderInsp();
}
$('#ibody').addEventListener('click',e=>{
  const b=e.target.closest('[data-ai]');if(!b)return;const c=sel();if(!c)return;const a=b.dataset.ai;
  if(a==='install'){if(!confirm(I18N.tr('Baixar o mecanismo de IA (cerca de 210 MB) de nuget.org e github.com? É feito uma única vez e roda no seu computador.')))return;AI.inst=0;HOST.postMessage({type:'ai-install'});renderInsp()}
  else if(a==='run')aiRun(c);
  else if(a==='cancel')HOST.postMessage({type:'ai-cancel'});
  else if(a==='clear'){snap();c.ai=null;c.aiOn=false;refresh()}
  else if(a==='toggle'){snap();c.aiOn=b.checked;if(c.aiOn)c.ck=false;refresh()}
});
const _onHostAi=onHost;
onHost=function(m){
  if(m&&typeof m.type==='string'){compHost(m)}
  if(m&&typeof m.type==='string'&&m.type.startsWith('ai-')){aiHost(m);return}
  _onHostAi(m);
};
function aiHost(m){
  setTimeout(()=>{try{refreshExtras()}catch(e){}},0);
  if(m.type==='ai-status'){AI.installed=m.installed;if(sel())renderInsp()}
  else if(m.type==='ai-install'){AI.inst=m.pc;const e=document.getElementById('aiSt');if(e)e.textContent=`${I18N.tr('Baixando o mecanismo de IA…')} ${m.pc}%`}
  else if(m.type==='ai-installed'){AI.inst=null;if(!m.ok)toast(I18N.tr('Não foi possível baixar o mecanismo de IA:')+' '+(m.error||''));else toast(I18N.tr('Mecanismo de IA instalado!'));HOST.postMessage({type:'ai-status'})}
  else if(m.type==='ai-progress'){if(AI.job&&AI.job.clip===m.id){Object.assign(AI.job,{pc:m.pc,fps:m.fps,eta:m.eta});const e=document.getElementById('aiSt');if(e)e.textContent=aiJobText(AI.job);const bar=document.getElementById('aiBar');if(bar)bar.style.width=m.pc+'%'}}
  else if(m.type==='ai-result'){
    const c=clips.find(k=>k.id===m.id);AI.job=null;
    if(m.ok&&c){snap();c.ai={path:m.path,from:m.from,to:m.to,url:`https://media.local/${m.mid}/${encodeURIComponent(m.name)}`};c.aiOn=true;c.ck=false;toast(`${I18N.tr('Recorte pronto')}: ${m.frames>1?m.frames+' '+I18N.tr('quadros')+' · ':''}${m.secs} s · ${I18N.tr(m.prov==='DirectML'?'placa de vídeo':'processador')}`);refresh()}
    else if(!m.ok&&m.error!=='Cancelado.')toast(I18N.tr('Não foi possível remover o fundo:')+' '+(m.error||''));
    renderInsp();
  }
  else if(m.type==='ai-reg'){for(const c of clips)if(c.ai&&c.ai.path===m.path){c.ai.reg=0;if(m.mid)c.ai.url=`https://media.local/${m.mid}/${encodeURIComponent(m.name)}`;else{c.ai=null;c.aiOn=false}}}
}
/* vídeo da máscara sincronizado com o clipe */
const mkVid=(c,o)=>{
  if(o.mv&&o.mvUrl===c.ai.url)return o.mv;
  if(o.mv){if(o.mv.pause)o.mv.pause();o.mv.removeAttribute('src')}
  const v=c.type==='image'?new Image():document.createElement('video');if(c.type==='image')v.onload=()=>draw(t);else{v.muted=true;v.playsInline=true;v.preload='auto'}
  if(c.ai.url.startsWith('https://media.local'))v.crossOrigin='anonymous';v.src=c.ai.url;o.mv=v;o.mvUrl=c.ai.url;return v;
};
const _smAi=syncMedia;
syncMedia=function(tt){
  _smAi(tt);
  for(const [id,o] of objs){if(o.mv&&!clips.some(k=>k.id===id&&k.aiOn&&k.ai)){if(o.mv.pause)o.mv.pause();o.mv.removeAttribute('src');o.mv=null;o.mvUrl=''}}
  for(const c of clips){
    if((c.type!=='video'&&c.type!=='image')||!c.aiOn||!c.ai)continue;
    if(!c.ai.url){if(HOST&&!c.ai.reg){c.ai.reg=1;HOST.postMessage({type:'ai-reg',path:c.ai.path})}continue}
    const o=objs.get(c.id);if(!o)continue;
    const act=!c.off&&!TRK.hide[c.track]&&tt>=c.start&&tt<c.start+c.dur;
    const mv=mkVid(c,o);
    if(c.type==='image')continue;
    if(act){
      const target=Math.max(0,c.in+(tt-c.start)*c.speed-c.ai.from);
      mv.playbackRate=clamp(c.speed,0.0625,16);
      if(playing){if(mv.paused){mv.currentTime=target;mv.play().catch(()=>{})}else if(Math.abs(mv.currentTime-target)>0.3)mv.currentTime=target}
      else{if(!mv.paused)mv.pause();if(Math.abs(mv.currentTime-target)>0.03)mv.currentTime=target}
    }else if(!mv.paused)mv.pause();
  }
};

const _oeAi=openExtras;
openExtras=function(){
  _oeAi();
  if(HOST)HOST.postMessage({type:'ai-status'});
  if(extrasM)extrasM.addEventListener('click',e=>{
    const b=e.target.closest('[data-aix]');if(!b)return;
    if(b.dataset.aix==='install'){if(!confirm(I18N.tr('Baixar o mecanismo de IA (cerca de 210 MB) de nuget.org e github.com? É feito uma única vez e roda no seu computador.')))return;AI.inst=0;HOST.postMessage({type:'ai-install'});refreshExtras()}
    else if(confirm(I18N.tr('Remover este componente? Você poderá baixá-lo de novo depois.')))HOST.postMessage({type:'ai-remove'});
  });
};


/* =================== predefinições e aplicar a todos · mistura · estabilização =================== */
const PR_COLOR=['enh','br','ct','sa','sp','gr','hu','bl','vg','shk','pls','zp','temp','tint','exp','lx','ly','mx','my','hx','hy','lr','lg','lb','mr','mg','mb','hr','hg','hb','cv','hsl'];
const PR_AUDIO=['vol','afx','afxAmt','anorm','ans','duck','voiso','voisoAmt'];
const PR_IMAGE=['op','sc','px','py','rot','flip','flipV','bd','bdc','bm'];
const PR_KEYS={color:PR_COLOR,audio:PR_AUDIO,image:PR_IMAGE,all:[...PR_COLOR,...PR_AUDIO,...PR_IMAGE]};
const PR_DEF=Object.assign({},DEF,{op:100,sc:100,px:0,py:0,rot:0,flip:false,flipV:false,bd:0,bdc:'#ffffff',bm:'',vol:1,afx:'',afxAmt:100,anorm:false,ans:false,duck:0,voiso:false,voisoAmt:100,cv:null,hsl:null});
const PRS=()=>{try{return JSON.parse(localStorage.getItem('zlcut.presets')||'[]')}catch(e){return[]}};
const savePRS=a=>{try{localStorage.setItem('zlcut.presets',JSON.stringify(a))}catch(e){}};
let PR_SCOPE='color';
const jclone=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
const prPick=(c,scope)=>{const o={};for(const k of PR_KEYS[scope])o[k]=jclone(c[k]!==undefined?c[k]:(PR_DEF[k]===undefined?null:PR_DEF[k]));return o};
const prCanAudio=k=>(k.type==='video'&&!k.noAudio)||k.type==='audio';
const prCanVisual=k=>k.type==='video'||k.type==='image';
function prApplyTo(k,vals){
  let ch=0;
  for(const key of Object.keys(vals)){
    const isA=PR_AUDIO.includes(key);
    if(isA?!prCanAudio(k):!prCanVisual(k))continue;
    const nv=jclone(vals[key]);if(JSON.stringify(k[key])!==JSON.stringify(nv)){k[key]=nv;ch++}
  }
  return ch;
}
function prApplyAll(c,vals){
  snap();let n=0;
  const SS=msel(),tg=SS.size>1?clips.filter(k=>SS.has(k.id)):clips;
  for(const k of tg){if(k===c)continue;if(prApplyTo(k,vals))n++}
  refresh();toast(n?I18N.tr('Aplicado a')+' '+n+' '+I18N.tr(n===1?'clipe':'clipes'):I18N.tr('Nenhum outro clipe mudou.'));
}
function presetBlock(c,audioTab){
  const sc=PR_SCOPE==='audio'?'color':PR_SCOPE;
  const scopeSel=audioTab?'':`<div class="f"><label>O que copiar</label><select data-pr-scope="1"><option value="color" ${sc==='color'?'selected':''}>Cor e efeitos</option><option value="image" ${sc==='image'?'selected':''}>Posição e imagem</option><option value="all" ${sc==='all'?'selected':''}>Tudo (inclui áudio)</option></select></div>`;
  const list=PRS().map((p,i)=>({p,i})).filter(({p})=>audioTab?p.scope==='audio':p.scope!=='audio');
  const rows=list.map(({p,i})=>`<div class="f kfrow"><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${esc(p.name)}">${esc(p.name)}</span><button data-pr="use" data-i="${i}" title="Aplicar ao clipe selecionado">Aplicar</button><button data-pr="useall" data-i="${i}" title="Aplicar a todos os clipes">Todos</button><button data-pr="del" data-i="${i}" title="Excluir predefinição">✕</button></div>`).join('');
  return `${audioTab?'<div class="hint" style="margin-top:12px">Predefinições de áudio</div>':'<div class="sec">Predefinições</div>'}${scopeSel}<div class="f kfrow"><button data-pr="all" data-a="${audioTab?1:0}" style="flex:1" title="Copia os ajustes deste clipe para todos os outros clipes">Aplicar a todos os clipes</button><button data-pr="save" data-a="${audioTab?1:0}" style="flex:1">Salvar predefinição…</button></div>${rows}`;
}
$('#ibody').addEventListener('change',e=>{const s=e.target.closest('[data-pr-scope]');if(s){PR_SCOPE=s.value;renderInsp()}});
$('#ibody').addEventListener('click',e=>{
  const b=e.target.closest('[data-pr]');if(!b)return;const c=sel();if(!c)return;const a=b.dataset.pr,audio=b.dataset.a==='1';
  const scope=audio?'audio':(PR_SCOPE==='audio'?'color':PR_SCOPE);
  if(a==='all')prApplyAll(c,prPick(c,scope));
  else if(a==='save'){
    const nm=(prompt(I18N.tr('Nome da predefinição:'),'')||'').trim();if(!nm)return;
    const l=PRS(),i=l.findIndex(p=>p.name===nm&&(p.scope==='audio')===audio);const rec={name:nm,scope,vals:prPick(c,scope)};
    if(i>=0)l[i]=rec;else l.push(rec);savePRS(l);toast(I18N.tr('Predefinição salva.'));renderInsp();
  }
  else if(a==='use'||a==='useall'){
    const p=PRS()[+b.dataset.i];if(!p)return;
    if(a==='use'){snap();if(prApplyTo(c,p.vals)===0)toast(I18N.tr('Nada mudou neste clipe.'));refresh()}
    else prApplyAll(c,p.vals);
  }
  else if(a==='del'){const l=PRS();l.splice(+b.dataset.i,1);savePRS(l);renderInsp()}
});

/* ---- modos de mistura ---- */
const BMODES=[['','Normal'],['multiply','Multiplicar'],['screen','Tela (clarear)'],['overlay','Sobrepor'],['darken','Escurecer'],['lighten','Clarear'],['color-dodge','Subexposição de cor'],['color-burn','Superexposição de cor'],['hard-light','Luz direta'],['soft-light','Luz suave'],['difference','Diferença'],['exclusion','Exclusão'],['lighter','Adicionar']];
function blendTools(c){
  return `<div class="sec">Mistura</div><div class="f"><label>Modo de mistura</label><select data-k="bm">${BMODES.map(([k,n])=>`<option value="${k}" ${(c.bm||'')===k?'selected':''}>${n}</option>`).join('')}</select></div><div class="hint">Mistura este clipe com o que está embaixo dele, como em camadas. Funciona melhor em clipes acima do Vídeo 1 (por exemplo, brilhos e texturas).</div>`;
}

/* ---- estabilização ---- */
const STAB={job:null};
const stabCovers=c=>!!(c&&c.type==='video'&&c.stab&&Math.abs(c.in-c.stab.from)<0.05&&c.in+c.dur*c.speed<=c.stab.to+0.05);
const stabActive=c=>!!(c&&c.stabOn&&stabCovers(c));
function stabTools(c){
  let h='<div class="sec">Estabilização</div>';
  if(!HOST)return h+'<div class="hint">Disponível no aplicativo instalado.</div>';
  const m=media.get(c.media);if(!m||!m.path)return h+'<div class="hint">A estabilização precisa do arquivo original do vídeo.</div>';
  if(STAB.job&&STAB.job.clip===c.id){const j=STAB.job;return h+`<div class="hint" id="stSt">${esc(stabJobText(j))}</div><div class="f"><div style="height:6px;background:var(--deeper);border-radius:4px;overflow:hidden"><div id="stBar" style="height:100%;width:${j.pc}%;background:var(--accent)"></div></div></div><div class="f"><button data-stab="cancel" style="width:100%">Cancelar</button></div>`}
  if(STAB.job)return h+'<div class="hint">Outro clipe está sendo analisado. Aguarde terminar.</div>';
  if(c.stab&&stabCovers(c)){
    if(c.stabAmt==null)c.stabAmt=15;
    return h+`<div class="f"><label><span>Estabilizar <small>(aparece ao exportar)</small></span><input type="checkbox" data-k="stabOn" ${c.stabOn?'checked':''}></label></div>`+R(c,'stabAmt','Suavidade',5,60,1)+`<div class="f kfrow"><button data-stab="run">Refazer análise</button><button data-stab="clear">Remover</button></div>`;
  }
  return h+(c.stab?'<div class="hint">A análise existente não cobre o trecho atual (ele foi cortado ou estendido). Refaça a análise.</div>':'<div class="hint">Reduz tremidas de câmera. Analisa só o trecho que está na linha do tempo e aplica a correção ao exportar. Corte o que não vai usar antes, para ser mais rápido.</div>')+'<div class="f"><button data-stab="run" style="width:100%">Analisar e estabilizar</button></div>';
}
const stabJobText=j=>`${I18N.tr('Analisando o movimento…')} ${j.pc}%`+(j.eta?` · ${I18N.tr('faltam')} ~${j.eta>=60?Math.round(j.eta/60)+' min':j.eta+' s'}`:'');
$('#ibody').addEventListener('click',e=>{
  const b=e.target.closest('[data-stab]');if(!b)return;const c=sel();if(!c)return;const a=b.dataset.stab;
  if(a==='run'){const m=media.get(c.media);if(!m||!m.path)return;STAB.job={clip:c.id,pc:0,eta:0};HOST.postMessage({type:'stab-run',id:c.id,path:m.path,start:c.in,dur:c.dur*c.speed});renderInsp()}
  else if(a==='cancel')HOST.postMessage({type:'stab-cancel'});
  else if(a==='clear'){snap();c.stab=null;c.stabOn=false;refresh()}
});
const _onHostFx=onHost;
onHost=function(m){
  if(m&&typeof m.type==='string'&&m.type.startsWith('stab-')){
    if(m.type==='stab-progress'){if(STAB.job&&STAB.job.clip===m.id){Object.assign(STAB.job,{pc:m.pc,eta:m.eta});const e=document.getElementById('stSt');if(e)e.textContent=stabJobText(STAB.job);const bar=document.getElementById('stBar');if(bar)bar.style.width=m.pc+'%'}}
    else if(m.type==='stab-result'){
      const c=clips.find(k=>k.id===m.id);STAB.job=null;
      if(m.ok&&c){snap();c.stab={path:m.path,from:m.from,to:m.to};c.stabOn=true;if(c.stabAmt==null)c.stabAmt=15;toast(`${I18N.tr('Análise pronta')} · ${m.secs} s. ${I18N.tr('A estabilização aparece ao exportar.')}`);refresh()}
      else if(!m.ok&&m.error!=='Cancelado.')toast(I18N.tr('Não foi possível estabilizar:')+' '+(m.error||''));
      renderInsp();
    }
    return;
  }
  _onHostFx(m);
};
const _ctFx=chromaTools;
chromaTools=function(c){return _ctFx(c)+(c.type==='video'?stabTools(c):'')+blendTools(c)+presetBlock(c,false)};


/* =================== animações em cards (entrada · saída · combinação) =================== */
const COMBOS=[['','Nenhuma'],['pulse','Pulsar'],['beat','Batida'],['heart','Batimento'],['breathe','Respirar'],['sway','Balançar'],['swing','Pêndulo'],['wobble','Ondular'],['bounce','Quicar'],['float','Flutuar'],['zoomin','Aproximar devagar'],['zoomout','Afastar devagar'],['zoombounce','Zoom vai e volta'],['panl','Panorâmica'],['panr','Panorâmica para a direita'],['panu','Panorâmica para cima'],['drift','Deriva'],['slowrot','Rotação lenta'],['spinfull','Giro completo'],['shake','Tremer'],['jitter','Glitch'],['flicker','Piscar']];
/* r = segundos desde o início do clipe, k = intensidade (1 = normal) */
function COMBO(S,type,r,dur,k,W,H){
  const u=dur>0?Math.max(0,Math.min(1,r/dur)):0;
  if(type==='pulse')S.sc*=1+0.06*k*Math.sin(r*2*Math.PI*1.2);
  else if(type==='beat'){const ph=(r*2)%1;S.sc*=1+0.10*k*Math.exp(-ph*6)}
  else if(type==='sway')S.rot+=0.07*k*Math.sin(r*2*Math.PI*0.7);
  else if(type==='float')S.oy+=Math.sin(r*2*Math.PI*0.5)*H*0.025*k;
  else if(type==='zoomin')S.sc*=1+0.3*k*u;
  else if(type==='zoomout')S.sc*=1+0.3*k*(1-u);
  else if(type==='panl'){S.sc*=1+0.15*k;S.ox+=(0.5-u)*W*0.15*k}
  else if(type==='shake'){S.ox+=Math.sin(r*53)*W*0.006*k;S.oy+=Math.cos(r*61)*H*0.006*k}
  else if(type==='spinfull')S.rot+=Math.PI*2*u;
  else if(type==='heart'){const ph=(r*1.2)%1;S.sc*=1+0.09*k*(Math.exp(-ph*14)+(ph>0.25?0.7*Math.exp(-(ph-0.25)*14):0))}
  else if(type==='breathe')S.sc*=1+0.05*k*(0.5-0.5*Math.cos(r*2*Math.PI*0.35));
  else if(type==='swing'){S.sc*=1+0.05*k;S.rot+=0.17*k*Math.sin(r*2*Math.PI*0.45)}
  else if(type==='wobble'){S.ox+=Math.sin(r*2*Math.PI*0.8)*W*0.02*k;S.rot+=0.03*k*Math.sin(r*2*Math.PI*1.6)}
  else if(type==='bounce')S.oy-=Math.abs(Math.sin(r*Math.PI*1.1))*H*0.05*k;
  else if(type==='zoombounce')S.sc*=1+0.25*k*Math.sin(Math.PI*u);
  else if(type==='panr'){S.sc*=1+0.15*k;S.ox+=(u-0.5)*W*0.15*k}
  else if(type==='panu'){S.sc*=1+0.15*k;S.oy+=(0.5-u)*H*0.15*k}
  else if(type==='drift'){S.sc*=1+0.12*k;S.ox+=(u-0.5)*W*0.10*k;S.oy+=(u-0.5)*H*0.08*k}
  else if(type==='slowrot'){S.sc*=1+0.2*k;S.rot+=0.35*k*u}
  else if(type==='jitter'){const q=Math.floor(r*12);S.ox+=Math.sin(q*78.233)*W*0.015*k;S.oy+=Math.cos(q*37.719)*H*0.01*k}
  else if(type==='flicker')S.al*=1-0.4*k*((Math.sin(r*37)+Math.sin(r*91))>1.2?1:0);
}
/* animações que a exportação reproduz de verdade (as outras saem como fade) */
const TRN_SUP=new Set(['fade','slide','zoom','zoomIn','spin','pop','slideL','slideU','slideD','grow','bounce','drop','rise','shakeT','swing','twist','flash']);
function bakeAnim(c,W2,H2){
  if(c.type==='audio')return null;
  const tin=c.tin&&TRN_SUP.has(c.tin)?c.tin:'',tout=c.tout&&TRN_SUP.has(c.tout)?c.tout:'',cb=c.tcb||'';
  const shk=c.shk||0,zp=c.zp||0;
  const foc=focusOn(c);
  if(!tin&&!tout&&!cb&&!shk&&!zp&&!foc)return null;
  const ez=p=>1-Math.pow(1-Math.max(0,Math.min(1,p)),2);
  const ts=new Set([0,+c.dur.toFixed(4)]);
  const win=(a,b)=>{const n=Math.max(2,Math.ceil((b-a)*24));for(let i=0;i<=n;i++)ts.add(+(a+(b-a)*i/n).toFixed(4))};
  if(tin)win(0,Math.min(c.dur,c.tind));
  if(tout)win(Math.max(0,c.dur-c.toutd),c.dur);
  if(shk||zp){const n=Math.min(600,Math.max(2,Math.ceil(c.dur*(shk?30:20))));for(let i=0;i<=n;i++)ts.add(+(c.dur*i/n).toFixed(4))}
  if(cb){const smooth=['zoomin','zoomout','panl','panr','panu','drift','slowrot','spinfull','zoombounce'].includes(cb);const n=smooth?24:Math.min(600,Math.max(2,Math.ceil(c.dur*(cb==='jitter'?30:20))));for(let i=0;i<=n;i++)ts.add(+(c.dur*i/n).toFixed(4))}
  if(foc){const h=c.__extH||0;for(const o of c.focus){const up=focRamp(o),a=o.s+h,b=o.s+o.d+h;win(Math.max(0,a),Math.min(c.dur,a+up));if(o.end==='back')win(Math.max(0,b-Math.min(up,o.d-up)),Math.min(c.dur,b));ts.add(+Math.min(c.dur,Math.max(0,b)).toFixed(4))}}
  const arr=[...ts].sort((a,b)=>a-b);
  const kx=[],ky=[],ks=[],kr=[],ko=[],cbk=(c.tcbs==null?100:c.tcbs)/100;
  for(const r of arr){
    const tt=c.start+r,S=newAnimState(kv(c,'op',tt)/100);
    if(tin&&r<c.tind)TRN(S,tin,ez(r/c.tind),false,W2,H2);
    if(tout&&c.dur-r<c.toutd)TRN(S,tout,ez((c.dur-r)/c.toutd),true,W2,H2);
    if(cb)COMBO(S,cb,r,c.dur,cbk,W2,H2);
    if(shk){S.ox+=Math.sin(tt*53)*W2*0.004*shk;S.oy+=Math.cos(tt*61)*H2*0.004*shk}
    if(zp)S.sc*=1+zp/100*Math.abs(Math.sin(tt*4));
    let X=kv(c,'px',tt)/100*W2+S.ox,Y=kv(c,'py',tt)/100*H2+S.oy,Z=1;
    if(foc){const m=focusCam(c,r-(c.__extH||0));Z=m.s;X=(X+W2/2-m.fx*W2)*Z;Y=(Y+H2/2-m.fy*H2)*Z}
    kx.push([r,X]);ky.push([r,Y]);
    ks.push([r,kv(c,'sc',tt)/100*S.sc*Z]);kr.push([r,kv(c,'rot',tt)+S.rot*180/Math.PI]);ko.push([r,Math.max(0,S.al)]);
  }
  return {kx,ky,ks,kr,ko,tin:(c.tin&&!tin)?c.tin:'',tout:(c.tout&&!tout)?c.tout:''};
}

/* ---- cards com prévia ---- */
let ASUB='in';
const THUMB_C=document.createElement('canvas');THUMB_C.width=112;THUMB_C.height=70;
const THUMB_BG=(()=>{const c=document.createElement('canvas');c.width=112;c.height=70;const g=c.getContext('2d');
  const sk=g.createLinearGradient(0,0,0,70);sk.addColorStop(0,'#4a79c9');sk.addColorStop(1,'#cfe3f7');g.fillStyle=sk;g.fillRect(0,0,112,70);
  g.fillStyle='#fff3b0';g.beginPath();g.arc(86,16,8,0,7);g.fill();
  g.fillStyle='#5b6b82';g.beginPath();g.moveTo(0,70);g.lineTo(34,22);g.lineTo(62,70);g.fill();
  g.fillStyle='#8aa0bb';g.beginPath();g.moveTo(40,70);g.lineTo(74,30);g.lineTo(112,70);g.fill();
  g.fillStyle='#e0312f';g.fillRect(44,40,24,14);g.fillStyle='#ffd9d9';g.fillRect(48,44,6,6);g.fillRect(58,44,6,6);
  g.strokeStyle='#223';g.lineWidth=1.5;g.beginPath();g.moveTo(0,32);g.lineTo(112,32);g.stroke();g.beginPath();g.moveTo(56,32);g.lineTo(56,40);g.stroke();
  return c})();
function paintThumb(cv,type,mode,p){
  const w=cv.width,h=cv.height,g=cv.getContext('2d',{willReadFrequently:true});
  g.setTransform(1,0,0,1,0,0);g.filter='none';g.globalAlpha=1;g.fillStyle='#0b0f16';g.fillRect(0,0,w,h);
  const iw=w*0.72,ih=h*0.72,S=newAnimState(1);
  if(!type){g.drawImage(THUMB_C,(w-iw)/2,(h-ih)/2,iw,ih);g.strokeStyle='#8b93a3';g.lineWidth=2.5;g.beginPath();g.arc(w/2,h/2,13,0,7);g.moveTo(w/2-9,h/2+9);g.lineTo(w/2+9,h/2-9);g.stroke();return}
  if(mode==='cb')COMBO(S,type,p*2,2,1,w,h);else TRN(S,type,p,mode==='out',w,h);
  g.save();g.globalAlpha=Math.max(0,Math.min(1,S.al));
  const cl=S.cl;if(cl[0]>0||cl[1]>0||cl[2]<1||cl[3]<1){g.beginPath();g.rect(w/2-iw/2+iw*cl[0],h/2-ih/2+ih*cl[1],iw*(cl[2]-cl[0]),ih*(cl[3]-cl[1]));g.clip()}
  if(S.clipR>0&&S.clipR<Math.hypot(w,h)/2-1){g.beginPath();g.arc(w/2,h/2,S.clipR*0.5,0,7);g.clip()}
  if(S.blurPx>0.1)g.filter=`blur(${S.blurPx}px)`;
  g.translate(w/2+S.ox,h/2+S.oy);g.rotate(S.rot);g.scale(S.sc*S.sxs,S.sc);
  g.drawImage(THUMB_C,-iw/2,-ih/2,iw,ih);g.restore();
}
const thumbStatic=(type,mode)=>mode==='cb'?0.35:0.55;
function paintAllThumbs(){
  for(const cv of document.querySelectorAll('#ibody canvas.athumb')){
    const mode=cv.closest('.agrid').dataset.asubm;paintThumb(cv,cv.dataset.t,mode,thumbStatic(cv.dataset.t,mode));
  }
}
const ANH={cv:null,raf:0,t0:0};
function anStop(){if(ANH.raf)cancelAnimationFrame(ANH.raf);ANH.raf=0;if(ANH.cv){const cv=ANH.cv,mode=cv.closest('.agrid')?.dataset.asubm;ANH.cv=null;if(mode)paintThumb(cv,cv.dataset.t,mode,thumbStatic(cv.dataset.t,mode))}}
function anStart(cv){
  anStop();ANH.cv=cv;ANH.t0=performance.now();
  const mode=cv.closest('.agrid').dataset.asubm,type=cv.dataset.t;
  const tick=now=>{
    if(ANH.cv!==cv)return;
    const ph=((now-ANH.t0)/1000)%(mode==='cb'?2.4:1.7);
    const ez=x=>1-Math.pow(1-Math.max(0,Math.min(1,x)),2);
    let p;
    if(mode==='cb')p=Math.min(1,ph/2.2);
    else{const q=Math.min(1,ph/1.0);p=mode==='out'?ez(1-q):ez(q)}
    paintThumb(cv,type,mode,p);
    ANH.raf=requestAnimationFrame(tick);
  };
  ANH.raf=requestAnimationFrame(tick);
}
function animTools(c){
  const au=c.type==='audio';
  if(au)return '';
  const tabs=[['in','Entrada'],['out','Saída'],['cb','Combinação']];
  const cur=ASUB==='in'?c.tin:ASUB==='out'?c.tout:c.tcb;
  const list=ASUB==='cb'?COMBOS:TRANS;
  let h=`<div class="sec">Animações</div><div class="seg anseg">${tabs.map(([k,n])=>`<button data-asub="${k}" class="${ASUB===k?'on':''}">${n}</button>`).join('')}</div>`;
  h+=`<div class="agrid" data-asubm="${ASUB}">`+list.map(([k,n])=>`<div class="acard${(cur||'')===k?' on':''}" data-an="${k}" title="${esc(n)}"><canvas class="athumb" width="112" height="70" data-t="${k}"></canvas><span>${n}</span></div>`).join('')+`</div>`;
  const mx=Math.max(0.2,Math.min(10,c.dur));
  if(ASUB==='in'){if(c.tin){if(c.tind==null)c.tind=0.6;h+=R(c,'tind','Duração da entrada (s)',0.1,mx,0.1)}h+=R(c,'fi','Fade in (s)',0,mx,0.1)}
  else if(ASUB==='out'){if(c.tout){if(c.toutd==null)c.toutd=0.6;h+=R(c,'toutd','Duração da saída (s)',0.1,mx,0.1)}h+=R(c,'fo','Fade out (s)',0,mx,0.1)}
  else{if(c.tcb){if(c.tcbs==null)c.tcbs=100;h+=R(c,'tcbs','Intensidade',10,200,5,'%')+(c.dur>25?'<div class="hint">Em clipes longos (mais de 25 s) movimentos rápidos, como Tremer, podem sair menos fluidos na exportação.</div>':'')}else h+='<div class="hint">A animação de combinação acontece durante todo o clipe, ao mesmo tempo que a entrada e a saída.</div>'}
  return h;
}
{
  const st=document.createElement('style');
  st.textContent='.agrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;margin:8px 0 10px}.acard{cursor:pointer;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:var(--deeper);text-align:center;font-size:11px;color:var(--mut);transition:border-color .12s}.acard canvas{display:block;width:100%;height:auto}.acard span{display:block;padding:4px 3px 6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.acard:hover{border-color:var(--ac);color:var(--tx)}.acard.on{border-color:var(--ac);color:var(--tx);box-shadow:0 0 0 1px var(--ac) inset,0 0 12px color-mix(in srgb,var(--vio) 35%,transparent)}.anseg{margin-bottom:4px}';
  document.head.appendChild(st);
}
$('#ibody').addEventListener('click',e=>{
  const sb=e.target.closest('[data-asub]');if(sb){ASUB=sb.dataset.asub;renderInsp();return}
  const cd=e.target.closest('.acard');if(!cd)return;const c=sel();if(!c)return;
  const k=cd.dataset.an;snap();anStop();
  if(ASUB==='in'){c.tin=k;if(k&&!c.tind)c.tind=0.6}
  else if(ASUB==='out'){c.tout=k;if(k&&!c.toutd)c.toutd=0.6}
  else{c.tcb=k;if(k&&c.tcbs==null)c.tcbs=100}
  refresh();
  // mostra o resultado: posiciona o cursor onde a animação acontece e toca
  if(k){const span=ASUB==='in'?c.tind:ASUB==='out'?c.toutd:Math.min(c.dur,3);
    const to=ASUB==='out'?Math.max(c.start,c.start+c.dur-span-0.4):c.start;stop();t=to;
    seek(to);play();clearTimeout(window.__anStopT);window.__anStopT=setTimeout(()=>{if(playing)stop()},(span+0.7)*1000);}
});
$('#ibody').addEventListener('mouseover',e=>{const cd=e.target.closest('.acard');if(!cd){return}const cv=cd.querySelector('canvas');if(cv&&cv.dataset.t&&ANH.cv!==cv)anStart(cv)});
$('#ibody').addEventListener('mouseleave',()=>anStop());
$('#ibody').addEventListener('mouseout',e=>{const cd=e.target.closest('.acard');if(cd&&!cd.contains(e.relatedTarget))anStop()});
const _riAn=renderInsp;
renderInsp=function(){anStop();_riAn.apply(this,arguments);paintAllThumbs()};


/* =================== timeline: seleção múltipla e retângulo de seleção =================== */
let MS={p:null,s:new Set()};          // seleção múltipla: p = clipe principal (selId), s = todos os selecionados
let SELJ=null;                        // transição selecionada: {r: id do clipe da direita}
function expandComp(s){
  const cs=new Set();for(const id of s){const k=clips.find(x=>x.id===id);if(k&&k.comp)cs.add(k.comp)}
  if(cs.size)for(const k of clips)if(k.comp&&cs.has(k.comp))s.add(k.id);
  return s;
}
function msel(){
  if(!selId||MS.p!==selId)return expandComp(selId?new Set([selId]):new Set());
  const s=new Set([...MS.s].filter(id=>clips.some(k=>k.id===id)));s.add(selId);return expandComp(s);
}
function setMulti(ids,primary){MS={p:primary,s:new Set(ids)};selId=primary}
function clearSel(){selId=null;MS={p:null,s:new Set()};SELJ=null}
{
  const st=document.createElement('style');
  st.textContent='.clip.comp{background:linear-gradient(135deg,#4b3a86,#2f2a5a)!important;border:1px dashed #b9a6ff;box-shadow:inset 0 0 0 1px #0004}.clip.comp .h{display:none}.clip.comp .lb{color:#fff;font-weight:600}.mq{position:absolute;border:1px solid var(--ac);background:color-mix(in srgb,var(--vio) 18%,transparent);z-index:8;pointer-events:none;border-radius:3px}.clip.msel{outline:2px solid var(--ac);z-index:2}';
  document.head.appendChild(st);
}
const _rtlSel=renderTL;
renderTL=function(){
  OVC=null;
  // a timeline ocupa sempre a largura visível: a régua e as faixas continuam até a borda
  _rtlSel.apply(this,arguments);
  decorateTL();
};
function decorateTL(){
  const S=msel();
  for(const el of document.querySelectorAll('#lanes .clip')){
    if(S.has(el.dataset.id)){el.classList.add('sel');if(S.size>1)el.classList.add('msel')}
  }
  if(typeof decorateFx==='function')decorateFx();
  if(typeof decorateJunctions==='function')decorateJunctions();
}
function startMarquee(e,mod){
  const tli=$('#tli');let box=null,moved=false,last=null;
  const x0=e.clientX,y0=e.clientY,base=mod?msel():new Set();
  const mv=ev=>{
    if(!moved&&Math.hypot(ev.clientX-x0,ev.clientY-y0)<5)return;
    moved=true;
    if(!box){box=document.createElement('div');box.className='mq';tli.appendChild(box)}
    const R=tli.getBoundingClientRect();
    const l=Math.min(x0,ev.clientX),rr=Math.max(x0,ev.clientX),tp=Math.min(y0,ev.clientY),bt=Math.max(y0,ev.clientY);
    box.style.left=(l-R.left)+'px';box.style.top=(tp-R.top)+'px';box.style.width=(rr-l)+'px';box.style.height=(bt-tp)+'px';
    const hit=new Set(base);
    for(const el of document.querySelectorAll('#lanes .clip')){
      const b=el.getBoundingClientRect();
      if(b.right>=l&&b.left<=rr&&b.bottom>=tp&&b.top<=bt)hit.add(el.dataset.id);
      el.classList.toggle('sel',hit.has(el.dataset.id));
    }
    last=hit;
    // rolagem automática perto das bordas
    const s=$('#tls'),sr=s.getBoundingClientRect();
    if(ev.clientX>sr.right-24)s.scrollLeft+=14;else if(ev.clientX<sr.left+24)s.scrollLeft-=14;
  };
  const up=ev=>{
    removeEventListener('pointermove',mv);removeEventListener('pointerup',up);
    if(box)box.remove();
    if(moved){
      const arr=[...(last||[])];
      if(arr.length)setMulti(arr,arr[arr.length-1]);else clearSel();
      SELJ=null;refresh();
    }else{
      if(!mod)clearSel();
      const r=tli.getBoundingClientRect();seek((ev.clientX-r.left)/pps);refresh();
    }
  };
  addEventListener('pointermove',mv);addEventListener('pointerup',up);
}
/* composição: além de andar no tempo, o bloco pode ir para outra faixa do mesmo tipo (os clipes de dentro vão junto) */
const compHomeOf=id=>{const ch=clips.filter(k=>k.comp===id);return TL[ch[0].compHome]?ch[0].compHome:ch[0].track};
function compPlan(id,target){
  const home=compHomeOf(id);if(!TL[target]||TL[target].k!==TL[home].k||target===home)return null;
  const kind=TL[home].k,list=TL.map((x,i)=>x.k===kind?i:-1).filter(i=>i>=0),dp=list.indexOf(target)-list.indexOf(home);
  const movers=clips.filter(k=>k.comp===id&&TL[k.track].k===kind),moves=[];let extra=0,extraB=0;
  for(const k of movers){
    const np=list.indexOf(k.track)+dp;
    if(np>=list.length){extraB=Math.max(extraB,np-list.length+1);moves.push([k,null,np]);continue}
    if(np<0){extra=Math.max(extra,-np);moves.push([k,null,np]);continue}
    const tr=list[np];
    if(TRK.lock[tr])return {err:'Faixa travada'};
    if(clips.some(o=>o.comp!==id&&o.track===tr&&o.start<k.start+k.dur-0.001&&o.start+o.dur>k.start+0.001))return {err:'Essa faixa já tem clipes nesse trecho. Solte entre duas faixas para criar uma nova.'};
    moves.push([k,tr,np]);
  }
  return {moves,extra,extraB,kind,target,top:list[0],bot:list[list.length-1],len:list.length};
}
function compMove(id,target){
  const p=compPlan(id,target);if(!p)return false;if(p.err){toast(p.err);return false}
  const olds=[...new Set(p.moves.map(m=>TL[m[0].track]))];
  const dest=p.moves.map(([k,tr,np])=>[k,tr==null?null:TL[tr],np]),tObj=TL[p.target];
  const botObj=TL[p.bot],added=[],addedB=[];
  for(let n=0;n<p.extra;n++){const at=insertTrack(p.top,p.kind);added.unshift(TL[at])}
  for(let n=0;n<p.extraB;n++){const at=insertTrack(TL.indexOf(botObj)+1+n,p.kind);addedB.push(TL[at])}
  for(const [k,obj,np] of dest)k.track=TL.indexOf(obj||(np<0?added[added.length+np]:addedB[np-p.len]));
  const home=TL.indexOf(tObj);for(const k of clips)if(k.comp===id)k.compHome=home;
  for(const o of olds)pruneEmpty(o);
  return true;
}
function startGroupDrag(e,c,S){
  const grp=clips.filter(k=>S.has(k.id)&&!TRK.lock[k.track]);
  if(!grp.length){toast('Faixa travada');return}
  const st=grp.map(k=>[k,k.start]),minS=Math.min(...st.map(x=>x[1]));
  const pts=[0,t];clips.forEach(k=>{if(!S.has(k.id))pts.push(k.start,k.start+k.dur)});
  const x0=e.clientX,y0=e.clientY,s0=c.start;let moved=false;snap();
  const cid=c.comp&&grp.every(k=>k.comp===c.comp)&&grp.length===clips.filter(k=>k.comp===c.comp).length?c.comp:null;
  let over=-1,insB=-1;
  const mv=ev=>{
    if(!moved&&Math.abs(ev.clientX-x0)<3&&!(cid&&Math.abs(ev.clientY-y0)>=6))return;moved=true;
    let d=Math.max(-minS,(ev.clientX-x0)/pps);
    d=Math.max(-minS,snapMove(pts,s0+d,c.dur)-s0);
    for(const [k,ks] of st)k.start=ks+d;
    if(snapOn)guideLine([c.start,c.start+c.dur],pts);
    fastMove(grp);
    if(cid){
      const kind=TL[compHomeOf(cid)].k,hit=document.elementFromPoint(ev.clientX,ev.clientY),ln=hit&&hit.closest&&hit.closest('.lane');
      over=ln?+ln.dataset.tr:-1;insB=insBoundary(ev.clientY,kind);
      const p=insB<0&&over>=0?compPlan(cid,over):null,to=p&&!p.err?over:compHomeOf(cid);
      const el=document.querySelector('#lanes .clip.comp[data-id="'+c.id+'"]'),dst=document.querySelector('#lanes .lane[data-tr="'+to+'"]');
      if(insB>=0){showIns(insB);ghostTake([c])}else{hideIns();if(el&&dst&&el.parentElement!==dst)dst.appendChild(el)}
    }
  };
  document.body.classList.add('tl-move');
  const up=()=>{
    removeEventListener('pointermove',mv);removeEventListener('pointerup',up);rtlCancel();document.body.classList.remove('tl-move');hideGuide();hideIns();
    if(!moved){hist.pop();if(!c.comp){MS={p:c.id,s:new Set([c.id])};selId=c.id}}
    else{
      if(cid){
        if(insB>=0){const at=insertTrack(insB,TL[compHomeOf(cid)].k),obj=TL[at];if(!compMove(cid,at))pruneEmpty(obj)}
        else if(over>=0)compMove(cid,over);
      }
      if(mainMag)compactMain();
    }
    refresh();
  };
  addEventListener('pointermove',mv);addEventListener('pointerup',up);
}
$('#lanes').addEventListener('pointerdown',e=>{
  if(e.target.closest('.jn'))return;                       // marcador de transição trata o próprio clique
  const cd=e.target.closest('.clip');
  if(e.button===2){                                        // botão direito: mantém a seleção múltipla
    if(cd){const S=msel();if(S.size>1&&S.has(cd.dataset.id))MS.p=cd.dataset.id}
    return;
  }
  if(e.button!==0)return;
  const onEdge=e.target.classList&&(e.target.classList.contains('l')||e.target.classList.contains('r'));
  const mod=(e.ctrlKey&&!e.shiftKey&&onEdge)?false:(e.ctrlKey||e.shiftKey||e.metaKey);
  if(!cd){e.stopImmediatePropagation();endSrc();startMarquee(e,mod);return}
  const c=clips.find(k=>k.id===cd.dataset.id);if(!c)return;
  const S=msel();
  if(mod){
    e.stopImmediatePropagation();endSrc();
    if(e.shiftKey&&!e.ctrlKey&&!e.metaKey&&selId){
      // Shift: seleciona do clipe âncora até o clicado, incluindo os que estão entre eles
      const an=sel()||c,a=Math.min(an.start,c.start),b=Math.max(an.start,c.start);
      const same=an.track===c.track;
      const arr=clips.filter(k=>k.start>=a-0.001&&k.start<=b+0.001&&(!same||k.track===c.track)).map(k=>k.id);
      if(!arr.includes(an.id))arr.push(an.id);if(!arr.includes(c.id))arr.push(c.id);
      MS={p:an.id,s:new Set(arr)};selId=an.id;SELJ=null;refresh();return;
    }
    // Ctrl: soma ou tira só o clipe clicado
    const ns=new Set(S);
    if(ns.has(c.id))ns.delete(c.id);else ns.add(c.id);
    const arr=[...ns];SELJ=null;
    if(!arr.length)clearSel();else setMulti(arr,ns.has(c.id)?c.id:arr[arr.length-1]);
    refresh();return;
  }
  if(cd.classList.contains('comp')){e.stopImmediatePropagation();endSrc();const S2=expandComp(new Set([c.id]));MS={p:c.id,s:S2};selId=c.id;startGroupDrag(e,c,S2);return}
  const handle=e.target.classList.contains('l')||e.target.classList.contains('r');
  if(S.size>1&&S.has(c.id)&&!handle){e.stopImmediatePropagation();endSrc();startGroupDrag(e,c,S);return}
  MS={p:c.id,s:new Set([c.id])};SELJ=null;
},true);

/* ---- apagar, duplicar, dividir e aplicar: valem para todos os selecionados ---- */
const _delSel=del,_dupSel=dup,_splitSel=split;
del=function(){
  if(SELJ){removeJunction(SELJ.r);return}
  const S=msel();
  if(S.size>1){
    const ok=clips.filter(k=>S.has(k.id)&&!TRK.lock[k.track]);
    if(!ok.length){toast('Faixa travada');return}
    snap();const ids=new Set(ok.map(k=>k.id));
    clips=clips.filter(k=>!ids.has(k.id));clearSel();cleanObjs();if(mainMag)compactMain();refresh();return;
  }
  _delSel();
};
dup=function(){
  const S=msel();
  if(S.size>1){
    snap();const nn=[],cmd={};
    for(const c of clips.filter(k=>S.has(k.id))){
      const n=Object.assign({},c,{id:'c'+uid++,link:'',start:freeStart(c.track,c.start+c.dur),kf:kfClone(c.kf),fxl:fxlClone(c.fxl)});if(c.comp)n.comp=cmd[c.comp]||(cmd[c.comp]='P'+(uid++));clips.push(n);nn.push(n.id);
    }
    setMulti(nn,nn[nn.length-1]);refresh();return;
  }
  _dupSel();
};
split=function(){
  const S=msel();
  if(S.size>1){
    const list=clips.filter(k=>S.has(k.id)&&t>k.start+0.02&&t<k.start+k.dur-0.02);
    if(!list.length){toast('Posicione o cursor dentro dos clipes selecionados');return}
    const h0=hist.length,rights=[];
    for(const k of list){selId=k.id;MS={p:k.id,s:new Set([k.id])};_splitSel();rights.push(selId)}
    hist.length=h0+1;                                     // um único passo de desfazer
    setMulti(rights,rights[rights.length-1]);refresh();return;
  }
  _splitSel();
};
$('#bSplit').onclick=()=>split();$('#bDel').onclick=()=>del();$('#bDup').onclick=()=>dup();
const _applyPresetSel=applyPreset;
applyPreset=function(v,ok){
  const S=msel();
  if(S.size>1){
    const cs=clips.filter(k=>S.has(k.id)&&(k.type==='video'||k.type==='image'||(ok&&k.type==='text')));
    if(!cs.length){toast('Selecione clipes de vídeo ou imagem');return}
    snap();for(const k of cs)Object.assign(k,v);refresh();return;
  }
  _applyPresetSel(v,ok);
};
const _riSel=renderInsp;
renderInsp=function(){
  _riSel.apply(this,arguments);
  const n=msel().size;
  if(n>1){
    const p=document.getElementById('ibody');
    const d=document.createElement('div');d.className='hint';d.style.cssText='margin:0 0 10px;padding:8px 10px;border:1px solid var(--ac);border-radius:8px;background:color-mix(in srgb,var(--vio) 12%,transparent);color:var(--tx)';
    d.textContent=n+' '+I18N.tr('clipes selecionados')+' · '+I18N.tr('os ajustes abaixo valem para o clipe principal. Para copiar para todos os selecionados, use Predefinições › Aplicar a todos os clipes.');
    p.insertBefore(d,p.firstChild);
  }
};


/* =================== filtros e efeitos como camadas visíveis do clipe =================== */
/* c.fxl = [{id, kind:'filter'|'fx', n, v:{br:..}, amt:0..100}] — os valores do clipe continuam intactos;
   o resultado final é calculado em effClip() (usado na prévia e na exportação). */
const fxKfable=f=>!(f.v&&('shk' in f.v||'pls' in f.v||'zp' in f.v||'flip' in f.v));
const fxAnim=f=>!!(f.kf&&f.kf.length>1);
function fxAmt(c,f,tt){
  const k=f.kf;if(!k||!k.length)return f.amt==null?100:f.amt;
  if(tt==null||k.length===1)return k.length===1?k[0][1]:(f.amt==null?100:f.amt);
  return kv({kf:{a:k},kfm:c.kfm,start:c.start,dur:c.dur,a:100},'a',tt);
}
function effClip(c,tt){
  const L=c&&c.fxl;
  if(!L||!L.length||c.type==='audio')return c;
  const e=Object.assign({},c);
  for(const f of L){
    const a=fxAmt(c,f,tt)/100;
    for(const k in f.v){
      const v=f.v[k];
      if(typeof v==='boolean'){if(a>0)e[k]=v}
      else if(typeof v==='number'){const d0=DEF[k]!=null?DEF[k]:0;e[k]=(e[k]==null?d0:e[k])+(v-d0)*a}
    }
  }
  return e;
}
/* exportação: camadas com keyframe viram uma pilha de cópias do clipe, cada uma com opacidade = intensidade(t) */
function fxVariants(c){
  const L=c.fxl;if(!L||!L.some(fxAnim))return [c];
  const out=[];
  let cur=L.filter(f=>!fxAnim(f)).map(f=>f.kf&&f.kf.length===1?Object.assign({},f,{amt:f.kf[0][1],kf:null}):f);
  const v0=Object.assign({},c,{fxl:cur.length?cur.slice():null});out.push(v0);
  for(const f of L){
    if(!fxAnim(f))continue;
    cur=cur.concat([Object.assign({},f,{amt:100,kf:null})]);
    const v=Object.assign({},c,{fxl:cur.slice(),vol:0,anorm:false,ans:false,voiso:false,afx:''});
    const step=Math.max(0.05,c.dur/400),ts=new Set([0,+c.dur.toFixed(3)]);
    for(let x=0;x<c.dur;x+=step)ts.add(+x.toFixed(3));for(const p of f.kf)ts.add(+clamp(p[0],0,c.dur).toFixed(3));
    const ko=[...ts].sort((a,b)=>a-b).map(x=>[x,kv(c,'op',c.start+x)*fxAmt(c,f,c.start+x)/100]);
    v.kf=Object.assign({},c.kf||{},{op:ko});delete v.kf.vol; /* variante só visual: sem keyframes de volume (senão volMax>0 duplicaria o áudio) */
    out.push(v);
  }
  return out;
}
const fxlClone=L=>L?JSON.parse(JSON.stringify(L)):L;
function fxlSplit(c,r,l){ /* c = parte da esquerda (mantém), r = parte da direita; camadas deixam de ser compartilhadas */
  focusSplit(c,r,l);
  if(!c.fxl)return;r.fxl=fxlClone(c.fxl);
  c.fxl.forEach((f,i)=>{
    if(!f.kf||!f.kf.length)return;
    const v=Math.round(fxAmt(c,f,c.start+l)),a=f.kf,g=r.fxl[i];
    g.kf=[[0,v],...a.filter(p=>p[0]>l+0.034).map(p=>[p[0]-l,p[1]])];
    if(g.kf.length===1){g.amt=g.kf[0][1];g.kf=null}
    f.kf=[...a.filter(p=>p[0]<l-0.034),[l,v]];
    if(f.kf.length===1){f.amt=f.kf[0][1];f.kf=null}
  });
}
const fxKfSet=(c,f,v)=>{
  const lt=clamp(t-c.start,0,c.dur);f.kf=f.kf||[];
  const e=f.kf.find(p=>Math.abs(p[0]-lt)<0.034);
  if(e)e[1]=v;else{f.kf.push([lt,v]);f.kf.sort((a,b)=>a[0]-b[0])}
};
function fxTargets(){
  const S=msel();
  return clips.filter(k=>S.has(k.id)&&k.type!=='audio');
}
function fxSelInfo(){const cs=(typeof fxTargets==='function')?fxTargets():[];return{n:cs.length,fl:cs.flatMap(c=>c.fxl||[])}}
(function(){const s=document.createElement('style');s.textContent=`.card.sel{border-color:var(--ac);box-shadow:0 0 0 2px var(--ac) inset,0 0 14px color-mix(in srgb,var(--vio) 45%,transparent)}
.card.sel::after{content:'\\2713';position:absolute;right:4px;top:4px;width:17px;height:17px;border-radius:50%;background:var(--ac);color:#fff;font-size:11px;line-height:17px;font-weight:800;pointer-events:none}
.card.sel .cn{color:var(--tx)}`;document.head.appendChild(s)})();
function applyFx(kind,f){
  const cs=fxTargets();
  if(!cs.length){toast('Selecione um clipe de vídeo ou imagem na linha do tempo');return}
  snap();
  const none=kind==='filter'?f.n==='Original':f.n==='Nenhum';
  for(const c of cs){
    c.fxl=(c.fxl||[]).slice();
    /* cada aplicação SOMA (repetidos também); "Original" e "Nenhum" limpam; um a um sai pela lixeira nos Detalhes */
    if(none)c.fxl=c.fxl.filter(x=>x.kind!==kind);
    if(!none)c.fxl.push({id:'f'+uid++,kind,n:f.n,v:Object.assign({},f.v),amt:100});
    if(!c.fxl.length)c.fxl=null;
  }
  refresh();
  toast(none?I18N.tr(kind==='filter'?'Filtro removido':'Efeitos removidos'):I18N.tr(kind==='filter'?'Filtro aplicado':'Efeito aplicado')+': '+I18N.tr(f.n));
}
const TRASH='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>';
const fxAmtT=c=>clamp(t,c.start,c.start+c.dur);
function fxlTools(c){
  let h='<div class="sec">Filtros e efeitos</div>';
  const L=c.fxl||[];
  if(!L.length)return h+'<div class="hint">Nenhum filtro ou efeito neste clipe. Escolha nas abas Filtros e Efeitos, à esquerda.</div>';
  for(const f of L){
    h+=`<div class="fxrow"><span class="fxk ${f.kind}">${f.kind==='filter'?'Filtro':'Efeito'}</span><span class="fxn" title="${esc(f.n)}">${esc(f.n)}</span><button class="fxdel" data-fxdel="${f.id}" title="Remover">${TRASH}</button></div>`
      +`<div class="f"><label>Intensidade<span class="kfw">${fxKfable(f)?`<button class="kfb${f.kf&&f.kf.length?' has':''}" data-fxkf="${f.id}" title="Keyframe da intensidade: marca o valor neste ponto da linha do tempo. Com dois ou mais pontos, o ${f.kind==='filter'?'filtro':'efeito'} aparece e some ao longo do clipe, sem precisar cortar.">◆</button>`:''}<span data-fxv="${f.id}">${Math.round(fxAmt(c,f,fxAmtT(c)))}%</span></span></label><input type="range" data-fxamt="${f.id}" min="0" max="100" step="1" value="${fxAmt(c,f,fxAmtT(c))}"></div>`;
  }
  return h;
}
function animName(list,k){const x=list.find(a=>a[0]===k);return x?x[1]:k}
function decorateFx(){
  for(const el of document.querySelectorAll('#lanes .clip')){
    const c=clips.find(k=>k.id===el.dataset.id);if(!c)continue;
    const an=[];
    if(c.tin)an.push('▶ '+animName(TRANS,c.tin));
    if(c.tout)an.push(animName(TRANS,c.tout)+' ◀');
    if(c.tcb)an.push('∞ '+animName(COMBOS,c.tcb));
    if(c.trj)an.push('⋈ '+animName(TRANS,c.trj.type));
    if(an.length){
      const b=document.createElement('div');b.className='anb';
      b.innerHTML=an.map(x=>`<i title="${esc(x)}">${esc(x)}</i>`).join('');
      el.appendChild(b);
    }
  }
}
{
  const st=document.createElement('style');
  st.textContent='.fxb,.anb{position:absolute;left:0;right:0;display:flex;gap:3px;padding:1px 3px;pointer-events:none;overflow:hidden;z-index:1}.fxb{top:0}.anb{bottom:0}.fxb i,.anb i{font-style:normal;font-size:9px;line-height:12px;padding:0 6px;border-radius:7px;color:#fff;white-space:nowrap;box-shadow:0 0 0 1px #0005}.fxb i.filter{background:#7C5CE0}.fxb i.fx{background:#D9622B}.anb i{background:#0b3b44cc;color:#bfeee6}'
   +'.fxrow{display:flex;align-items:center;gap:8px;margin:8px 0 0}.fxk{font-size:10px;font-weight:700;padding:1px 7px;border-radius:8px;color:#fff;flex:none}.fxk.filter{background:#7C5CE0}.fxk.fx{background:#D9622B}.fxn{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fxdel{background:none;border:0;color:var(--mut);cursor:pointer;padding:3px;border-radius:6px;flex:none}.fxdel:hover{color:#ff6b6b;background:#ffffff12}';
  document.head.appendChild(st);
}
$('#ibody').addEventListener('click',e=>{
  const b=e.target.closest('[data-fxdel]');if(!b)return;const c=sel();if(!c)return;
  snap();c.fxl=(c.fxl||[]).filter(f=>f.id!==b.dataset.fxdel);if(!c.fxl.length)c.fxl=null;refresh();toast(I18N.tr('Removido'));
});
$('#ibody').addEventListener('input',e=>{
  const r=e.target.closest('[data-fxamt]');if(!r)return;const c=sel();if(!c)return;
  const f=(c.fxl||[]).find(x=>x.id===r.dataset.fxamt);if(!f)return;
  if(f.kf&&f.kf.length)fxKfSet(c,f,+r.value);else f.amt=+r.value;const sp=document.querySelector(`[data-fxv="${f.id}"]`);if(sp)sp.textContent=r.value+'%';renderTL();
});
$('#ibody').addEventListener('focusin',e=>{if(sel()&&e.target.dataset&&e.target.dataset.fxamt)snap()});
$('#ibody').addEventListener('click',e=>{
  const b=e.target.closest('[data-fxkf]');if(!b)return;const c=sel();if(!c)return;
  const f=(c.fxl||[]).find(x=>x.id===b.dataset.fxkf);if(!f)return;
  if(t<c.start||t>c.start+c.dur){toast('Posicione a agulha dentro do clipe para marcar o keyframe');return}
  snap();const lt=clamp(t-c.start,0,c.dur),cur=Math.round(fxAmt(c,f,t));
  if(f.kf&&f.kf.length){
    const i=f.kf.findIndex(p=>Math.abs(p[0]-lt)<0.034);
    if(i>=0){f.amt=Math.round(f.kf[i][1]);f.kf.splice(i,1);if(!f.kf.length)f.kf=null}else fxKfSet(c,f,cur);
  }else{f.kf=[[lt,cur]]}
  refresh();
});
setInterval(()=>{
  const c=sel();if(!c||!c.fxl)return;
  for(const f of c.fxl){
    const bt=document.querySelector(`[data-fxkf="${f.id}"]`),rg=document.querySelector(`[data-fxamt="${f.id}"]`),sp=document.querySelector(`[data-fxv="${f.id}"]`);
    if(!rg)continue;const has=!!(f.kf&&f.kf.length),lt=clamp(t-c.start,0,c.dur);
    if(bt){bt.classList.toggle('has',has);bt.classList.toggle('on',has&&f.kf.some(p=>Math.abs(p[0]-lt)<0.034))}
    if(has&&document.activeElement!==rg){const v=Math.round(fxAmt(c,f,t));rg.value=v;if(sp)sp.textContent=v+'%'}
  }
},80);


/* =================== transição entre clipes (mistura real) =================== */
/* R.trj = {type, d}: o clipe da direita entra "por cima" do da esquerda numa janela centrada no corte.
   Usa o material extra que existe antes do início de R (head) e depois do fim de L (tail). */
const JMAX=5;
const visualJ=k=>k&&k.type!=='audio';   /* vídeo, imagem, forma, texto e sticker */
function juncLeftOf(R){
  if(!visualJ(R))return null;
  let L=null;
  for(const k of clips){
    if(k===R||k.track!==R.track||!visualJ(k)||k.off)continue;
    const e=k.start+k.dur;
    if(Math.abs(e-R.start)<0.06&&(!L||e>L.start+L.dur))L=k;
  }
  return L;
}
function availHead(R){if(R.type!=='video')return 99;return Math.max(0,R.in/Math.max(R.speed||1,0.01))}
function availTail(L){
  if(L.type!=='video')return 99;
  const m=media.get(L.media);if(!m||!m.dur)return 0;
  return Math.max(0,(m.dur-(L.in+L.dur*L.speed))/Math.max(L.speed||1,0.01));
}
/* Sobreposição na mesma faixa = mesclagem automática. Nada é gravado no clipe: separou, sumiu (e o Ctrl+Z desfaz o arrasto). */
let OVC=null;
function ovMap(){
  if(OVC)return OVC;
  const M={l:new Map(),in:new Map(),out:new Map()},T=new Map();
  for(const c of clips){if(c.off||!(c.type==='audio'||visualJ(c)))continue;const key=c.track+(c.type==='audio'?'a':'v');let a=T.get(key);if(!a)T.set(key,a=[]);a.push(c)}
  for(const a of T.values()){
    a.sort((x,y)=>x.start-y.start);let L=a[0];
    for(let i=1;i<a.length;i++){
      const R=a[i],le=L.start+L.dur,re=R.start+R.dur;
      if(R.start>L.start+0.01&&R.start<le-0.05&&re>le+0.01){const d=le-R.start;M.l.set(R.id,{L,d});M.in.set(R.id,d);M.out.set(L.id,d)}
      if(re>le)L=R;
    }
  }
  OVC=M;queueMicrotask(()=>{OVC=null});return M;
}
/* fades efetivos do áudio do clipe (o maior entre o ajuste manual e a mesclagem) */
function xfAud(c){const M=ovMap(),a=c.type==='audio';return {fi:Math.max((a?c.fi:c.afi)||0,M.in.get(c.id)||0),fo:Math.max((a?c.fo:c.afo)||0,M.out.get(c.id)||0)}}
function jxInfo(R){
  const o=visualJ(R)&&ovMap().l.get(R.id);
  if(o)return {L:o.L,R,hd:0,tl:0,D:o.d,ws:R.start,ov:true,type:(R.trj&&R.trj.type)||'fade'};
  if(!R.trj||!R.trj.type)return null;
  const L=juncLeftOf(R);if(!L)return null;
  const d=Math.max(0.1,Math.min(JMAX,R.trj.d||1));
  const hh=availHead(R),ht=availTail(L);
  let hd=Math.min(d/2,hh),tl=Math.min(d/2,ht);
  if(hd<d/2)tl=Math.min(d-hd,ht);else if(tl<d/2)hd=Math.min(d-tl,hh);
  hd=Math.min(hd,R.dur*0.9);tl=Math.min(tl,L.dur*0.9);
  if(hd+tl<0.1)return {L,R,hd:0,tl:0,D:0,bad:true};
  return {L,R,hd,tl,D:hd+tl,ws:R.start-hd,type:R.trj.type};
}
function jxAll(){
  const m=new Map(),l=new Map();
  const ov=ovMap().l;
  for(const R of clips){if(!R.trj&&!ov.has(R.id))continue;const i=jxInfo(R);if(i){m.set(R.id,i);if(!i.bad)l.set(i.L.id,i)}}
  return {r:m,l};
}
function dedupTrj(){
  const seen=new Map();
  for(const c of clips.slice().sort((a,b)=>a.start-b.start)){
    if(!c.trj)continue;
    if(seen.has(c.trj))c.trj=null;else seen.set(c.trj,c);
  }
}
function fadeJ(c,tt,jr,jl){
  if(tt<c.start||tt>=c.start+c.dur)return 1;
  return fade(jr||jl?{start:c.start,dur:c.dur,fi:jr?0:c.fi,fo:jl?0:c.fo}:c,tt);
}
function jxGain(c,tt,jr,jl){
  if(jr&&!jr.bad&&tt<c.start)return clamp((tt-jr.ws)/(jr.hd||1),0,1);
  if(jl&&tt>=c.start+c.dur)return clamp(1-(tt-(c.start+c.dur))/(jl.tl||1),0,1);
  return fadeJ(c,tt,jr,jl);
}
function shiftKf(kf,h){const o={};for(const k in kf)o[k]=kf[k].map(p=>[p[0]+h,p[1]]);return o}
function jxPrep(c,J){
  const jr=J.r.get(c.id),jl=J.l.get(c.id);
  if(!jr&&!jl)return c;
  if(jr&&jr.bad){return Object.assign({},c,{tin:c.trj.type,tind:Math.min(c.trj.d||1,c.dur),fi:0})}
  const e=Object.assign({},c);
  if(jr){const h=jr.hd;e.start=c.start-h;e.dur=c.dur+h;e.in=Math.max(0,c.in-h*c.speed);e.tin=jr.type;e.tind=jr.D;e.fi=0;if(c.kf)e.kf=shiftKf(c.kf,h);e.__extH=h}
  if(jl){e.dur+=jl.tl;e.fo=0;e.tout='';e.__extT=jl.tl}
  return e;
}
function removeJunction(rid){
  const R=clips.find(k=>k.id===rid);if(!R||!R.trj)return;
  if(ovMap().l.has(rid)&&!R.trj){toast('Para tirar a mesclagem, separe os clipes.');return}
  snap();R.trj=null;SELJ=null;refresh();toast(I18N.tr('Transição removida'));
}
function applyJunction(rid,type,d){
  const R=clips.find(k=>k.id===rid);if(!R)return;
  snap();
  const o=ovMap().l.get(R.id);
  if(!type){R.trj=null;SELJ={r:rid};refresh();if(o)toast('Para tirar a mesclagem, separe os clipes.');return}
  R.trj={type,d:o?Math.min(JMAX,o.d):d||(R.trj&&R.trj.d)||1};
  SELJ={r:rid};refresh();
  const i=jxInfo(R);
  if(!i){toast('Os dois clipes precisam estar encostados na mesma faixa');return}
  if(i.bad)toast('Sem material extra nos clipes: a transição vira uma animação de entrada.');
  else{endSrc();seek(Math.max(0,i.ws-0.4));play();clearTimeout(window.__jxT);window.__jxT=setTimeout(()=>{if(playing)stop()},(i.D+0.9)*1000)}
}
function neighborJunction(c){        // junção "natural" de um clipe selecionado: à direita; senão à esquerda
  if(!c||!visualJ(c))return null;
  const nx=clips.find(k=>k!==c&&k.track===c.track&&visualJ(k)&&!k.off&&Math.abs(k.start-(c.start+c.dur))<0.06);
  if(nx)return nx.id;
  if(juncLeftOf(c))return c.id;
  return null;
}
{
  const st=document.createElement('style');
  st.textContent='.lane{position:relative}.jn{position:absolute;top:50%;transform:translate(-50%,-50%);width:20px;height:20px;border-radius:7px;background:#1a2130;border:1px solid #ffffff55;color:#fff;font-size:12px;line-height:18px;text-align:center;z-index:6;cursor:pointer;opacity:0;transition:opacity .1s,background .1s}'
   +'.lane:hover .jn{opacity:.9}.jn.has{opacity:1;background:var(--ac);border-color:#fff}.jn.sel{opacity:1;box-shadow:0 0 0 2px #fff;background:var(--ac)}.jn.drop{opacity:1;background:var(--ac);box-shadow:0 0 0 3px #fff}'
   +'.jw{position:absolute;top:2px;bottom:2px;background:repeating-linear-gradient(135deg,#ffffff30 0 4px,#ffffff08 4px 8px);border:1px dashed #ffffff66;border-radius:6px;pointer-events:none;z-index:4}.jw.sel{border-color:#fff;background:repeating-linear-gradient(135deg,color-mix(in srgb,var(--vio) 47%,transparent) 0 4px,color-mix(in srgb,var(--vio) 13%,transparent) 4px 8px)}'
   +'.jgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;margin:8px 0 10px}.jcard{cursor:pointer;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:var(--deeper);text-align:center;font-size:11px;color:var(--mut);transition:border-color .12s}.jcard canvas{display:block;width:100%;height:auto}.jcard span{display:block;padding:4px 3px 6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.jcard:hover{border-color:var(--ac);color:var(--tx)}.jcard.on{border-color:var(--ac);color:var(--tx);box-shadow:0 0 0 1px var(--ac) inset,0 0 12px color-mix(in srgb,var(--vio) 35%,transparent)}';
  document.head.appendChild(st);
}
function decorateJunctions(){
  dedupTrj();
  const J=jxAll();
  for(const ln of document.querySelectorAll('#lanes .lane')){
    const tr=+ln.dataset.tr;if(!TL[tr])continue;
    /* curvas cruzadas no trecho sobreposto (áudio; no vídeo vão junto com o marcador) */
    for(const c of clips){
      const o=c.track===tr&&!c.comp&&ovMap().l.get(c.id);if(!o||o.L.comp)continue;
      const x=document.createElement('div');x.className='xfd';x.style.left=(c.start*pps)+'px';x.style.width=Math.max(4,o.d*pps)+'px';
      x.innerHTML='<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 4 Q70 10 100 96M0 96 Q30 10 100 4"/></svg>';ln.appendChild(x);
    }
    if(TL[tr].k==='audio')continue;
    const cs=clips.filter(c=>c.track===tr&&visualJ(c)&&!c.off&&!c.comp).sort((a,b)=>a.start-b.start);
    for(let i=1;i<cs.length;i++){
      const L=cs[i-1],R=cs[i];
      const ov=ovMap().l.get(R.id);
      if(!ov&&Math.abs(L.start+L.dur-R.start)>=0.06)continue;
      const has=!!(ov||(R.trj&&R.trj.type)),ty=(R.trj&&R.trj.type)||'fade',sl=!!(SELJ&&SELJ.r===R.id);
      const b=document.createElement('div');b.className='jn'+(has?' has':'')+(sl?' sel':'');
      b.dataset.r=R.id;b.style.left=((R.start+(ov?ov.d/2:0))*pps)+'px';
      b.textContent=has?'⋈':'+';
      b.title=has?I18N.tr('Transição')+': '+I18N.tr(animName(TRANS,ty))+' ('+(ov?ov.d:R.trj.d||1).toFixed(1)+' s)':I18N.tr('Adicionar transição');
      b.addEventListener('pointerdown',e=>{
        e.stopPropagation();e.preventDefault();
        clearSel();SELJ={r:b.dataset.r};seek(R.start);tab='trans';refresh();renderPanel();
      });
      b.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('text/zlcut-trans')){e.preventDefault();b.classList.add('drop')}});
      b.addEventListener('dragleave',()=>b.classList.remove('drop'));
      b.addEventListener('drop',e=>{
        const k=e.dataTransfer.getData('text/zlcut-trans');if(k===''&&!e.dataTransfer.types.includes('text/zlcut-trans'))return;
        e.preventDefault();e.stopPropagation();b.classList.remove('drop');
        clearSel();applyJunction(b.dataset.r,k);
      });
      b._drop=k=>{clearSel();applyJunction(b.dataset.r,k)};
      ln.appendChild(b);
      const i2=J.r.get(R.id);
      if(has&&i2&&!i2.bad){
        const w=document.createElement('div');w.className='jw'+(sl?' sel':'');
        w.style.left=(i2.ws*pps)+'px';w.style.width=Math.max(6,i2.D*pps)+'px';ln.appendChild(w);
      }
    }
  }
}
/* arrastando uma transição: linha vertical na emenda mais próxima da faixa sob o mouse */
{const tls=document.getElementById('tls'),tli=document.getElementById('tli');let hit=null;
  const clear=()=>{hit=null;const l=document.getElementById('jLine');if(l)l.style.display='none'};
  const isT=e=>e.dataTransfer.types.includes('text/zlcut-trans');
  tls.addEventListener('dragover',e=>{
    if(!isT(e))return;hit=null;
    const ln=[...document.querySelectorAll('#lanes .lane')].find(l=>{const r=l.getBoundingClientRect();return e.clientY>=r.top&&e.clientY<r.bottom});
    let best=120;
    if(ln)for(const b of ln.querySelectorAll('.jn')){const x=tli.getBoundingClientRect().left+parseFloat(b.style.left),d=Math.abs(x-e.clientX);if(d<best){best=d;hit=b}}
    if(!hit){clear();return}
    e.preventDefault();e.stopPropagation();
    let l=document.getElementById('jLine');if(!l){l=document.createElement('div');l.id='jLine';tli.appendChild(l)}
    const r=hit.parentElement.getBoundingClientRect(),R=tli.getBoundingClientRect();
    l.style.cssText='display:block;left:'+hit.style.left+';top:'+(r.top-R.top)+'px;height:'+r.height+'px';
  },true);
  tls.addEventListener('drop',e=>{
    if(!isT(e))return;e.preventDefault();e.stopPropagation();const b=hit,k=e.dataTransfer.getData('text/zlcut-trans');clear();
    if(b&&b._drop)b._drop(k);
  },true);
  addEventListener('dragend',clear);
  tls.addEventListener('dragleave',e=>{const r=tls.getBoundingClientRect();if(e.clientX<=r.left||e.clientX>=r.right||e.clientY<=r.top||e.clientY>=r.bottom)clear()});
  const st=document.createElement('style');
  st.textContent='.jn:not(.has){visibility:hidden;pointer-events:none}#jLine{position:absolute;width:3px;margin-left:-1.5px;background:var(--ac);box-shadow:0 0 8px var(--ac);z-index:62;pointer-events:none;border-radius:2px}#jLine::before,#jLine::after{content:"";position:absolute;left:-3px;width:9px;height:3px;background:var(--ac);border-radius:2px}#jLine::before{top:0}#jLine::after{bottom:0}';
  document.head.appendChild(st);
}
/* ---- cartões com mini cena (transição entre dois clipes) ---- */
const THUMB_B=(()=>{const c=document.createElement('canvas');c.width=112;c.height=70;const g=c.getContext('2d');
  const sk=g.createLinearGradient(0,0,0,70);sk.addColorStop(0,'#f08a4b');sk.addColorStop(1,'#ffe0a6');g.fillStyle=sk;g.fillRect(0,0,112,70);
  g.fillStyle='#fff';g.beginPath();g.arc(24,20,9,0,7);g.fill();
  g.fillStyle='#2f7d4f';g.beginPath();g.moveTo(0,70);g.lineTo(0,44);g.quadraticCurveTo(40,28,112,46);g.lineTo(112,70);g.fill();
  g.fillStyle='#235f3b';g.beginPath();g.moveTo(30,70);g.quadraticCurveTo(70,38,112,58);g.lineTo(112,70);g.fill();
  g.fillStyle='#5a3b22';g.fillRect(76,34,5,20);g.fillStyle='#3da35f';g.beginPath();g.arc(78,30,12,0,7);g.fill();
  return c})();
function paintJ(cv,type,p){
  const w=cv.width,h=cv.height,g=cv.getContext('2d',{willReadFrequently:true});
  g.setTransform(1,0,0,1,0,0);g.filter='none';g.globalAlpha=1;g.globalCompositeOperation='source-over';
  g.drawImage(THUMB_BG,0,0,w,h);
  if(!type){g.strokeStyle='#ffffffcc';g.lineWidth=2.5;g.beginPath();g.arc(w/2,h/2,13,0,7);g.moveTo(w/2-9,h/2+9);g.lineTo(w/2+9,h/2-9);g.stroke();return}
  const S=newAnimState(1);TRN(S,type,p,false,w,h);
  g.save();g.globalAlpha=Math.max(0,Math.min(1,S.al));
  const cl=S.cl;if(cl[0]>0||cl[1]>0||cl[2]<1||cl[3]<1){g.beginPath();g.rect(w*cl[0],h*cl[1],w*(cl[2]-cl[0]),h*(cl[3]-cl[1]));g.clip()}
  if(S.clipR>0&&S.clipR<Math.hypot(w,h)/2-1){g.beginPath();g.arc(w/2,h/2,S.clipR,0,7);g.clip()}
  if(S.blurPx>0.1)g.filter=`blur(${S.blurPx}px)`;
  g.translate(w/2+S.ox,h/2+S.oy);g.rotate(S.rot);g.scale(S.sc*S.sxs,S.sc);
  g.drawImage(THUMB_B,-w/2,-h/2,w,h);g.restore();
}
const JH={cv:null,raf:0,t0:0};
function jStop(){
  if(JH.raf)cancelAnimationFrame(JH.raf);JH.raf=0;
  if(JH.cv){const cv=JH.cv;JH.cv=null;paintJ(cv,cv.dataset.t,0.55)}
}
function jStart(cv){
  jStop();JH.cv=cv;JH.t0=performance.now();
  const type=cv.dataset.t;
  const tick=now=>{
    if(JH.cv!==cv)return;
    const ph=((now-JH.t0)/1000)%1.9;
    const q=Math.min(1,ph/1.3);
    paintJ(cv,type,1-Math.pow(1-q,2));
    JH.raf=requestAnimationFrame(tick);
  };
  JH.raf=requestAnimationFrame(tick);
}
for(const id of ['#ibody','#panel']){
  $(id).addEventListener('mouseover',e=>{const cv=e.target.closest('canvas.jthumb');if(cv&&cv!==JH.cv)jStart(cv)});
  $(id).addEventListener('mouseout',e=>{const cv=e.target.closest('canvas.jthumb');if(cv&&cv===JH.cv&&!(e.relatedTarget&&cv.parentNode.contains(e.relatedTarget)))jStop()});
}
function paintJAll(root){for(const cv of (root||document).querySelectorAll('canvas.jthumb'))paintJ(cv,cv.dataset.t,0.55)}
const fxName=n=>I18N.tr(n);
/* ---- inspetor da transição selecionada ---- */
function juncPanel(R){
  const i=jxInfo(R);
  if(i&&i.ov)return '<div class="sec">Transição</div><div class="fxrow"><span class="fxk filter">Transição</span><span class="fxn">'+esc(animName(TRANS,i.type))+'</span></div><div class="f"><label>Duração<span>'+i.D.toFixed(1)+' s</span></label></div><div class="hint">Mesclagem automática: os clipes estão sobrepostos. Sobreponha mais ou menos para mudar a duração, ou separe os clipes para tirar. O áudio mescla junto. Na aba Transições dá para trocar o tipo.</div>';
  const has=!!(R.trj&&R.trj.type),d=has?(R.trj.d||1):1;
  let h='<div class="sec">Transição</div>';
  if(has){
    h+=`<div class="fxrow"><span class="fxk filter">Transição</span><span class="fxn">${esc(animName(TRANS,R.trj.type))}</span><button class="fxdel" data-jdel title="Remover">${TRASH}</button></div>`;
    h+=`<div class="f"><label>Duração<span data-jv>${d.toFixed(1)} s</span></label><input type="range" data-jdur min="0.1" max="${JMAX}" step="0.1" value="${d}"></div>`;
    if(i&&i.bad)h+='<div class="hint" style="color:#f3b95f">Os clipes não têm material extra (antes do início do da direita nem depois do fim do da esquerda). A transição funciona como uma animação de entrada. Corte um pouco o início ou o fim dos clipes para liberar material.</div>';
    else if(i&&i.D<d-0.05)h+=`<div class="hint">Há material extra para ${i.D.toFixed(1)} s. A transição usa esse tempo.</div>`;
    h+='<div class="hint">A transição vale só para a imagem. O áudio dos clipes não muda.</div>';
  }else h+='<div class="hint">Escolha uma transição na aba Transições, à esquerda. A transição vale só para a imagem.</div>';
  return h;
}
const _riJ=renderInsp;
renderInsp=function(){
  if(SELJ){
    const R=clips.find(k=>k.id===SELJ.r);
    if(!R||!(juncLeftOf(R)||ovMap().l.has(R.id))){SELJ=null}
    else{
      const p=document.getElementById('ibody');
      p.innerHTML=juncPanel(R);paintJAll(p);return;
    }
  }
  _riJ.apply(this,arguments);
};
$('#ibody').addEventListener('click',e=>{
  if(!SELJ)return;
  const R=clips.find(k=>k.id===SELJ.r);if(!R)return;
  const cd=e.target.closest('[data-jt]');
  if(cd){applyJunction(R.id,cd.dataset.jt);return}
  if(e.target.closest('[data-jdel]'))removeJunction(R.id);
});
$('#ibody').addEventListener('input',e=>{
  const r=e.target.closest('[data-jdur]');if(!r||!SELJ)return;
  const R=clips.find(k=>k.id===SELJ.r);if(!R||!R.trj)return;
  R.trj={type:R.trj.type,d:+r.value};
  const sp=document.querySelector('[data-jv]');if(sp)sp.textContent=(+r.value).toFixed(1)+' s';
  renderTL();
});
$('#ibody').addEventListener('focusin',e=>{if(e.target.dataset&&e.target.dataset.jdur!==undefined)snap()});
/* ---- aba Transições à esquerda: cards com mini cena, arrastáveis para a junção ---- */
const _rpJ=renderPanel;
renderPanel=function(){
  _rpJ.apply(this,arguments);
  const P=$('#panel');
  if(tab==='trans'){
    P.innerHTML='';
    P.insertAdjacentHTML('beforeend','<p class="sub">Transição = mistura entre dois clipes. Arraste um card até a emenda (uma linha mostra onde vai entrar) ou selecione um clipe e clique. Passe o mouse para ver a prévia.</p>');
    const g=document.createElement('div');g.className='jgrid';
    const R0=SELJ?clips.find(k=>k.id===SELJ.r):null,cur=R0&&R0.trj?R0.trj.type:null;
    g.innerHTML=TRANS.map(([k,n])=>`<div class="jcard${cur===k?' on':''}" draggable="true" data-jt="${k}" title="${esc(n)}"><canvas class="jthumb" width="112" height="70" data-t="${k}"></canvas><span>${n}</span></div>`).join('');
    P.appendChild(g);paintJAll(P);
    g.addEventListener('dragstart',e=>{const cd=e.target.closest('[data-jt]');if(!cd)return;e.dataTransfer.setData('text/zlcut-trans',cd.dataset.jt);e.dataTransfer.effectAllowed='copy'});
    g.addEventListener('click',e=>{
      const cd=e.target.closest('[data-jt]');if(!cd)return;
      let rid=SELJ?SELJ.r:null;
      if(!rid){const c=sel();rid=neighborJunction(c)}
      if(!rid){toast('Selecione um clipe encostado em outro ou arraste o card até a emenda');return}
      clearSel();applyJunction(rid,cd.dataset.jt);
    });
  }else if(tab==='filters'||tab==='fx'){
    const list=tab==='filters'?FILTERS:FXS;
    const cards=[...P.querySelectorAll('.card')];
    cards.forEach((d,i)=>{
      const f=list[i];if(!f)return;
      const sw=d.querySelector('.sw');if(!sw)return;
      sw.style.cssText='height:auto;padding:0;background:#000';sw.innerHTML='<canvas class="fxthumb" width="112" height="70" style="display:block;width:100%;height:auto"></canvas>';
      const cv=sw.firstChild;cv._f=f;cv._amp=tab==='filters';paintFxThumb(cv,f,0.35);
    });
    P.onmouseover=e=>{const cv=e.target.closest&&e.target.closest('canvas.fxthumb');if(cv&&cv!==FH.cv)fxStart(cv)};
    P.onmouseout=e=>{const cv=e.target.closest&&e.target.closest('canvas.fxthumb');if(cv&&cv===FH.cv)fxStop()};
  }
};
/* ---- miniaturas de filtros e efeitos (mesma conta da prévia) ---- */
const THUMB_MAP={
  a:['Quente','Pôr do sol','Dourado','Outono','Teal e laranja','Cinema','Película','Retrô','Vintage','Sépia','Filme antigo','Drama','Dramático','Câmera tremida','Alerta pulsante'],
  e:['Verão','Brilhante','Pastel','Suave','Lavado','Esmaecido','Oceano','Sonho','Vívido','Rosado','Original'],
  f:['Frio','Frio intenso','Inverno','Neblina','Baixa saturação'],
  d:['Neon','Neon forte','Cyberpunk','Matrix','Noite','Noir','P&B','Preto e branco','Preto e branco suave','P&B contraste','Escurecido','Escuro','Alto alto contraste','Alto contraste'],
  b:['Floresta','Super saturado','Mudar cor 90°','Mudar cor 180°','Mudar cor 270°']};
function thumbSc(k){
  const S={a:THUMB_BG,b:THUMB_B,c:THUMB_C,d:(window.THUMB_SC||[])[1],e:(window.THUMB_SC||[])[2],f:(window.THUMB_SC||[])[3]};
  k=String(k||'');for(const z in THUMB_MAP)if(THUMB_MAP[z].includes(k)&&S[z])return S[z];
  const L=['a','b','c','d','e','f'].map(z=>S[z]).filter(Boolean);let h=0;for(const ch of k)h=(h*31+ch.charCodeAt(0))>>>0;return L[h%L.length]||THUMB_BG}
function paintFxThumb(cv,f,ph){
  const w=cv.width,h=cv.height,g=cv.getContext('2d',{willReadFrequently:true});
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.filter='none';g.fillStyle='#000';g.fillRect(0,0,w,h);
  const c=Object.assign({},DEF,f.v);c.__t=ph;c.__tb=0;
  if(cv._amp){for(const k of ['sa','ct','br'])if(c[k]!=null)c[k]=Math.max(0,100+(c[k]-100)*1.4);for(const k of ['hu','temp','tint'])if(c[k])c[k]*=1.3;for(const k of ['sp','gr'])if(c[k])c[k]=Math.min(100,c[k]*1.2)}
  g.save();
  if(c.flip){g.translate(w,0);g.scale(-1,1)}
  let sc=1,ox=0,oy=0;
  if(c.shk){ox=Math.sin(ph*53)*w*0.012*c.shk;oy=Math.cos(ph*61)*h*0.012*c.shk}
  if(c.zp)sc*=1+c.zp/100*Math.abs(Math.sin(ph*4));
  g.translate(w/2+ox,h/2+oy);g.scale(sc,sc);
  g.filter=filterCss(c).replace(/blur\(([\d.]+)px\)/,(m,v)=>`blur(${(+v*w/(W||1280)).toFixed(2)}px)`);
  g.drawImage(thumbSc(f.n),-w/2,-h/2,w,h);
  g.restore();g.filter='none';
  if(cv._split!=null){const x=Math.round(w*cv._split);g.save();g.beginPath();g.rect(0,0,x,h);g.clip();g.drawImage(thumbSc(f.n),0,0,w,h);g.restore();g.fillStyle='#fff';g.fillRect(x-1,0,2,h)}
  if(c.vg>0){const r=g.createRadialGradient(w/2,h/2,Math.min(w,h)*0.2,w/2,h/2,Math.hypot(w,h)/2);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(1,`rgba(0,0,0,${Math.min(1,c.vg/100)})`);g.fillStyle=r;g.fillRect(0,0,w,h)}
}
const FH={cv:null,raf:0,t0:0};
function fxStop(){if(FH.raf)cancelAnimationFrame(FH.raf);FH.raf=0;if(FH.cv){const cv=FH.cv;FH.cv=null;cv._split=null;paintFxThumb(cv,cv._f,0.35)}}
function fxStart(cv){
  fxStop();FH.cv=cv;FH.t0=performance.now();
  const tick=now=>{if(FH.cv!==cv)return;const ph=(now-FH.t0)/1000;if(cv._amp)cv._split=0.5+0.38*Math.sin(ph*2.2);paintFxThumb(cv,cv._f,ph);FH.raf=requestAnimationFrame(tick)};
  FH.raf=requestAnimationFrame(tick);
}
/* ---- split/dup não podem duplicar a transição ---- */
const _spJ=split,_dpJ=dup;
split=function(){_spJ.apply(this,arguments);dedupTrj();refresh()};
dup=function(){_dpJ.apply(this,arguments);dedupTrj();refresh()};

/* ganho de áudio: só depende do volume e do fade de ÁUDIO; transições e animações de imagem não mexem no som */
function again(c,tt){
  if(tt<c.start||tt>=c.start+c.dur)return 0;
  const {fi,fo}=xfAud(c),l=tt-c.start,r=c.start+c.dur-tt;
  let f=1;if(fi>0&&l<fi)f=Math.min(f,l/fi);if(fo>0&&r<fo)f=Math.min(f,r/fo);
  return clamp(f,0,1);
}

/* =================== máscara: controles na tela, caneta de desenho e keyframes =================== */
(function(){
  const NS='http://www.w3.org/2000/svg';
  const st=document.createElement('style');
  st.textContent=`#mzs{position:absolute;display:none;z-index:7;pointer-events:none;overflow:hidden}
#mzs .mo{fill:rgba(94,230,196,.07);stroke:#5EE6C4;stroke-width:var(--sw);stroke-dasharray:calc(var(--sw)*5) calc(var(--sw)*3)}
#mzs .mb{fill:none;stroke:rgba(94,230,196,.55);stroke-width:var(--sw)}
#mzs .mh{fill:#0f1722;stroke:#5EE6C4;stroke-width:var(--sw);pointer-events:all}
#mzs .mh:hover{fill:#5EE6C4}
#mzs .mp{fill:#5EE6C4;stroke:#0f1722;stroke-width:var(--sw);pointer-events:all;cursor:move}
#mzs .mm{fill:rgba(94,230,196,.3);stroke:#5EE6C4;stroke-width:var(--sw);pointer-events:all;cursor:copy}
#mzs .ml{stroke:#5EE6C4;stroke-width:var(--sw)}
#mzs.draw{pointer-events:all;cursor:crosshair}
#penbar{position:absolute;left:50%;top:8px;transform:translateX(-50%);z-index:8;display:none;align-items:center;gap:8px;background:var(--panel);border:1px solid var(--ac);border-radius:8px;padding:6px 10px;font-size:11.5px;box-shadow:0 6px 20px rgba(0,0,0,.4);white-space:nowrap}
#penbar button{background:var(--panel3);border:1px solid var(--line);color:var(--tx);border-radius:6px;padding:4px 10px;cursor:pointer;font-size:11.5px}
#penbar button.ok{background:linear-gradient(135deg,var(--vio),var(--ac));border-color:transparent;color:#fff}
.mkbtns{display:flex;gap:6px;flex-wrap:wrap}.mkbtns button{flex:1;min-width:120px;background:var(--panel3);border:1px solid var(--line);color:var(--tx);border-radius:6px;padding:6px 8px;cursor:pointer;font-size:11px}.mkbtns button:hover{border-color:var(--ac)}`;
  document.head.appendChild(st);
  const mz=document.createElementNS(NS,'svg');mz.id='mzs';$('#stage').appendChild(mz);
  const bar=document.createElement('div');bar.id='penbar';
  bar.innerHTML='<span>✎ Caneta: arraste para desenhar ou clique para marcar pontos · Shift = linha reta · Enter conclui · Esc cancela</span><button class="ok" data-pb="ok">Concluir</button><button data-pb="no">Cancelar</button>';
  $('#stage').appendChild(bar);
  let PEN=null,DR=null,mzKey='';
  const rad=a=>a*Math.PI/180;
  function ctxOf(c){const b=clipBox(c,t);if(!b)return null;const r=cv.getBoundingClientRect();return{b,r,k:r.width/W}}
  function toLocal(e,x){const px=(e.clientX-x.r.left)/x.k-x.b.x,py=(e.clientY-x.r.top)/x.k-x.b.y,a=-rad(x.b.r);return[px*Math.cos(a)-py*Math.sin(a),px*Math.sin(a)+py*Math.cos(a)]}
  function recPath(c,bw,bh){
    let d='';
    const g={moveTo:(x,y)=>{d+=`M${x.toFixed(1)} ${y.toFixed(1)}`},lineTo:(x,y)=>{d+=`L${x.toFixed(1)} ${y.toFixed(1)}`},quadraticCurveTo:(a,b2,x,y)=>{d+=`Q${a.toFixed(1)} ${b2.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`},closePath:()=>{d+='Z'},
      ellipse:(cx,cy,rx,ry,rot)=>{const co=Math.cos(rot),si=Math.sin(rot),pt=a=>[cx+rx*Math.cos(a)*co-ry*Math.sin(a)*si,cy+rx*Math.cos(a)*si+ry*Math.sin(a)*co],p0=pt(0),p1=pt(Math.PI),ra=rot*180/Math.PI;d+=`M${p0[0].toFixed(1)} ${p0[1].toFixed(1)}A${rx.toFixed(1)} ${ry.toFixed(1)} ${ra.toFixed(1)} 1 1 ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}A${rx.toFixed(1)} ${ry.toFixed(1)} ${ra.toFixed(1)} 1 1 ${p0[0].toFixed(1)} ${p0[1].toFixed(1)}`}};
    maskPath(g,c,bw,bh);return d;
  }
  function mkSet(c,k,v){
    const anim=MKKEYS.some(q=>c.kf&&c.kf[q]&&c.kf[q].length);
    if(anim){
      const lt=clamp(t-c.start,0,c.dur);
      if(!(c.kf&&c.kf[k]&&c.kf[k].length)){MKT=t;const m=mkp(c);kfSet(c,k,0,{mx:m.x,my:m.y,mw:m.w,mh:m.h,mrot:m.r,mf:m.f}[k])}
      kfSet(c,k,lt,v);
    }else c[k]=v;
    const inp=document.querySelector(`#ibody [data-k="${k}"]`);
    if(inp){inp.value=v;const sp=document.querySelector(`#ibody [data-v="${k}"]`);if(sp)sp.textContent=(+v).toFixed(inp.step<1?2:0)+(inp.dataset.u||'')}
    markDirty();lastKfKey='';
  }
  function visible(c){return c&&(c.type==='video'||c.type==='image')&&!playing&&!exporting&&!src&&!c.off&&!TRK.hide[c.track]&&!TRK.lock[c.track]&&t>=c.start&&t<c.start+c.dur}
  function render(){
    const pc=PEN?clips.find(x=>x.id===PEN.id):null,c=PEN?pc:sel();
    let ctx=null;
    if(PEN){if(pc&&!playing&&!exporting&&!src)ctx=ctxOf(pc)}
    else if(c&&c.mk&&visible(c))ctx=ctxOf(c);
    bar.style.display=PEN?'flex':'none';
    window.__pen=PEN;
    if(!ctx){if(mz.style.display!=='none'){mz.style.display='none';mzKey=''}return}
    const {b,r,k}=ctx,sr=$('#stage').getBoundingClientRect();
    MKT=t;const m=c.mk?mkp(c):null;
    const key=JSON.stringify([c.id,PEN&&[PEN.pts,PEN.cur],c.mk,c.mpts,c.msm,m,b.x|0,b.y|0,b.w|0,b.h|0,b.r,r.width|0,r.left|0,r.top|0,sr.left|0,sr.top|0]);
    mz.style.cssText=`display:block;left:${r.left-sr.left}px;top:${r.top-sr.top}px;width:${r.width}px;height:${r.height}px;--sw:${(2/k).toFixed(2)}`;
    mz.setAttribute('viewBox',`0 0 ${W} ${H}`);mz.classList.toggle('draw',!!PEN);
    if(key===mzKey)return;mzKey=key;
    const sw=2/k,hs=9/k;let h=`<g transform="translate(${b.x} ${b.y}) rotate(${b.r})">`;
    if(PEN){
      const pts=PEN.pts.map(p=>[p[0]*b.w/2,p[1]*b.h/2]);
      if(PEN.cur&&PEN.pts.length)pts.push([PEN.cur[0]*b.w/2,PEN.cur[1]*b.h/2]);
      if(PEN.rect&&pts.length===2){const x=Math.min(pts[0][0],pts[1][0]),y=Math.min(pts[0][1],pts[1][1]);h+=`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.abs(pts[1][0]-pts[0][0]).toFixed(1)}" height="${Math.abs(pts[1][1]-pts[0][1]).toFixed(1)}" fill="rgba(94,230,196,.12)" stroke="#5EE6C4" stroke-width="${sw}"/>`}
      else if(pts.length>1)h+=`<polyline points="${pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')}" fill="rgba(94,230,196,.1)" stroke="#5EE6C4" stroke-width="${sw}"/>`;
      if(!PEN.rect)PEN.pts.forEach((p,i)=>{h+=`<circle cx="${(p[0]*b.w/2).toFixed(1)}" cy="${(p[1]*b.h/2).toFixed(1)}" r="${(i?3.5:7)/k}" fill="${i?'#5EE6C4':'#A98BF2'}" stroke="#0f1722" stroke-width="${sw}"/>`});
    }else{
      const bw=b.w,bh=b.h,mw=m.w/100*bw,mh=m.h/100*bh,mcx=m.x/100*bw,mcy=m.y/100*bh;
      let d='';try{d=recPath(c,bw,bh)}catch(e){}
      h+=`<path class="mo" d="${d}"/><g transform="translate(${mcx.toFixed(1)} ${mcy.toFixed(1)}) rotate(${m.r})">`;
      const lin=c.mk==='linear',mir=c.mk==='mirror',hh=lin?0:mh;
      const sq=(x,y,id,cur)=>`<rect class="mh" data-h="${id}" x="${(x-hs/2).toFixed(1)}" y="${(y-hs/2).toFixed(1)}" width="${hs.toFixed(1)}" height="${hs.toFixed(1)}" style="cursor:${cur}"/>`;
      if(!lin&&!mir){
        h+=`<rect class="mb" x="${-mw/2}" y="${-mh/2}" width="${mw}" height="${mh}"/>`;
        h+=sq(-mw/2,-mh/2,'nw','nwse-resize')+sq(mw/2,-mh/2,'ne','nesw-resize')+sq(-mw/2,mh/2,'sw','nesw-resize')+sq(mw/2,mh/2,'se','nwse-resize');
        h+=sq(0,-mh/2,'n','ns-resize')+sq(0,mh/2,'s','ns-resize')+sq(-mw/2,0,'w','ew-resize')+sq(mw/2,0,'e','ew-resize');
      }else if(mir){
        h+=`<line class="mb" x1="${-bw}" x2="${bw}" y1="${-mh/2}" y2="${-mh/2}"/><line class="mb" x1="${-bw}" x2="${bw}" y1="${mh/2}" y2="${mh/2}"/>`;
        h+=sq(0,-mh/2,'n','ns-resize')+sq(0,mh/2,'s','ns-resize');
      }
      const ky=-(hh/2)-26/k;
      h+=`<line class="ml" x1="0" y1="${-hh/2}" x2="0" y2="${ky}"/><circle class="mh" data-h="rot" cx="0" cy="${ky}" r="${5.5/k}" style="cursor:grab"/>`;
      if(c.mk==='pen'&&c.mpts){
        const P=c.mpts.map(p=>[p[0]*mw/2,p[1]*mh/2]),n=P.length;
        P.forEach((p,i)=>{const q=P[(i+1)%n];h+=`<circle class="mm" data-h="m${i}" cx="${((p[0]+q[0])/2).toFixed(1)}" cy="${((p[1]+q[1])/2).toFixed(1)}" r="${3.5/k}"/>`});
        P.forEach((p,i)=>{h+=`<circle class="mp" data-h="p${i}" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${5/k}"/>`});
      }
      h+=`<circle class="mp" data-h="move" cx="0" cy="0" r="${6/k}" style="cursor:move"/></g>`;
    }
    mz.innerHTML=h+'</g>';
  }
  /* ---- arrastar os controles da máscara ---- */
  mz.addEventListener('pointerdown',e=>{
    if(PEN){penDown(e);return}
    const hd=e.target.dataset&&e.target.dataset.h;if(!hd)return;
    const c=sel();if(!c||!c.mk)return;const ctx=ctxOf(c);if(!ctx)return;
    e.preventDefault();e.stopPropagation();snap();
    MKT=t;const m=mkp(c),lc=toLocal(e,ctx);
    DR={hd,c,m0:m,off:[lc[0]-m.x/100*ctx.b.w,lc[1]-m.y/100*ctx.b.h]};
    if(hd[0]==='m'&&/^m\d+$/.test(hd)){ // criar um ponto novo no meio do segmento
      const i=+hd.slice(1),P=c.mpts,q=P[i],n=P[(i+1)%P.length];P.splice(i+1,0,[(q[0]+n[0])/2,(q[1]+n[1])/2]);DR.hd='p'+(i+1);mzKey='';
    }
    try{mz.setPointerCapture(e.pointerId)}catch(_){}
  });
  mz.addEventListener('pointermove',e=>{
    if(PEN){penMove(e);return}
    if(!DR)return;const {hd,c,m0,off}=DR,ctx=ctxOf(c);if(!ctx)return;
    const {b}=ctx,lc=toLocal(e,ctx),mcx=m0.x/100*b.w,mcy=m0.y/100*b.h;
    const dx=lc[0]-mcx,dy=lc[1]-mcy,a=-rad(m0.r),lx=dx*Math.cos(a)-dy*Math.sin(a),ly=dx*Math.sin(a)+dy*Math.cos(a);
    const mx=c.mk==='pen'?300:200;
    if(hd==='move'){mkSet(c,'mx',clamp(+((lc[0]-off[0])/b.w*100).toFixed(1),-100,100));mkSet(c,'my',clamp(+((lc[1]-off[1])/b.h*100).toFixed(1),-100,100))}
    else if(hd==='rot'){let ang=Math.atan2(dy,dx)*180/Math.PI+90;ang=((ang+540)%360)-180;if(e.shiftKey)ang=Math.round(ang/15)*15;else if(Math.abs(ang)<2)ang=0;mkSet(c,'mrot',Math.round(ang))}
    else if(/^p\d+$/.test(hd)){const i=+hd.slice(1),mw=m0.w/100*b.w,mh=m0.h/100*b.h;c.mpts[i]=[+(lx/(mw/2)).toFixed(4),+(ly/(mh/2)).toFixed(4)];markDirty()}
    else{
      if(/e|w/.test(hd))mkSet(c,'mw',clamp(Math.round(Math.abs(lx)*2/b.w*100),2,mx));
      if(/n|s/.test(hd))mkSet(c,'mh',clamp(Math.round(Math.abs(ly)*2/b.h*100),2,mx));
    }
  });
  mz.addEventListener('pointerup',e=>{if(PEN){penUp(e);return}if(DR){DR=null;refresh()}});
  mz.addEventListener('dblclick',e=>{
    if(PEN){penFinish();return}
    const hd=e.target.dataset&&e.target.dataset.h,c=sel();
    if(c&&c.mk==='pen'&&/^p\d+$/.test(hd||'')&&c.mpts.length>3){snap();c.mpts.splice(+hd.slice(1),1);markDirty();mzKey='';refresh()}
  });
  /* ---- caneta: desenhar a máscara ---- */
  /* Shift: linha reta em múltiplos de 45° a partir do último ponto (ou quadrado, no retângulo) */
  function pcon(p,ctx){
    const l=PEN.pts[PEN.pts.length-1];if(!l)return p;
    const hx=ctx.b.w/2,hy=ctx.b.h/2,dx=(p[0]-l[0])*hx,dy=(p[1]-l[1])*hy,len=Math.hypot(dx,dy),a=Math.round(Math.atan2(dy,dx)/(Math.PI/4))*(Math.PI/4);
    return[+(l[0]+Math.cos(a)*len/hx).toFixed(4),+(l[1]+Math.sin(a)*len/hy).toFixed(4)];
  }
  function psq(p0,p,ctx){
    const hx=ctx.b.w/2,hy=ctx.b.h/2,dx=(p[0]-p0[0])*hx,dy=(p[1]-p0[1])*hy,m=Math.max(Math.abs(dx),Math.abs(dy));
    return[+(p0[0]+Math.sign(dx||1)*m/hx).toFixed(4),+(p0[1]+Math.sign(dy||1)*m/hy).toFixed(4)];
  }
  function penLocal(e,ctx){const l=toLocal(e,ctx);return[+(l[0]/(ctx.b.w/2)).toFixed(4),+(l[1]/(ctx.b.h/2)).toFixed(4)]}
  function penStart(c,purpose,mode){
    const trk=purpose==='track';
    if(!c||!(c.type==='video'||(!trk&&c.type==='image'))){toast(trk?'Selecione um clipe de vídeo':'Selecione um clipe de vídeo ou imagem');return}
    if(t<c.start||t>=c.start+c.dur)seek(c.start+0.01);
    PEN={id:c.id,pts:[],cur:null,down:false,free:false,purpose:trk?'track':'mask',rect:trk&&mode==='rect'};mzKey='';
    bar.firstChild.textContent=PEN.rect?'▭ Arraste um retângulo em volta do objeto (Shift = quadrado) · Esc cancela':trk?'✎ Desenhe em volta do objeto (arraste ou clique) · Shift = linha reta · Enter conclui · Esc cancela':'✎ Caneta: arraste para desenhar ou clique para marcar pontos · Shift = linha reta · Enter conclui · Esc cancela';
    bar.querySelector('[data-pb="ok"]').style.display=PEN.rect?'none':'';
    render();
  }
  window.zlTrackMark=(c,mode)=>penStart(c,'track',mode);
  function trackFinish(){
    const c=clips.find(x=>x.id===PEN.id),P=PEN.pts,rect=PEN.rect;
    if(!rect&&P.length<3){toast('Marque ao menos 3 pontos em volta do objeto');return}
    const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),u0=0.5+Math.min(...xs)/2,u1=0.5+Math.max(...xs)/2,v0=0.5+Math.min(...ys)/2,v1=0.5+Math.max(...ys)/2;
    PEN=null;mzKey='';window.__pen=null;TRK_MARK=false;
    if(u1-u0<0.02||v1-v0<0.02){setTrkSt('A marcação ficou muito pequena; tente de novo.');renderInsp();return}
    TRK_BOX={clip:c.id,t,u0:clamp(u0,0,1),v0:clamp(v0,0,1),u1:clamp(u1,0,1),v1:clamp(v1,0,1)};TRK_RES=null;
    setTrkSt('Objeto marcado. Deixe o cursor no início do trecho e clique em Rastrear.');renderInsp();
  }
  function penDown(e){
    const c=clips.find(x=>x.id===PEN.id),ctx=c&&ctxOf(c);if(!ctx)return;
    e.preventDefault();e.stopPropagation();try{mz.setPointerCapture(e.pointerId)}catch(_){}
    const p=penLocal(e,ctx),f=PEN.pts[0];
    if(PEN.rect){PEN.pts=[p,p];PEN.down=true;mzKey='';return}
    if(f&&PEN.pts.length>=3&&Math.hypot((p[0]-f[0])*ctx.b.w/2,(p[1]-f[1])*ctx.b.h/2)*ctx.k<12){penFinish();return}
    PEN.pts.push(e.shiftKey?pcon(p,ctx):p);PEN.cur=null;PEN.down=true;PEN.moved=false;mzKey='';
  }
  function penMove(e){
    const c=clips.find(x=>x.id===PEN.id),ctx=c&&ctxOf(c);if(!ctx)return;
    const p=penLocal(e,ctx);
    if(PEN.rect){if(PEN.down)PEN.pts[1]=e.shiftKey?psq(PEN.pts[0],p,ctx):p;return}
    if(e.shiftKey&&PEN.pts.length){PEN.cur=pcon(p,ctx);return}
    if(PEN.down){
      const l=PEN.pts[PEN.pts.length-1];
      if(Math.hypot((p[0]-l[0])*ctx.b.w/2,(p[1]-l[1])*ctx.b.h/2)*ctx.k>8){PEN.pts.push(p);PEN.free=true;PEN.moved=true}
      PEN.cur=null;
    }else PEN.cur=p;
  }
  function penUp(e){
    if(!PEN)return;PEN.down=false;
    if(PEN.rect){if(PEN.pts.length===2)trackFinish();return}
    const c=clips.find(x=>x.id===PEN.id),ctx=c&&ctxOf(c);if(!ctx||!PEN.moved||PEN.pts.length<8)return;
    const f=PEN.pts[0],l=PEN.pts[PEN.pts.length-1];
    if(Math.hypot((l[0]-f[0])*ctx.b.w/2,(l[1]-f[1])*ctx.b.h/2)*ctx.k<14)penFinish(); // traço fechou o desenho
  }
  function rdp(p,eps){
    if(p.length<3)return p;let dm=0,ix=0;const a=p[0],b=p[p.length-1],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1e-9;
    for(let i=1;i<p.length-1;i++){const d=Math.abs(dy*p[i][0]-dx*p[i][1]+b[0]*a[1]-b[1]*a[0])/L;if(d>dm){dm=d;ix=i}}
    if(dm>eps)return rdp(p.slice(0,ix+1),eps).slice(0,-1).concat(rdp(p.slice(ix),eps));
    return[a,b];
  }
  function penFinish(){
    if(!PEN)return;if(PEN.purpose==='track'){trackFinish();return}const c=clips.find(x=>x.id===PEN.id);let pts=PEN.pts.slice();
    if(pts.length>1&&Math.hypot(pts[pts.length-1][0]-pts[pts.length-2][0],pts[pts.length-1][1]-pts[pts.length-2][1])<0.002)pts.pop();
    if(pts.length<3){toast('Marque ao menos 3 pontos para fechar a máscara');return}
    if(PEN.free)pts=rdp(pts,0.006);
    snap();c.mk='pen';c.mpts=pts;c.msm=!!PEN.free;c.mx=0;c.my=0;c.mw=100;c.mh=100;c.mrot=0;
    if(c.kf){for(const k of MKKEYS)delete c.kf[k];if(!Object.keys(c.kf).length)c.kf=null}
    PEN=null;mzKey='';markDirty();refresh();
  }
  function penCancel(){const tr=PEN&&PEN.purpose==='track';PEN=null;mzKey='';window.__pen=null;render();if(tr){TRK_MARK=false;renderInsp()}}
  bar.addEventListener('click',e=>{const b=e.target.closest('[data-pb]');if(!b)return;if(b.dataset.pb==='ok')penFinish();else penCancel()});
  addEventListener('keydown',e=>{
    if(!PEN)return;
    if(e.key==='Enter'){e.preventDefault();e.stopImmediatePropagation();penFinish()}
    else if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();penCancel()}
    else if(e.key==='Backspace'&&!/INPUT|TEXTAREA/.test((e.target||{}).tagName||'')){e.preventDefault();e.stopImmediatePropagation();PEN.pts.pop();mzKey=''}
  },true);
  /* ---- painel: botões e seleção da forma ---- */
  const ib=$('#ibody');
  ib.addEventListener('change',e=>{
    const el=e.target;if(!(el.matches&&el.matches('select[data-k="mk"]'))||el.value!=='pen')return;
    const c=sel();if(!c||(c.mpts&&c.mpts.length>=3))return;
    e.stopImmediatePropagation();el.value=c.mk||'';penStart(c);
  },true);
  ib.addEventListener('click',e=>{
    const c=sel();if(!c)return;
    if(e.target.closest('[data-pen]')){penStart(c);return}
    const k=e.target.closest('[data-mkkf]');if(!k)return;
    snap();MKT=t;
    if(k.dataset.mkkf==='add'){
      const m=mkp(c),lt=clamp(t-c.start,0,c.dur),cur={mx:m.x,my:m.y,mw:m.w,mh:m.h,mrot:m.r,mf:m.f};
      for(const q of MKKEYS){if(!(c.kf&&c.kf[q]&&c.kf[q].length))kfSet(c,q,0,cur[q]);kfSet(c,q,lt,cur[q])}
      toast('Keyframe da máscara adicionado. Mude a máscara em outro ponto do clipe para animar.');
    }else if(c.kf){
      MKT=t;const m=mkp(c),cur={mx:m.x,my:m.y,mw:m.w,mh:m.h,mrot:m.r,mf:m.f};
      for(const q of MKKEYS){if(c.kf[q]){c[q]=cur[q];delete c.kf[q]}}
      if(!Object.keys(c.kf).length)c.kf=null;
    }
    lastKfKey='';mzKey='';markDirty();refresh();
  });
  setInterval(render,60);
})();

/* =================== zoom do reprodutor, linhas-guia (snap) e alças nas laterais =================== */
(function(){
  const st=document.createElement('style');
  st.textContent=`#stage{position:relative;overflow:hidden}
#pvz{display:inline-flex;align-items:center;gap:3px;margin-left:8px}
#pvz button{background:var(--panel3);border:1px solid var(--line);color:var(--tx);border-radius:5px;height:22px;min-width:24px;padding:0 7px;cursor:pointer;font-size:12px;line-height:1}
#pvz button:hover{border-color:var(--ac)}#pvz #pvVal{min-width:58px;font-size:11px}#selRatio{width:76px}#player .ph{flex-wrap:wrap;row-gap:4px}#pvz{display:inline-flex;align-items:center;gap:5px;white-space:nowrap}#pvz #pvRange{width:70px;accent-color:var(--ac);margin:0}
.gz-h[data-h=n]{left:50%;top:0;cursor:ns-resize}.gz-h[data-h=s]{left:50%;top:100%;cursor:ns-resize}
.gz-h[data-h=w]{left:0;top:50%;cursor:ew-resize}.gz-h[data-h=e]{left:100%;top:50%;cursor:ew-resize}
.sg{position:absolute;background:#F3B95F;pointer-events:none;z-index:9;display:none;box-shadow:0 0 6px #F3B95F99}.sg.v{width:1px}.sg.h{height:1px}`;
  document.head.appendChild(st);
  const stage=$('#stage'),ph=document.querySelector('#player .ph');
  const box=document.createElement('span');box.id='pvz';
  box.innerHTML='<span>Zoom</span><input id="pvRange" type="range" min="-200" max="200" value="0" title="Ampliar ou reduzir o reprodutor (Ctrl + roda do mouse)"><button id="pvVal" title="Voltar para Ajustar">Ajustar</button>';
  box.insertAdjacentHTML('beforeend','<button id="pvM" title="Reduzir o reprodutor">−</button><button id="pvP" title="Ampliar o reprodutor">+</button>');box.insertBefore(box.querySelector('#pvM'),box.querySelector('#pvVal'));
  ph.appendChild(box);
  let Z=1,OX=0,OY=0;
  function layout(){
    $('#pvVal').textContent=document.body.classList.contains('vert')?Math.round(Z*100)+'%':Z===1?'Ajustar':Math.round(Z*100)+'% ↺';
    $('#pvRange').value=Math.round(Math.log2(Z)*100);
    const cs=getComputedStyle(stage),aw=stage.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight),ah=stage.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
    const fit=Math.min(aw/cv.width,ah/cv.height);
    cv.style.cssText=`max-width:none;max-height:none;flex:none;width:${cv.width*fit*Z}px;height:${cv.height*fit*Z}px;transform:translate(${OX}px,${OY}px)`;
  }
  function setZ(z,mx,my){
    z=clamp(+z.toFixed(3),0.25,4);if(Math.abs(z-1)<0.04)z=1;
    if(mx!=null){
      const sr=stage.getBoundingClientRect(),cxc=sr.left+sr.width/2+OX,cyc=sr.top+sr.height/2+OY,f=1-z/Z;
      OX+=(mx-cxc)*f;OY+=(my-cyc)*f;
    }
    Z=z;if(Z===1){OX=0;OY=0}layout();
  }
  window.PV={zoom:(z,x,y)=>setZ(z,x,y),get z(){return Z},pan:(dx,dy)=>{OX+=dx;OY+=dy;layout()},fit:()=>{OX=OY=0;setZ(1)}};
  $('#pvRange').oninput=e=>setZ(Math.pow(2,e.target.value/100));
  $('#pvVal').onclick=()=>{OX=OY=0;setZ(1)};
  $('#pvM').onclick=()=>setZ(Z/1.15);$('#pvP').onclick=()=>setZ(Z*1.15);
  new MutationObserver(layout).observe(document.body,{attributes:true,attributeFilter:['class']});
  stage.addEventListener('wheel',e=>{if(!e.ctrlKey)return;e.preventDefault();setZ(Z*(e.deltaY<0?1.12:1/1.12),e.clientX,e.clientY)},{passive:false});
  let pan=null;
  stage.addEventListener('pointerdown',e=>{
    if(e.button!==1)return;e.preventDefault();pan={x:e.clientX,y:e.clientY,ox:OX,oy:OY};try{stage.setPointerCapture(e.pointerId)}catch(_){}
  });
  stage.addEventListener('pointermove',e=>{if(!pan)return;OX=pan.ox+e.clientX-pan.x;OY=pan.oy+e.clientY-pan.y;layout()});
  stage.addEventListener('pointerup',()=>{pan=null});
  new ResizeObserver(layout).observe(stage);
  new MutationObserver(layout).observe(cv,{attributes:true,attributeFilter:['width','height']});
  // linhas-guia do snap
  const gv=document.createElement('div'),gh=document.createElement('div');gv.className='sg v';gh.className='sg h';stage.appendChild(gv);stage.appendChild(gh);
  window.showGuides=function(gx,gy){
    const r=cv.getBoundingClientRect(),sr=stage.getBoundingClientRect(),k=r.width/W;
    if(gx==null)gv.style.display='none';else{gv.style.cssText=`display:block;left:${r.left-sr.left+gx*k}px;top:${r.top-sr.top-6}px;height:${r.height+12}px`}
    if(gy==null)gh.style.display='none';else{gh.style.cssText=`display:block;top:${r.top-sr.top+gy*k}px;left:${r.left-sr.left-6}px;width:${r.width+12}px`}
  };
  // alças nas laterais do clipe
  for(const h of ['n','s','e','w']){const i=document.createElement('i');i.className='gz-h';i.dataset.h=h;gz.appendChild(i)}
})();

/* =================== painéis do inspetor: visual mais profissional =================== */
(function(){
  const st=document.createElement('style');
  st.textContent=`
#ibody{padding:12px 12px 18px}
#ibody .sec{display:flex;align-items:center;gap:8px;margin:18px -2px 10px;padding:7px 10px;border:0;border-radius:8px;background:var(--panel2);color:var(--tx);font-size:11px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;position:relative}
#ibody .sec::before{content:"";width:3px;height:13px;border-radius:2px;background:linear-gradient(180deg,var(--ac),var(--vio))}
#ibody .sec:first-child,#ibody .itabs+.sec{margin-top:4px}
#ibody .f{margin-bottom:11px}
#ibody .f label{margin-bottom:5px;font-size:11.5px;color:var(--mut);gap:8px}
#ibody .f label>span:first-child:not([data-v]):not(.kfw){flex:1}
#ibody [data-v]{background:var(--panel3);border:1px solid var(--line);border-radius:6px;padding:1px 8px;min-width:46px;text-align:center;color:var(--tx);font-size:11px;font-variant-numeric:tabular-nums;cursor:text;outline:0}
#ibody [data-v]:hover{border-color:var(--ac)}#ibody [data-v][contenteditable=true]{border-color:var(--ac);box-shadow:0 0 0 2px color-mix(in srgb,var(--ac) 20%,transparent);background:var(--deep)}
#ibody input[type=range]{-webkit-appearance:none;appearance:none;height:16px;background:transparent;accent-color:var(--ac);cursor:pointer;margin:0}
#ibody input[type=range]::-webkit-slider-runnable-track{height:4px;border-radius:3px;background:linear-gradient(to right,var(--ac) var(--p,0%),var(--panel3) var(--p,0%))}
#ibody input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:13px;height:13px;margin-top:-4.5px;border-radius:50%;background:#fff;border:2px solid var(--ac);box-shadow:0 1px 4px #0006}
#ibody input[type=range]:hover::-webkit-slider-thumb{box-shadow:0 0 0 4px color-mix(in srgb,var(--ac) 20%,transparent)}
#ibody select,#ibody input[type=text],#ibody input[type=number],#ibody textarea{border-radius:7px;padding:6px 8px;background:var(--panel2);border:1px solid var(--line);transition:border-color .12s}
#ibody select:focus,#ibody input:focus,#ibody textarea:focus{border-color:var(--ac);outline:0}
#ibody input[type=color]{height:30px;border-radius:7px;cursor:pointer}
#ibody input[type=checkbox]{-webkit-appearance:none;appearance:none;width:32px;height:18px;border-radius:9px;background:var(--panel3);border:1px solid var(--line);position:relative;cursor:pointer;flex:none;transition:background .15s}
#ibody input[type=checkbox]::after{content:"";position:absolute;left:2px;top:2px;width:12px;height:12px;border-radius:50%;background:#fff;transition:transform .15s}
#ibody input[type=checkbox]:checked{background:linear-gradient(135deg,var(--vio),var(--ac));border-color:transparent}
#ibody input[type=checkbox]:checked::after{transform:translateX(14px)}
.itabs{background:var(--panel2);border:0!important;border-radius:9px;padding:3px;gap:2px!important;margin:0 0 12px!important}
.itabs button{flex:1 1 auto;min-width:0;border:0!important;border-radius:7px!important;padding:6px 3px!important;font-size:11px}
.itabs button.on{background:var(--panel3);color:var(--tx)!important;box-shadow:0 1px 3px #0005}
#ibody .hint{line-height:1.45;padding:2px 2px 6px}
#ibody .kfb{font-size:12px}
.mkbtns button{border-radius:7px!important;padding:7px 9px!important}`;
  document.head.appendChild(st);
  const ib=$('#ibody');
  const paint=()=>{for(const r of ib.querySelectorAll('input[type=range]')){
    const mn=+r.min||0,mx=+r.max||100,p=mx>mn?((+r.value-mn)/(mx-mn)*100):0,s=p.toFixed(1)+'%';
    if(r.__p!==s){r.__p=s;r.style.setProperty('--p',s)}}};
  setInterval(paint,100);ib.addEventListener('input',paint,true);
  // valor numérico editável: clique no número, digite e tecle Enter
  ib.addEventListener('click',e=>{
    const sp=e.target.closest&&e.target.closest('[data-v]');if(!sp||!ib.contains(sp)||sp.isContentEditable)return;
    e.stopPropagation();sp.__old=sp.textContent;sp.contentEditable='true';sp.focus();
    const rg=document.createRange();rg.selectNodeContents(sp);const sl=getSelection();sl.removeAllRanges();sl.addRange(rg);
  },true);
  const done=(sp,ok)=>{
    if(!sp.isContentEditable)return;sp.contentEditable='false';
    if(!ok){sp.textContent=sp.__old;return}
    const k=sp.dataset.v,inp=ib.querySelector(`input[type=range][data-k="${k}"]`),v=parseFloat(sp.textContent.replace(',','.'));
    if(!inp||!Number.isFinite(v)){sp.textContent=sp.__old;return}
    const nv=Math.min(+inp.max,Math.max(+inp.min,v));inp.value=nv;inp.dispatchEvent(new Event('input',{bubbles:true}));
  };
  ib.addEventListener('keydown',e=>{const sp=e.target.closest&&e.target.closest('[data-v]');if(!sp||!sp.isContentEditable)return;
    if(e.key==='Enter'){e.preventDefault();e.stopPropagation();done(sp,true);sp.blur()}
    else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();done(sp,false);sp.blur()}
    else e.stopPropagation()},true);
  ib.addEventListener('focusout',e=>{const sp=e.target.closest&&e.target.closest('[data-v]');if(sp)done(sp,true)});
})();
(function(){const st=document.createElement('style');st.textContent='#ibody .steps{margin:0 0 8px;padding:0 0 0 22px;color:var(--mut);font-size:11.5px;line-height:1.6}#ibody .steps li.ok{color:var(--mint)}#ibody .steps li.ok::marker{content:"✓ "}';document.head.appendChild(st)})();

/* =================== áudio: normalização medida, intensidades e pré-escuta =================== */
(function(){
  const LC=new Map(),PEND=new Map();let seq=0,AUD=null,AUDREQ='',audId=0;
  const key=c=>{const m=media.get(c.media);return m&&m.path?m.path+'|'+(+c.in).toFixed(2)+'|'+(c.dur*c.speed).toFixed(2):''};
  function req(c){
    const k=key(c);if(!k)return null;if(PEND.has(k))return PEND.get(k);if(LC.has(k)||typeof HOST==='undefined'||!HOST)return null;
    const m=media.get(c.media),id='ld'+(++seq),q={id};q.promise=new Promise(r=>{q.res=r});PEND.set(k,q);
    HOST.postMessage({type:'audio-loud',id,path:m.path,start:c.in,dur:c.dur*c.speed});return q;
  }
  function normDb(c,L){const amt=(c.anormAmt==null?100:c.anormAmt)/100;let g=clamp(-16-L.i,-24,24);g=Math.min(g,-1.5-L.tp);return +(g*amt).toFixed(2)}
  /* ganho linear da normalização (prévia): o mesmo valor em dB vai para a exportação */
  window.normLin=c=>{if(!c.anorm)return 1;const L=LC.get(key(c));if(!L){req(c);return 1}return L.bad?1:Math.pow(10,normDb(c,L)/20)};
  window.normDbFor=async c=>{
    const k=key(c);if(!k)return null;
    if(!LC.has(k)){const q=req(c);if(!q)return null;await Promise.race([q.promise,new Promise(r=>setTimeout(r,120000))])}
    const L=LC.get(k);return L&&!L.bad?normDb(c,L):null;
  };
  function info(){
    const el=document.getElementById('normInfo'),c=sel();if(!el||!c||!c.anorm)return;
    const L=LC.get(key(c));
    el.textContent=!L?'Medindo o volume do trecho…':L.bad?'Não foi possível medir o volume deste trecho (sem áudio ou silêncio).':`Volume medido: ${L.i.toFixed(1)} LUFS · ajuste de ${normDb(c,L)>=0?'+':''}${normDb(c,L)} dB (alvo −16 LUFS). Você já ouve esse ajuste ao tocar.`;
    if(!L)req(c);
  }
  setInterval(info,400);
  const setSt=s=>{const e=document.getElementById('audSt');if(e)e.textContent=s};
  function stopAud(){if(AUD){try{AUD.pause()}catch(_){}AUD=null}}
  async function audition(c,fx){
    const m=media.get(c.media);if(!m||!m.path){toast('Mídia indisponível');return}
    if(playing)stop();stopAud();
    const lt=clamp(t-c.start,0,Math.max(0,c.dur-0.1)),s0=Math.max(0,lt-1),dur=Math.min(8,c.dur-s0)*c.speed;
    const o={type:'audio-audition',id:'au'+(++audId),path:m.path,start:c.in+s0*c.speed,dur,fx,voiso:!!c.voiso,voisoAmt:(c.voisoAmt==null?100:c.voisoAmt)/100,ans:!!c.ans,ansAmt:(c.ansAmt==null?50:c.ansAmt)/100,anorm:!!c.anorm};
    if(fx&&c.anorm){const nd=await normDbFor(c);if(nd!=null)o.anormDb=nd}
    AUDREQ=o.id;setSt(fx?'Gerando a pré-escuta com os efeitos…':'Gerando o trecho original…');HOST.postMessage(o);
  }
  const _oh=onHost;
  onHost=function(m){
    if(m&&m.type==='audio-loud-result'){
      for(const [k,q] of PEND)if(q.id===m.id){LC.set(k,m.ok?{i:m.i,tp:m.tp}:{bad:true});PEND.delete(k);q.res();break}
      info();return;
    }
    if(m&&m.type==='audio-audition-result'){
      if(m.id!==AUDREQ)return;
      if(!m.ok){setSt(m.error||'Falha na pré-escuta.');return}
      stopAud();AUD=new Audio(m.url);AUD.onended=()=>{setSt('Pronto. Ajuste a intensidade e ouça de novo.');AUD=null};
      AUD.play().then(()=>setSt('Tocando 8 s a partir do cursor…')).catch(e=>setSt('Não foi possível tocar: '+e.message));return;
    }
    return _oh.apply(this,arguments);
  };
  $('#ibody').addEventListener('click',e=>{
    const b=e.target.closest('[data-aud]');if(!b)return;const c=sel();if(!c)return;
    if(b.dataset.aud==='stop'){stopAud();setSt('Parado.')}else audition(c,b.dataset.aud==='fx');
  });
})();

/* =================== transporte, contador e área de trabalho (I / O) =================== */
function tcf(s){
  s=Math.max(0,+s||0);const fr=Math.max(1,Math.round(FPS||30)),n=Math.floor(s*fr+1e-6);
  const ff=n%fr,tot=Math.floor(n/fr),sc=tot%60,mi=Math.floor(tot/60)%60,h=Math.floor(tot/3600),p2=x=>String(x).padStart(2,'0');
  return p2(h)+':'+p2(mi)+':'+p2(sc)+':'+p2(ff);
}
(function(){
  const ic=(id,svg)=>{const b=document.getElementById(id);if(b)b.innerHTML=svg};
  ic('bBack',IC('<path d="M11 6v12l-8-6z" fill="currentColor"/><path d="M21 6v12l-8-6z" fill="currentColor"/>'));
  ic('bFwd',IC('<path d="M13 6v12l8-6z" fill="currentColor"/><path d="M3 6v12l8-6z" fill="currentColor"/>'));
  ic('bPrevF',IC('<path d="M15 6v12l-9-6z"/><path d="M19 6v12"/>'));
  ic('bNextF',IC('<path d="M9 6v12l9-6z"/><path d="M5 6v12"/>'));
  ic('bLoop',IC('<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 013-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 01-3 3H3"/>'));
  const st=document.createElement('style');
  st.textContent='#tpc .ico{padding:5px 7px}#tpc .ico.on#bLoop,#bLoop.on{color:var(--ac);background:var(--panel3)}'+
   '#rngTop{position:sticky;top:0;height:0;width:0;z-index:7}#rng{position:absolute;top:0;height:24px;display:none;pointer-events:none;background:color-mix(in srgb,var(--ac) 30%,transparent);border-left:2px solid var(--ac);border-right:2px solid var(--ac);box-sizing:border-box}'+
   '#rng .rh{position:absolute;top:0;width:9px;height:24px;pointer-events:auto;cursor:ew-resize}#rng .rh.l{left:-5px}#rng .rh.r{right:-5px}'+
   '#rng .rx{position:absolute;top:3px;right:6px;width:16px;height:16px;line-height:15px;text-align:center;font-size:11px;border-radius:4px;background:var(--panel);color:var(--tx);pointer-events:auto;cursor:pointer;opacity:.85}#rng .rx:hover{background:var(--ac2);color:#fff}'+
   '#rngTint{position:absolute;top:24px;bottom:0;display:none;pointer-events:none;background:color-mix(in srgb,var(--ac) 9%,transparent);border-left:1px dashed var(--ac);border-right:1px dashed var(--ac);z-index:3}'+
   '#phGrab{position:absolute;top:0;width:18px;height:24px;margin-left:-9px;cursor:ew-resize;z-index:9}';
  document.head.appendChild(st);

  /* ---- botões de transporte ---- */
  const dt=e=>e.shiftKey?5:(e.ctrlKey||e.metaKey)?10:1;
  const jump=d=>{
    if(src){const el=src.el,m=el.duration||0;el.currentTime=clamp((el.currentTime||0)+d,0,m);return}
    seek(t+d);
  };
  window.jumpT=jump;
  $('#bBack').onclick=e=>jump(-dt(e));
  $('#bFwd').onclick=e=>jump(dt(e));
  $('#bPrevF').onclick=()=>jump(-1/FPS);
  $('#bNextF').onclick=()=>jump(1/FPS);
  window.LOOP_ON=false;
  function setLoop(v){window.LOOP_ON=v;$('#bLoop').classList.toggle('on',v);
    toast(v?(window.RANGE?'Repetição ligada: só o trecho marcado':'Repetição ligada: projeto inteiro (marque um trecho com I e O)'):'Repetição desligada')}
  $('#bLoop').onclick=()=>setLoop(!window.LOOP_ON);

  /* ---- área de trabalho ---- */
  window.RANGE=null;
  const fq=x=>Math.round(x*FPS)/FPS;
  const tli=$('#tli');
  const top=document.createElement('div');top.id='rngTop';
  top.innerHTML='<div id="rng"><i class="rh l"></i><i class="rh r"></i><b class="rx" title="Limpar a marcação (Ctrl+Shift+X)">✕</b></div>';
  tli.insertBefore(top,tli.firstChild);
  const tint=document.createElement('div');tint.id='rngTint';tli.appendChild(tint);
  const grab=document.createElement('div');grab.id='phGrab';grab.title='Arraste para mover a agulha';tli.appendChild(grab);
  const rng=top.firstChild;
  function setRange(a,b){
    const T=Math.max(0,total());a=clamp(fq(a),0,T);b=clamp(fq(b),0,T);if(b<a){const x=a;a=b;b=x}
    window.RANGE=(b-a<1/FPS)?null:{a,b};render();
    if(typeof markDirty==='function')markDirty();
  }
  window.setRange=setRange;
  function clearRange(){window.RANGE=null;render();$('#bLoop').title=$('#bLoop').title}
  window.clearRange=clearRange;
  function render(){
    const R=window.RANGE;
    if(!R){rng.style.display='none';tint.style.display='none';return}
    const l=R.a*pps,w=Math.max(2,(R.b-R.a)*pps);
    rng.style.display='block';rng.style.left=l+'px';rng.style.width=w+'px';
    tint.style.display='block';tint.style.left=l+'px';tint.style.width=w+'px';
    rng.querySelector('.rx').style.display=w>46?'block':'none';
    rng.title='Trecho marcado: '+tcf(R.a)+' → '+tcf(R.b)+' ('+tcf(R.b-R.a)+')';
  }
  setInterval(()=>{render();grab.style.left=(t*pps)+'px'},60);
  const tx=ev=>(ev.clientX-tli.getBoundingClientRect().left)/pps;
  rng.querySelector('.rx').addEventListener('pointerdown',e=>{e.stopPropagation();clearRange()});
  for(const h of rng.querySelectorAll('.rh')){
    h.addEventListener('pointerdown',e=>{
      e.stopPropagation();e.preventDefault();const left=h.classList.contains('l');
      const mv=ev=>{const R=window.RANGE;if(!R)return;const x=tx(ev);if(left)setRange(x,R.b);else setRange(R.a,x)};
      const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up)};
      addEventListener('pointermove',mv);addEventListener('pointerup',up);
    });
  }
  /* arrastar a cabeça da agulha */
  grab.addEventListener('pointerdown',e=>{
    e.stopPropagation();e.preventDefault();if(typeof endSrc==='function')endSrc();
    const mv=ev=>seek(tx(ev));const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up)};
    mv(e);addEventListener('pointermove',mv);addEventListener('pointerup',up);
  });
  /* régua: arrastar seleciona o trecho; clique simples move a agulha; Alt+arrastar rola a agulha */
  $('#ruler').addEventListener('pointerdown',e=>{
    if(e.button!==0||e.target.closest('.rh,.rx,.mkr'))return;
    e.stopImmediatePropagation();if(typeof endSrc==='function')endSrc();
    const x0=e.clientX,t0=tx(e);let drag=false;
    const mv=ev=>{
      if(ev.altKey||e.altKey){seek(tx(ev));return}
      if(!drag&&Math.abs(ev.clientX-x0)>3)drag=true;
      if(drag)setRange(t0,tx(ev));
    };
    const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);if(!drag&&!e.altKey)seek(t0)};
    if(e.altKey)seek(t0);
    addEventListener('pointermove',mv);addEventListener('pointerup',up);
  },true);

  /* ---- atalhos ---- */
  const fmtMsg=x=>tcf(x);
  const markIn=()=>{const T=total();if(T<=0)return;const a=t,R=window.RANGE;setRange(a,(R&&R.b>a+1/FPS)?R.b:T);toast('Início marcado em '+fmtMsg(a))};
  const markOut=()=>{const T=total();if(T<=0)return;const b=t,R=window.RANGE;setRange((R&&R.a<b-1/FPS)?R.a:0,b);toast('Fim marcado em '+fmtMsg(b))};
  ACT.push(
   ['markIn','Marcar início do trecho','Reprodutor',['I'],markIn],
   ['markOut','Marcar fim do trecho','Reprodutor',['O'],markOut],
   ['clearRange','Limpar o trecho marcado','Reprodutor',['Ctrl+Shift+X'],()=>{clearRange();toast('Marcação removida')}],
   ['loopT','Repetir o trecho (loop)','Reprodutor',['Ctrl+L'],()=>$('#bLoop').click()],
   ['back1','Voltar 1 segundo','Reprodutor',['Alt+ArrowLeft'],()=>jump(-1)],
   ['fwd1','Avançar 1 segundo','Reprodutor',['Alt+ArrowRight'],()=>jump(1)]);
  buildKeymap();

  /* ---- exportação: só o trecho marcado ---- */
  const _be2=$('#bExport').onclick;
  $('#bExport').onclick=()=>{
    _be2();
    let row=document.getElementById('xRangeRow');
    if(!row){const ref=document.getElementById('xSrtRow');if(ref){ref.insertAdjacentHTML('beforebegin','<div class="row" id="xRangeRow" style="display:none;align-items:flex-start"><label>Trecho</label><div style="flex:1"><label class="chk"><input type="checkbox" id="xRange"> Exportar só o trecho marcado <span class="hint" id="xRangeTx"></span></label></div></div>');row=document.getElementById('xRangeRow')}}
    if(!row)return;
    const R=window.RANGE;row.style.display=R?'flex':'none';
    document.getElementById('xRange').checked=!!R;
    if(R)document.getElementById('xRangeTx').textContent='('+tcf(R.a)+' → '+tcf(R.b)+')';
  };
  /* .srt acompanha o trecho exportado */
  srtText=function(){
    const xr=document.getElementById('xRange'),R=(xr&&xr.checked&&window.RANGE)?window.RANGE:null;
    const L=clips.filter(c=>c.caption&&!c.off&&(!R||(c.start+c.dur>R.a&&c.start<R.b))).sort((a,b)=>a.start-b.start);
    return L.map((c,i)=>{const s=R?Math.max(0,c.start-R.a):c.start,e=R?Math.min(R.b,c.start+c.dur)-R.a:c.start+c.dur;return `${i+1}\r\n${srtT(s)} --> ${srtT(e)}\r\n${c.text.trim()}\r\n`}).join('\r\n');
  };
  /* sem moldura de barra de progresso do reprodutor: o contador mostra o tempo */
})();

/* =================== inspetor de texto, legenda, sticker e forma (abas, como no CapCut) =================== */
const STYLE_DEF={color:'#ffffff',bold:false,outline:false,strokeC:'#000000',strokeWd:14,glow:'',glowAmt:50,bgOn:false,bg:'#000000',bgA:100,bgX:35,bgY:17.5,bgR:0,ta:'',tad:0.8,to:'',tod:0.8,tl:'',kar:'',hl:'',sh:false,shC:'#000000',shB:20,shD:8,shA:45,grad:'',gradA:90,ext:0,extC:'#000000',bal:'',balC:'',balS:'',curve:0};
const STYLE_KEYS=Object.keys(STYLE_DEF);
const EFFECT_KEYS=['outline','strokeC','strokeWd','glow','glowAmt','sh','shC','shB','shD','shA','grad','gradA','ext','extC'];
const CAP_KEYS=STYLE_KEYS.concat(['wrapOn','wrapW','size','font','ital','und','caseT','ls','lsp','al','py','px','sc','rot','op']);
function applyTextStyle(c,o,keys){
  /* destaque da palavra escolhido pelo usuário (não vindo de um estilo) sobrevive à troca de estilo */
  const keepK=(keys===STYLE_KEYS&&!c._karOwn&&c.kar)?{kar:c.kar,hl:c.hl}:null;
  for(const k of keys)c[k]=STYLE_DEF[k];for(const k in o)if(keys.includes(k))c[k]=o[k];
  if(keys===STYLE_KEYS){if(keepK&&!o.kar){c.kar=keepK.kar;if(keepK.hl)c.hl=keepK.hl}c._karOwn=!!o.kar}
  /* rotação, caixa alta e fonte que o estilo define: guarda o valor anterior e devolve ao trocar para outro estilo */
  if(keys===STYLE_KEYS)for(const k of['rot','caseT','font']){
    const pk='_pre_'+k;
    if(k in o){if(!(pk in c))c[pk]=c[k]||(k==='rot'?0:'');c[k]=o[k]}
    else if(pk in c){c[k]=c[pk];delete c[pk]}
  }
}
const TXT_EFFECTS=[
 ['Contorno preto',{outline:true,strokeC:'#000000',strokeWd:14}],['Contorno branco',{outline:true,strokeC:'#ffffff',strokeWd:14,color:'#111111'}],
 ['Contorno grosso',{outline:true,strokeC:'#000000',strokeWd:28}],['Contorno roxo',{outline:true,strokeC:'#7C5CE0',strokeWd:22}],
 ['Contorno menta',{outline:true,strokeC:'#5EE6C4',strokeWd:20,color:'#06231c'}],['Sombra suave',{sh:true,shC:'#000000',shB:40,shD:8,shA:70}],
 ['Sombra dura',{sh:true,shC:'#000000',shB:0,shD:10,shA:45}],['Sombra longa',{ext:60,extC:'#000000'}],
 ['Sombra roxa',{sh:true,shC:'#7C5CE0',shB:0,shD:12,shA:45}],['Neon rosa',{glow:'#FF2D95',glowAmt:70,color:'#ffd6ec'}],
 ['Neon azul',{glow:'#2D8CFF',glowAmt:70,color:'#d6e8ff'}],['Neon verde',{glow:'#2DFF7A',glowAmt:70,color:'#d6ffe6'}],
 ['Neon roxo',{glow:'#A98BF2',glowAmt:70,color:'#efe8ff'}],['Neon âmbar',{glow:'#F3B95F',glowAmt:70,color:'#fff0d6'}],
 ['Brilho branco',{glow:'#ffffff',glowAmt:60}],['Pôr do sol',{grad:'#FF3D6E',color:'#FFD24D',gradA:90}],
 ['Oceano',{grad:'#2D8CFF',color:'#5EE6C4',gradA:90}],['Menta e roxo',{grad:'#7C5CE0',color:'#5EE6C4',gradA:0}],
 ['Fogo',{grad:'#E50914',color:'#FFD24D',gradA:90,glow:'#FF6A00',glowAmt:35}],['Dourado',{grad:'#B8860B',color:'#FFE680',gradA:90,outline:true,strokeC:'#3a2500',strokeWd:10}],
 ['Prata',{grad:'#8a8f98',color:'#ffffff',gradA:90,outline:true,strokeC:'#222222',strokeWd:8}],['3D preto',{ext:50,extC:'#000000'}],
 ['3D roxo',{ext:50,extC:'#5b3fc0'}],['3D amarelo',{ext:50,extC:'#c79a00',color:'#FFE14D'}],['3D vermelho',{ext:50,extC:'#8f0710',color:'#ffffff'}],
 ['Retrô',{ext:45,extC:'#7C5CE0',outline:true,strokeC:'#000000',strokeWd:10,color:'#FFE14D'}],['Quadrinhos',{outline:true,strokeC:'#000000',strokeWd:22,ext:35,extC:'#000000',color:'#FFE14D'}],
 ['Fantasma',{glow:'#ffffff',glowAmt:90,color:'#ffffff'}],['Neon duplo',{outline:true,strokeC:'#FF2D95',strokeWd:12,glow:'#FF2D95',glowAmt:60,color:'#ffffff'}],
 ['Metal',{grad:'#555b66',color:'#eef1f5',gradA:90,outline:true,strokeC:'#111111',strokeWd:12,sh:true,shC:'#000000',shB:20,shD:6,shA:60}],['Gelo',{grad:'#4FC3F7',color:'#ffffff',gradA:90,glow:'#4FC3F7',glowAmt:40}]];
const TXT_FONTS=['Segoe UI','Arial','Arial Black','Impact','Georgia','Times New Roman','Courier New','Comic Sans MS','Trebuchet MS','Verdana','Tahoma','Consolas','Calibri','Cambria','Candara','Franklin Gothic Medium','Lucida Console','Palatino Linotype','Segoe Print','Segoe Script','Bahnschrift','Rockwell','Sitka Text','Ebrima','Gabriola','Ink Free'];
let FONTS_OK=null;
function fontsOk(){
  if(FONTS_OK)return FONTS_OK;
  const g=document.createElement('canvas').getContext('2d'),T='mmmmmmmmmmlli WQ',m=f=>{g.font=`72px ${f}`;return g.measureText(T).width};
  const b1=m('monospace'),b2=m('serif'),b3=m('sans-serif');
  FONTS_OK=TXT_FONTS.filter(f=>{const w=m(`"${f}",monospace`),x=m(`"${f}",serif`),y=m(`"${f}",sans-serif`);return w!==b1||x!==b2||y!==b3});
  return FONTS_OK;
}
const myStyles=()=>{try{return JSON.parse(localStorage.getItem('zlcut.textPresets')||'[]')}catch(e){return[]}};
const saveStyles=a=>{try{localStorage.setItem('zlcut.textPresets',JSON.stringify(a))}catch(e){}};
let TTAB='t',TSUB='b',SHTAB='v',CAP_ALL=true,CAPMAX=38,CAPLINES=0;
function miniText(o,txt,size){
  const cv=document.createElement('canvas');cv.width=96;cv.height=56;const g=cv.getContext('2d');g.translate(48,28);
  const cl=newClip(Object.assign({type:'text',text:txt||'Aa',size:size||46,bold:true,color:'#ffffff'},o));cl.ta='';cl.tl='';cl.kar='';
  let k=1;if(cl.bal){const px=cl.size/100*56,b=BALLOONS.find(x=>x[0]===cl.bal);if(b){const w=(px*1.7+px*.9)*b[2].kx,h=(px*1.7)*b[2].ky;k=Math.min(1,50/h,90/w)}}
  g.scale(k,k);drawTextShape(g,cl,96,56);return cv;
}
function tsec(c,k,title,bodyFn,on){
  const isOn=on!==undefined?on:!!c[k];
  return `<div class="tsec"><span>${title}</span><input type="checkbox" data-k="${k}" ${isOn?'checked':''}></div>`+(isOn?`<div class="tbody">${bodyFn()}</div>`:'');
}
const colorF=(c,k,l,def)=>`<div class="f"><label>${l}</label><input type="color" data-k="${k}" value="${/^#[0-9a-f]{6}$/i.test(c[k]||'')?c[k]:(def||'#ffffff')}"></div>`;
function NK(c,k,l,min,max,step,unit){
  const v=kv(c,k,t),a=c.kf&&c.kf[k],has=!!(a&&a.length),on=has&&a.some(p=>Math.abs(p[0]-clamp(t-c.start,0,c.dur))<0.034);
  return `<div class="f nkr"><label>${l}</label><span class="nk"><input type="number" data-k="${k}" data-u="${unit||''}" min="${min}" max="${max}" step="${step}" value="${(+v).toFixed(step<1?1:0)}"><em>${unit||''}</em><button class="kfb${has?' has':''}${on?' on':''}" data-kf="${k}" title="Keyframe: marca o valor neste ponto da linha do tempo">◆</button></span></div>`;
}
const AIC=p=>`<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">${p}</svg>`;
const ALIGNB=[['l','Alinhar à esquerda','<path d="M4 4v16"/><rect x="7" y="7" width="12" height="4" rx="1"/><rect x="7" y="13" width="7" height="4" rx="1"/>'],
 ['ch','Centralizar na horizontal','<path d="M12 3v18"/><rect x="5" y="7" width="14" height="4" rx="1"/><rect x="8" y="13" width="8" height="4" rx="1"/>'],
 ['r','Alinhar à direita','<path d="M20 4v16"/><rect x="5" y="7" width="12" height="4" rx="1"/><rect x="10" y="13" width="7" height="4" rx="1"/>'],
 ['t','Alinhar ao topo','<path d="M4 4h16"/><rect x="7" y="7" width="4" height="12" rx="1"/><rect x="13" y="7" width="4" height="7" rx="1"/>'],
 ['cv','Centralizar na vertical','<path d="M3 12h18"/><rect x="7" y="5" width="4" height="14" rx="1"/><rect x="13" y="8" width="4" height="8" rx="1"/>'],
 ['b','Alinhar à base','<path d="M4 20h16"/><rect x="7" y="5" width="4" height="12" rx="1"/><rect x="13" y="10" width="4" height="7" rx="1"/>'],
 ['dh','Distribuir na horizontal (3 ou mais clipes)','<path d="M4 4v16M20 4v16"/><rect x="9.5" y="7" width="5" height="10" rx="1"/>'],
 ['dv','Distribuir na vertical (3 ou mais clipes)','<path d="M4 4h16M4 20h16"/><rect x="7" y="9.5" width="10" height="5" rx="1"/>']];
/* esticar só a largura ou só a altura (Alt+Shift nas alças do meio, ou aqui); lower thirds, carrossel e formas usam a própria largura/altura */
function stretchRows(c){
  if(!c||c.type==='audio'||c.lt||c.tk||(c.type==='shape'&&c.shape!=='square'&&c.shape!=='circle'))return '';
  if(c.sx==null)c.sx=100;if(c.sy==null)c.sy=100;
  return R(c,'sx','Esticar largura',10,400,1,'%')+R(c,'sy','Esticar altura',10,400,1,'%');
}
const posRow=c=>'<div class="frow">'+NK(c,'px','Posição X',-100,100,0.5,'%')+NK(c,'py','Posição Y',-100,100,0.5,'%')+NK(c,'rot','Girar',-180,180,1,'°')+'</div>';
function transformBlock(c){
  let h=`<div class="sec secrow">Transformar<span class="secact"><button data-trfreset="1" title="Redefinir escala, posição e rotação">↺</button><button class="kfb" data-kfadd="1" title="Keyframe em tudo neste ponto">◆</button></span></div>`;
  h+=RK(c,'sc','Escala',5,400,1,'%')+stretchRows(c)+posRow(c);
  h+=`<div class="alb">${ALIGNB.map(([k,n,p])=>`<button data-align="${k}" title="${n}">${AIC(p)}</button>`).join('')}</div>`;
  h+=`<div class="f kfrow"><button data-kfnav="-1" title="Keyframe anterior">◀</button><button data-kfadd="1" title="Adicionar keyframe em tudo neste ponto">◆ Keyframe</button><button data-kfnav="1" title="Próximo keyframe">▶</button></div>`;
  if(c.kf)h+=`<div class="f"><label>Interpolação</label><select data-k="kfm"><option value="" ${c.kfm?'':'selected'}>Suave</option><option value="linear" ${c.kfm==='linear'?'selected':''}>Linear</option></select></div><div class="f"><button data-kfclear="1" style="width:100%">Remover todos os keyframes</button></div>`;
  return h;
}
function clipBoxPct(c){
  const [W0,H0]=dimsFor(1080),sc=(c.sc||100)/100;
  if(c.type==='shape'){const [w,h]=shapeBox(c,H0);return[w*sc/W0*100,h*sc/H0*100]}
  const g=document.createElement('canvas').getContext('2d'),px=c.size/100*H0;txtFont(g,c,px);
  const L=wrapLines(g,c,txtCase(c,c.text||'').split('\n'),W0),mw=Math.max(...L.map(l=>g.measureText(l).width));
  return[mw*sc/W0*100,L.length*px*(c.lsp||1.2)*sc/H0*100];
}
function setPos(c,k,v){if(c.kf&&c.kf[k]&&c.kf[k].length)kfSet(c,k,clamp(t-c.start,0,c.dur),v);else c[k]=v}
function alignClips(kind){
  const S=msel(),cs=clips.filter(k=>S.has(k.id)&&k.type!=='audio');
  if(!cs.length)return;
  if((kind==='dh'||kind==='dv')&&cs.length<3){toast('Selecione 3 ou mais clipes para distribuir');return}
  snap();
  if(kind==='dh'||kind==='dv'){
    const key=kind==='dh'?'px':'py',a=cs.slice().sort((x,y)=>kv(x,key,t)-kv(y,key,t)),f=kv(a[0],key,t),l=kv(a[a.length-1],key,t);
    a.forEach((k,i)=>setPos(k,key,f+(l-f)*i/(a.length-1)));
  }else for(const c of cs){
    const[w,h]=clipBoxPct(c);
    if(kind==='l')setPos(c,'px',-50+w/2);else if(kind==='r')setPos(c,'px',50-w/2);else if(kind==='ch')setPos(c,'px',0);
    else if(kind==='t')setPos(c,'py',-50+h/2);else if(kind==='b')setPos(c,'py',50-h/2);else if(kind==='cv')setPos(c,'py',0);
  }
  refresh();
}
function tabBar(list,cur,attr){return `<div class="itabs">${list.map(([k,n])=>`<button data-${attr}="${k}" class="${k===cur?'on':''}">${n}</button>`).join('')}</div>`}
function stylePrev(o){return `background:${o.bgOn?o.bg:'#1d1f27'};color:${o.color||'#fff'};font-size:15px;font-weight:${o.bold?800:500};padding:0 4px;${o.glow?`text-shadow:0 0 6px ${o.glow},0 0 12px ${o.glow};`:''}${o.outline?'-webkit-text-stroke:.7px #000;paint-order:stroke fill;':''}`}
function styleGrid(withNone){
  const cur=sel(),on=k=>cur&&cur.stN===k?' sel':'';
  let h='<div class="tgrid">';
  if(withNone)h+=`<div class="card${on('-1')}" data-stidx="-1"><div class="sw" style="background:#1d1f27;color:var(--mut);font-size:20px">⊘</div><div class="cn">Nenhum</div></div>`;
  TEXTS.forEach((p,i)=>{const o=p.o,hl=o.kar&&(o.hl||'#5EE6C4');h+=`<div class="card${on(String(i))}" data-stidx="${i}"><div class="sw" style="${stylePrev(o)}">${hl?`<span style="color:${hl}">A</span>a`:'Aa'}</div><div class="cn">${esc(I18N.tr(p.n))}</div></div>`});
  myStyles().forEach((m,i)=>{h+=`<div class="card${on('m'+i)}" data-mystyle="${i}" title="Meu estilo · clique com o botão direito para excluir"><div class="sw" style="${stylePrev(m.o)}">Aa</div><div class="cn">${esc(m.n)}</div></div>`});
  return h+'</div>';
}
function textBasic(c,cap){
  let h='';
  h+=`<div class="f"><label>${cap?'Legenda':'Texto'}</label><textarea data-k="text" rows="3">${esc(c.text)}</textarea></div>`;
  const fl=fontsOk(),cur=c.font||'';
  h+=`<div class="f"><label>Fonte</label><select data-k="font"><option value="" ${cur?'':'selected'}>Padrão (Segoe UI)</option>${fl.map(f=>`<option value="${f}" ${cur===f?'selected':''}>${f}</option>`).join('')}${cur&&!fl.includes(cur)?`<option value="${esc(cur)}" selected>${esc(cur)}</option>`:''}</select></div>`;
  h+=R(c,'size','Tamanho',2,60,0.5,'%');
  h+=`<div class="f"><label>Estilo do texto</label><div class="bgrp"><button data-tg="bold" class="${c.bold?'on':''}" title="Negrito"><b>B</b></button><button data-tg="ital" class="${c.ital?'on':''}" title="Itálico"><i>I</i></button><button data-tg="und" class="${c.und?'on':''}" title="Sublinhado"><u>U</u></button><span class="bsep"></span><button data-tcase="up" class="${c.caseT==='up'?'on':''}" title="MAIÚSCULAS">TT</button><button data-tcase="lo" class="${c.caseT==='lo'?'on':''}" title="minúsculas">tt</button><button data-tcase="ti" class="${c.caseT==='ti'?'on':''}" title="Primeira Maiúscula">Tt</button></div></div>`;
  h+=colorF(c,'color','Cor','#ffffff');
  if(c.wrapW==null)c.wrapW=90;
  h+=R(c,'ls','Espaçamento entre letras',-10,60,1,'%')+R(c,'lsp','Espaçamento entre linhas',0.8,2.5,0.05);
  h+=`<div class="f"><label><span>Quebrar linhas automaticamente</span><input type="checkbox" data-k="wrapOn" ${c.wrapOn===false?'':'checked'}></label></div>`+(c.wrapOn===false?'':R(c,'wrapW','Largura máxima do texto',30,100,1,'%'));
  h+=`<div class="f"><label>Alinhamento</label><div class="bgrp"><button data-tal="l" class="${c.al==='l'?'on':''}" title="À esquerda">${AIC('<path d="M4 6h16M4 10h10M4 14h16M4 18h10"/>')}</button><button data-tal="c" class="${!c.al||c.al==='c'?'on':''}" title="Centralizado">${AIC('<path d="M4 6h16M7 10h10M4 14h16M7 18h10"/>')}</button><button data-tal="r" class="${c.al==='r'?'on':''}" title="À direita">${AIC('<path d="M4 6h16M10 10h10M4 14h16M10 18h10"/>')}</button></div></div>`;
  if(cap){
    const n=clips.filter(k=>k.caption).length;
    h+=`<div class="f"><label>Linhas por legenda</label><div class="bgrp">${[[0,'Auto'],[1,'1 linha'],[2,'2 linhas']].map(([v,nm])=>`<button data-caplines="${v}" class="${CAPLINES===v?'on':''}" title="${v?'':'2 linhas em vídeo vertical'}">${nm}</button>`).join('')}</div></div>`;
    h+=`<div class="f"><label>Máx. caracteres por legenda<span id="capMaxV">${CAPMAX}</span></label><input type="range" id="capMax" min="20" max="70" step="1" value="${CAPMAX}"></div><div class="f"><button data-capre="1" style="width:100%" title="Divide as legendas mais longas que esse limite em partes menores, com o tempo distribuído pelas palavras">Reorganizar ${n} legenda${n===1?'':'s'}</button></div>`;
  }
  return h;
}
function textStyleBlocks(c){
  let h=`<div class="sec">Aparência</div>`;
  h+=RK(c,'op','Mistura · opacidade',0,100,1,'%');
  h+=tsec(c,'outline','Traço',()=>colorF(c,'strokeC','Cor do traço','#000000')+R(c,'strokeWd','Espessura',1,40,1,'%'));
  h+=tsec(c,'bgOn','Plano de fundo',()=>colorF(c,'bg','Cor do fundo','#000000')+R(c,'bgA','Opacidade do fundo',0,100,1,'%')+R(c,'bgX','Largura (margem lateral)',0,150,1,'%')+R(c,'bgY','Altura (margem vertical)',0,120,1,'%')+R(c,'bgR','Cantos arredondados',0,100,1,'%')+`<div class="f"><button data-bgfit="1" style="width:100%">Ajustar justo ao texto</button></div>`);
  h+=tsec(c,'glowOn','Brilho',()=>colorF(c,'glow','Cor do brilho','#ffffff')+R(c,'glowAmt','Intensidade',5,150,1,'%'),!!c.glow);
  h+=tsec(c,'sh','Sombra',()=>colorF(c,'shC','Cor da sombra','#000000')+R(c,'shB','Desfoque',0,100,1,'%')+R(c,'shD','Distância',0,60,1,'%')+R(c,'shA','Ângulo',0,360,5,'°'));
  h+=tsec(c,'gradOn','Degradê',()=>colorF(c,'grad','Segunda cor','#FF3D6E')+R(c,'gradA','Ângulo',0,360,5,'°'),!!c.grad);
  h+=tsec(c,'extOn','3D (profundidade)',()=>colorF(c,'extC','Cor da lateral','#000000')+R(c,'ext','Profundidade',1,100,1,'%'),c.ext>0);
  h+=`<div class="sec">Curvo</div>`+R(c,'curve','Curvatura (− vale · + arco)',-100,100,1,'')+(c.curve&&(c.ta||c.tl||c.kar)?'<div class="hint">O texto curvo não acompanha animação de letras, palavras ou karaokê.</div>':'');
  return h;
}
const styleOwnKar=c=>{const i=c.stN;if(i==null||i===''||i==='-1'||String(i)[0]==='m')return false;const s=TEXTS[+i];return !!(s&&s.o.kar)};
const karBlock=c=>{
  let h=`<div class="sec">Destaque da palavra</div>`;
  if(c.kar){
    h+=colorF(c,'color','Cor do texto','#ffffff')+colorF(c,'hl','Cor do destaque','#FFD24D');
    h+=styleOwnKar(c)?'<div class="hint">Este estilo já traz o destaque da palavra. Para tirá-lo, escolha outro estilo.</div>':'<div class="f"><button data-karopen="1" style="width:100%">Trocar ou remover o efeito</button></div>';
  }else h+='<div class="f"><button data-karopen="1" style="width:100%">+ Adicionar destaque na palavra</button></div><div class="hint">Colore ou anima a palavra que está sendo falada. Pode ser somado a qualquer estilo.</div>';
  return h;
};
let TASUB='in';
function textAnimBlock(c){
  const subs=[['in','Entrada'],['out','Saída'],['lp','Loop'],['kr','Legendas']];
  const key=TASUB==='in'?'ta':TASUB==='out'?'to':TASUB==='lp'?'tl':'kar';
  const list=TASUB==='in'||TASUB==='out'?TANIM:TASUB==='lp'?TLOOP:TKAR;
  let h=`<div class="seg anseg">${subs.map(([k,n])=>`<button data-tasub="${k}" class="${TASUB===k?'on':''}">${n}</button>`).join('')}</div>`;
  h+=`<div class="agrid tgr" data-tasubm="${TASUB}">`+list.map(([k,n])=>`<div class="tcard${(c[key]||'')===k?' on':''}" data-tak="${key}:${k}" title="${esc(n)}"><canvas class="tth" width="112" height="70" data-k="${k}"></canvas><span>${n}</span></div>`).join('')+'</div>';
  if(TASUB==='in'&&c.ta)h+=R(c,'tad','Duração da entrada (s)',0.2,10,0.1);
  if(TASUB==='out'&&c.to)h+=R(c,'tod','Duração da saída (s)',0.2,10,0.1);
  if(TASUB==='kr'&&c.kar)h+=colorF(c,'color','Cor do texto','#ffffff')+colorF(c,'hl','Cor do destaque','#FFD24D');
  return h+animTools(c);
}
let TRK_AUTO=null;
function trkSrc(){ /* vídeo que será rastreado: o que está sob o cursor */
  return clips.filter(k=>k.type==='video'&&!k.off&&t>=k.start&&t<k.start+k.dur).pop()||clips.find(k=>TRK_BOX&&k.id===TRK_BOX.clip)||clips.filter(k=>k.type==='video').pop();
}
function trackTab(c){
  const what=(c.type==='shape'||c.sticker)?'sticker':'texto',v=trkSrc();
  let h=`<div class="sec">Rastreamento</div><div class="hint">Faz este ${what} seguir um objeto que se move no vídeo.</div>`;
  if(!v)return h+`<div class="hint">Adicione um vídeo à linha do tempo para rastrear um objeto.</div>`;
  const hasBox=!!(TRK_BOX&&TRK_BOX.clip===v.id),hasRes=!!(TRK_RES&&TRK_RES.clip===v.id),moved=!!(c.kf&&c.kf.px&&c.kf.px.length>1);
  h+=`<ol class="steps"><li class="${hasBox?'ok':''}">Deixe o cursor onde o objeto aparece e marque-o no reprodutor</li><li class="${hasRes?'ok':''}">Clique em Rastrear</li><li class="${moved?'ok':''}">O movimento é aplicado a este ${what}</li></ol>`;
  h+=`<div class="hint" id="trkSt">${TRK_ST||(hasBox?'Objeto marcado. Clique em Rastrear.':'Escolha como marcar o objeto: com um retângulo ou desenhando em volta dele com a caneta.')}</div>`;
  h+=`<div class="f kfrow mkbtns"><button data-trkm="rect" title="Arraste um retângulo em volta do objeto no reprodutor">▭ Marcar com retângulo</button><button data-trkm="pen" title="Desenhe em volta do objeto no reprodutor">✎ Marcar com a caneta</button></div>`;
  h+=`<div class="f kfrow mkbtns"><button class="pri" data-trkgo="1" ${hasBox&&!trkBusy?'':'disabled'}>Rastrear</button>${trkBusy?'<button data-trkstop="1">Parar</button>':''}</div>`;
  if(hasRes&&!trkBusy)h+=`<div class="f"><button data-trkc="apply" style="width:100%">Aplicar o movimento rastreado a este ${what}</button></div>`;
  if(moved)h+=`<div class="f"><button data-trkc="none" style="width:100%">⊘ Remover rastreamento</button></div>`;
  return h;
}
function renderTextInsp(c){
  const p=document.getElementById('ibody'),cap=!!c.caption,st=!!c.sticker;
  const tabs=st?[['t','Sticker'],['n','Animação'],['r','Rastreamento']]:cap?[['t','Legenda'],['n','Animação']]:[['t','Texto'],['n','Animação'],['r','Rastreamento']];
  if(!tabs.some(([k])=>k===TTAB))TTAB='t';
  let h=tabBar(tabs,TTAB,'tt');
  if(TTAB==='t'){
    if(st){
      h+=transformBlock(c);
    }else{
      const subs=cap?[['st','Estilo'],['b','Básico'],['bal','Balão'],['ef','Efeitos']]:[['b','Básico'],['bal','Balão'],['ef','Efeitos']];
      if(!subs.some(([k])=>k===TSUB))TSUB=subs[0][0];
      h+=`<div class="seg tsub">${subs.map(([k,n])=>`<button data-ts="${k}" class="${k===TSUB?'on':''}">${n}</button>`).join('')}</div>`;
      const capAll=`<div class="f"><label><span>Aplicar a todas as legendas</span><input type="checkbox" id="capAll" ${CAP_ALL?'checked':''}></label></div>`;
      if(TSUB==='st'){
        h+=`<div class="sec">Estilo da legenda</div><input type="search" id="stq" class="stq" placeholder="Pesquisar modelos de texto" autocomplete="off">`+styleGrid(true)+karBlock(c)+`<div class="hint">O estilo muda só o visual (efeito, brilho, fundo e animação). Fonte, tamanho e posição que você ajustou ficam como estão.</div>`+capAll;
      }else if(TSUB==='b'){
        h+=textBasic(c,cap);
        if(!cap)h+=`<div class="sec">Estilo predefinido</div>`+styleGrid(true);
        h+=transformBlock(c)+textStyleBlocks(c);
        if(cap)h+=capAll;
        if(!cap)h+=`<div class="f savep"><input type="text" id="spName" placeholder="Nome do estilo" maxlength="24"><button data-savepreset="1" title="Guarda cor, traço, fundo, brilho, sombra, degradê e animação deste texto">Salvar como predefinição</button></div>`;
      }else if(TSUB==='bal'){
        h+=`<div class="sec">Balões</div><div class="tgrid"><div class="card ${c.bal?'':'sel'}" data-bal=""><div class="sw" style="background:#1d1f27;color:var(--mut);font-size:20px">⊘</div><div class="cn">Nenhum</div></div>${BALLOONS.map(b=>`<div class="card ${c.bal===b[0]?'sel':''}" data-bal="${b[0]}"><div class="sw" data-balpv="${b[0]}" style="background:#1d1f27"></div><div class="cn">${esc(I18N.tr(b[1]))}</div></div>`).join('')}</div>`;
        if(c.bal){const b=BALLOONS.find(x=>x[0]===c.bal);h+=colorF(c,'balC','Cor do balão',b&&b[2].f?b[2].f:'#ffffff')+colorF(c,'balS','Cor do contorno',b&&b[2].st?b[2].st:'#000000')}
        if(cap)h+=capAll;
      }else{
        h+=`<div class="sec">Efeitos de texto</div><div class="tgrid"><div class="card ${c.efN==='-1'?'sel':''}" data-efi="-1"><div class="sw" style="background:#1d1f27;color:var(--mut);font-size:20px">⊘</div><div class="cn">Nenhum</div></div>${TXT_EFFECTS.map((e,i)=>`<div class="card ${c.efN===String(i)?'sel':''}" data-efi="${i}"><div class="sw" data-efpv="${i}" style="background:#1d1f27"></div><div class="cn">${esc(I18N.tr(e[0]))}</div></div>`).join('')}</div><div class="hint">Os efeitos mudam só o visual do texto. Ajuste cada um nas seções Traço, Sombra, Brilho, Degradê e 3D da aba Básico.</div>`;
        if(cap)h+=capAll;
      }
    }
  }else if(TTAB==='n'){h+=st?animTools(c):textAnimBlock(c)}
  else h+=trackTab(c);
  p.innerHTML=h;
  for(const el of p.querySelectorAll('[data-balpv]')){const b=BALLOONS.find(x=>x[0]===el.dataset.balpv);el.appendChild(miniText({bal:b[0],color:b[2].tc,size:20},'Abc',20))}
  for(const el of p.querySelectorAll('[data-efpv]')){const e=TXT_EFFECTS[+el.dataset.efpv];el.appendChild(miniText(Object.assign({size:46},e[1]),'Aa',46))}
}
function renderShapeTabs(c){
  const p=document.getElementById('ibody');
  let cur='';
  for(const el of [...p.children]){if(el.classList.contains('sec'))cur=el.textContent.trim();el.dataset.t=cur}
  for(const el of [...p.children])if(el.dataset.t==='Imagem')el.remove();
  const GRP={'Forma / Sticker':'v','Animações':'n','Máscara':'j'};
  for(const el of p.children)el.dataset.g=GRP[el.dataset.t]||'v';
  const tr=document.createElement('div');tr.dataset.g='v';tr.innerHTML=transformBlock(c);
  const last=[...p.children].filter(e=>e.dataset.g==='v').pop();
  if(last)last.after(tr);else p.appendChild(tr);
  const rt=document.createElement('div');rt.dataset.g='r';rt.innerHTML=trackTab(c);p.appendChild(rt);
  const tabs=[['v','Forma'],['n','Animação'],['r','Rastreamento'],['j','Máscara']].filter(([k])=>[...p.children].some(e=>e.dataset.g===k));
  if(!tabs.some(([k])=>k===SHTAB))SHTAB=tabs[0][0];
  for(const el of p.children)el.style.display=el.dataset.g===SHTAB?'':'none';
  const bar=document.createElement('div');bar.className='itabs';
  bar.innerHTML=tabs.map(([k,n])=>`<button data-st="${k}" class="${k===SHTAB?'on':''}">${n}</button>`).join('');
  p.insertBefore(bar,p.firstChild);
}
{
  const _riT=renderInsp;
  renderInsp=function(){
    const c=sel();
    if(c&&c.type==='text'){renderTextInsp(c);return}
    _riT.apply(this,arguments);
    if(c&&c.type==='shape')renderShapeTabs(c);
  };
  const st=document.createElement('style');
  st.textContent=`.tsec{display:flex;justify-content:space-between;align-items:center;background:var(--panel2);border-radius:9px;padding:8px 10px;margin:10px 0 6px;font-weight:600;font-size:12px}.tbody{padding:0 2px 4px}
.tgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(78px,1fr));gap:8px;margin:6px 0 10px}.tgrid .card{cursor:pointer}.tgrid .sw{height:48px;display:grid;place-items:center;border-radius:7px;overflow:hidden}.tgrid .cn{font-size:10px;text-align:center;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tgrid .card.sel .sw{outline:2px solid var(--ac)}.tsub{margin:0 0 8px}.nkr .nk{display:flex;align-items:center;gap:4px}.nkr input[type=number]{width:74px}.nkr em{font-style:normal;color:var(--mut);font-size:11px;width:12px}
.alb{display:grid;grid-template-columns:repeat(8,1fr);gap:3px;margin:8px 0}.alb button{padding:6px 0;display:grid;place-items:center}.secrow{display:flex;justify-content:space-between;align-items:center}.secact{display:flex;gap:4px}.secact button{padding:2px 7px;font-size:12px}
.bgrp{display:flex;gap:3px;align-items:center}.bgrp button{flex:1;padding:6px 0;display:grid;place-items:center}.bgrp button.on{background:var(--ac);color:#fff}.bsep{width:6px}.savep{display:flex;gap:6px;margin-top:12px}.savep input{flex:1;min-width:0}`;
  document.head.appendChild(st);
  const ib=document.getElementById('ibody');
  const applyAllCaps=(c,keys)=>{if(!c.caption||!CAP_ALL)return;for(const k of clips)if(k.caption&&k!==c)for(const key of keys)if(key in c)k[key]=c[key]};
  ib.addEventListener('input',e=>{
    if(e.target.id==='stq'){const q=e.target.value.trim().toLowerCase();for(const cd of document.querySelectorAll('#ibody .card[data-stidx],#ibody .card[data-mystyle]'))cd.style.display=(!q||cd.textContent.toLowerCase().includes(q))?'':'none';return}
    if(e.target.id==='capMax'){CAPMAX=+e.target.value;const s=document.getElementById('capMaxV');if(s)s.textContent=CAPMAX;return}
    const c=sel(),k=e.target.dataset&&e.target.dataset.k;if(!c||!c.caption||!k)return;
    if(CAP_KEYS.includes(k))applyAllCaps(c,[k]);
  });
  ib.addEventListener('change',e=>{
    const c=sel(),k=e.target.dataset&&e.target.dataset.k;
    if(e.target.id==='capAll'){CAP_ALL=e.target.checked;return}
    if(!c||!k)return;
    if(k==='glowOn'){c.glow=e.target.checked?(c.color||'#ffffff'):'';applyAllCaps(c,['glow'])}
    else if(k==='gradOn'){c.grad=e.target.checked?'#FF3D6E':'';applyAllCaps(c,['grad'])}
    else if(k==='extOn'){c.ext=e.target.checked?40:0;applyAllCaps(c,['ext'])}
    else if(['outline','bgOn','sh','wrapOn'].includes(k))applyAllCaps(c,[k]);
    if(['outline','bgOn','sh','glowOn','gradOn','extOn','font','kar','ta','tl','wrapOn'].includes(k)){renderInsp();renderTL()}
  });
  ib.addEventListener('click',e=>{
    const c=sel();if(!c)return;
    let b;
    if(b=e.target.closest('[data-tt]')){TTAB=b.dataset.tt;renderInsp();return}
    if(b=e.target.closest('[data-st]')){SHTAB=b.dataset.st;renderInsp();return}
    if(b=e.target.closest('[data-ts]')){TSUB=b.dataset.ts;renderInsp();return}
    if(b=e.target.closest('[data-align]')){alignClips(b.dataset.align);if(c.caption&&CAP_ALL){applyAllCaps(c,['px','py']);refresh()}return}
    if(b=e.target.closest('[data-trfreset]')){
      snap();const S=msel();for(const k of clips)if((S.has(k.id)||(c.caption&&CAP_ALL&&k.caption))&&k.type!=='audio'){k.sc=100;k.rot=0;k.px=0;k.py=0;if(k.kf){for(const key of ['sc','rot','px','py'])delete k.kf[key];if(!Object.keys(k.kf).length)k.kf=null}}
      refresh();return}
    if(b=e.target.closest('[data-tg]')){snap();const k=b.dataset.tg;c[k]=!c[k];applyAllCaps(c,[k]);renderInsp();renderTL();return}
    if(b=e.target.closest('[data-tcase]')){snap();const v=b.dataset.tcase;c.caseT=c.caseT===v?'':v;applyAllCaps(c,['caseT']);renderInsp();renderTL();return}
    if(b=e.target.closest('[data-tal]')){snap();c.al=b.dataset.tal;applyAllCaps(c,['al']);renderInsp();renderTL();return}
    if(b=e.target.closest('[data-stidx]')){
      snap();const i=+b.dataset.stidx,o=i<0?{}:TEXTS[i].o;
      const T=c.caption&&CAP_ALL?clips.filter(k=>k.caption):[c];
      for(const k of T){applyTextStyle(k,o,STYLE_KEYS);k.stN=String(i)}
      refresh();return}
    if(b=e.target.closest('[data-mystyle]')){
      const m=myStyles()[+b.dataset.mystyle];if(!m)return;snap();applyTextStyle(c,m.o,STYLE_KEYS);c.stN='m'+b.dataset.mystyle;refresh();return}
    if(b=e.target.closest('[data-bal]')){
      snap();const key=b.dataset.bal,bb=BALLOONS.find(x=>x[0]===key),TT=c.caption&&CAP_ALL?clips.filter(k=>k.caption):[c];for(const k of TT){k.bal=key;k.balC='';k.balS='';if(bb&&bb[2].tc)k.color=bb[2].tc;if(key)k.bgOn=false}refresh();return}
    if(b=e.target.closest('[data-efi]')){
      snap();const i=+b.dataset.efi,o=i<0?{}:TXT_EFFECTS[i][1];
      const T=c.caption&&CAP_ALL?clips.filter(k=>k.caption):[c];
      for(const k of T){applyTextStyle(k,o,EFFECT_KEYS.concat(o.color?['color']:[]));k.efN=String(i)}
      refresh();return}
    if(b=e.target.closest('[data-savepreset]')){
      const nm=(document.getElementById('spName').value||'').trim()||('Meu estilo '+(myStyles().length+1));
      const o={};for(const k of STYLE_KEYS)o[k]=c[k];const a=myStyles();a.push({n:nm,o});saveStyles(a);toast('Predefinição salva: '+nm);renderInsp();return}
    if(b=e.target.closest('[data-trkc]')){
      const v=b.dataset.trkc;
      if(v==='none'){snap();if(c.kf){delete c.kf.px;delete c.kf.py;if(!Object.keys(c.kf).length)c.kf=null}refresh();toast('Rastreamento removido deste clipe');return}
      if(v==='apply'){const s=clips.find(k=>k.id===TRK_RES.clip);if(s)trkApply(s,c);return}
      const vid=clips.filter(k=>k.type==='video'&&!k.off&&t>=k.start&&t<k.start+k.dur).pop()||clips.filter(k=>k.type==='video').pop();
      if(!vid){toast('Adicione um vídeo à linha do tempo para rastrear um objeto');return}
      setMulti([vid.id],vid.id);refresh();toast('Vídeo selecionado: abra a aba Ajustes, marque o objeto e clique em Rastrear');return}
    if(b=e.target.closest('[data-caplines]')){
      snap();CAPLINES=+b.dataset.caplines;const L=capResolve(CAPLINES);
      for(const k of clips)if(k.caption)k.text=capBreak(k.text,L,CAPMAX);
      refresh();toast(L===2?'Legendas em 2 linhas':'Legendas em 1 linha');return}
    if(b=e.target.closest('[data-capre]')){
      snap();let made=0;
      for(const k of clips.filter(x=>x.caption).sort((a,b2)=>a.start-b2.start)){
        const ws=(k.text||'').trim().split(/\s+/);if((k.text||'').length<=CAPMAX*capResolve(CAPLINES)||ws.length<2)continue;
        const parts=[];let cur='';for(const w of ws){if(cur&&(cur+' '+w).length>CAPMAX*capResolve(CAPLINES)){parts.push(cur);cur=w}else cur=cur?cur+' '+w:w}if(cur)parts.push(cur);
        const tot=parts.reduce((a,x)=>a+x.length,0);let at=k.start;const d0=k.dur;
        parts.forEach((txt0,i)=>{
          const txt=capBreak(txt0,capResolve(CAPLINES),CAPMAX),d=d0*txt0.length/tot;
          if(i===0){k.text=txt;k.dur=d}
          else{clips.push(Object.assign({},k,{id:'c'+uid++,start:at,dur:d,text:txt,link:'',kf:kfClone(k.kf),fxl:fxlClone(k.fxl)}))}
          at+=d;
        });
        made++;
      }
      refresh();toast(made?`${made} legenda${made===1?'':'s'} reorganizada${made===1?'':'s'}`:'Nenhuma legenda passa do limite');return}
  });
  ib.addEventListener('contextmenu',e=>{
    const b=e.target.closest('[data-mystyle]');if(!b)return;e.preventDefault();
    const a=myStyles(),i=+b.dataset.mystyle;if(a[i]&&confirm('Excluir a predefinição "'+a[i].n+'"?')){a.splice(i,1);saveStyles(a);renderInsp()}
  });
  renderInsp();
}

/* =================== tela inicial: projetos, lixeira e salvamento automático =================== */
const HOME={open:false,tab:'p',q:'',view:'g',idx:[],dir:null,saved:0,busy:false};
const hpad=n=>String(n).padStart(2,'0');
async function homeDir(){
  if(!HOST)return null;if(HOME.dir)return HOME.dir;
  const r=await hc({type:'proj-dir'});HOME.dir=r.path||null;
  if(r.missing)toast(I18N.tr('A pasta de projetos escolhida não está disponível agora (o Google Drive está conectado?). Usando a pasta padrão até ela voltar.'));
  return HOME.dir;
}
async function homeLoadIdx(){
  const d=await homeDir();if(!d){HOME.idx=[];return}
  const r=await hc({type:'read-text',path:d+'\\index.json'});
  try{HOME.idx=r.ok?JSON.parse(r.text):[]}catch(e){HOME.idx=[]}
  if(!Array.isArray(HOME.idx))HOME.idx=[];
  // projetos que estão na pasta mas não no índice (pasta nova, outro computador, depois de formatar): entram na lista
  try{
    const sc=await hc({type:'proj-scan'});let add=false;
    for(const f of (sc.files||[])){
      const id=f.name.replace(/\.zlcut$/i,'');if(HOME.idx.some(p=>p.id===id||samePath(p.ext,d+'\\'+f.name)))continue;
      const rd2=await hc({type:'read-text',path:d+'\\'+f.name});if(!rd2.ok)continue;
      let o;try{o=JSON.parse(rd2.text)}catch(e){continue}if(!o||o.app!=='zlcut')continue;
      HOME.idx.push({id,trashed:false,name:o.name||id,updated:f.mtime,ratio:o.ratio||'16:9',dur:0,clips:(o.clips||[]).length,thumb:''});add=true;
    }
    if(add)await homeSaveIdx();
  }catch(e){}
}
async function homeSaveIdx(){
  const d=await homeDir();if(!d)return;
  await hc({type:'write-text',path:d+'\\index.json',data:JSON.stringify(HOME.idx)});
}
function homeThumb(){
  try{
    const w=320,k=w/cv.width,c2=document.createElement('canvas');c2.width=w;c2.height=Math.max(2,Math.round(cv.height*k));
    const g=c2.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,c2.width,c2.height);g.drawImage(cv,0,0,c2.width,c2.height);
    return c2.toDataURL('image/jpeg',0.62);
  }catch(e){return''}
}
function homeAutoName(){
  const d=new Date(),base=`${I18N.tr('Projeto')} ${hpad(d.getDate())}${hpad(d.getMonth()+1)}`;
  let n=1;while(HOME.idx.some(p=>p.name===`${base} (${n})`))n++;
  return `${base} (${n})`;
}
const newProjId=()=>'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const samePath=(a,b)=>!!a&&!!b&&a.toLowerCase()===b.toLowerCase();
/* o arquivo escolhido em "Salvar como" passa a ser o do salvamento automático (e o que a tela inicial abre) */
async function linkExt(path){
  await homeLoadIdx();
  if(!proj.id)proj.id=newProjId();
  let e=HOME.idx.find(p=>p.id===proj.id);
  if(!e){e={id:proj.id,trashed:false};HOME.idx.push(e)}
  for(const o of HOME.idx)if(o!==e&&samePath(o.ext,path))delete o.ext;
  Object.assign(e,{ext:path,fallback:false,name:$('#pname').value||I18N.tr('Meu projeto'),updated:Date.now(),ratio:$('#selRatio').value||'16:9',dur:total(),clips:clips.length,thumb:homeThumb()});
  await homeSaveIdx();HOME.saved=Date.now();
}
async function homeSaveCurrent(){
  if(!HOST||!proj.id||!clips.length||HOME.busy)return false;
  const d=await homeDir();if(!d)return false;
  HOME.busy=true;
  try{
    const data=await projectData();
    let e=HOME.idx.find(p=>p.id===proj.id);
    if(!e){e={id:proj.id,trashed:false};HOME.idx.push(e)}
    const inner=`${d}\\${proj.id}.zlcut`,json=JSON.stringify(data);
    let w=await hc({type:'write-text',path:e.ext||inner,data:json});
    if(!w.ok&&e.ext){   /* pasta ou disco sumiu: guarda na pasta do programa para não perder nada */
      w=await hc({type:'write-text',path:inner,data:json});
      if(w.ok&&!e.fallback){e.fallback=true;toast(I18N.tr('Não consegui salvar no arquivo escolhido. Salvando na pasta do programa.'))}
    }else if(w.ok)e.fallback=false;
    if(!w.ok)return false;
    Object.assign(e,{name:$('#pname').value||I18N.tr('Meu projeto'),updated:Date.now(),ratio:$('#selRatio').value||'16:9',dur:total(),clips:clips.length,thumb:homeThumb()});
    await homeSaveIdx();HOME.saved=Date.now();return true;
  }catch(err){return false}
  finally{HOME.busy=false}
}
titleUpd=function(){
  document.title=(dirty?'• ':'')+($('#pname').value||I18N.tr('Projeto'))+' — ZL Cut';
  const h=$('#dirtyHint');if(!h)return;
  if(proj.id&&HOST)h.textContent=dirty?I18N.tr('Salvando…'):(HOME.saved?I18N.tr('Salvo automaticamente')+': '+new Date(HOME.saved).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',second:'2-digit'}):'');
  else h.textContent=dirty?I18N.tr('● alterações não salvas'):'';
};
window.__titleUpd=titleUpd;
setInterval(async()=>{
  if(!HOST||!proj.id||!clips.length||!dirty||exporting||HOME.open||document.querySelector('.tcard:hover,.acard:hover,.jcard:hover,.card:hover'))return;
  if(await homeSaveCurrent()){dirty=false;titleUpd()}
},4000);
closeRequest=async function(){
  HOST.postMessage({type:'close-ack'});
  if(exporting&&!confirm(I18N.tr('Há uma exportação em andamento. Fechar mesmo assim?')))return;
  if(proj.id&&clips.length&&!HOME.open){await homeSaveCurrent();dirty=false}
  if(dirty&&!HOME.open){const r=await askSave();if(r==='cancel')return}
  HOST.postMessage({type:'recovery-clear'});HOST.postMessage({type:'close-ok'});
};
function homeFmt(r){const [a,b]=(r||'16:9').split(':').map(Number);return {16:9}[a]===b?'16:9':r}
function homeRel(ts){
  const s=(Date.now()-ts)/1000;
  try{
    const f=new Intl.RelativeTimeFormat(I18N.lang||'pt',{numeric:'auto'});
    if(s<60)return f.format(0,'second');if(s<3600)return f.format(-Math.round(s/60),'minute');
    if(s<86400)return f.format(-Math.round(s/3600),'hour');return f.format(-Math.round(s/86400),'day');
  }catch(e){return new Date(ts).toLocaleString()}
}
const homeDur=d=>{d=Math.round(d||0);return `${hpad(Math.floor(d/60))}:${hpad(d%60)}`};
function homeGroup(ts){
  const d0=new Date();d0.setHours(0,0,0,0);const t0=d0.getTime();
  if(ts>=t0)return 'Hoje';if(ts>=t0-6*86400000)return 'Esta semana';return 'Mais antigos';
}
async function homeNew(ratio,more,withMedia){
  if(HOST&&proj.id&&clips.length)await homeSaveCurrent();
  await homeLoadIdx();
  resetProject();proj.id='p'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
  $('#pname').value=homeAutoName();
  if(ratio){$('#selRatio').value=ratio;$('#selRatio').dispatchEvent(new Event('change'))}
  HOME.saved=0;homeHide();refresh();titleUpd();
  if(more)showLayout(false);
}
async function homeOpen(id){
  const d=await homeDir();if(!d)return;
  const e=HOME.idx.find(p=>p.id===id),inner=`${d}\\${id}.zlcut`;
  let rd=await hc({type:'read-text',path:e&&e.ext&&!e.fallback?e.ext:inner});
  if(!rd.ok&&e&&e.ext){rd=await hc({type:'read-text',path:inner});if(rd.ok)toast(I18N.tr('O arquivo escolhido não foi encontrado. Abri a cópia guardada no programa.'))}
  if(!rd.ok){alert(I18N.tr('Não foi possível abrir: ')+rd.error);return}
  try{
    const obj=JSON.parse(rd.text);if(obj.app!=='zlcut')throw new Error('x');
    homeHide();await loadProject(obj,null);proj.id=id;HOME.saved=0;dirty=false;
    if(e&&e.ext)proj.path=e.ext;
    if(e&&e.name)$('#pname').value=e.name;
    if(e&&e.updated)HOME.saved=e.updated;titleUpd();
  }catch(err){alert(I18N.tr('Arquivo de projeto inválido: ')+err.message);homeShow()}
}
async function homeGoHome(){
  if(HOST&&proj.id&&clips.length){await homeSaveCurrent();dirty=false}
  else if(clips.length&&dirty&&!proj.id){const r=await askSave();if(r==='cancel')return}
  stop();resetProject();proj.id=null;HOME.saved=0;titleUpd();homeShow();
}
function homeHide(){HOME.open=false;const h=document.getElementById('home');if(h)h.remove()}
async function homeShow(){
  HOME.open=true;stop();
  await homeLoadIdx();homeRender();
}
const hEsc=s=>esc(String(s==null?'':s));
function homeGreet(){const h=new Date().getHours();return I18N.tr(h<5?'Boa noite, vamos editar?':h<12?'Bom dia, vamos editar?':h<18?'Boa tarde, vamos editar?':'Boa noite, vamos editar?')}
const hIco={
  plus:'<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  proj:'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 4v5M16 4v5"/></svg>',
  trash:'<svg viewBox="0 0 24 24"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>',
  set:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.900 4.900l2.100 2.100M17 17l2.100 2.100M4.900 19.100L7 17M17 7l2.100-2.100"/></svg>',
  heart:'<svg viewBox="0 0 24 24"><path d="M12 21s-7-4.400-9.300-9A5.400 5.400 0 0112 6a5.400 5.400 0 019.300 6c-2.300 4.600-9.300 9-9.300 9z"/></svg>',
  go:'<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  up:'<svg viewBox="0 0 24 24"><path d="M12 16V4M7 9l5-5 5 5M4 20h16"/></svg>',
  clock:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  frame:'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/></svg>',
  lines:'<svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h10"/></svg>',
  search:'<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.500-3.500"/></svg>',
  grid:'<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
  list:'<svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
  more:'<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.300"/><circle cx="12" cy="12" r="1.300"/><circle cx="19" cy="12" r="1.300"/></svg>'
};
function homeCard(p){
  const tr=HOME.tab==='t';
  return `<div class="hcard" data-pid="${p.id}"><div class="hth"><div class="hfr">${p.thumb?`<img src="${p.thumb}" alt="">`:`<span>${I18N.tr('Vazio')}</span>`}</div><span class="hratio">${p.ratio||'16:9'}</span><span class="hdur">${homeDur(p.dur)}</span>${tr?'':`<div class="hov"><span>${hIco.go}${I18N.tr('Abrir')}</span></div>`}</div><div class="hin"><div><b title="${hEsc(p.name)}">${hEsc(p.name)}</b><span>${I18N.tr('Editado')} ${homeRel(p.updated)}</span></div><button class="hmore" data-pmenu="${p.id}" title="${I18N.tr('Mais opções')}">${hIco.more}</button></div></div>`;
}
function homeRender(){
  let h=document.getElementById('home');if(!h){h=document.createElement('div');h.id='home';document.body.appendChild(h)}
  const L=HOME.idx.filter(p=>!!p.trashed===(HOME.tab==='t')&&(!HOME.q||(p.name||'').toLowerCase().includes(HOME.q.toLowerCase()))).sort((a,b)=>b.updated-a.updated);
  const alive=HOME.idx.filter(p=>!p.trashed),nTr=HOME.idx.length-alive.length;
  const last=alive.slice().sort((a,b)=>b.updated-a.updated)[0];
  const fm=[['16:9','YouTube'],['9:16','TikTok · Reels'],['1:1','Instagram'],['4:5','Feed']];
  const shape=r=>{const [a,b]=r.split(':').map(Number),k=Math.min(36/a,36/b);return `<i style="width:${Math.round(a*k)}px;height:${Math.round(b*k)}px"></i>`};
  let body='';
  if(HOME.tab==='p'){
    body+=`<h1>${homeGreet()}</h1><p class="hsub">${I18N.tr('Continue de onde parou ou comece algo novo.')}</p>`;
    body+=`<section class="hhero"><div class="hres">${last?`<div class="hbig" data-pid="${last.id}"><div class="hfr">${last.thumb?`<img src="${last.thumb}" alt="">`:''}</div><div class="hplay"><svg viewBox="0 0 24 24"><path d="M6 4l14 8-14 8z"/></svg></div><div class="htl"></div></div><div class="hri"><span class="htag">${I18N.tr('Continuar')}</span><h2 title="${hEsc(last.name)}">${hEsc(last.name)}</h2><div class="hmeta"><span>${hIco.clock}${I18N.tr('Editado')} ${homeRel(last.updated)}</span><span>${hIco.frame}${last.ratio||'16:9'}</span><span>${hIco.lines}${last.clips||0} ${I18N.tr('clipes')} · ${homeDur(last.dur)}</span></div><div class="hsp"></div><button class="hbtn pri" data-pcont="${last.id}">${hIco.go}${I18N.tr('Continuar editando')}</button></div>`
      :`<div class="hempty"><b>${I18N.tr('Nada por aqui ainda')}</b><span>${I18N.tr('Escolha um formato ao lado ou arraste seus vídeos para cá.')}</span></div>`}</div>
    <div class="hnew"><h3>${I18N.tr('Novo projeto')}<a data-pnew="more">${I18N.tr('Mais formatos →')}</a></h3><div class="hfm">${fm.map(([r,n])=>`<button class="hf" data-pnew="${r}"><span class="hs">${shape(r)}</span><span><b>${r}</b><small>${n}</small></span></button>`).join('')}</div><div class="hdrop" id="hDrop">${hIco.up}<span>${I18N.tr('Solte vídeos aqui para começar')}</span></div></div></section>`;
  }
  body+=`<div class="hhead"><h2>${HOME.tab==='t'?I18N.tr('Lixeira'):I18N.tr('Seus projetos')}</h2><div class="htabs"><button data-ptab="p" class="${HOME.tab==='p'?'on':''}">${I18N.tr('Recentes')}</button><button data-ptab="t" class="${HOME.tab==='t'?'on':''}">${I18N.tr('Lixeira')}${nTr?` <em>${nTr}</em>`:''}</button></div></div>`;
  if(!L.length)body+=`<div class="hnone"><img class="ill" style="width:200px" src="img/ui/${HOME.q?'sem-resultados':'vazio-projetos'}.png" alt="">${HOME.tab==='t'?I18N.tr('A lixeira está vazia.'):(HOME.q?I18N.tr('Nenhum projeto encontrado.'):I18N.tr('Seus projetos aparecem aqui.'))}</div>`;
  else{
    const groups={},gk=p=>HOME.tab==='t'?'Na lixeira':homeGroup(p.updated);
    for(const p of L)(groups[gk(p)]=groups[gk(p)]||[]).push(p);
    for(const g of ['Hoje','Esta semana','Mais antigos','Na lixeira'])if(groups[g])body+=`<div class="hgl">${I18N.tr(g)}<em>${groups[g].length}</em></div><div class="hgrid ${HOME.view==='l'?'list':''}">${groups[g].map(p=>homeCard(p)).join('')}</div>`;
  }
  h.innerHTML=`<aside class="hside"><div class="hbrand"><b>ZL <i>Cut</i></b></div>
    <button class="hnewb" data-pnew="more">${hIco.plus}${I18N.tr('Novo projeto')}</button>
    <nav class="hnav"><a data-ptab="p" class="${HOME.tab==='p'?'on':''}">${hIco.proj}${I18N.tr('Projetos')}<span class="hcnt">${alive.length}</span></a><a data-ptab="t" class="${HOME.tab==='t'?'on':''}">${hIco.trash}${I18N.tr('Lixeira')}<span class="hcnt">${nTr}</span></a><a data-pset="1">${hIco.set}${I18N.tr('Configurações')}</a></nav>
    <div class="hsp"></div><a class="hsupp" data-psup="1">${hIco.heart}${I18N.tr('Apoiar o projeto')}</a><div class="hver">${I18N.tr('Versão')} ${VERSION}</div></aside>
  <main class="hmainc"><div class="htop"><label class="hsearch">${hIco.search}<input id="hQ" type="search" placeholder="${I18N.tr('Buscar projeto')}" value="${hEsc(HOME.q)}"></label><span class="hsp"></span><div class="hview"><button data-pview="g" class="${HOME.view==='g'?'on':''}" title="${I18N.tr('Grade')}">${hIco.grid}</button><button data-pview="l" class="${HOME.view==='l'?'on':''}" title="${I18N.tr('Lista')}">${hIco.list}</button></div></div>
  <div class="hmain">${body}<div class="hfoot"><span>© 1Byte Labs · ZL Cut</span><span>${I18N.tr('Salvamento automático ativo')}</span></div></div></main>`;
  const q=h.querySelector('#hQ');
  if(q&&HOME.q){q.focus();q.setSelectionRange(q.value.length,q.value.length)}
}
(function(){
  const st=document.createElement('style');
  st.textContent=`#home{position:fixed;inset:0;z-index:70;background:var(--deeper);color:var(--tx);display:flex;overflow:hidden}
#home svg{width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
#home .hsp{flex:1}
#home .hside{width:232px;flex:none;background:var(--deep);border-right:1px solid var(--line);display:flex;flex-direction:column;padding:18px 14px}
#home .hbrand{display:flex;align-items:center;gap:10px;padding:4px 8px 22px}
#home .hbrand b{font-size:28px;font-weight:900;letter-spacing:-.4px;line-height:1.1}#home .hbrand b i{font-style:normal;color:var(--ac)}#home .hbrand small{display:block;font-size:10.5px;color:var(--mut);margin-top:1px;letter-spacing:.4px}
#home .hnewb{display:flex;align-items:center;justify-content:center;gap:8px;height:42px;border-radius:11px;border:0;background:linear-gradient(135deg,var(--vio),color-mix(in srgb,var(--vio) 82%,#000));color:#fff;font-weight:600;box-shadow:0 8px 22px color-mix(in srgb,var(--vio) 40%,transparent);margin-bottom:18px;transition:.15s}
#home .hnewb:hover{transform:translateY(-1px);box-shadow:0 12px 28px color-mix(in srgb,var(--vio) 55%,transparent)}
#home .hnav{display:flex;flex-direction:column;gap:2px}
#home .hnav a{display:flex;align-items:center;gap:11px;padding:9px 10px;border-radius:9px;color:var(--mut);cursor:pointer;transition:.12s;position:relative}
#home .hnav a:hover{background:var(--panel);color:var(--tx)}#home .hnav a.on{background:var(--panel);color:var(--tx)}
#home .hnav a.on::before{content:"";position:absolute;left:-14px;top:9px;bottom:9px;width:3px;border-radius:0 3px 3px 0;background:var(--ac)}#home .hnav a.on svg{color:var(--ac)}
#home .hcnt{margin-left:auto;font-size:11px;color:var(--mut);background:var(--deeper);padding:1px 7px;border-radius:20px}
#home .hsupp{display:flex;align-items:center;gap:9px;padding:10px;border-radius:10px;color:var(--mut);font-size:13px;border:1px dashed var(--line);cursor:pointer}#home .hsupp:hover{color:#f2668b;border-color:#f2668b}
#home .hver{font-size:11px;color:var(--mut);padding:10px 8px 0}
#home .hmainc{flex:1;min-width:0;display:flex;flex-direction:column;position:relative}
#home .hmainc::before{content:"";position:absolute;inset:0 0 auto 0;height:340px;background:radial-gradient(60% 100% at 70% 0%,#7c5cf033,transparent 70%);pointer-events:none}
#home .htop{display:flex;align-items:center;gap:12px;padding:18px 34px;position:relative;z-index:2}
#home .hsearch{flex:1;max-width:460px;display:flex;align-items:center;gap:10px;background:var(--panel);border:1px solid var(--line);border-radius:11px;padding:0 14px;height:40px;color:var(--mut);transition:.15s}
#home .hsearch:focus-within{border-color:var(--ac);box-shadow:0 0 0 3px #7c5cf038}
#home .hsearch input{flex:1;background:none;border:0;outline:0;color:var(--tx);font:inherit;padding:0;min-width:0}
#home .hview{display:flex;background:var(--panel);border:1px solid var(--line);border-radius:9px;padding:3px}
#home .hview button{width:32px;height:28px;border-radius:6px;display:grid;place-items:center;color:var(--mut);background:none;border:0;padding:0}#home .hview button.on{background:var(--panel2);color:var(--tx)}#home .hview svg{width:16px;height:16px}
#home .hmain{flex:1;overflow:auto;padding:0 34px 30px;position:relative;z-index:1;display:flex;flex-direction:column}
#home .hmain::-webkit-scrollbar{width:10px}#home .hmain::-webkit-scrollbar-thumb{background:var(--line);border-radius:10px;border:3px solid transparent;background-clip:content-box}
#home h1{font-size:26px;font-weight:700;letter-spacing:-.5px}#home .hsub{color:var(--mut);margin:4px 0 22px}
#home .hhero{display:grid;grid-template-columns:1.8fr 1fr;gap:18px;margin-bottom:28px}
#home .hres{background:var(--panel);border:1px solid var(--line);border-radius:18px;overflow:hidden;display:flex;box-shadow:0 18px 50px #00000059;min-height:230px}
#home .hbig{flex:1.1;position:relative;background:#06080f;overflow:hidden;cursor:pointer;display:grid;place-items:center}
#home .hbig .hfr{position:absolute;inset:0;display:grid;place-items:center}#home .hbig img{width:100%;height:100%;object-fit:contain}
#home .hbig::after{content:"";position:absolute;inset:0;background:linear-gradient(to top,#080c18d9,transparent 55%);pointer-events:none}
#home .hplay{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);width:56px;height:56px;border-radius:50%;background:#ffffff29;backdrop-filter:blur(8px);border:1px solid #ffffff4d;display:grid;place-items:center;transition:.15s;z-index:2}
#home .hplay svg{fill:#fff;stroke:none;width:22px;height:22px;margin-left:3px}#home .hres:hover .hplay{transform:translate(-50%,-50%) scale(1.08);background:var(--vio)}
#home .htl{position:absolute;left:14px;right:14px;bottom:12px;height:22px;border-radius:3px;z-index:2;background:repeating-linear-gradient(90deg,#ffffff2e 0 14px,transparent 14px 17px)}
#home .hri{flex:1;padding:22px;display:flex;flex-direction:column;min-width:0}
#home .htag{align-self:flex-start;font-size:11px;font-weight:600;letter-spacing:.8px;text-transform:uppercase;color:var(--ac);background:#7c5cf029;padding:4px 9px;border-radius:20px}
#home .hri h2{font-size:21px;margin:14px 0 6px;letter-spacing:-.3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#home .hmeta{display:flex;flex-wrap:wrap;gap:6px 14px;color:var(--mut);font-size:12.5px}#home .hmeta span{display:flex;align-items:center;gap:6px}#home .hmeta svg{width:14px;height:14px}
#home .hbtn{height:40px;padding:0 16px;border-radius:10px;font-weight:600;display:flex;align-items:center;justify-content:center;gap:8px;white-space:nowrap;border:0;margin-top:18px}
#home .hbtn.pri{background:linear-gradient(135deg,var(--vio),color-mix(in srgb,var(--vio) 82%,#000));color:#fff;box-shadow:0 6px 18px color-mix(in srgb,var(--vio) 40%,transparent);transition:.15s}#home .hbtn.pri:hover{transform:translateY(-1px)}
#home .hempty{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;color:var(--mut);text-align:center;padding:20px}#home .hempty b{color:var(--tx);font-size:16px}
#home .hnew{background:var(--panel);border:1px solid var(--line);border-radius:18px;padding:20px;display:flex;flex-direction:column}
#home .hnew h3{font-size:15px;margin-bottom:14px;display:flex;justify-content:space-between;align-items:center}#home .hnew h3 a{font-size:12.5px;font-weight:500;color:var(--ac);cursor:pointer}
#home .hfm{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#home .hf{display:flex;align-items:center;gap:12px;padding:12px;border-radius:12px;background:var(--panel2);border:1px solid var(--line);transition:.15s;text-align:left;color:var(--tx)}
#home .hf:hover{border-color:var(--ac);background:color-mix(in srgb,var(--vio) 10%,transparent);transform:translateY(-2px)}
#home .hs{width:38px;height:38px;display:grid;place-items:center;flex:none}#home .hs i{display:block;border-radius:4px;background:linear-gradient(140deg,var(--ac),#5EE6C4);box-shadow:0 4px 12px color-mix(in srgb,var(--vio) 35%,transparent)}
#home .hf b{display:block;font-size:14px}#home .hf small{color:var(--mut);font-size:11.5px}
#home .hdrop{margin-top:12px;flex:1;min-height:64px;border:1.5px dashed var(--line);border-radius:12px;display:flex;align-items:center;justify-content:center;gap:10px;color:var(--mut);font-size:13px;transition:.15s}
#home .hdrop:hover,#home .hdrop.over{border-color:var(--ac);color:var(--tx);background:color-mix(in srgb,var(--vio) 7%,transparent)}#home .hdrop svg{color:var(--ac)}
#home .hhead{display:flex;align-items:center;gap:14px;margin-bottom:6px}#home .hhead h2{font-size:17px}
#home .htabs{display:flex;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:3px}
#home .htabs button{padding:6px 14px;border-radius:7px;color:var(--mut);font-size:13px;background:none;border:0}#home .htabs button.on{background:var(--panel2);color:var(--tx)}#home .htabs em{font-style:normal;font-size:11px;opacity:.8}
#home .hgl{font-size:12px;text-transform:uppercase;letter-spacing:1.2px;color:var(--mut);margin:20px 0 12px;display:flex;align-items:center;gap:10px}#home .hgl::after{content:"";flex:1;height:1px;background:var(--line)}#home .hgl em{font-style:normal;order:1;opacity:.7}#home .hgl::after{order:2}
#home .hgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:18px}
#home .hcard{background:var(--panel);border:1px solid var(--line);border-radius:14px;overflow:hidden;transition:.18s;cursor:pointer;position:relative}
#home .hcard:hover{transform:translateY(-4px);border-color:var(--ac);box-shadow:0 18px 50px #00000059}
#home .hth{aspect-ratio:16/9;position:relative;overflow:hidden;background:#06080f}
#home .hth .hfr{position:absolute;inset:0;display:grid;place-items:center;color:var(--mut);font-size:11px}#home .hth img{width:100%;height:100%;object-fit:contain}
#home .hratio{position:absolute;left:8px;top:8px;font-size:10.5px;font-weight:700;background:#050812c7;padding:2px 7px;border-radius:5px;color:var(--ac);z-index:2}
#home .hdur{position:absolute;right:8px;bottom:8px;font-size:11px;font-weight:600;background:#050812c7;padding:2px 7px;border-radius:5px;color:#fff;z-index:2}
#home .hov{position:absolute;inset:0;background:#080c188c;display:flex;align-items:center;justify-content:center;opacity:0;transition:.15s;z-index:3;pointer-events:none}#home .hcard:hover .hov{opacity:1}
#home .hov span{background:var(--vio);color:#fff;font-weight:600;padding:8px 16px;border-radius:9px;display:flex;gap:7px;align-items:center}
#home .hin{padding:12px 14px 13px;display:flex;align-items:flex-start;gap:8px}#home .hin div{flex:1;min-width:0}
#home .hin b{display:block;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#home .hin span{color:var(--mut);font-size:12px}
#home .hmore{width:28px;height:28px;border-radius:8px;display:grid;place-items:center;color:var(--mut);margin:-2px -4px 0 0;background:none;border:0;padding:0;position:relative;z-index:4}#home .hmore:hover{background:var(--panel2);color:var(--tx)}
#home .hgrid.list{grid-template-columns:1fr;gap:8px}#home .hgrid.list .hcard{display:flex;align-items:center}#home .hgrid.list .hth{width:150px;flex:none;aspect-ratio:16/9}#home .hgrid.list .hin{flex:1}
#home .hnone{padding:60px 0;text-align:center;color:var(--mut)}
#home .hfoot{margin-top:auto;padding-top:30px;display:flex;justify-content:space-between;color:var(--mut);font-size:12px}
@media(max-width:1100px){#home .hhero{grid-template-columns:1fr}}
@media(max-width:820px){#home .hside{display:none}}
.hmenu{position:fixed;z-index:95;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:4px;box-shadow:0 12px 32px #000a;min-width:170px}.hmenu div{padding:7px 12px;border-radius:7px;cursor:pointer;font-size:12.5px}.hmenu div:hover{background:var(--panel3)}.hmenu div.dg{color:#ff7a7a}
`;
  document.head.appendChild(st);
  const hm=()=>document.querySelectorAll('.hmenu').forEach(m=>m.remove());
  document.addEventListener('pointerdown',e=>{if(!e.target.closest('.hmenu,[data-pmenu]'))hm()},true);
  document.addEventListener('click',async e=>{
    const hmEl=document.getElementById('home');if(!hmEl||!hmEl.contains(e.target))return;
    let b;
    if(b=e.target.closest('[data-pmenu]')){
      e.stopPropagation();hm();const id=b.dataset.pmenu,p=HOME.idx.find(x=>x.id===id),tr=!!(p&&p.trashed);
      const r=b.getBoundingClientRect(),m=document.createElement('div');m.className='hmenu';m.style.left=Math.min(r.left,innerWidth-190)+'px';m.style.top=(r.bottom+4)+'px';
      m.innerHTML=tr?`<div data-pa="restore" data-id="${id}">${I18N.tr('Restaurar')}</div><div class="dg" data-pa="del" data-id="${id}">${I18N.tr('Excluir definitivamente')}</div>`
        :`<div data-pa="open" data-id="${id}">${I18N.tr('Abrir')}</div><div data-pa="ren" data-id="${id}">${I18N.tr('Renomear')}</div><div data-pa="dup" data-id="${id}">${I18N.tr('Duplicar')}</div><div class="dg" data-pa="trash" data-id="${id}">${I18N.tr('Excluir')}</div>`;
      document.body.appendChild(m);
      /* sem espaço embaixo, o menu abre para cima */
      if(r.bottom+4+m.offsetHeight>innerHeight-8)m.style.top=Math.max(8,r.top-4-m.offsetHeight)+'px';return}
    if(b=e.target.closest('[data-pcont]')){homeOpen(b.dataset.pcont);return}
    if(b=e.target.closest('[data-pnew]')){const v=b.dataset.pnew;await homeNew(v==='more'?'16:9':v,v==='more');return}
    if(b=e.target.closest('[data-ptab]')){HOME.tab=b.dataset.ptab;homeRender();return}
    if(b=e.target.closest('[data-pview]')){HOME.view=b.dataset.pview;homeRender();return}
    if(b=e.target.closest('[data-pset]')){openSettings();return}
    if(b=e.target.closest('[data-psup]')){openUrl('https://livepix.gg/1bytelabs');return}
    if(b=e.target.closest('.hcard,.hbig')){if(HOME.tab==='t')return;homeOpen(b.dataset.pid);return}
  });
  document.addEventListener('dblclick',e=>{const c=e.target.closest&&e.target.closest('#home .hcard');if(c&&HOME.tab==='t')return});
  document.addEventListener('click',async e=>{
    const a=e.target.closest&&e.target.closest('.hmenu [data-pa]');if(!a)return;
    const id=a.dataset.id,act=a.dataset.pa,p=HOME.idx.find(x=>x.id===id);hm();if(!p)return;
    const d=await homeDir();
    if(act==='open'){homeOpen(id)}
    else if(act==='ren'){
      const m=modal(`<h3>${I18N.tr('Renomear projeto')}</h3><div class="f"><input id="rnV" type="text" value="${hEsc(p.name)}" style="width:100%"></div><div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px"><button id="rnC">${I18N.tr('Cancelar')}</button><button class="pri" id="rnO">OK</button></div>`,400);
      const inp=m.querySelector('#rnV');inp.focus();inp.select();
      const go=async()=>{const v=inp.value.trim();closeModal(m);if(v){p.name=v;await homeSaveIdx();homeRender()}};
      m.querySelector('#rnC').onclick=()=>closeModal(m);m.querySelector('#rnO').onclick=go;inp.onkeydown=ev=>{if(ev.key==='Enter')go();if(ev.key==='Escape')closeModal(m)};
    }else if(act==='dup'){
      const rd=await hc({type:'read-text',path:p.ext&&!p.fallback?p.ext:`${d}\\${id}.zlcut`});if(!rd.ok)return;
      const nid='p'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
      await hc({type:'write-text',path:`${d}\\${nid}.zlcut`,data:rd.text});
      HOME.idx.push(Object.assign({},p,{ext:undefined,fallback:false,id:nid,name:p.name+' ('+I18N.tr('cópia')+')',updated:Date.now()}));await homeSaveIdx();homeRender();
    }else if(act==='trash'){p.trashed=true;await homeSaveIdx();homeRender();toast(I18N.tr('Movido para a lixeira'))}
    else if(act==='restore'){p.trashed=false;await homeSaveIdx();homeRender()}
    else if(act==='del'){
      if(!confirm(I18N.tr('Excluir definitivamente este projeto? Não dá para desfazer.')))return;
      await hc({type:'file-del',path:`${d}\\${id}.zlcut`});HOME.idx=HOME.idx.filter(x=>x.id!==id);await homeSaveIdx();homeRender();
    }
  });
  document.addEventListener('input',e=>{if(e.target.id==='hQ'){HOME.q=e.target.value;homeRender()}});
  document.addEventListener('contextmenu',e=>{const c=e.target.closest&&e.target.closest('#home .hcard');if(c){e.preventDefault();c.querySelector('[data-pmenu]').dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
  // arrastar vídeos para a tela inicial cria um projeto já com eles
  const _oh=onHost;
  onHost=function(m){
    if(m&&m.type==='picked'&&HOME.open){
      homeNew('16:9').then(()=>{_oh(m);setTimeout(()=>{
        const L=[...media.values()];if(!L.length)return;
        const v=L.find(x=>x.kind==='video'&&x.vw&&x.vh);if(v&&v.vh>v.vw){$('#selRatio').value='9:16';$('#selRatio').dispatchEvent(new Event('change'))}
        for(const x of L)addMedia(x);refresh();
      },900)});return;
    }
    _oh(m);
  };
  // atalho no menu: voltar à tela inicial; "Novo projeto" cria já com nome automático
  const bh=document.createElement('button');bh.id='bHome';mkIco(bh,'<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10M10 20v-6h4v6"/>',I18N.tr('Início'));bh.title=I18N.tr('Voltar à tela inicial (salva o projeto)');bh.onclick=()=>homeGoHome();$('#menus').insertBefore(bh,$('#menus').firstChild);
  document.addEventListener('i18n',()=>{bh.lastChild.textContent=I18N.tr('Início')});
  newProject=async function(){
    if(!proj.id&&clips.length&&dirty&&!(await guardDirty()))return;
    await homeNew('16:9',true);
  };
  window.homeBoot=()=>{if(HOST)homeShow()};
})();

/* ---- rastreamento direto da aba do texto/sticker: marca no vídeo, rastreia e aplica ---- */
$('#ibody').addEventListener('click',e=>{
  const b=e.target.closest('[data-trkm],[data-trkgo],[data-trkstop]');if(!b)return;
  const c=sel();if(!c||c.type==='video')return;const v=trkSrc();
  if(!v){toast('Adicione um vídeo à linha do tempo para rastrear um objeto');return}
  if(b.dataset.trkm){TRK_AUTO=c.id;setTrkSt(b.dataset.trkm==='rect'?'Arraste um retângulo em volta do objeto no reprodutor.':'Desenhe em volta do objeto no reprodutor.');window.zlTrackMark(v,b.dataset.trkm);renderInsp()}
  else if(b.dataset.trkgo){if(!trkBusy&&TRK_BOX&&TRK_BOX.clip===v.id){TRK_AUTO=c.id;trkRun(v)}}
  else if(b.dataset.trkstop)trkCancel=true;
});
{
  const _tr=trkRun;
  trkRun=async function(c){
    await _tr(c);const id=TRK_AUTO;TRK_AUTO=null;if(!id)return;
    const tg=clips.find(k=>k.id===id);
    if(tg&&!trkCancel&&TRK_RES&&TRK_RES.clip===c.id&&TRK_RES.pts.length>1){trkApply(c,tg);TRK_ST=I18N.tr('Movimento aplicado.');renderInsp()}
  };
}


/* ---------- componentes baixados sob demanda (ffmpeg, legendas) ---------- */
let FFOK=true,FFASKED=false,FFM=null,FFST='',MODMB={};
function modelConfirm(q){
  const t=q==='gpu'?'Preciso na placa de vídeo (modelo de 574 MB)':q==='precise'?'Preciso no processador (modelo de 574 MB)':'Rápido no processador (modelo de 190 MB)';
  return I18N.tr('Para gerar legendas, o ZL Cut vai baixar:')+'\n\n'+I18N.tr(t)+'\n\n'+I18N.tr('Os arquivos vêm direto das fontes oficiais (github.com e huggingface.co), são verificados e ficam no seu computador. É feito uma única vez.')+'\n\n'+I18N.tr('Baixar agora?');
}
function compHost(m){
  if(m.type==='model-rm-fail'){toast(I18N.tr('Não foi possível remover o modelo (ele pode estar em uso):')+' '+m.error);return}
  if(m.type==='models'){MODMB=m.mb||{};FFOK=m.ffmpeg!==false;if(!FFOK&&!FFASKED&&HOST){FFASKED=true;setTimeout(()=>ffPrompt(false),400)}try{refreshExtras()}catch(e){}}
  else if(m.type==='comp-progress'&&m.id==='ffmpeg'){FFST=(m.pct||0)+'% ('+(m.mb||0)+' MB)';ffDraw();try{refreshExtras()}catch(e){}}
  else if(m.type==='comp-done'&&m.id==='ffmpeg'){
    if(m.ok){FFOK=true;FFST='';if(FFM){closeModal(FFM);FFM=null}toast(I18N.tr('Motor de vídeo instalado! Tudo pronto para editar e exportar.'));if(HOST)HOST.postMessage({type:'model-status'})}
    else{FFST='';FFM&&(FFM.dataset.err=m.cancelled?'':(m.error||'Erro'));FFM&&(FFM.dataset.busy='');ffDraw()}
    try{refreshExtras()}catch(e){}
  }
}
function ffPrompt(forced){
  if(FFM&&FFM.isConnected)return;
  FFM=modal('<div id="ffB"></div>',520);FFM.dataset.forced=forced?'1':'';
  FFM.addEventListener('click',e=>{
    const b=e.target.closest('[data-ffa]');if(!b)return;
    if(b.dataset.ffa==='go'){FFM.dataset.err='';FFM.dataset.busy='1';FFST='0%';HOST.postMessage({type:'comp-install',id:'ffmpeg'});ffDraw()}
    else if(b.dataset.ffa==='cancel'){HOST.postMessage({type:'comp-cancel'})}
    else if(b.dataset.ffa==='later'){closeModal(FFM);FFM=null}
  });
  ffDraw();
}
function ffDraw(){
  if(!FFM||!FFM.isConnected)return;
  const busy=!!FFM.dataset.busy,err=FFM.dataset.err;
  const pc=parseInt(FFST)||0;
  FFM.querySelector('#ffB').innerHTML=`<h3>${I18N.tr('Falta o motor de vídeo (ffmpeg)')}</h3>
  <p style="line-height:1.55;margin:0 0 10px">${I18N.tr('O ZL Cut usa o ffmpeg para exportar vídeos, criar miniaturas e tratar o áudio. <b>Sem ele não é possível exportar vídeo nem usar a maior parte da edição.</b>')}</p>
  <p class="hint" style="line-height:1.55;margin:0 0 14px">${I18N.tr('O ffmpeg é um programa gratuito e de código aberto, feito por terceiros. Por isso ele não vem dentro do instalador: o ZL Cut baixa direto do site oficial (gyan.dev), uma única vez, cerca de 75 MB, e confere a integridade do arquivo.')}</p>
  ${busy?`<div style="height:8px;background:var(--panel2);border-radius:6px;overflow:hidden;margin:6px 0"><i style="display:block;height:100%;width:${pc}%;background:linear-gradient(90deg,var(--vio),var(--ac))"></i></div><div class="hint">${I18N.tr('Baixando…')} ${FFST}</div>`:''}
  ${err?`<div style="color:#ff8a8a;margin:6px 0;line-height:1.4">${esc(err)}</div>`:''}
  <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px">
    ${busy?`<button data-ffa="cancel">${I18N.tr('Cancelar')}</button>`:`${FFM.dataset.forced?`<button data-ffa="later">${I18N.tr('Fechar')}</button>`:`<button data-ffa="later">${I18N.tr('Agora não')}</button>`}<button class="pri" data-ffa="go">${err?I18N.tr('Tentar de novo'):I18N.tr('Baixar agora')}</button>`}
  </div>`;
}
{
  const _be3=$('#bExport').onclick;
  $('#bExport').onclick=function(){if(HOST&&!FFOK){ffPrompt(true);return}return _be3.apply(this,arguments)};
}
function openLicenses(){
  const rows=[
    ['ZL Cut','1Byte Labs · gratuito e de código aberto','—'],
    ['ffmpeg (motor de vídeo)','GPL v3 · ffmpeg.org / build de gyan.dev','Baixado do site oficial'],
    ['whisper.cpp (legendas no processador)','MIT · github.com/ggml-org/whisper.cpp','Baixado do site oficial'],
    ['Whisper (modelos de legenda, OpenAI)','MIT · huggingface.co/ggerganov/whisper.cpp','Baixado do site oficial'],
    ['whisper.cpp com Vulkan (legendas na placa de vídeo)','MIT · github.com/ggml-org/whisper.cpp','Vem no programa'],
    ['Silero VAD (detector de voz)','MIT · github.com/snakers4/silero-vad','Baixado do site oficial'],
    ['ONNX Runtime e DirectML (IA de fundo)','MIT / licença Microsoft · nuget.org','Baixado do site oficial'],
    ['U²-Net (modelo de remoção de fundo)','Apache-2.0 · github.com/xuebinqin/U-2-Net','Baixado do site oficial'],
    ['Modelo de redução de ruído (rnnoise-models)','Sem direitos autorais · github.com/GregorR/rnnoise-models','Baixado do site oficial'],
    ['WebView2 e SharpCompress','Microsoft (runtime) · MIT (SharpCompress)','Parte do programa']
  ];
  const m=modal(`<h3>${I18N.tr('Licenças e componentes')}</h3><div class="hint" style="margin-bottom:8px;line-height:1.5">${I18N.tr('O ZL Cut é gratuito. Os componentes de terceiros abaixo não vêm no instalador nem no repositório: são baixados direto das fontes oficiais, cada um com a sua licença.')}</div>
  <div style="max-height:52vh;overflow:auto">${rows.map(r=>`<div style="padding:8px 0;border-bottom:1px solid var(--line)"><b>${I18N.tr(r[0])}</b><div class="hint">${I18N.tr(r[1])}${r[2]!=='—'?' · '+I18N.tr(r[2]):''}</div></div>`).join('')}</div>
  <div style="text-align:right;margin-top:14px"><button class="pri" id="licX">${I18N.tr('Fechar')}</button></div>`,640);
  m.querySelector('#licX').onclick=()=>closeModal(m);
}


/* ---------- remover silêncios (decupagem automática) ---------- */
{
  const st=document.createElement('style');
  st.textContent=`.silcard{margin:2px 0 10px}.silbtn{width:100%;display:flex;flex-direction:column;gap:3px;align-items:flex-start;text-align:left;padding:10px 12px;border-radius:9px;border:1px solid var(--line);background:linear-gradient(135deg,color-mix(in srgb,var(--vio) 13%,transparent),#5EE6C411);cursor:pointer;color:var(--tx)}.silbtn:hover{border-color:var(--ac)}.silbtn span{font-size:11px;color:var(--mut);font-weight:400}`;
  document.head.appendChild(st);
}
function silTarget(){const c=sel();if(!c||!((c.type==='video'&&!c.noAudio)||c.type==='audio'))return null;const m=media.get(c.media);return m&&m.path?c:null}
function silOpen(){
  if(!HOST){toast(I18N.tr('Disponível no aplicativo instalado.'));return}
  if(!FFOK){ffPrompt(true);return}
  const c=silTarget();if(!c){toast(I18N.tr('Selecione um clipe de vídeo ou de áudio na linha do tempo.'));return}
  const S={thr:-35,min:0.5,mar:0.1,res:null,busy:false,seq:0,tm:0,raw:null};
  const m=modal(`<h3>${I18N.tr('Remover silêncios')}</h3>
  <div class="hint" style="margin-bottom:10px;line-height:1.5">${I18N.tr('Acha as pausas do clipe selecionado e corta cada uma, juntando a fala. Cada trecho vira um clipe na linha do tempo; dá para ajustar as pontas depois, ou desfazer com Ctrl+Z.')}</div>
  <div class="f"><label>${I18N.tr('Limiar de silêncio')}</label><input type="range" id="sgT" min="-55" max="-15" step="1" value="-35"><span id="sgTv" style="width:60px;text-align:right"></span></div>
  <div class="hint" style="margin:-2px 0 6px">${I18N.tr('Quanto mais alto, mais sons baixos contam como silêncio. Se cortar fala, abaixe.')}</div>
  <div class="f"><label>${I18N.tr('Pausa mínima')}</label><input type="range" id="sgM" min="0.2" max="2" step="0.05" value="0.5"><span id="sgMv" style="width:60px;text-align:right"></span></div>
  <div class="f"><label>${I18N.tr('Margem a manter')}</label><input type="range" id="sgG" min="0" max="0.4" step="0.01" value="0.1"><span id="sgGv" style="width:60px;text-align:right"></span></div>
  <div class="hint" style="margin:-2px 0 6px">${I18N.tr('Deixa um respiro antes e depois da fala, para não cortar o começo das palavras.')}</div>
  <div id="sgR" style="padding:10px 12px;border-radius:8px;background:var(--panel2);margin:10px 0;min-height:20px"></div>
  <div style="display:flex;justify-content:flex-end;gap:8px"><button id="sgX">${I18N.tr('Cancelar')}</button><button class="pri" id="sgOk" disabled>${I18N.tr('Aplicar')}</button></div>`,520);
  const q=id=>m.querySelector('#'+id);
  const fmt=v=>String(Math.round(v*10)/10).replace('.',',');
  function labels(){q('sgTv').textContent=S.thr+' dB';q('sgMv').textContent=fmt(S.min)+' s';q('sgGv').textContent=fmt(S.mar)+' s'}
  function calc(){
    if(!S.raw)return null;
    const sp=c.speed||1,sil=[];
    for(const [a,b] of S.raw){const s=a/sp+S.mar,e=b/sp-S.mar;if(e-s>=0.05)sil.push([Math.max(0,s),Math.min(c.dur,e)])}
    return sil;
  }
  function show(){
    const r=q('sgR'),ok=q('sgOk');
    if(S.busy){r.textContent=I18N.tr('Analisando o áudio…');ok.disabled=true;return}
    if(S.err){r.textContent=S.err;ok.disabled=true;return}
    const sil=calc();S.res=sil;if(!sil){r.textContent='';ok.disabled=true;return}
    const tot=sil.reduce((a,[s,e])=>a+(e-s),0);
    if(!sil.length){r.textContent=I18N.tr('Nenhuma pausa encontrada com esses ajustes.');ok.disabled=true;return}
    if(tot>=c.dur-0.1){r.textContent=I18N.tr('O clipe inteiro seria cortado. Abaixe o limiar de silêncio.');ok.disabled=true;return}
    r.innerHTML=`<b>${sil.length}</b> ${I18N.tr(sil.length===1?'pausa':'pausas')} · <b>${fmt(tot)} s</b> ${I18N.tr('a menos')} <span class="hint">(${fmt(c.dur)} s → ${fmt(c.dur-tot)} s)</span>`;ok.disabled=false;
  }
  async function analyze(){
    const my=++S.seq;S.busy=true;S.err='';show();
    const mm=media.get(c.media);
    const r=await hc({type:'silence-detect',path:mm.path,start:c.in,dur:c.dur*(c.speed||1),thr:S.thr,min:S.min});
    if(my!==S.seq)return;
    S.busy=false;if(r.ok){S.raw=r.ranges}else{S.raw=null;S.err=r.error||I18N.tr('Não foi possível analisar o áudio.')}show();
  }
  const later=()=>{clearTimeout(S.tm);S.tm=setTimeout(analyze,350)};
  q('sgT').oninput=()=>{S.thr=+q('sgT').value;labels();later()};
  q('sgM').oninput=()=>{S.min=+q('sgM').value;labels();later()};
  q('sgG').oninput=()=>{S.mar=+q('sgG').value;labels();show()};
  q('sgX').onclick=()=>{S.seq++;closeModal(m)};
  q('sgOk').onclick=()=>{if(!S.res||!S.res.length)return;S.seq++;closeModal(m);silApply(c,S.res)};
  labels();analyze();
}
function silApply(c,sil,opt){
  opt=Object.assign({ripple:true,snap:true,msg:true},opt||{});
  const grp=opt.only?[c]:clips.filter(k=>k===c||(c.link&&k.link===c.link&&Math.abs(k.start-c.start)<0.02&&Math.abs(k.dur-c.dur)<0.02));
  const start0=c.start,end0=c.start+c.dur,tracks=new Set(grp.map(k=>k.track));
  const removed=sil.reduce((a,[s,e])=>a+(e-s),0);
  const later=opt.ripple?clips.filter(k=>!grp.includes(k)&&tracks.has(k.track)&&k.start>=end0-0.001):[];
  if(opt.snap)snap();
  const cut=(t0,l)=>{
    const r=Object.assign({},t0,{id:'c'+uid++,start:t0.start+l,in:t0.in+l*t0.speed,dur:t0.dur-l,fi:0,tin:''});
    r.kf=kfClone(t0.kf);if(r.kf)kfSplit(t0,r,l);fxlSplit(t0,r,l);
    t0.dur=l;t0.fo=0;t0.tout='';clips.push(r);return r;
  };
  let firstPiece=null;
  for(const g of grp){
    const pieces=[g];
    for(let i=sil.length-1;i>=0;i--){
      const S=start0+sil[i][0],E=start0+sil[i][1];
      const tail=E<g.start+g.dur-0.02?cut(g,E-g.start):null;
      if(tail)pieces.push(tail);
      if(S>g.start+0.02){const mid=cut(g,S-g.start);clips=clips.filter(k=>k!==mid)}
      else{clips=clips.filter(k=>k!==g);pieces.splice(pieces.indexOf(g),1)}
    }
    pieces.sort((a,b)=>a.start-b.start);
    if(opt.ripple){let x=start0;for(const p of pieces){p.start=x;x+=p.dur}}
    if(g===c||!firstPiece)firstPiece=pieces[0]||firstPiece;
  }
  for(const k of later)k.start=Math.max(0,k.start-removed);
  selId=firstPiece?firstPiece.id:null;
  cleanObjs();if(mainMag&&!opt.noCompact)compactMain();refresh();
  if(opt.msg)toast(`${I18N.tr('Silêncios removidos:')} ${sil.length} ${I18N.tr(sil.length===1?'pausa':'pausas')} · ${Math.round(removed*10)/10} s`);
  return firstPiece;
}
$('#bSil').onclick=()=>silOpen();

/* ---------- copiar e colar atributos (botão direito no clipe) ---------- */
let ATTR=null;
function attrCopy(c){
  c=c||sel();if(!c){toast(I18N.tr('Selecione um clipe'));return}
  ATTR={vals:prPick(c,'all'),type:c.type};
  toast(I18N.tr('Atributos copiados. Clique com o botão direito em outro clipe para colar.'));
}
function attrPaste(scope){
  if(!ATTR){toast(I18N.tr('Copie os atributos de um clipe primeiro.'));return}
  const SS=msel(),tg=SS.size>1?clips.filter(k=>SS.has(k.id)):[sel()].filter(Boolean);
  if(!tg.length)return;
  const keys=new Set(PR_KEYS[scope==='all'?'all':scope]);
  snap();let n=0;
  for(const k of tg){
    let ch=0;
    for(const key of keys){
      const isA=PR_AUDIO.includes(key);
      if(isA?!prCanAudio(k):!(prCanVisual(k)||k.type==='text'))continue;
      const nv=jclone(ATTR.vals[key]);if(JSON.stringify(k[key])!==JSON.stringify(nv)){k[key]=nv;ch++}
    }
    if(ch)n++;
  }
  refresh();toast(n?`${I18N.tr('Atributos colados em')} ${n} ${I18N.tr(n===1?'clipe':'clipes')}`:I18N.tr('Nada mudou: os clipes já estão iguais.'));
}
ACT.push(['copyattr','Copiar atributos do clipe','Linha do tempo',['Ctrl+Alt+C'],()=>attrCopy()],
         ['pasteattr','Colar atributos no clipe','Linha do tempo',['Ctrl+Alt+V'],()=>attrPaste('all')],
         ['silence','Remover silêncios','Linha do tempo',[],()=>silOpen()]);
try{buildKeymap()}catch(e){}


/* ---------- Aprimorar imagem: prévia aproximada (nitidez por filtro SVG) ---------- */
{
  const NS='http://www.w3.org/2000/svg';
  [[1,0.25],[2,0.5],[3,0.85]].forEach(([n,a])=>{
    const f=document.createElementNS(NS,'filter');f.id='zlEnh'+n;f.setAttribute('color-interpolation-filters','sRGB');
    const cm=document.createElementNS(NS,'feConvolveMatrix');cm.setAttribute('order','3');cm.setAttribute('preserveAlpha','true');
    cm.setAttribute('kernelMatrix',`0 ${-a} 0 ${-a} ${1+4*a} ${-a} 0 ${-a} 0`);f.appendChild(cm);gdefs.appendChild(f);
  });
}
function enhCss(c){const e=c.enh||0;return e>0.5?' url(#zlEnh'+(e<34?1:e<67?2:3)+')':''}

/* ---------- decorações do clipe na linha do tempo: etiquetas, linha de volume e alças de fade ---------- */
{
  const st=document.createElement('style');
  st.textContent=`.clip .cbd{position:absolute;left:5px;bottom:2px;display:flex;gap:3px;z-index:3}
.clip .cbd b{font-size:9px;font-weight:700;padding:1px 6px;border-radius:6px;background:#000b;color:#fff;border:1px solid #ffffff44;cursor:pointer;letter-spacing:.2px}
.clip .cbd b:hover{background:var(--vio)}
.clip .vln{position:absolute;left:0;right:0;height:11px;margin-top:-5px;cursor:ns-resize;z-index:4;display:none}
.clip:hover .vln,.clip.sel .vln{display:block}
.clip .vln::after{content:'';position:absolute;left:0;right:0;top:4px;height:2px;background:#fff;box-shadow:0 0 3px #000c;border-radius:2px}
.clip .vkp{position:absolute;width:9px;height:9px;margin:-4px 0 0 -4px;border-radius:50%;background:#fff;border:1px solid #000a;z-index:6;cursor:grab;display:none}
.clip:hover .vkp,.clip.sel .vkp{display:block}
.clip .vsv{position:absolute;left:0;top:0;width:100%;height:100%;z-index:3;pointer-events:none;display:none}
.clip:hover .vsv,.clip.sel .vsv{display:block}
.clip .fh{position:absolute;top:3px;width:11px;height:11px;margin-left:-5px;border-radius:50%;background:#fff;border:1px solid #000a;z-index:6;cursor:ew-resize;display:none;box-shadow:0 0 3px #0008}
.clip:hover .fh,.clip.sel .fh{display:block}
.clip .fr{position:absolute;top:0;bottom:0;background:#0006;pointer-events:none;z-index:2}
.clip.video .cbd{bottom:auto;top:20px}
.clip.video{top:4px;height:44px;align-items:flex-start;padding:0;background-image:none}
.clip.video .tl{position:absolute;left:0;right:0;top:0;overflow:hidden;background:#06201d}
.clip.video .tl i{position:absolute;top:0;height:100%;background-repeat:no-repeat;box-shadow:inset -1px 0 0 #0006}
.clip .lkb{position:absolute;right:4px;bottom:3px;z-index:4;font-size:10px;line-height:1;font-style:normal;background:rgba(14,14,22,.72);border-radius:4px;padding:2px 3px;pointer-events:none}.clip.video .vw{position:absolute;left:0;right:0;top:24px;bottom:0;z-index:1;background-color:#0a2a2c99;background-repeat:no-repeat}
.clip.video .lb{position:absolute;left:5px;top:2px;z-index:3;max-width:calc(100% - 10px);overflow:hidden;text-overflow:ellipsis;background:#000a;border-radius:4px;padding:0 6px;line-height:16px;pointer-events:none}
.clip.video .fr{top:0}
#zTip{position:fixed;z-index:200;background:#000d;color:#fff;font-size:11px;padding:3px 8px;border-radius:6px;pointer-events:none;display:none}`;
  document.head.appendChild(st);
  const tip=document.createElement('div');tip.id='zTip';document.body.appendChild(tip);
  const showTip=(e,t)=>{tip.textContent=t;tip.style.display='block';tip.style.left=(e.clientX+14)+'px';tip.style.top=(e.clientY-26)+'px'};
  const hideTip=()=>{tip.style.display='none'};
  const fmtS=v=>(Math.round(v*10)/10).toString().replace('.',',')+' s';
  const hasSnd=c=>(c.type==='video'&&!c.noAudio)||c.type==='audio';
  const isV=c=>c&&c.type==='video';
  const volY=(v,c)=>{v=Math.min(2,Math.max(0,v));return isV(c)?96-v/2*34:92-v/2*84};     // % da altura do clipe (no vídeo, só a faixa da onda)
  const yToVol=(py,r,c)=>{const f=(py-r.top)/r.height*100;return Math.min(2,Math.max(0,Math.round((isV(c)?(96-f)/34*2:(92-f)/84*2)*100)/100))};
  const drag=(e,move,done)=>{
    e.preventDefault();e.stopPropagation();
    const mv=ev=>move(ev),up=ev=>{window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);hideTip();done&&done(ev)};
    window.addEventListener('pointermove',mv);window.addEventListener('pointerup',up);
  };
  const BADGES=c=>{
    const a=[];
    if((c.enh||0)>0.5)a.push(['Aprimorar imagem','c']);
    if(c.type!=='audio'&&c.type!=='text'&&(Math.abs((c.br??100)-100)>0.5||Math.abs((c.ct??100)-100)>0.5||Math.abs((c.sa??100)-100)>0.5||hasGrade(c)))a.push(['Cor','c']);
    return a;
  };
  /* clipe de vídeo estilo editor profissional: miniaturas em cima e, logo abaixo, a faixa da onda do áudio (com a linha de volume) */
  let SPN=0;
  /* a faixa de miniaturas é uma imagem grande: vira uma regra de CSS uma única vez (em vez de repetir a string em cada quadradinho) */
  const stripCls=m=>{if(m._scSrc!==m.strip){m._scSrc=m.strip;m._sc='sp'+(++SPN);const st=document.createElement('style');st.textContent='.'+m._sc+'{background-image:url("'+m.strip+'")}';document.head.appendChild(st)}return m._sc};
  function filmstrip(d,c,w){
    if(c.type!=='video')return;
    const m=media.get(c.media);if(!m)return;
    const snd=hasSnd(c),TH=Math.max(16,Math.round(44*TZ)-2);
    d.style.backgroundImage='none';d.style.backgroundColor='#0f3b36';
    const tl=document.createElement('div');tl.className='tl';tl.style.height=TH+'px';
    if(m.strip&&m.stripK){
      const fw=Math.max(24,Math.round(TH*(m.vw||16)/(m.vh||9))),sp=c.speed||1,n=Math.min(260,Math.ceil(w/fw)+1),tw=w/Math.ceil(w/fw);
      for(let i=0;i<Math.ceil(w/fw)&&i<260;i++){
        const tm=c.in+((i+0.5)*tw/pps)*sp,f=Math.max(0,Math.min(m.stripK-1,Math.floor(tm/m.dur*m.stripK)));
        const e=document.createElement('i');e.style.left=(i*tw)+'px';e.style.width=tw+'px';
        e.className=stripCls(m);e.style.backgroundSize=(m.stripK*tw)+'px 100%';e.style.backgroundPosition=(-f*tw)+'px 0';
        tl.appendChild(e);
      }
    }else if(m.thumb){tl.style.backgroundImage='url("'+m.thumb+'")';tl.style.backgroundSize='auto 100%';tl.style.backgroundRepeat='repeat-x'}
    d.insertBefore(tl,d.firstChild);
    if(snd){
      const vw=document.createElement('div');vw.className='vw';
      if(m.wave){const per=m.wavePer||(m.dur/1200),full=m.dur/per*0+m.dur/(c.speed||1)*pps;vw.style.backgroundImage='url('+m.wave+')';vw.style.backgroundSize=full+'px '+waveVol(c)+'%';vw.style.backgroundPosition=(-c.in/(c.speed||1)*pps)+'px 50%'}
      d.insertBefore(vw,tl.nextSibling);
    }
  }
  function decorateClips(){
    for(const d of document.querySelectorAll('#lanes .clip')){
      const c=clips.find(k=>k.id===d.dataset.id);if(!c)continue;
      if(d.classList.contains('comp'))continue;
      const w=c.dur*pps;
      filmstrip(d,c,w);
      if(c.link&&w>=36&&clips.some(k=>k!==c&&k.link===c.link)){const lb=document.createElement('i');lb.className='lkb';lb.textContent='🔗';lb.title=I18N.tr('Vinculado: anda junto com os clipes ligados a ele');d.appendChild(lb)}
      if(w>=70){
        const bs=BADGES(c);
        if(bs.length){
          const box=document.createElement('div');box.className='cbd';
          const maxN=Math.max(1,Math.floor((w-20)/90));
          bs.slice(0,maxN).forEach(([n,tab])=>{
            const b=document.createElement('b');b.textContent=I18N.tr(n);b.title=I18N.tr('Clique para abrir este ajuste');
            b.addEventListener('pointerdown',ev=>{ev.stopPropagation()});
            b.addEventListener('click',ev=>{ev.stopPropagation();selId=c.id;refresh();setTimeout(()=>{const bt=document.querySelector('.itabs [data-it="'+tab+'"]');if(bt)bt.click()},0)});
            box.appendChild(b);
          });
          if(bs.length>maxN){const b=document.createElement('b');b.textContent='+'+(bs.length-maxN);b.style.pointerEvents='none';box.appendChild(b)}
          d.appendChild(box);
        }
      }
      if(!hasSnd(c)||w<60||(typeof TRK!=='undefined'&&TRK.lock&&TRK.lock[c.track]))continue;
      const H=()=>d.getBoundingClientRect();
      const kfv=c.kf&&c.kf.vol&&c.kf.vol.length>1?c.kf.vol:null;
      /* fades (no vídeo valem para o áudio) */
      const fiK=c.type==='audio'?'fi':'afi',foK=c.type==='audio'?'fo':'afo';
      const addFade=(key,isOut)=>{
        const val=+c[key]||0;
        if(val>0.01){const fr=document.createElement('div');fr.className='fr';fr.style.width=(val*pps)+'px';fr.style[isOut?'right':'left']='0';
          fr.style.clipPath=isOut?'polygon(0 0,100% 0,100% 100%)':'polygon(0 0,100% 0,0 100%)';d.appendChild(fr)}
        const h=document.createElement('div');h.className='fh';h.title=I18N.tr(isOut?'Fade out do áudio':'Fade in do áudio');
        h.style[isOut?'right':'left']=(val*pps+(isOut?6:5))+'px';if(isOut)h.style.marginLeft='0',h.style.marginRight='-5px';
        h.addEventListener('pointerdown',e=>{
          snap();const r0=H(),other=+c[isOut?fiK:foK]||0;
          drag(e,ev=>{
            const x=isOut?(r0.right-ev.clientX):(ev.clientX-r0.left);
            const v=Math.max(0,Math.min(5,c.dur-other-0.1,Math.round(x/pps*10)/10));
            c[key]=v;showTip(ev,fmtS(v));
            h.style[isOut?'right':'left']=(v*pps+(isOut?6:5))+'px';markDirty();
          },()=>{refresh()});
        });
        d.appendChild(h);
      };
      addFade(fiK,false);addFade(foK,true);
      /* sem linha de volume no clipe: o volume é ajustado na aba Áudio dos Detalhes */
      continue;
      if(!kfv){
        const ln=document.createElement('div');ln.className='vln';ln.style.top=volY(c.vol,c)+'%';ln.title=I18N.tr('Arraste para mudar o volume (Alt+clique cria um ponto)');
        ln.addEventListener('pointerdown',e=>{
          if(e.altKey){
            snap();const r=H(),lt=Math.max(0.05,Math.min(c.dur-0.05,(e.clientX-r.left)/pps));
            c.kf=c.kf||{};c.kf.vol=[[0,c.vol],[lt,c.vol],[c.dur,c.vol]];e.preventDefault();e.stopPropagation();markDirty();refresh();return;
          }
          snap();
          drag(e,ev=>{const v=yToVol(ev.clientY,H(),c);c.vol=v;ln.style.top=volY(v,c)+'%';showTip(ev,Math.round(v*100)+'%');if(typeof syncMedia==='function')syncMedia(t);markDirty()},()=>{refresh()});
        });
        d.appendChild(ln);
      }else{
        const NS='http://www.w3.org/2000/svg';
        const sv=document.createElementNS(NS,'svg');sv.setAttribute('class','vsv');sv.setAttribute('preserveAspectRatio','none');sv.setAttribute('viewBox','0 0 100 100');
        const pl=document.createElementNS(NS,'polyline');pl.setAttribute('fill','none');pl.setAttribute('stroke','#fff');pl.setAttribute('stroke-width','2');pl.setAttribute('vector-effect','non-scaling-stroke');
        const draw=()=>pl.setAttribute('points',kfv.map(p=>(p[0]/c.dur*100)+','+volY(p[1],c)).join(' '));draw();sv.appendChild(pl);d.appendChild(sv);
        kfv.forEach((p,i)=>{
          const k=document.createElement('div');k.className='vkp';k.style.left=(p[0]/c.dur*100)+'%';k.style.top=volY(p[1],c)+'%';k.title=I18N.tr('Arraste para ajustar. Duplo clique remove o ponto.');
          k.addEventListener('pointerdown',e=>{
            snap();const r0=H();
            drag(e,ev=>{
              const v=yToVol(ev.clientY,H(),c);p[1]=v;
              if(i>0&&i<kfv.length-1){p[0]=Math.max(kfv[i-1][0]+0.05,Math.min(kfv[i+1][0]-0.05,(ev.clientX-r0.left)/pps))}
              k.style.left=(p[0]/c.dur*100)+'%';k.style.top=volY(v,c)+'%';draw();showTip(ev,Math.round(v*100)+'%');markDirty();
            },()=>{refresh()});
          });
          k.addEventListener('dblclick',e=>{e.stopPropagation();if(kfv.length>2){snap();kfv.splice(i,1);markDirty();refresh()}});
          d.appendChild(k);
        });
        // Alt+clique na linha cria um ponto
        d.addEventListener('pointerdown',e=>{
          if(!e.altKey||e.target.closest('.vkp,.fh,.cbd'))return;
          const r=H(),lt=(e.clientX-r.left)/pps;if(lt<=0.05||lt>=c.dur-0.05)return;
          snap();kfSet(c,'vol',lt,kv(c,'vol',c.start+lt));e.preventDefault();e.stopPropagation();markDirty();refresh();
        },true);
      }
    }
  }
  const _rtl4=renderTL;
  renderTL=function(){_rtl4.apply(this,arguments);try{decorateClips()}catch(e){console.error(e)}};
  try{renderTL()}catch(e){}
}


/* ---------- Delete apaga só o trecho marcado na régua (como no Vegas) ---------- */
{
  const _del=del;
  function rangeDel(){
    const R=window.RANGE;if(!R)return false;
    const S=msel(),pick=S.size>1?clips.filter(k=>S.has(k.id)):[sel()].filter(Boolean);
    const hit=pick.filter(k=>Math.min(R.b,k.start+k.dur)-Math.max(R.a,k.start)>0.02&&!(TRK.lock&&TRK.lock[k.track]));
    if(!hit.length)return false;
    snap();const done=new Set();let n=0,first=null;const spans=[];
    for(const k of hit){
      if(done.has(k.id)||!clips.includes(k))continue;
      const a=Math.max(R.a,k.start)-k.start,b=Math.min(R.b,k.start+k.dur)-k.start;
      spans.push({tr:k.track,a:k.start+a,b:k.start+b});
      done.add(k.id);
      const fp=silApply(k,[[a,b]],{ripple:false,snap:false,msg:false,only:true,noCompact:true});if(!first)first=fp;n++;
    }
    selId=first?first.id:null;cleanObjs();
    if(mainMag){
      /* ímã: fecha o buraco na faixa de cada clipe que foi cortado (só no que estava selecionado) */
      const main=mainTrack(),by=new Map();
      for(const s of spans){if(s.tr===main)continue;const u=by.get(s.tr);if(!u)by.set(s.tr,{a:s.a,b:s.b});else{u.a=Math.min(u.a,s.a);u.b=Math.max(u.b,s.b)}}
      for(const [tr,s] of by)for(const k of clips)if(k.track===tr&&k.start>=s.b-0.001)k.start=Math.max(0,k.start-(s.b-s.a));
      compactMain();
    }
    if(window.clearRange)window.clearRange();                 // a marcação some depois de apagar
    refresh();
    toast(I18N.tr('Trecho apagado')+(mainMag?' · '+I18N.tr('buraco fechado pelo ímã'):''));
    return true;
  }
  del=function(){if(window.RANGE&&rangeDel())return;return _del.apply(this,arguments)};
  $('#bDel').onclick=()=>del();
}

/* Esc tira a marcação do trecho na régua */
window.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||e.defaultPrevented||!window.RANGE||(typeof anyModal==='function'&&anyModal()))return;
  if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
  window.clearRange();e.preventDefault();
});

/* a resposta de 'model-status' pedida no carregamento chega antes deste arquivo: pergunta de novo agora que tudo está pronto */
if(HOST)HOST.postMessage({type:'model-status'});

/* =================== roda de cores (substitui o seletor de cor padrão do navegador) =================== */
(function(){
  const st=document.createElement('style');
  st.textContent=`#cwp{position:fixed;z-index:400;width:206px;background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:12px;box-shadow:0 14px 40px #000b;display:none}
#cwp canvas{display:block;margin:0 auto;cursor:crosshair;touch-action:none;border-radius:50%}
#cwp input[type=range]{width:100%;margin:10px 0 6px}
#cwp .row{display:flex;gap:6px;align-items:center}
#cwp .hex{flex:1;min-width:0;background:var(--panel2);border:1px solid var(--line);color:var(--tx);border-radius:6px;padding:5px 8px;font:12px Consolas,monospace;text-transform:uppercase}
#cwp .pv{width:28px;height:28px;border-radius:8px;border:1px solid var(--line);flex:none}
#cwp .sw{display:flex;gap:5px;margin-top:9px;flex-wrap:wrap}
#cwp .sw i{width:20px;height:20px;border-radius:50%;cursor:pointer;border:1px solid #ffffff33}
#cwp .sw i:hover{outline:2px solid var(--ac)}
#cwp #cwt{width:100%;margin-top:9px;padding:6px 8px;border-radius:8px;border:1px solid var(--line);background:var(--panel2);color:var(--tx);cursor:pointer;font:12px inherit}
#cwp #cwt:hover{border-color:var(--ac)}
#ibody input[type=color].tr{opacity:.4;outline:2px dashed var(--ac);outline-offset:-2px}`;
  document.head.appendChild(st);
  const pop=document.createElement('div');pop.id='cwp';
  pop.innerHTML='<canvas id="cwc" width="360" height="360" style="width:180px;height:180px"></canvas><input type="range" id="cwv" min="0" max="100" value="100" title="Brilho"><div class="row"><span class="pv" id="cwpv"></span><input class="hex" id="cwh" maxlength="7" spellcheck="false"></div><div class="sw" id="cws"></div>';
  document.body.appendChild(pop);
  {const tb=document.createElement('button');tb.id='cwt';tb.type='button';tb.textContent='⊘ '+I18N.tr('Transparente');pop.appendChild(tb)}
  const cvw=pop.querySelector('#cwc'),g=cvw.getContext('2d'),vr=pop.querySelector('#cwv'),hx=pop.querySelector('#cwh'),pv=pop.querySelector('#cwpv');
  let H=0,S=0,V=1,inp=null,snapped=false;
  const PRE=['#FFE14D','#FFD24D','#F3B95F','#FF5A9D','#FF3D3D','#A98BF2','#7C5CE0','#43A6FF','#5EE6C4','#7CFF6B','#FFFFFF','#000000'];
  pop.querySelector('#cws').innerHTML=PRE.map(c=>`<i data-c="${c}" style="background:${c}" title="${c}"></i>`).join('');
  const hsv2hex=(h,s,v)=>{const f=n=>{const k=(n+h/60)%6;return v-v*s*Math.max(0,Math.min(k,4-k,1))};return '#'+[f(5),f(3),f(1)].map(x=>Math.round(x*255).toString(16).padStart(2,'0')).join('')};
  const hex2hsv=hex=>{const n=parseInt(hex.slice(1),16),r=(n>>16)/255,gg=(n>>8&255)/255,b=(n&255)/255,mx=Math.max(r,gg,b),mn=Math.min(r,gg,b),d=mx-mn;let h=0;if(d){if(mx===r)h=((gg-b)/d+6)%6;else if(mx===gg)h=(b-r)/d+2;else h=(r-gg)/d+4;h*=60}return[h,mx?d/mx:0,mx]};
  function drawWheel(){
    const W=cvw.width,R=W/2,im=g.createImageData(W,W),d=im.data;
    for(let y=0;y<W;y++)for(let x=0;x<W;x++){
      const dx=x-R+0.5,dy=y-R+0.5,r=Math.hypot(dx,dy),i=(y*W+x)*4;
      if(r>R){d[i+3]=0;continue}
      const h=(Math.atan2(dy,dx)*180/Math.PI+360)%360,s=r/R,hex=hsv2hex(h,s,V),n=parseInt(hex.slice(1),16);
      d[i]=n>>16;d[i+1]=n>>8&255;d[i+2]=n&255;d[i+3]=255;
    }
    g.putImageData(im,0,0);
    const a=H*Math.PI/180,px=R+Math.cos(a)*S*R,py=R+Math.sin(a)*S*R;
    g.beginPath();g.arc(px,py,11,0,7);g.lineWidth=3;g.strokeStyle='#fff';g.stroke();g.lineWidth=1.5;g.strokeStyle='#000';g.beginPath();g.arc(px,py,13,0,7);g.stroke();
  }
  function paint(){drawWheel();const h=hsv2hex(H,S,V);pv.style.background=h;if(document.activeElement!==hx)hx.value=h.toUpperCase();return h}
  function apply(fin){
    const h=paint();if(!inp)return;
    const cur=document.querySelector('input[type=color][data-k="'+(inp.dataset.k||'')+'"]');if(cur&&inp.dataset.k)inp=cur;
    if(!snapped){snapped=true;try{snap()}catch(e){}}
    inp.value=h;inp.dispatchEvent(new Event('input',{bubbles:true}));
    if(fin)inp.dispatchEvent(new Event('change',{bubbles:true}));
  }
  function setHex(h,fin){if(!/^#[0-9a-f]{6}$/i.test(h))return;[H,S,V]=hex2hsv(h);vr.value=Math.round(V*100);apply(fin)}
  function pick(e){const r=cvw.getBoundingClientRect(),R=r.width/2,dx=e.clientX-r.left-R,dy=e.clientY-r.top-R;H=(Math.atan2(dy,dx)*180/Math.PI+360)%360;S=Math.min(1,Math.hypot(dx,dy)/R);apply(false)}
  cvw.addEventListener('pointerdown',e=>{e.preventDefault();cvw.setPointerCapture(e.pointerId);pick(e);const mv=ev=>pick(ev),up=()=>{cvw.removeEventListener('pointermove',mv);cvw.removeEventListener('pointerup',up);apply(true)};cvw.addEventListener('pointermove',mv);cvw.addEventListener('pointerup',up)});
  vr.addEventListener('input',()=>{V=vr.value/100;apply(false)});vr.addEventListener('change',()=>apply(true));
  hx.addEventListener('input',()=>{let v=hx.value.trim();if(v&&v[0]!=='#')v='#'+v;if(/^#[0-9a-f]{6}$/i.test(v))setHex(v,false)});
  hx.addEventListener('change',()=>{let v=hx.value.trim();if(v&&v[0]!=='#')v='#'+v;setHex(v,true)});
  pop.querySelector('#cws').addEventListener('click',e=>{const i=e.target.closest('i');if(i)setHex(i.dataset.c,true)});
  pop.querySelector('#cwt').addEventListener('click',()=>{
    const el=inp;if(!el)return;const k=el.dataset.k||el.dataset.ltk,c=sel();if(!k||!c)return;
    try{snap()}catch(e){}c[k]='transparent';close();
    try{draw(t)}catch(e){}refresh();if(typeof markDirty==='function')markDirty();
  });
  function open(el){
    inp=el;snapped=false;pop.querySelector('#cwt').style.display=((el.dataset.k||el.dataset.ltk)&&el.dataset.k!=='ckc')?'':'none';
    [H,S,V]=hex2hsv(/^#[0-9a-f]{6}$/i.test(el.value)?el.value:'#ffffff');vr.value=Math.round(V*100);
    pop.style.display='block';paint();
    const r=el.getBoundingClientRect(),w=pop.offsetWidth,h=pop.offsetHeight;
    let x=r.left,y=r.bottom+6;if(x+w>innerWidth-8)x=innerWidth-w-8;if(y+h>innerHeight-8)y=Math.max(8,r.top-h-6);
    pop.style.left=Math.max(8,x)+'px';pop.style.top=y+'px';
  }
  const close=()=>{pop.style.display='none';inp=null};
  document.addEventListener('click',e=>{const el=e.target;if(el&&el.matches&&el.matches('input[type=color]')&&!pop.contains(el)){e.preventDefault();e.stopImmediatePropagation();open(el)}},true);
  document.addEventListener('pointerdown',e=>{if(pop.style.display==='block'&&!pop.contains(e.target)&&!(e.target.matches&&e.target.matches('input[type=color]')))close()},true);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&pop.style.display==='block'){close();e.stopPropagation()}},true);
  document.addEventListener('wheel',()=>{if(pop.style.display==='block')close()},{passive:true,capture:true});
})();

/* =================== mais modelos de texto, legenda e balões =================== */
(function(){
  BALLOONS.push(['falaR','Fala rosa',{s:'speech',f:'#FF8AD8',st:'#111111',sw:0.07,kx:1.25,ky:1.5,tc:'#111111'}],['falaM','Fala menta',{s:'speech',f:'#5EE6C4',st:'#111111',sw:0.07,kx:1.25,ky:1.5,tc:'#06231c'}],['falaP','Fala roxa',{s:'speech',f:'#7C5CE0',st:'#ffffff',sw:0.07,kx:1.25,ky:1.5,tc:'#ffffff'}],['falaA','Fala azul',{s:'speech',f:'#43A6FF',st:'#ffffff',sw:0.07,kx:1.25,ky:1.5,tc:'#ffffff'}],['pensN','Pensamento escuro',{s:'thought',f:'#16161d',st:'#ffffff',sw:0.06,kx:1.5,ky:2,tc:'#ffffff'}],['pensR','Pensamento rosa',{s:'thought',f:'#FF8AD8',st:'#111111',sw:0.06,kx:1.5,ky:2,tc:'#111111'}],['expL','Explosão laranja',{s:'burst',f:'#FF8A3D',st:'#ffffff',sw:0.07,kx:1.55,ky:2.3,tc:'#111111'}],['expP','Explosão roxa',{s:'burst',f:'#7C5CE0',st:'#FFE14D',sw:0.07,kx:1.55,ky:2.3,tc:'#ffffff'}],['expM','Explosão menta',{s:'burst',f:'#5EE6C4',st:'#111111',sw:0.07,kx:1.55,ky:2.3,tc:'#06231c'}],['estP','Estrela rosa',{s:'star',f:'#FF4D8D',st:'#ffffff',sw:0.06,kx:2.2,ky:3,tc:'#ffffff'}],['estR','Estrela roxa',{s:'star',f:'#7C5CE0',st:'#FFE14D',sw:0.06,kx:2.2,ky:3,tc:'#ffffff'}],['coraV','Coração vermelho',{s:'heart',f:'#E50914',st:'',sw:0,kx:1.9,ky:2.7,tc:'#ffffff'}],['pilA','Pílula amarela',{s:'rounded',f:'#FFE14D',st:'',sw:0,kx:1,ky:1,tc:'#111111'}],['pilB','Pílula branca',{s:'rounded',f:'#ffffff',st:'#111111',sw:0.05,kx:1,ky:1,tc:'#111111'}],['pilM','Pílula menta contorno',{s:'rounded',f:'#06231c',st:'#5EE6C4',sw:0.06,kx:1,ky:1,tc:'#5EE6C4'}],['retA','Retângulo amarelo',{s:'rect',f:'#FFE14D',st:'',sw:0,kx:1,ky:1,tc:'#111111'}],['retB','Retângulo branco',{s:'rect',f:'#ffffff',st:'#111111',sw:0.05,kx:1,ky:1,tc:'#111111'}],['retAz','Retângulo azul',{s:'rect',f:'#2F6BFF',st:'',sw:0,kx:1,ky:1,tc:'#ffffff'}],['eliA','Elipse amarela',{s:'ellipse',f:'#FFE14D',st:'#111111',sw:0.06,kx:1.45,ky:1.7,tc:'#111111'}],['hexR','Hexágono roxo',{s:'hexagon',f:'#7C5CE0',st:'#ffffff',sw:0.05,kx:1.4,ky:2,tc:'#ffffff'}],['losR','Losango rosa',{s:'diamond',f:'#FF4D8D',st:'#ffffff',sw:0.06,kx:1.8,ky:2.4,tc:'#ffffff'}],['contA','Contorno amarelo',{s:'rounded',f:'',st:'#FFE14D',sw:0.08,kx:1,ky:1,tc:'#FFE14D'}],['contM','Contorno menta',{s:'rounded',f:'',st:'#5EE6C4',sw:0.08,kx:1,ky:1,tc:'#5EE6C4'}],['etqAz','Etiqueta azul',{s:'rounded',f:'#2F6BFF',st:'',sw:0,kx:1,ky:1,tc:'#ffffff'}],['etqRs','Etiqueta rosa',{s:'rounded',f:'#FF4D8D',st:'',sw:0,kx:1,ky:1,tc:'#ffffff'}],['etqBr','Etiqueta branca',{s:'rounded',f:'#ffffff',st:'',sw:0,kx:1,ky:1,tc:'#111111'}]);
  TEXTS.push({n:'Impacto preto',o:{size:8,color:'#ffffff',bold:true,outline:true,strokeC:'#000000',strokeWd:26,caseT:'up',font:'Impact',py:34}},{n:'Impacto amarelo',o:{size:8,color:'#FFE14D',bold:true,outline:true,strokeC:'#000000',strokeWd:26,caseT:'up',font:'Impact',py:34}},{n:'Impacto vermelho',o:{size:7,color:'#ffffff',bold:true,outline:false,bgOn:true,bg:'#E50914',bgR:20,caseT:'up',font:'Impact',py:34}},{n:'Fogo degradê',o:{size:8,color:'#FFE14D',grad:'#FF3D00',gradA:90,bold:true,outline:true,strokeC:'#000000',strokeWd:18,caseT:'up',py:34}},{n:'Degradê neon',o:{size:8,color:'#5EE6C4',grad:'#7C5CE0',bold:true,outline:false,glow:'#7C5CE0',py:34}},{n:'Degradê rosa',o:{size:8,color:'#FF8AD8',grad:'#7C5CE0',bold:true,outline:true,strokeC:'#2a0a3a',strokeWd:16,py:34}},{n:'3D vermelho',o:{size:8,color:'#ffffff',bold:true,outline:false,ext:60,extC:'#E50914',caseT:'up',py:34}},{n:'3D amarelo',o:{size:8,color:'#FFE14D',bold:true,outline:false,ext:55,extC:'#7A5200',py:34}},{n:'3D roxo',o:{size:8,color:'#ffffff',bold:true,outline:false,ext:60,extC:'#7C5CE0',py:34}},{n:'Brilho azul',o:{size:8,color:'#ffffff',bold:true,outline:false,glow:'#43A6FF',py:34}},{n:'Brilho rosa',o:{size:8,color:'#FFD1EC',bold:true,outline:false,glow:'#FF2D95',py:34}},{n:'Brilho dourado',o:{size:8,color:'#FFE9A8',bold:true,outline:false,glow:'#F3B95F',py:34}},{n:'Sombra suave',o:{size:6,color:'#ffffff',bold:true,outline:false,sh:true,shC:'#000000',shB:30,shD:10,shA:60,py:36}},{n:'Sombra dura',o:{size:7,color:'#FFE14D',bold:true,outline:false,sh:true,shC:'#000000',shB:0,shD:12,shA:45,py:34}},{n:'Contorno duplo',o:{size:8,color:'#ffffff',bold:true,outline:true,strokeC:'#7C5CE0',strokeWd:30,sh:true,shC:'#000000',shB:6,shD:10,shA:60,py:34}},{n:'Caixa amarela',o:{size:6.5,color:'#000000',bold:true,outline:false,bgOn:true,bg:'#FFE14D',bgR:25,caseT:'up',py:34}},{n:'Caixa menta',o:{size:6.5,color:'#06231c',bold:true,outline:false,bgOn:true,bg:'#5EE6C4',bgR:25,py:34}},{n:'Caixa preta 60%',o:{size:6,color:'#ffffff',bold:true,outline:false,bgOn:true,bg:'#000000',bgA:60,bgR:20,py:36}},{n:'Caixa branca redonda',o:{size:6,color:'#111111',bold:true,outline:false,bgOn:true,bg:'#ffffff',bgR:50,py:34}},{n:'Caixa rosa',o:{size:6.5,color:'#ffffff',bold:true,outline:false,bgOn:true,bg:'#FF2D95',bgR:25,py:34}},{n:'Inclinado amarelo',o:{size:8,color:'#FFE14D',bold:true,outline:true,strokeWd:22,caseT:'up',rot:-4,py:30}},{n:'Inclinado branco',o:{size:8,color:'#ffffff',bold:true,outline:true,strokeWd:22,caseT:'up',rot:3,py:30}},{n:'Inclinado com caixa',o:{size:6.5,color:'#ffffff',bold:true,outline:false,bgOn:true,bg:'#E50914',bgR:15,caseT:'up',rot:-3,py:30}},{n:'Minimalista',o:{size:5,color:'#ffffff',bold:false,outline:false,sh:true,shC:'#000000',shB:20,shD:6,shA:60,py:38}},{n:'Fino neon',o:{size:7,color:'#A98BF2',bold:false,outline:false,glow:'#7C5CE0',py:34}},{n:'Pop amarelo',o:{size:8,color:'#FFE14D',bold:true,outline:true,caseT:'up',ta:'pop',tad:0.6,py:34}},{n:'Digitado neon',o:{size:7,color:'#5EE6C4',bold:true,outline:false,glow:'#5EE6C4',ta:'type',tad:1.4,py:34}},{n:'Subir roxo',o:{size:8,color:'#A98BF2',bold:true,outline:true,ta:'rise',tad:0.9,py:34}},{n:'Letra dourada',o:{size:8,color:'#FFE9A8',bold:true,outline:false,glow:'#F3B95F',ta:'fadechar',tad:1.6,py:34}},{n:'Onda colorida',o:{size:9,color:'#FF8AD8',grad:'#5EE6C4',bold:true,outline:true,tl:'wave',py:34}},{n:'Tremor vermelho',o:{size:8,color:'#FF3D3D',bold:true,outline:true,caseT:'up',tl:'shake',py:34}},{n:'Curvado',o:{size:8,color:'#ffffff',bold:true,outline:true,curve:35,py:30}},{n:'Karaokê vermelho',o:{size:7,color:'#ffffff',bold:true,outline:true,caseT:'up',kar:'now',hl:'#FF3D3D',py:36}},{n:'Karaokê caixa amarela',o:{size:6.5,color:'#ffffff',bold:true,outline:true,kar:'nowbox',hl:'#FFE14D',py:36}},{n:'Karaokê zoom rosa',o:{size:7,color:'#ffffff',bold:true,outline:true,kar:'nowscale',hl:'#FF8AD8',py:36}});
  const st=document.createElement('style');st.textContent='.stq{width:100%;box-sizing:border-box;background:var(--panel2);border:1px solid var(--line);color:var(--tx);border-radius:8px;padding:7px 10px;margin:4px 0 8px;font-size:12px}.stq:focus{outline:none;border-color:var(--ac)}';document.head.appendChild(st);
})();

/* =================== cartões de animação do texto (com prévia ao vivo) =================== */
(function(){
  const st=document.createElement('style');
  st.textContent='.tcard{cursor:pointer;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:var(--deeper);text-align:center;font-size:11px;color:var(--mut);transition:border-color .12s}.tcard canvas{display:block;width:100%;height:auto}.tcard span{display:block;padding:4px 3px 6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tcard:hover{border-color:var(--ac);color:var(--tx)}.tcard.on{border-color:var(--ac);color:var(--tx);box-shadow:0 0 0 1px var(--ac) inset,0 0 12px color-mix(in srgb,var(--vio) 35%,transparent)}.tcard.on::after{content:"\\2713";position:absolute;right:5px;top:5px;width:16px;height:16px;border-radius:50%;background:var(--ac);color:#fff;font-size:10px;line-height:16px;font-weight:800}.tcard{position:relative}';
  document.head.appendChild(st);
  function draw(cv,sub,k,tt){
    const g=cv.getContext('2d',{willReadFrequently:true}),w=cv.width,h=cv.height;
    g.clearRect(0,0,w,h);g.fillStyle='#10131f';g.fillRect(0,0,w,h);
    if(k===''){g.fillStyle='#6b6f8a';g.font='30px "Segoe UI",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('\u2298',w/2,h/2);return}
    const u0=uid,c0=newClip({type:'text',track:0,start:0,dur:sub==='out'?2.2:3,text:sub==='kr'?'Eu falo\nagora':'ABC\n123',size:sub==='kr'?22:30,color:'#ffffff',bold:true,outline:true,strokeWd:14});uid=u0;
    if(sub==='in'){c0.ta=k;c0.tad=1}else if(sub==='out'){c0.to=k;c0.tod=1}else if(sub==='lp')c0.tl=k;else{c0.kar=k;c0.hl='#FFD24D'}
    const old=CURT;CURT=tt;g.save();g.translate(w/2,h/2);try{drawTextShape(g,c0,w,h)}catch(e){}g.restore();CURT=old;
  }
  const LEN={in:2.0,out:2.4,lp:3,kr:3},STATIC={in:0.85,out:1.4,lp:0.7,kr:1.25};
  function paint(){for(const cv of document.querySelectorAll('#ibody canvas.tth')){const sub=cv.closest('.tgr').dataset.tasubm;draw(cv,sub,cv.dataset.k,STATIC[sub])}}
  let H={cv:null,raf:0};
  function stop(){if(H.raf)cancelAnimationFrame(H.raf);H.raf=0;if(H.cv){const cv=H.cv;H.cv=null;const g=cv.closest('.tgr');if(g)draw(cv,g.dataset.tasubm,cv.dataset.k,STATIC[g.dataset.tasubm])}}
  function start(cv){
    stop();H.cv=cv;const t0=performance.now(),sub=cv.closest('.tgr').dataset.tasubm,k=cv.dataset.k;if(k==='')return;
    const tick=now=>{if(H.cv!==cv)return;draw(cv,sub,k,((now-t0)/1000)%LEN[sub]);H.raf=requestAnimationFrame(tick)};H.raf=requestAnimationFrame(tick);
  }
  const _riT=renderInsp;renderInsp=function(){stop();const r=_riT.apply(this,arguments);paint();return r};
  /* cartão que aparecer por qualquer outro caminho é pintado assim que entra na tela */
  {let q=0;new MutationObserver(()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;for(const cv of document.querySelectorAll('#ibody canvas.tth'))if(!cv._p)draw1(cv)})}).observe($('#ibody'),{childList:true,subtree:true})}
  function draw1(cv){const g=cv.closest('.tgr');if(!g)return;cv._p=1;const sub=g.dataset.tasubm;draw(cv,sub,cv.dataset.k,STATIC[sub])}
  /* ao voltar para o programa, redesenha os cartões */
  const again=()=>setTimeout(()=>{paint();if(typeof paintAllThumbs==='function')paintAllThumbs()},60);
  addEventListener('focus',again);document.addEventListener('visibilitychange',()=>{if(!document.hidden)again()});
  if(document.fonts)document.fonts.ready.then(again);
  const ib=$('#ibody');
  ib.addEventListener('mouseover',e=>{const cd=e.target.closest('.tcard');if(!cd)return;const cv=cd.querySelector('canvas');if(cv&&H.cv!==cv)start(cv)});
  ib.addEventListener('mouseout',e=>{const cd=e.target.closest('.tcard');if(cd&&!cd.contains(e.relatedTarget))stop()});
  ib.addEventListener('click',e=>{
    const sb=e.target.closest('button[data-tasub]');if(sb){TASUB=sb.dataset.tasub;renderInsp();return}
    const cd=e.target.closest('.tcard');if(!cd)return;const c=sel();if(!c)return;
    const [key,val]=cd.dataset.tak.split(':');snap();
    const T=c.caption&&CAP_ALL?clips.filter(k=>k.caption):[c];
    for(const k of T){k[key]=val;if(key==='ta'&&val&&!k.tad)k.tad=0.8;if(key==='to'&&val&&!k.tod)k.tod=0.8}
    refresh();
    if(key==='ta')seek(c.start);else if(key==='to')seek(Math.max(c.start,c.start+c.dur-(c.tod||0.8)-0.3));else seek(c.start+Math.min(c.dur*0.3,1));
  });
})();

/* botão do Destaque da palavra: abre Animação › Legendas (cartões com prévia) */
document.getElementById('ibody').addEventListener('click',e=>{
  const b=e.target.closest('[data-karopen]');if(!b)return;
  TTAB='n';TASUB='kr';renderInsp();
});

/* =================== altura da linha do tempo (divisor) e altura das faixas (zoom vertical) =================== */
(function(){
  const root=document.documentElement,TLH_MIN=170;
  const st=document.createElement('style');
  st.textContent=`:root{--tz:1}
.lane,#labels .trk{height:calc(52px*var(--tz))}
.clip{top:calc(4px*var(--tz));height:calc(44px*var(--tz))}
.clip.video{top:calc(4px*var(--tz));height:calc(44px*var(--tz))}
.clip.video .vw{top:calc(24px*var(--tz))}
.clip.video .cbd{top:calc(20px*var(--tz))}
#tlSplit{position:fixed;z-index:60;height:12px;cursor:row-resize;touch-action:none}
#tlSplit::after{content:"";position:absolute;left:0;right:0;top:5px;height:3px;border-radius:2px;background:var(--line);opacity:.0;transition:opacity .12s}
#tlSplit:hover::after,#tlSplit.on::after{opacity:1;background:var(--ac)}
#tlVz{flex:none;width:26px;display:flex;flex-direction:column;align-items:center;gap:4px;padding:6px 0;border-left:1px solid var(--line);background:var(--panel)}#tlVz button{width:20px;height:20px;padding:0;display:grid;place-items:center;border-radius:6px;font-size:14px;line-height:1;background:var(--deeper);border:1px solid var(--line);color:var(--tx);cursor:pointer}#tlVz button:hover{border-color:var(--ac);color:#fff}#tlVz button:disabled{opacity:.35;cursor:default}#tlVz .vzv{font-size:9px;color:var(--mut);margin-top:2px}`;
  document.head.appendChild(st);
  /* altura da linha do tempo */
  let TLH=0;try{TLH=+localStorage.getItem('zlcut.tlh')||0}catch(e){}
  const maxH=()=>Math.max(TLH_MIN+40,innerHeight-38-18-230-(window.ZL_ST||0));
  const setTLH=h=>{TLH=h?Math.max(TLH_MIN,Math.min(maxH(),Math.round(h))):0;if(TLH)root.style.setProperty('--tlh',TLH+'px');else root.style.removeProperty('--tlh');place()};
  const sp=document.createElement('div');sp.id='tlSplit';sp.title=I18N.tr('Arraste para mudar a altura da linha do tempo (duplo clique volta ao padrão)');document.body.appendChild(sp);
  function place(){const r=document.getElementById('tl').getBoundingClientRect();sp.style.left=r.left+'px';sp.style.width=r.width+'px';sp.style.top=(r.top-9)+'px'}
  let raf=0;const relayout=()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;place();window.dispatchEvent(new Event('resize'))})};
  sp.addEventListener('pointerdown',e=>{
    e.preventDefault();sp.classList.add('on');sp.setPointerCapture(e.pointerId);
    const mv=ev=>{const h=innerHeight-ev.clientY-6+3-(window.ZL_ST||0);TLH=Math.max(TLH_MIN,Math.min(maxH(),Math.round(h)));root.style.setProperty('--tlh',TLH+'px');relayout()};
    const up=()=>{sp.removeEventListener('pointermove',mv);sp.removeEventListener('pointerup',up);sp.classList.remove('on');try{localStorage.setItem('zlcut.tlh',String(TLH))}catch(e){}relayout();if(typeof renderTL==='function')renderTL()};
    sp.addEventListener('pointermove',mv);sp.addEventListener('pointerup',up);
  });
  sp.addEventListener('dblclick',()=>{setTLH(0);try{localStorage.removeItem('zlcut.tlh')}catch(e){}relayout()});
  window.addEventListener('resize',()=>{if(TLH)setTLH(TLH);else place()});
  if(window.ResizeObserver)new ResizeObserver(place).observe(document.getElementById('tl'));
  if(TLH)setTLH(TLH);setTimeout(place,50);
  /* altura das faixas: botões + − ↺ ao lado da barra de rolagem vertical */
  const bx=document.createElement('div');bx.id='tlVz';
  bx.innerHTML='<button id="vzP" title="Aumentar a altura das faixas">+</button><button id="vzM" title="Diminuir a altura das faixas">−</button><button id="vzR" title="Altura padrão das faixas">↺</button><span class="vzv" id="vzV"></span>';
  document.getElementById('tlwrap').appendChild(bx);
  const vP=bx.querySelector('#vzP'),vM=bx.querySelector('#vzM'),vR=bx.querySelector('#vzR'),vV=bx.querySelector('#vzV');
  function syncVz(){vP.disabled=TZ>=2.19;vM.disabled=TZ<=0.61;vR.disabled=Math.abs(TZ-1)<0.01;vV.textContent=Math.round(TZ*100)+'%'}
  function setTZ(v,save){
    v=Math.max(0.6,Math.min(2.2,Math.round(v*100)/100));TZ=v;root.style.setProperty('--tz',String(v));
    if(save!==false){try{localStorage.setItem('zlcut.tz',String(v))}catch(e){}}
    syncVz();renderTL();place();
  }
  window.setTZ=setTZ;
  vP.onclick=()=>setTZ(TZ+0.2);vM.onclick=()=>setTZ(TZ-0.2);vR.onclick=()=>setTZ(1);
  root.style.setProperty('--tz',String(TZ));syncVz();
  /* Alt + roda: anda na linha do tempo (para trás = direita). A altura das faixas fica nos botões + − */
  for(const id of ['tls','labels'])document.getElementById(id).addEventListener('wheel',e=>{if(!e.altKey)return;e.preventDefault();e.stopImmediatePropagation();document.getElementById('tls').scrollLeft+=(e.deltaY||e.deltaX)},{passive:false,capture:true});
  if(TZ!==1)setTimeout(()=>renderTL(),0);
})();

/* =================== preview em outro monitor =================== */
(function(){
  const MIR={on:false,dev:''};window.MIR=MIR;
  let bc=null,busy=false,lastSend=0,lastT=-1,tmo=0;
  const st=document.createElement('style');
  st.textContent='#monMenu{position:fixed;z-index:300;min-width:250px;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:6px;box-shadow:0 10px 30px #0009;font-size:12px;display:none}#monMenu .mi{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:7px;cursor:pointer}#monMenu .mi:hover{background:#ffffff14}#monMenu .mi.off{opacity:.45;cursor:default}#monMenu .mi.off:hover{background:none}#monMenu .mi small{color:var(--mut);margin-left:auto}#monMenu .mh{padding:4px 10px 6px;color:var(--mut);font-size:11px}#monMenu .mk{width:16px;text-align:center;color:var(--ac)}#bMon.on{color:var(--ac)}';
  document.head.appendChild(st);
  function start(){
    if(!bc){
      bc=new BroadcastChannel('zlcut-mirror');
      bc.onmessage=e=>{const m=e.data;if(!m)return;
        if(m.t==='ack')busy=false;
        else if(m.t==='hello'){busy=false;lastSend=0;bc.postMessage({t:'hint',text:I18N.tr('Esc para sair do preview neste monitor')})}};
    }
    MIR.on=true;busy=false;lastSend=0;lastT=-1;
    const b=document.getElementById('bMon');if(b)b.classList.add('on');
  }
  function stop(){
    MIR.on=false;MIR.dev='';busy=false;clearTimeout(tmo);
    const b=document.getElementById('bMon');if(b)b.classList.remove('on');
  }
  async function send(){
    busy=true;clearTimeout(tmo);tmo=setTimeout(()=>{busy=false},700);
    try{const bmp=await createImageBitmap(cv);bc.postMessage({t:'f',bmp});bmp.close()}catch(e){busy=false}
  }
  function tick(){
    if(!MIR.on||busy||!bc)return;
    const n=performance.now(),pl=playing||(src&&src.el&&!src.el.paused);
    const ch=(t!==lastT);
    if(n-lastSend>=(pl?33:(ch?33:120))){lastSend=n;lastT=t;send()}
  }
  const f0=frame0;frame0=function(){f0.apply(this,arguments);try{tick()}catch(e){}};
  const oh=onHost;
  onHost=function(m){
    if(m&&m.type==='mirror-state'){if(m.open){MIR.dev=m.dev||'';start()}else stop();return}
    if(m&&m.type==='mirror-stat'){window.__mirStat=m;return}
    return oh.apply(this,arguments);
  };
  const menu=document.createElement('div');menu.id='monMenu';document.body.appendChild(menu);
  const hide=()=>{menu.style.display='none'};
  document.addEventListener('pointerdown',e=>{if(!menu.contains(e.target)&&e.target.id!=='bMon'&&!e.target.closest('#bMon'))hide()},true);
  window.addEventListener('blur',hide);
  document.getElementById('bMon').onclick=async e=>{
    e.stopPropagation();
    if(menu.style.display==='block'){hide();return}
    if(!HOST){toast('Disponível só no aplicativo instalado.');return}
    const r=await hc({type:'monitors'}),list=r.items||[];
    menu.innerHTML='';
    const head=document.createElement('div');head.className='mh';head.textContent=I18N.tr('Enviar o preview para outro monitor');menu.appendChild(head);
    if(MIR.on){
      const x=document.createElement('div');x.className='mi';x.innerHTML='<span class="mk">⏹</span><span></span>';x.children[1].textContent=I18N.tr('Fechar o preview no outro monitor');
      x.onclick=()=>{hide();HOST.postMessage({type:'mirror-close'})};menu.appendChild(x);
    }
    const others=list.filter(m=>!m.cur);
    for(const m of list){
      const it=document.createElement('div');it.className='mi'+(m.cur?' off':'');
      const on=MIR.on&&MIR.dev===m.dev;
      let lbl=I18N.tr('Monitor')+' '+m.n+(m.primary?' · '+I18N.tr('principal'):'');
      it.innerHTML='<span class="mk">'+(on?'✓':'🖥')+'</span><span></span><small></small>';
      it.children[1].textContent=lbl;
      it.children[2].textContent=m.w+'×'+m.h+(m.cur?' · '+I18N.tr('esta janela'):'');
      if(!m.cur)it.onclick=()=>{hide();HOST.postMessage({type:'mirror-open',dev:m.dev})};
      menu.appendChild(it);
    }
    if(!others.length){const n=document.createElement('div');n.className='mh';n.textContent=I18N.tr('Conecte outro monitor para usar esta função');menu.appendChild(n)}
    menu.style.display='block';
    const br=document.getElementById('bMon').getBoundingClientRect(),mw=menu.offsetWidth,mh=menu.offsetHeight;
    menu.style.left=Math.max(6,Math.min(innerWidth-mw-6,br.right-mw))+'px';
    menu.style.top=Math.max(6,br.top-mh-6)+'px';
  };
  window.mirrorStop=()=>HOST&&HOST.postMessage({type:'mirror-close'});
})();

/* =================== marcadores na régua da linha do tempo =================== */
(function(){
  const COLORS=['#F5B544','#FF5C7A','#A98BF2','#2FB59A','#4DA3FF','#FF8A3D','#9AE66E','#FFFFFF'];
  const st=document.createElement('style');
  st.textContent='.mkr{position:absolute;top:9px;height:15px;z-index:7;cursor:pointer;display:flex;align-items:center;transform:translateX(-5px);color:#10151c;font-size:10px;font-weight:700;--c:#F5B544}'
   +'.mkr i{width:10px;height:15px;background:var(--c);clip-path:polygon(0 0,100% 0,100% 62%,50% 100%,0 62%);flex:none}'
   +'.mkr b{background:var(--c);height:12px;line-height:12px;padding:0 6px 0 3px;border-radius:0 4px 4px 0;max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-left:-1px;margin-top:-3px}'
   +'.mkr:hover{filter:brightness(1.12)}.mkr.sel i,.mkr.sel b{box-shadow:0 0 0 1px #fff}'
   +'.mline{position:absolute;top:24px;bottom:0;width:0;border-left:1px dashed var(--c);opacity:.55;pointer-events:none;z-index:3}'
   +'#mkMenu{position:fixed;z-index:310;min-width:190px;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:6px;box-shadow:0 10px 30px #0009;font-size:12px;display:none}'
   +'#mkMenu .mi{padding:7px 10px;border-radius:7px;cursor:pointer}#mkMenu .mi:hover{background:#ffffff14}#mkMenu .sw{display:flex;gap:6px;padding:6px 10px}#mkMenu .sw u{width:16px;height:16px;border-radius:50%;cursor:pointer;border:1px solid #0008;text-decoration:none}#mkMenu .sw u.on{box-shadow:0 0 0 2px #fff}'
   +'#mkPop{position:fixed;z-index:320;display:flex;gap:6px;background:var(--panel);border:1px solid var(--ac);border-radius:10px;padding:8px;box-shadow:0 10px 30px #0009}#mkPop input{width:190px;background:var(--deeper);border:1px solid var(--line);color:var(--tx);border-radius:6px;padding:5px 8px;font-size:12px}#mkPop button{background:var(--ac);color:#fff;border:0;border-radius:6px;padding:0 12px;cursor:pointer}';
  document.head.appendChild(st);
  let selM=null,lastMk={id:null,t:0};
  function drawMarkers(){
    for(const e of document.querySelectorAll('#tli .mline'))e.remove();
    const ruler=$('#ruler'),tli=$('#tli');if(!ruler||!tli)return;
    for(const m of MARKERS){
      const col=m.color||COLORS[0];
      const d=document.createElement('div');d.className='mkr'+(m.id===selM?' sel':'');d.dataset.id=m.id;d.style.left=(m.t*pps)+'px';d.style.setProperty('--c',col);
      d.innerHTML='<i></i>'+(m.name?'<b></b>':'');if(m.name)d.querySelector('b').textContent=m.name;
      d.title=(m.name?m.name+' · ':'')+fmt(m.t).slice(0,8)+'\n'+I18N.tr('Clique para ir até aqui · arraste para mover · duplo clique para renomear · botão direito para mais opções');
      ruler.appendChild(d);
      const ln=document.createElement('div');ln.className='mline';ln.style.left=(m.t*pps)+'px';ln.style.setProperty('--c',col);tli.appendChild(ln);
    }
  }
  window.drawMarkers=drawMarkers;
  const rt=renderTL;renderTL=function(){rt.apply(this,arguments);try{drawMarkers()}catch(e){console.error(e)}};
  function addMarker(tt){
    tt=Math.max(0,+tt||0);
    if(MARKERS.some(m=>Math.abs(m.t-tt)<0.02)){toast('Já existe um marcador aqui');return}
    snap();const m={id:'k'+(uid++),t:+tt.toFixed(3),name:'',color:COLORS[MARKERS.length%COLORS.length]};MARKERS.push(m);selM=m.id;renderTL();
    toast('Marcador adicionado (duplo clique para dar nome)');return m;
  }
  window.addMarker=addMarker;
  function delMarker(m){snap();MARKERS=MARKERS.filter(x=>x!==m);if(selM===m.id)selM=null;renderTL()}
  function hidePops(){const a=$('#mkMenu');if(a)a.style.display='none';const p=$('#mkPop');if(p)p.remove()}
  function askName(m){
    hidePops();const el=document.querySelector('.mkr[data-id="'+m.id+'"]');const r=el?el.getBoundingClientRect():{left:200,bottom:200};
    const p=document.createElement('div');p.id='mkPop';p.innerHTML='<input maxlength="60"><button>OK</button>';
    const inp=p.querySelector('input');inp.placeholder=I18N.tr('Nome do marcador');inp.value=m.name||'';
    document.body.appendChild(p);
    p.style.left=Math.max(6,Math.min(innerWidth-p.offsetWidth-6,r.left))+'px';p.style.top=Math.min(innerHeight-p.offsetHeight-6,r.bottom+6)+'px';
    const ok=()=>{const v=inp.value.trim();if(v!==(m.name||'')){snap();m.name=v;renderTL()}p.remove()};
    p.querySelector('button').onclick=ok;
    inp.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')ok();else if(e.key==='Escape')p.remove()});
    setTimeout(()=>{inp.focus();inp.select()},0);
  }
  function openMenu(m,x,y){
    hidePops();let mm=$('#mkMenu');if(!mm){mm=document.createElement('div');mm.id='mkMenu';document.body.appendChild(mm)}
    mm.innerHTML='';
    const it=(l,fn)=>{const d=document.createElement('div');d.className='mi';d.textContent=I18N.tr(l);d.onclick=()=>{mm.style.display='none';fn()};mm.appendChild(d)};
    it('✎ Renomear…',()=>askName(m));
    const sw=document.createElement('div');sw.className='sw';
    for(const cc of COLORS){const u=document.createElement('u');u.style.background=cc;if((m.color||COLORS[0])===cc)u.className='on';u.onclick=()=>{mm.style.display='none';snap();m.color=cc;renderTL()};sw.appendChild(u)}
    mm.appendChild(sw);
    it('▶ Ir até aqui',()=>{endSrc();seek(m.t)});
    it('🗑 Excluir marcador',()=>delMarker(m));
    mm.style.display='block';mm.style.left=Math.min(x,innerWidth-mm.offsetWidth-6)+'px';mm.style.top=Math.min(y,innerHeight-mm.offsetHeight-6)+'px';
  }
  document.addEventListener('pointerdown',e=>{if(!e.target.closest('#mkMenu')&&!e.target.closest('#mkPop'))hidePops()},true);
  const snapRaw=(pts,v)=>{let best=v,bd=SNAPPX/pps;for(const p of pts){const dd=Math.abs(v-p);if(dd<bd){bd=dd;best=p}}return best};
  const ruler=$('#ruler');
  ruler.addEventListener('pointerdown',e=>{
    const d=e.target.closest('.mkr');if(!d)return;
    e.stopPropagation();e.preventDefault();if(e.button!==0)return;
    const m=MARKERS.find(x=>x.id===d.dataset.id);if(!m)return;
    const nowP=performance.now();
    if(lastMk.id===m.id&&nowP-lastMk.t<450){lastMk={id:null,t:0};selM=m.id;askName(m);return}
    selM=m.id;const x0=e.clientX,t0=m.t;let moved=false;
    const mv=ev=>{
      if(!moved&&Math.abs(ev.clientX-x0)<4)return;
      if(!moved){moved=true;snap()}
      let nt=Math.max(0,t0+(ev.clientX-x0)/pps);
      if(snapOn){const pts=[t];clips.forEach(k=>pts.push(k.start,k.start+k.dur));MARKERS.forEach(o=>{if(o!==m)pts.push(o.t)});nt=snapRaw(pts,nt)}
      m.t=+nt.toFixed(3);renderTL();
    };
    const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);if(!moved){lastMk={id:m.id,t:performance.now()};endSrc();seek(m.t)}else lastMk={id:null,t:0};renderTL()};
    addEventListener('pointermove',mv);addEventListener('pointerup',up);
  },true);
  ruler.addEventListener('dblclick',e=>{const d=e.target.closest('.mkr');if(!d)return;e.stopPropagation();const m=MARKERS.find(x=>x.id===d.dataset.id);if(m)askName(m)},true);
  ruler.addEventListener('contextmenu',e=>{const d=e.target.closest('.mkr');if(!d)return;e.preventDefault();e.stopPropagation();const m=MARKERS.find(x=>x.id===d.dataset.id);if(m){selM=m.id;openMenu(m,e.clientX,e.clientY)}},true);
  $('#bMark').onclick=()=>addMarker(t);
})();

/* ---------- Integração com IA (MCP) ----------
   O programa abre um servidor local (só neste computador, protegido por token) e a IA instalada no PC
   (Claude Code, Codex, Gemini CLI...) conecta nele para ver e editar a linha do tempo. As ferramentas rodam aqui. */
var AIST={on:false,mode:CFG.aiMode||'off',port:0,token:'',error:'',loaded:false};
(function(){
  const r3=x=>Math.round((+x||0)*1000)/1000;
  const ok=o=>({content:[{type:'text',text:typeof o==='string'?o:JSON.stringify(o)}]});
  const bad=s=>({content:[{type:'text',text:s}],isError:true});
  const num={type:'number'},str={type:'string'};
  const clipInfo=c=>{
    const m=c.media?media.get(c.media):null;
    const o={clip_id:c.id,type:c.type,track:c.track,start:r3(c.start),duration:r3(c.dur),end:r3(c.start+c.dur)};
    if(m){o.media=m.name;o.media_id=m.id}
    if(c.type==='video'||c.type==='audio'){o.source_in=r3(c.in);o.speed=c.speed;o.volume=c.vol}
    if(c.type==='text'){o.text=c.text;o.size=c.size;o.color=c.color;o.bold=!!c.bold;o.caption=!!c.caption}
    o.fade_in=c.fi;o.fade_out=c.fo;
    if(c.type!=='audio'){o.opacity=c.op;o.scale=c.sc;o.x=c.px;o.y=c.py;o.rotation=c.rot}
    return o;
  };
  const findClip=id=>{const c=clips.find(k=>k.id===id);return c||null};
  const PROPS={start:['start','n',0,36000],duration:['dur','n',0.05,36000],source_in:['in','n',0,36000],speed:['speed','n',0.1,16],volume:['vol','n',0,4],
    fade_in:['fi','n',0,60],fade_out:['fo','n',0,60],opacity:['op','n',0,100],scale:['sc','n',1,1000],x:['px','n',-200,200],y:['py','n',-200,200],
    rotation:['rot','n',-360,360],text:['text','s'],size:['size','n',1,100],color:['color','c'],bold:['bold','b']};
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  const TOOLS=[
    {n:'get_project',d:'Mostra o projeto aberto: nome, duração, posição do cursor, faixas, clipes (com ids), mídias importadas e marcadores. Tempos em segundos.',s:{type:'object',properties:{}},w:0,
     f:()=>{
      if(typeof HOME!=='undefined'&&HOME.open)return bad('Nenhum projeto aberto: o ZL Cut está na tela inicial.');
      return ok({name:($('#pname')||{}).value||'',duration:r3(total()),playhead:r3(t),width:W,height:H,fps:FPS,
        tracks:TL.map((x,i)=>({index:i,kind:x.k,name:x.name,muted:!!TRK.mute[i],hidden:!!TRK.hide[i],locked:!!TRK.lock[i]})),
        clips:clips.slice().sort((a,b)=>a.track-b.track||a.start-b.start).map(clipInfo),
        media:[...media.values()].map(m=>({media_id:m.id,name:m.name,kind:m.kind,duration:r3(m.dur),width:m.vw||0,height:m.vh||0})),
        markers:(typeof MARKERS!=='undefined'?MARKERS:[]).map(k=>({time:k.t,name:k.name,color:k.color})),
        selected_clip:selId||null});
     }},
    {n:'get_frame',d:'Devolve uma imagem do preview no tempo pedido (ou no cursor atual), para você ver como o vídeo está ficando. Move o cursor para esse tempo.',
     s:{type:'object',properties:{time:{type:'number',description:'Segundos. Se omitido, usa a posição atual do cursor.'}}},w:0,
     f:async a=>{
      if(typeof HOME!=='undefined'&&HOME.open)return bad('Nenhum projeto aberto.');
      if(typeof a.time==='number')seek(a.time);
      for(let i=0;i<2;i++){await wait(350);try{syncMedia(t);draw(t)}catch(e){}}
      const sc=Math.min(1,768/cv.width),tc=document.createElement('canvas');tc.width=Math.round(cv.width*sc);tc.height=Math.round(cv.height*sc);
      tc.getContext('2d').drawImage(cv,0,0,tc.width,tc.height);
      return {content:[{type:'image',data:tc.toDataURL('image/jpeg',0.72).split(',')[1],mimeType:'image/jpeg'},{type:'text',text:`Quadro em ${r3(t)} s (${tc.width}×${tc.height}).`}]};
     }},
    {n:'seek',d:'Move o cursor de reprodução para um tempo (segundos).',s:{type:'object',properties:{time:num},required:['time']},w:0,
     f:a=>{seek(+a.time||0);return ok({playhead:r3(t)})}},
    {n:'add_media',d:'Importa um arquivo de vídeo, áudio ou imagem (caminho completo no computador) para a lista de mídias do projeto. Depois use add_clip com o media_id devolvido.',
     s:{type:'object',properties:{path:{type:'string',description:'Caminho completo do arquivo, por exemplo C:\\Videos\\aula.mp4'}},required:['path']},w:1,
     f:async a=>{
      const r=await hc({type:'mcp-register-media',path:String(a.path||'')});if(!r.ok)return bad(r.error||'Arquivo não encontrado.');
      const kind=kindOf(r.name);if(!kind)return bad('Formato não suportado: '+r.name);
      const url=`https://media.local/${r.mid}/${encodeURIComponent(r.name)}`,before=new Set(media.keys());
      await loadMedia([{name:r.name,url,path:r.path,size:r.size,kind}]);
      const m=[...media.values()].find(x=>!before.has(x.id));if(!m)return bad('Não foi possível ler o arquivo (formato não suportado pelo navegador interno).');
      toast('IA: mídia importada — '+m.name);
      return ok({media_id:m.id,name:m.name,kind:m.kind,duration:r3(m.dur),width:m.vw||0,height:m.vh||0});
     }},
    {n:'add_clip',d:'Coloca uma mídia já importada na linha do tempo.',
     s:{type:'object',properties:{media_id:str,start:{type:'number',description:'Segundos. Padrão: posição do cursor.'},track:{type:'integer',description:'Índice da faixa (veja get_project). Padrão: faixa principal do tipo.'}},required:['media_id']},w:1,
     f:a=>{
      const m=media.get(a.media_id);if(!m)return bad('media_id não encontrado. Use get_project para ver as mídias.');
      let tr;if(a.track!=null){tr=+a.track;if(!TL[tr]||(TL[tr].k==='audio')!==(m.kind==='audio')||TL[tr].k==='text')return bad('Faixa inválida para esse tipo de mídia.')}
      const c=addMedia(m,typeof a.start==='number'?Math.max(0,a.start):undefined,tr);toast('IA: clipe adicionado');return ok(clipInfo(c));
     }},
    {n:'add_text',d:'Adiciona um texto (título ou legenda) na linha do tempo.',
     s:{type:'object',properties:{text:str,start:num,duration:num,style:{type:'string',description:'Nome do estilo: Título, Legenda, Legenda c/ caixa, Amarelo... Padrão: Título.'}},required:['text','start','duration']},w:1,
     f:a=>{
      const tx=String(a.text||'').slice(0,500);if(!tx)return bad('Texto vazio.');
      const st=TEXTS.find(x=>x.n.toLowerCase()===String(a.style||'Título').toLowerCase())||TEXTS[0];
      snap();const c=newClip(Object.assign({type:'text',track:trackFor('text'),start:Math.max(0,+a.start||0),dur:clamp(+a.duration||3,0.1,3600),text:tx},st.o));
      clips.push(c);selId=c.id;refresh();toast('IA: texto adicionado');return ok(clipInfo(c));
     }},
    {n:'split',d:'Corta um clipe em dois no tempo indicado. Sem clip_id, corta o clipe que estiver nesse tempo.',
     s:{type:'object',properties:{time:num,clip_id:str},required:['time']},w:1,
     f:a=>{
      const keep=t,n0=clips.length;t=+a.time||0;
      if(a.clip_id){const c=findClip(a.clip_id);if(!c){t=keep;return bad('clip_id não encontrado.')}selId=c.id}else selId=null;
      try{split()}finally{t=keep}
      if(clips.length===n0)return bad('Nada foi cortado: o tempo precisa estar dentro de um clipe, longe das pontas.');
      toast('IA: clipe cortado');return ok({clips:clips.length,selected:selId});
     }},
    {n:'delete_clip',d:'Remove um clipe da linha do tempo.',s:{type:'object',properties:{clip_id:str},required:['clip_id']},w:1,
     f:a=>{const c=findClip(a.clip_id);if(!c)return bad('clip_id não encontrado.');selId=c.id;del();toast('IA: clipe removido');return ok({removed:a.clip_id})}},
    {n:'update_clip',d:'Altera propriedades de um clipe. Aceita: start, duration, source_in (início do trecho usado da mídia), speed, volume (1 = 100%), fade_in, fade_out, opacity (0-100), scale (100 = normal), x, y (posição em % do quadro), rotation (graus), e para textos: text, size, color (#RRGGBB), bold.',
     s:{type:'object',properties:{clip_id:str,props:{type:'object',description:'Objeto com as propriedades a mudar.'}},required:['clip_id','props']},w:1,
     f:a=>{
      const c=findClip(a.clip_id);if(!c)return bad('clip_id não encontrado.');
      const p=a.props&&typeof a.props==='object'?a.props:{},ch=[],skip=[];
      snap();
      for(const k in p){
        const d=PROPS[k];if(!d){skip.push(k);continue}
        let v=p[k];
        if(d[1]==='n'){v=+v;if(!isFinite(v)){skip.push(k);continue}v=clamp(v,d[2],d[3])}
        else if(d[1]==='s')v=String(v).slice(0,500);
        else if(d[1]==='c'){if(!/^#[0-9a-f]{6}$/i.test(String(v))){skip.push(k);continue}}
        else v=!!v;
        if(c.type!=='text'&&['text','size','color','bold'].includes(k)){skip.push(k);continue}
        if(k==='start'){const keep=clips;clips=clips.filter(x=>x!==c);try{v=freeStart(c.track,v)}finally{clips=keep}}
        c[d[0]]=v;ch.push(k);
      }
      if(!ch.length){hist.pop();return bad('Nenhuma propriedade válida. Ignoradas: '+(skip.join(', ')||'—'))}
      selId=c.id;refresh();toast('IA: clipe alterado');
      return ok({changed:ch,ignored:skip,clip:clipInfo(c)});
     }},
    {n:'add_marker',d:'Adiciona um marcador na régua da linha do tempo.',s:{type:'object',properties:{time:num,name:str},required:['time']},w:1,
     f:a=>{const m=window.addMarker&&window.addMarker(+a.time||0);if(!m)return bad('Já existe um marcador nesse ponto.');if(a.name){m.name=String(a.name).slice(0,60);renderTL()}return ok({time:m.t,name:m.name})}},
    {n:'undo',d:'Desfaz a última alteração do projeto.',s:{type:'object',properties:{}},w:1,f:()=>{undo();return ok({clips:clips.length})}},
    {n:'redo',d:'Refaz a alteração desfeita.',s:{type:'object',properties:{}},w:1,f:()=>{redoF();return ok({clips:clips.length})}}
  ];
  window.AITOOLS=TOOLS;
  let q=Promise.resolve();
  async function exec(m){
    let res;
    try{
      if(m.name==='__list'){
        res={tools:TOOLS.filter(x=>m.mode==='edit'||!x.w).map(x=>({name:x.n,description:x.d,inputSchema:x.s,annotations:{readOnlyHint:!x.w,destructiveHint:false}}))};
      }else{
        const tl=TOOLS.find(x=>x.n===m.name);
        if(!tl)res=bad('Ferramenta desconhecida: '+m.name);
        else if(tl.w&&m.mode!=='edit')res=bad('A integração está em "somente leitura". Mude para "leitura e edição" em Configurações → IA.');
        else{let a={};try{a=JSON.parse(m.args||'{}')||{}}catch(e){}res=await tl.f(a)}
      }
    }catch(e){res=bad('Erro: '+(e&&e.message||e))}
    HOST.postMessage({type:'mcp-result',call:m.call,json:JSON.stringify(res)});
  }
  const _oh=onHost;
  onHost=function(m){
    if(m&&m.type==='mcp-call'){q=q.then(()=>exec(m)).catch(()=>{});return}
    return _oh.apply(this,arguments);
  };
  if(HOST&&(CFG.aiMode==='read'||CFG.aiMode==='edit'))setTimeout(()=>hc({type:'mcp-set',mode:CFG.aiMode}).then(s=>{Object.assign(AIST,s,{loaded:true})}),900);
})();

/* ---------- IA (MCP) · ferramentas de edição completa + caixa de prompt ---------- */
(function(){
  const T=window.AITOOLS;if(!T)return;
  const r3=x=>Math.round((+x||0)*1000)/1000;
  const ok=o=>({content:[{type:'text',text:typeof o==='string'?o:JSON.stringify(o)}]});
  const bad=s=>({content:[{type:'text',text:s}],isError:true});
  const num={type:'number'},str={type:'string'},int={type:'integer'};
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  const noProj=()=>typeof HOME!=='undefined'&&HOME.open;
  const findClip=id=>clips.find(k=>k.id===id)||null;
  const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
  const need=a=>findClip(a.clip_id);
  const trackOk=(c,tr)=>{
    if(!TL[tr])return false;const k=TL[tr].k;
    if(c.type==='video'||c.type==='image')return k==='video';
    if(c.type==='audio')return k==='audio';
    return k==='text';
  };
  const fxOnly=c=>c&&(c.type==='video'||c.type==='image');
  const KEYMAP={x:'px',y:'py',position_x:'px',position_y:'py',scale:'sc',zoom:'sc',rotation:'rot',opacity:'op',volume:'vol'};
  const RATIOS=['16:9','9:16','1:1','4:3','4:5','21:9'];
  const importOne=async p=>{
    const r=await hc({type:'mcp-register-media',path:String(p||'')});if(!r.ok)return {error:r.error||'Arquivo não encontrado.'};
    const kind=kindOf(r.name);if(!kind)return {error:'Formato não suportado: '+r.name};
    for(const m of media.values())if(m.path&&m.path.toLowerCase()===String(r.path).toLowerCase())return {m,again:true};
    const url=`https://media.local/${r.mid}/${encodeURIComponent(r.name)}`,before=new Set(media.keys());
    await loadMedia([{name:r.name,url,path:r.path,size:r.size,kind}]);
    const m=[...media.values()].find(x=>!before.has(x.id));
    return m?{m}:{error:'Não foi possível ler '+r.name};
  };
  const minfo=m=>({media_id:m.id,name:m.name,kind:m.kind,duration:r3(m.dur),width:m.vw||0,height:m.vh||0});
  function clipInfoX(c){const o={clip_id:c.id,type:c.type,track:c.track,start:r3(c.start),duration:r3(c.dur),end:r3(c.start+c.dur)};if(c.text)o.text=c.text;return o}
  function applyOne(kind,list,a){
    const c=need(a);if(!c)return bad('clip_id não encontrado.');if(!fxOnly(c))return bad('Só vale para clipes de vídeo ou imagem.');
    const f=list.find(x=>norm(x.n)===norm(a.name));if(!f)return bad('Nome desconhecido. Veja list_presets.');
    const none=kind==='filter'?f.n==='Original':f.n==='Nenhum';
    snap();c.fxl=(c.fxl||[]).slice();
    if(none)c.fxl=c.fxl.filter(x=>x.kind!==kind);
    if(!none)c.fxl.push({id:'f'+uid++,kind,n:f.n,v:Object.assign({},f.v),amt:clamp(a.amount==null?100:+a.amount,0,100)});
    if(!c.fxl.length)c.fxl=null;selId=c.id;refresh();return ok({clip_id:c.id,applied:none?'removido':f.n});
  }

  const NEW=[
    {n:'list_presets',d:'Lista os nomes disponíveis para usar nas outras ferramentas: estilos de texto, filtros, efeitos, transições, categorias de stickers, proporções e faixas.',s:{type:'object',properties:{}},w:0,
     f:()=>ok({text_styles:TEXTS.map(x=>x.n),filters:FILTERS.map(x=>x.n),effects:FXS.map(x=>x.n),transitions:TRANS.filter(x=>x[0]).map(x=>({id:x[0],name:x[1]})),
       sticker_categories:Object.keys(STICKERS),aspect_ratios:RATIOS,keyframe_properties:['x','y','scale','rotation','opacity','volume'],
       tracks:TL.map((x,i)=>({index:i,kind:x.k,name:x.name}))})},
    {n:'list_folder',d:'Lista os arquivos de mídia (vídeo, áudio, imagem, .srt) de uma pasta do computador, com caminho completo e tamanho. Use para descobrir o que há para editar.',
     s:{type:'object',properties:{path:{type:'string',description:'Caminho da pasta'},recursive:{type:'boolean',description:'Incluir subpastas'}},required:['path']},w:0,
     f:async a=>{const r=await hc({type:'mcp-list-dir',path:String(a.path||''),recursive:!!a.recursive});const o=r.res||r;return o.ok?ok(o):bad(o.error||'Falha ao listar a pasta.')}},
    {n:'import_folder',d:'Importa para o projeto todos os vídeos, áudios e imagens de uma pasta (até 60 por chamada). Devolve o media_id de cada um.',
     s:{type:'object',properties:{path:str,recursive:{type:'boolean'}},required:['path']},w:1,
     f:async a=>{
      const r=await hc({type:'mcp-list-dir',path:String(a.path||''),recursive:!!a.recursive});const o=r.res||r;if(!o.ok)return bad(o.error||'Falha ao listar a pasta.');
      const out=[],fail=[];
      for(const f of o.files.filter(x=>!/\.srt$/i.test(x.name)).slice(0,60)){
        const i=await importOne(f.path);if(i.error)fail.push({name:f.name,error:i.error});else out.push(minfo(i.m));
      }
      toast('IA: '+out.length+' mídia(s) importada(s)');return ok({imported:out,failed:fail});
     }},
    {n:'set_project',d:'Define a proporção do projeto (16:9 horizontal, 9:16 vertical, 1:1, 4:3, 4:5, 21:9). Faça isso antes de montar a edição.',
     s:{type:'object',properties:{aspect_ratio:str},required:['aspect_ratio']},w:1,
     f:a=>{
      if(noProj())return bad('Nenhum projeto aberto.');
      const v=String(a.aspect_ratio||'').trim();if(!RATIOS.includes(v))return bad('Proporção inválida. Use uma de: '+RATIOS.join(', '));
      const sl=$('#selRatio');sl.value=v;sl.dispatchEvent(new Event('change'));return ok({aspect_ratio:v,width:W,height:H});
     }},
    {n:'move_clip',d:'Move um clipe no tempo e/ou para outra faixa (índice da faixa em get_project).',
     s:{type:'object',properties:{clip_id:str,start:num,track:int},required:['clip_id']},w:1,
     f:a=>{
      const c=need(a);if(!c)return bad('clip_id não encontrado.');
      let tr=c.track;
      if(a.track!=null){tr=+a.track;if(!trackOk(c,tr))return bad('Faixa inválida para esse tipo de clipe. Veja list_presets → tracks.')}
      snap();const keep=clips;clips=clips.filter(x=>x!==c);let st=typeof a.start==='number'?Math.max(0,a.start):c.start;
      try{st=freeStart(tr,st)}finally{clips=keep}
      c.track=tr;c.start=st;selId=c.id;refresh();return ok(clipInfoX(c));
     }},
    {n:'set_transition',d:'Define a animação de entrada e/ou saída de um clipe (aparecer/sumir). Nomes em list_presets → transitions (fade, slide, zoom, spin, wipe, pop). Use "none" para remover.',
     s:{type:'object',properties:{clip_id:str,in:{type:'string'},out:{type:'string'},in_duration:num,out_duration:num},required:['clip_id']},w:1,
     f:a=>{
      const c=need(a);if(!c)return bad('clip_id não encontrado.');
      const one=v=>{if(v==null)return undefined;const s=norm(v);if(s==='none'||s==='nenhuma'||s==='')return '';const t=TRANS.find(x=>x[0]&&(norm(x[0])===s||norm(x[1])===s));return t?t[0]:null};
      const i=one(a.in),o=one(a.out);if(i===null||o===null)return bad('Transição desconhecida. Veja list_presets → transitions.');
      snap();if(i!==undefined){c.tin=i;if(i)c.tind=clamp(+a.in_duration||CFG.transDur||0.6,0.1,Math.max(0.1,c.dur/2))}
      if(o!==undefined){c.tout=o;if(o)c.toutd=clamp(+a.out_duration||CFG.transDur||0.6,0.1,Math.max(0.1,c.dur/2))}
      refresh();return ok({in:c.tin||'none',out:c.tout||'none',in_duration:c.tind,out_duration:c.toutd});
     }},
    {n:'set_keyframes',d:'Cria keyframes (quadros-chave) numa propriedade de um clipe, para animar. Propriedades: x, y (posição em % do quadro), scale (100 = normal), rotation (graus), opacity (0-100), volume (1 = 100%). time é em segundos a partir do INÍCIO DO CLIPE.',
     s:{type:'object',properties:{clip_id:str,property:str,points:{type:'array',items:{type:'object',properties:{time:num,value:num},required:['time','value']}},smooth:{type:'boolean',description:'true (padrão) = movimento suave; false = linear'}},required:['clip_id','property','points']},w:1,
     f:a=>{
      const c=need(a);if(!c)return bad('clip_id não encontrado.');
      const k=KEYMAP[norm(a.property)];if(!k)return bad('Propriedade inválida. Use: x, y, scale, rotation, opacity, volume.');
      if(c.type==='audio'&&k!=='vol')return bad('Em áudio só dá para animar volume.');
      if(k==='vol'&&(c.type==='image'||c.type==='text'))return bad('Esse clipe não tem volume.');
      const pts=(Array.isArray(a.points)?a.points:[]).slice(0,60).map(p=>[clamp(+p.time||0,0,c.dur),+p.value]).filter(p=>isFinite(p[1]));
      if(!pts.length)return bad('Informe ao menos um ponto {time, value}.');
      const lim={px:[-200,200],py:[-200,200],sc:[1,1000],rot:[-360,360],op:[0,100],vol:[0,4]}[k];
      snap();for(const p of pts)kfSet(c,k,p[0],clamp(p[1],lim[0],lim[1]));
      if(a.smooth===false)c.kfm='linear';else if(c.kfm==='linear'&&a.smooth===true)c.kfm='';
      selId=c.id;refresh();return ok({property:k,keyframes:c.kf[k]});
     }},
    {n:'clear_keyframes',d:'Remove os keyframes de um clipe (de uma propriedade, ou de todas).',s:{type:'object',properties:{clip_id:str,property:str},required:['clip_id']},w:1,
     f:a=>{
      const c=need(a);if(!c)return bad('clip_id não encontrado.');if(!c.kf)return ok({cleared:0});
      snap();if(a.property){const k=KEYMAP[norm(a.property)];if(!k)return bad('Propriedade inválida.');delete c.kf[k]}else c.kf=null;
      if(c.kf&&!Object.keys(c.kf).length)c.kf=null;refresh();return ok({cleared:true});
     }},
    {n:'add_zoom',d:'Aplica um zoom/movimento lento ao longo de TODO o clipe (efeito Ken Burns), ótimo para imagens e vídeos. scale: 100 = tamanho normal, 120 = 20% maior. x/y movem a imagem (em % do quadro).',
     s:{type:'object',properties:{clip_id:str,from_scale:num,to_scale:num,from_x:num,to_x:num,from_y:num,to_y:num},required:['clip_id']},w:1,
     f:a=>{
      const c=need(a);if(!c)return bad('clip_id não encontrado.');if(!fxOnly(c)&&c.type!=='text')return bad('Só vale para vídeo, imagem ou texto.');
      const fs=clamp(a.from_scale==null?100:+a.from_scale,1,1000),ts=clamp(a.to_scale==null?118:+a.to_scale,1,1000);
      const fx=clamp(+a.from_x||0,-200,200),tx=clamp(+a.to_x||0,-200,200),fy=clamp(+a.from_y||0,-200,200),ty=clamp(+a.to_y||0,-200,200);
      snap();c.kf=c.kf||{};c.kf.sc=[[0,fs],[c.dur,ts]];
      if(fx!==tx)c.kf.px=[[0,fx],[c.dur,tx]];if(fy!==ty)c.kf.py=[[0,fy],[c.dur,ty]];
      selId=c.id;refresh();return ok({scale:[fs,ts],x:[fx,tx],y:[fy,ty]});
     }},
    {n:'apply_filter',d:'Aplica um filtro de cor a um clipe de vídeo/imagem (nomes em list_presets → filters). "Original" remove o filtro. amount: 0-100 (intensidade).',
     s:{type:'object',properties:{clip_id:str,name:str,amount:num},required:['clip_id','name']},w:1,f:a=>applyOne('filter',FILTERS,a)},
    {n:'apply_effect',d:'Aplica um efeito visual (vinheta, tremor, desfoque...) a um clipe de vídeo/imagem (nomes em list_presets → effects). "Nenhum" remove os efeitos. amount: 0-100.',
     s:{type:'object',properties:{clip_id:str,name:str,amount:num},required:['clip_id','name']},w:1,f:a=>applyOne('fx',FXS,a)},
    {n:'add_sticker',d:'Adiciona um sticker (emoji) na tela. Pode usar qualquer emoji; categorias em list_presets → sticker_categories.',
     s:{type:'object',properties:{emoji:str,start:num,duration:num,x:{type:'number',description:'% horizontal (0 = centro)'},y:{type:'number',description:'% vertical (0 = centro)'},size:{type:'number',description:'Tamanho (padrão 22)'}},required:['emoji','start','duration']},w:1,
     f:a=>{
      const e=String(a.emoji||'').trim().slice(0,12);if(!e)return bad('Informe o emoji.');
      snap();const c=newClip({type:'text',track:overlayTrack(Math.max(0,+a.start||0),clamp(+a.duration||3,0.1,3600)),start:Math.max(0,+a.start||0),dur:clamp(+a.duration||3,0.1,3600),text:e,size:clamp(+a.size||22,2,100),outline:false,bold:false,px:clamp(+a.x||0,-200,200),py:clamp(+a.y||0,-200,200),tin:'pop',tind:.4,sticker:true});
      clips.push(c);selId=c.id;refresh();toast('IA: sticker adicionado');return ok(clipInfoX(c));
     }},
    {n:'set_track',d:'Silencia, oculta ou trava uma faixa inteira (índice em get_project).',s:{type:'object',properties:{track:int,muted:{type:'boolean'},hidden:{type:'boolean'},locked:{type:'boolean'}},required:['track']},w:1,
     f:a=>{const i=+a.track;if(!TL[i])return bad('Faixa inválida.');if(a.muted!=null)TRK.mute[i]=a.muted?1:0;if(a.hidden!=null)TRK.hide[i]=a.hidden?1:0;if(a.locked!=null)TRK.lock[i]=a.locked?1:0;refresh();return ok({track:i,muted:!!TRK.mute[i],hidden:!!TRK.hide[i],locked:!!TRK.lock[i]})}},
    {n:'generate_captions',d:'Gera legendas automáticas (transcrição local). Para legendar o vídeo todo ou "todos os clipes", NÃO informe clip_id (ou passe all_clips=true). Informe clip_id só quando o usuário pedir um clipe específico. Em language passe o idioma que o usuário pedir para a legenda (ex.: en quando pedir inglês); sem pedido, omita para detectar. Precisa do motor de vídeo e do modelo de legendas (Extras). Pode demorar; aguarde a resposta.',
     s:{type:'object',properties:{clip_id:str,all_clips:{type:'boolean',description:'true legenda todos os clipes com áudio'},language:{type:'string',description:'pt, en, es, fr, de, it, ja ou auto (padrão: auto)'}}},w:1,
     f:async a=>{
      if(noProj())return bad('Nenhum projeto aberto.');if(!HOST)return bad('Disponível só no aplicativo instalado.');
      if(!FFOK)return bad('O motor de vídeo (ffmpeg) não está instalado. Peça ao usuário para instalar em Extras.');
      const qs=[CFG.capQ,'gpu','precise','fast'].filter((v,i,x)=>v&&x.indexOf(v)===i),q=qs.find(v=>MODELS[v]);
      if(!q)return bad('Nenhum modelo de legendas instalado. Peça ao usuário para baixar em Extras → Legendas.');
      if(capBusy)return bad('Já existe uma transcrição em andamento.');
      const one=a.clip_id&&!a.all_clips?findClip(a.clip_id):null;if(a.clip_id&&!a.all_clips&&!one)return bad('clip_id não encontrado.');
      const tg=(one?[one]:clips).filter(c=>capHasAudio(c)&&media.get(c.media).path);if(!tg.length)return bad('Nenhum clipe com áudio para transcrever.');
      const lang=['pt','en','es','fr','de','it','ja','auto'].includes(a.language)?a.language:'auto';
      CAPUI.lang=lang;CAPUI.scope=one?'sel':'all';
      const style=TEXTS[Math.max(0,TEXTS.findIndex(x=>x.n==='Legenda'))].o,vert=cv.width<cv.height,P=vert?22:38,CL=capResolve(0);
      capBusy=true;let made=0;
      try{
        snap();ensureAudio();
        made=await capTranscribe(tg,{lang,quality:q,CL,P,style});
      }catch(e){hist.pop();capBusy=false;return bad('Erro ao gerar legendas: '+(e&&e.message||e))}
      capBusy=false;refresh();toast('IA: '+made+' legenda(s)');return ok({captions_created:made,clips_transcribed:tg.length,language:lang});
     }},
    {n:'remove_silence',d:'Corta as pausas (silêncios) de um clipe de vídeo/áudio com fala e junta o que sobra. threshold_db: -55 a -15 (padrão -35; mais alto corta mais). min_pause: menor pausa em segundos (padrão 0.5). margin: folga mantida em volta da fala (padrão 0.1).',
     s:{type:'object',properties:{clip_id:str,threshold_db:num,min_pause:num,margin:num},required:['clip_id']},w:1,
     f:async a=>{
      const c=need(a);if(!c)return bad('clip_id não encontrado.');
      if(!HOST)return bad('Disponível só no aplicativo instalado.');if(!FFOK)return bad('O motor de vídeo (ffmpeg) não está instalado.');
      const mm=c.media?media.get(c.media):null;if(!mm||!mm.path||!((c.type==='video'&&!c.noAudio)||c.type==='audio'))return bad('Esse clipe não tem áudio analisável.');
      const thr=clamp(a.threshold_db==null?-35:+a.threshold_db,-55,-15),min=clamp(+a.min_pause||0.5,0.1,5),mar=clamp(a.margin==null?0.1:+a.margin,0,1);
      const r=await hc({type:'silence-detect',path:mm.path,start:c.in,dur:c.dur*(c.speed||1),thr,min});
      if(!r.ok)return bad(r.error||'Não foi possível analisar o áudio.');
      const sp=c.speed||1,sil=[];for(const [x,y] of r.ranges){const s=x/sp+mar,e=y/sp-mar;if(e-s>=0.05)sil.push([Math.max(0,s),Math.min(c.dur,e)])}
      if(!sil.length)return ok({removed_pauses:0,message:'Nenhuma pausa encontrada com esses ajustes.'});
      const tot=sil.reduce((x,[s,e])=>x+(e-s),0);if(tot>=c.dur-0.1)return bad('O clipe inteiro seria cortado. Use um limiar mais baixo (ex.: -45).');
      silApply(c,sil,{msg:false});toast('IA: silêncios removidos');
      return ok({removed_pauses:sil.length,removed_seconds:r3(tot),new_duration:r3(total())});
     }},
    {n:'export_video',d:'Inicia a exportação do vídeo (MP4). O arquivo vai para a pasta de exportação do usuário (ou Vídeos\\ZL Cut). Devolve na hora; use export_status para acompanhar até terminar.',
     s:{type:'object',properties:{filename:{type:'string',description:'Nome sem extensão'},resolution:{type:'integer',description:'Lado menor em pixels: 480, 720, 1080 (padrão), 1440 ou 2160'},fps:{type:'integer',description:'24, 25, 30 (padrão), 50 ou 60'}},required:['filename']},w:1,
     f:async a=>{
      if(noProj())return bad('Nenhum projeto aberto.');if(!HOST)return bad('Disponível só no aplicativo instalado.');
      if(!FFOK)return bad('O motor de vídeo (ffmpeg) não está instalado. Peça ao usuário para instalar.');
      if(exporting)return bad('Já existe uma exportação em andamento.');if(total()<=0.1)return bad('A linha do tempo está vazia.');
      const res=[480,720,1080,1440,2160].includes(+a.resolution)?+a.resolution:1080,fps=[24,25,30,50,60].includes(+a.fps)?+a.fps:30;
      xMode='video';$('#xRes').value=String(res);$('#xFps').value=String(fps);
      const r=await hc({type:'mcp-export-path',dir:CFG.exportDir||'',name:String(a.filename||'video'),ext:extFor()});const o=r.res||r;if(!o.ok)return bad(o.error||'Pasta de exportação inválida.');
      $('#xName').value=o.path.replace(/^.*[\\/]/,'').replace(/\.[^.]+$/,'');$('#xPath').value=o.path;$('#xPath').dataset.path=o.path;
      window.__exportDone=null;window.__aiExp={path:o.path,t0:Date.now()};
      $('#xGo').onclick();
      await wait(1500);return ok({started:true,path:o.path,note:'Use export_status para acompanhar.'});
     }},
    {n:'export_status',d:'Mostra o andamento da exportação iniciada por export_video.',s:{type:'object',properties:{}},w:0,
     f:async()=>{
      const e=window.__aiExp;if(!e)return ok({state:'none',message:'Nenhuma exportação iniciada pela IA.'});
      const d=window.__exportDone;
      if(d)return ok(d.ok===false?{state:'error',error:d.error||'Falha na exportação.',path:e.path}:{state:'done',path:e.path});
      const w=parseFloat(($('#bar i')||{style:{}}).style.width)||0;
      return ok({state:exporting?'running':'unknown',percent:Math.round(w),path:e.path,seconds:Math.round((Date.now()-e.t0)/1000)});
     }}
  ];
  for(const x of NEW)T.push(x);
})();

/* ---------- caixa de prompt: pede a edição ao Claude Code instalado no computador ---------- */
var AIRUN={busy:false,log:[],prompt:''};
var AICONV={sid:'',cwd:'',reqs:[]};
const AINAMES={claude:'Claude',codex:'Codex',antigravity:'Antigravity'};
const aiWho=()=>AINAMES[CFG.aiWho]?CFG.aiWho:'claude';
/* cada IA tem a sua conversa: guarda a atual e traz a da escolhida */
/* confere a pasta da IA do projeto (procura em outras unidades se a letra do disco mudou) */
async function aiFolderCheck(warn){
  const conv=AICONV,f=conv.folder;conv.lost=false;if(!f||!HOST)return;
  const r=await hc({type:'dir-resolve',path:f});if(conv!==AICONV||conv.folder!==f)return;
  if(r.path){if(r.path!==f){conv.folder=r.path;if(typeof markDirty==='function')markDirty()}}
  else{conv.lost=true;if(warn)toast(I18N.tr('A pasta de edição da IA não foi encontrada'))}
}
function aiSwitch(n){const cur=AICONV.ai||'claude';if(cur===n){AICONV.ai=n;return}const by=AICONV.by||{};by[cur]={sid:AICONV.sid,cwd:AICONV.cwd};const o=by[n]||{};AICONV.by=by;AICONV.ai=n;AICONV.sid=o.sid||'';AICONV.cwd=o.cwd||''}
(function(){
  const btn=document.getElementById('bAI');if(!btn)return;
  let pillT=0;
  function pill(txt,state){
    let el=document.getElementById('aiPill');
    if(!document.getElementById('aiCss2')){const s=document.createElement('style');s.id='aiCss2';s.textContent='#aiPill{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:95;display:flex;align-items:center;gap:10px;max-width:min(720px,92vw);background:var(--panel);border:1px solid var(--ac);border-radius:999px;padding:8px 10px 8px 16px;box-shadow:0 8px 30px rgba(0,0,0,.45);font-size:13px}#aiPill span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1}#aiPill i{width:9px;height:9px;border-radius:50%;background:var(--ac);animation:aiPulse 1s infinite}#aiPill.done i{background:var(--mint);animation:none}#aiPill.err i{background:#ff8a8a;animation:none}@keyframes aiPulse{50%{opacity:.25}}#aiPill button{padding:4px 12px}';document.head.appendChild(s)}
    if(!el){el=document.createElement('div');el.id='aiPill';document.body.appendChild(el)}
    clearTimeout(pillT);
    el.className=state||'';
    el.innerHTML=`<i></i><span>${esc(txt)}</span><button id="aiPSee">${I18N.tr('Ver')}</button>`+(state?`<button id="aiPX">✕</button>`:`<button id="aiPStop">${I18N.tr('Parar')}</button>`);
    el.querySelector('#aiPSee').onclick=()=>open();
    const x=el.querySelector('#aiPX');if(x)x.onclick=()=>el.remove();
    const sp=el.querySelector('#aiPStop');if(sp)sp.onclick=()=>{HOST.postMessage({type:'mcp-claude-stop'});addLog('err',I18N.tr('Interrompido.'))};
  }
  const addLog=(cls,txt)=>{
    AIRUN.log.push({cls,txt});if(AIRUN.log.length>400)AIRUN.log.shift();paint();
    if(!box){
      if(cls==='tool'||cls==='say')pill(txt.replace(/^• /,'').split('\n')[0].slice(0,120),'');
      else if(cls==='ok')pill(txt,'done');
      else if(cls==='err'){if(AIRUN.busy)pill(txt.split('\n')[0].slice(0,120),'');else open()}
    }
  };
  const tn=n=>String(n||'').replace(/^mcp__zlcut__/,'');
  const friendly={generate_image:'gerando uma imagem',image_status:'aguardando a imagem',add_media:'importando mídia',import_folder:'importando a pasta',list_folder:'olhando a pasta',add_clip:'colocando clipe',add_text:'adicionando texto',split:'cortando',delete_clip:'removendo clipe',update_clip:'ajustando clipe',
    set_keyframes:'animando',add_zoom:'aplicando zoom',set_transition:'definindo transição',apply_filter:'aplicando filtro',apply_effect:'aplicando efeito',add_sticker:'adicionando sticker',generate_captions:'gerando legendas',
    remove_silence:'removendo silêncios',export_video:'exportando',get_frame:'conferindo o resultado',get_project:'lendo o projeto',set_project:'definindo a proporção',move_clip:'movendo clipe',add_marker:'adicionando marcador'};
  let box=null;
  function paint(){
    if(!box||!document.body.contains(box))return;
    const lg=box.querySelector('#aiLog');if(!lg)return;
    lg.innerHTML=AIRUN.log.map(l=>`<div class="ail ${l.cls}">${esc(l.txt)}</div>`).join('');lg.scrollTop=lg.scrollHeight;
    const go=box.querySelector('#aiGo'),st=box.querySelector('#aiStop');if(go)go.disabled=AIRUN.busy;if(st)st.style.display=AIRUN.busy?'':'none';
  }
  function sendAI(p,resume){
    const use=!!(resume&&AICONV.sid);
    AIRUN.resuming=use;AIRUN.gotOut=false;AIRUN.lastP=p;AIRUN.cap=true;
    const fdir=AICONV.lost?'':(AICONV.folder||''),cwd=use?AICONV.cwd:fdir;
    if(!use){AICONV.sid='';AICONV.cwd=cwd}
    AIRUN.ai=AICONV.ai||'claude';AIRUN.buf='';
    const img=CFG.aiImages==='off'?'\n\nNão gere imagens novas.':'\n\nSe precisar de uma imagem que não existe, use generate_image e depois image_status até ficar pronta.';
    HOST.postMessage({type:'mcp-claude-run',ai:AIRUN.ai,prompt:p+(fdir?'\n\nPasta com os arquivos: '+fdir:'')+img,folder:cwd,resume:use?AICONV.sid:''});
  }
  const sidSet=v=>{if(v&&AIRUN.cap&&/^[A-Za-z0-9-]{8,64}$/.test(v)&&AICONV.sid!==v){AICONV.sid=v;if(typeof markDirty==='function')markDirty()}};
  const toolLog=n=>addLog('tool','• '+(friendly[n]?I18N.tr(friendly[n]):n));
  const loginMsg=()=>I18N.tr('A IA não está conectada à sua conta. Use o botão Entrar em Configurações → IA.');
  function lineOther(j){
    if(AIRUN.ai==='codex'){
      if(j.type==='thread.started')sidSet(j.thread_id);
      else if(j.type==='item.started'&&j.item&&j.item.type==='mcp_tool_call'){AIRUN.gotOut=true;toolLog(j.item.tool)}
      else if(j.type==='item.completed'&&j.item&&j.item.type==='agent_message'&&j.item.text){AIRUN.gotOut=true;addLog('say',j.item.text.trim())}
      else if(j.type==='turn.failed'||j.type==='error'){const s=String((j.error&&j.error.message)||j.message||'');AIRUN.failed=true;addLog('err',/401|log ?in/i.test(s)?loginMsg():I18N.tr('Terminou com erro')+(s?': '+s.slice(0,300):''))}
    }else{
      if(j.event==='init')sidSet(j.conversation_id);
      else if(j.event==='step_update'&&j.step_update){const u=j.step_update;
        if(u.step_type==='agent_response'){AIRUN.buf+=u.text_delta||'';if(u.state==='DONE'&&AIRUN.buf.trim()){AIRUN.gotOut=true;addLog('say',AIRUN.buf.trim());AIRUN.buf=''}}
        else if(u.tool_name==='call_mcp_tool'&&u.state==='ACTIVE'){AIRUN.gotOut=true;const p=(u.tool_info&&u.tool_info.parameters)||{};toolLog(p.ToolName||'zlcut')}
      }else if(j.event==='result'&&j.result){sidSet(j.result.conversation_id);if(j.result.status!=='SUCCESS'){AIRUN.failed=true;addLog('err',I18N.tr('Terminou com erro')+': '+String(j.result.error||j.result.status).slice(0,300))}}
    }
  }
  function line(raw){
    let j;try{j=JSON.parse(raw)}catch(e){return}
    if(AIRUN.ai&&AIRUN.ai!=='claude')return lineOther(j);
    if(j.type==='assistant')AIRUN.gotOut=true;
    if(j.session_id&&AIRUN.cap&&/^[A-Za-z0-9-]{8,64}$/.test(j.session_id)){if(AICONV.sid!==j.session_id){AICONV.sid=j.session_id;if(typeof markDirty==='function')markDirty()}}
    if(j.type==='assistant'&&j.message&&Array.isArray(j.message.content)){
      for(const b of j.message.content){
        if(b.type==='text'&&b.text&&b.text.trim()){if(!/not logged in|\/login/i.test(b.text))addLog('say',b.text.trim())}
        else if(b.type==='tool_use'){const n=tn(b.name);addLog('tool','• '+(friendly[n]?I18N.tr(friendly[n]):n))}
      }
    }else if(j.type==='result'){
      if(j.is_error){
        AIRUN.failed=true;
        if(/not logged in|\/login/i.test(String(j.result||'')))addLog('err',I18N.tr('O Claude Code ainda não está conectado à sua conta. Use o botão "Conectar ao Claude" no topo desta janela e tente de novo.'));
        else addLog('err',I18N.tr('Terminou com erro')+(j.result?': '+String(j.result).slice(0,300):''));
      }
    }
  }
  const _oh=onHost;
  onHost=function(m){
    if(m&&m.type==='mcp-claude'){
      if(m.ev==='line')line(m.text);
      else if(m.ev==='start'){AIRUN.busy=true;AIRUN.failed=false;AIRUN.exe=m.path||'';paint()}
      else if(m.ev==='error'){AIRUN.busy=false;addLog('err',m.text)}
      else if(m.ev==='done'){AIRUN.busy=false;if(m.code&&AIRUN.resuming&&!AIRUN.gotOut&&AIRUN.lastP){AICONV.sid='';addLog('err',I18N.tr('Não consegui retomar a conversa anterior. Comecei uma nova.'));AIRUN.busy=true;sendAI(AIRUN.lastP,false);return}AIRUN.cap=false;if(m.code&&m.text&&!AIRUN.failed)addLog('err',m.text.trim().slice(0,400));else if(!AIRUN.failed&&!m.code&&AIRUN.ai==='antigravity'&&!AIRUN.gotOut)addLog('err',loginMsg());else if(!AIRUN.failed&&!m.code)addLog('ok',I18N.tr('Pronto. Se não gostou, use Ctrl+Z para desfazer as alterações.'));if(AIRUN.failed){const pl=document.getElementById('aiPill');if(pl)pl.remove();if(!box)open()}try{refresh()}catch(e){}}
      return;
    }
    return _oh.apply(this,arguments);
  };
  function open(){
    if(box&&document.body.contains(box))return;
    if(!HOST){toast(I18N.tr('Disponível no aplicativo instalado.'));return}
    const m=modal(`<h3>${I18N.tr('Pedir uma edição à IA')}</h3>
      <div class="hint" style="margin:-4px 0 8px">${I18N.tr('Usa a IA instalada neste computador. Descreva o vídeo, o roteiro e onde estão os arquivos. Cada alteração pode ser desfeita com Ctrl+Z.')}</div>
      <div class="aiPickRow"><span class="hint">${I18N.tr('Editar com')}</span><select id="aiWhoSel">${Object.entries(AINAMES).map(([k,l])=>`<option value="${k}" ${aiWho()===k?'selected':''}>${l}</option>`).join('')}</select><span class="hint">${I18N.tr('Imagens com')}</span><select id="aiImgSel"><option value="codex" ${CFG.aiImages!=='off'?'selected':''}>Codex</option><option value="off" ${CFG.aiImages==='off'?'selected':''}>${I18N.tr('Nenhuma')}</option></select></div>
      <div id="aiCCm" class="hint" style="margin:0 0 8px"></div>
      <div id="aiConv" class="hint" style="margin:0 0 8px"></div>
      <div class="f"><label>${I18N.tr('Pasta dos arquivos')}</label><div style="display:flex;gap:6px"><input type="text" id="aiFolder" readonly placeholder="${I18N.tr('Opcional')}" style="flex:1;min-width:0;cursor:pointer"><button id="aiPick">📁</button></div><div class="hint" id="aiFolderNote"></div></div>
      <textarea id="aiPrompt" rows="6" placeholder="${esc(I18N.tr('Ex.: Monte um vídeo vertical com as imagens da pasta, 4 segundos cada, com zoom lento, transição suave e um título no começo. Gere as legendas e exporte.'))}" style="width:100%;box-sizing:border-box;resize:vertical;background:var(--panel2);border:1px solid var(--line);border-radius:8px;color:var(--tx);padding:8px;font:13px/1.45 inherit"></textarea>
      <div id="aiLog" style="margin-top:8px;height:170px;overflow:auto;background:var(--panel2);border:1px solid var(--line);border-radius:8px;padding:6px 8px;font-size:12px;line-height:1.5"></div>
      <div class="bt" style="display:flex;gap:8px;justify-content:flex-end;margin-top:10px"><button id="aiStop" style="display:none">${I18N.tr('Parar')}</button><button id="aiNew" style="display:none">${I18N.tr('Nova conversa')}</button><button id="aiClose">${I18N.tr('Fechar')}</button><button id="aiGo" class="pri">${I18N.tr('Enviar')}</button></div>`,640);
    box=m;const q=id=>m.querySelector('#'+id);if(window.zlAiDock)zlAiDock(m);
    if(!document.getElementById('aiCss')){const s=document.createElement('style');s.id='aiCss';s.textContent='.ail{margin:2px 0;white-space:pre-wrap}.ail.tool{opacity:.65}.ail.err{color:#ff8a8a}.ail.ok{color:var(--mint)}.ail.you{color:var(--ac)}';document.head.appendChild(s)}
    const folderPaint=()=>{const i=q('aiFolder'),n=q('aiFolderNote');if(!i)return;i.value=AICONV.folder||'';
      n.textContent=AICONV.lost?I18N.tr('A pasta de edição da IA não foi encontrada. Escolha a pasta de novo.'):AICONV.folder?I18N.tr('Fica salva neste projeto.'):'';n.style.color=AICONV.lost?'#ff8a8a':''};
    folderPaint();aiFolderCheck(false).then(folderPaint);q('aiPrompt').value=AIRUN.prompt;aiSwitch(aiWho());aiLine(q('aiCCm'),aiWho(),false);
    q('aiWhoSel').onchange=e=>{if(AIRUN.busy){e.target.value=AICONV.ai||'claude';return}CFG.aiWho=e.target.value;saveCfg();aiSwitch(aiWho());aiLine(q('aiCCm'),aiWho(),false);convPaint()};
    q('aiImgSel').onchange=e=>{CFG.aiImages=e.target.value;saveCfg()};
    let showReqs=false;
    const convPaint=()=>{
      const mine=AICONV.reqs.filter(r=>(r.ai||'claude')===(AICONV.ai||'claude')),n=mine.length,el=q('aiConv'),nb=q('aiNew');if(!el)return;
      nb.style.display=n?'':'none';
      if(!n){el.innerHTML='';return}
      const link=`<a href="#" id="aiReqT" style="color:var(--ac)">${I18N.tr(showReqs?'Esconder pedidos anteriores':'Ver pedidos anteriores')}</a>`;
      const note=AICONV.sid?I18N.tr('Continuando a conversa anterior')+' ('+n+')':I18N.tr('Pedidos anteriores')+' ('+n+') · '+I18N.tr('a IA começa uma conversa nova');
      el.innerHTML=`<span>${esc(note)}</span> · ${link}`+(showReqs?`<div style="margin-top:6px;max-height:130px;overflow:auto;border:1px solid var(--line);border-radius:8px;padding:6px 8px">${mine.map(r=>`<div style="margin:3px 0"><span style="opacity:.6">${esc(new Date(r.t).toLocaleString())}</span><br>${esc(r.p)}</div>`).join('')}</div>`:'');
      el.querySelector('#aiReqT').onclick=ev=>{ev.preventDefault();showReqs=!showReqs;convPaint()};
    };
    q('aiNew').onclick=()=>{if(AIRUN.busy)return;if(confirm(I18N.tr('Começar uma conversa nova? A IA deixa de lembrar dos pedidos anteriores.'))){const who=AICONV.ai||'claude';AICONV.sid='';AICONV.cwd='';AICONV.reqs=AICONV.reqs.filter(r=>(r.ai||'claude')!==who);if(typeof markDirty==='function')markDirty();showReqs=false;convPaint()}};
    convPaint();
    const pick=async()=>{const r=await hc({type:'pick-folder'});if(r.path){AICONV.folder=r.path;AICONV.lost=false;folderPaint();if(typeof markDirty==='function')markDirty()}};
    q('aiPick').onclick=pick;q('aiFolder').onclick=pick;
    q('aiClose').onclick=()=>{AIRUN.prompt=q('aiPrompt').value;box=null;closeModal(m);if(AIRUN.busy)pill(I18N.tr('A IA está trabalhando…'),'')};
    q('aiStop').onclick=()=>{HOST.postMessage({type:'mcp-claude-stop'});addLog('err',I18N.tr('Interrompido.'))};
    q('aiGo').onclick=async()=>{
      const p=q('aiPrompt').value.trim();if(!p)return;AIRUN.prompt=p;
      if(CFG.aiMode!=='edit'){CFG.aiMode='edit';saveCfg();AIST.mode='edit'}
      const s=await hc({type:'mcp-set',mode:'edit'});Object.assign(AIST,s,{loaded:true});
      AIRUN.busy=true;AIRUN.prompt='';q('aiPrompt').value='';{const old=document.getElementById('aiPill');if(old)old.remove()}addLog('you',p+(AICONV.folder&&!AICONV.lost?'\n['+AICONV.folder+']':''));
      aiSwitch(aiWho());AICONV.reqs.push({t:Date.now(),p,ai:aiWho()});if(AICONV.reqs.length>100)AICONV.reqs.shift();if(typeof markDirty==='function')markDirty();
      sendAI(p,true);convPaint();paint();
    };
    paint();
  }
  btn.onclick=open;
})();

async function claudeStatusLine(el){
  if(!el||!HOST)return;
  el.innerHTML='<span style="opacity:.7">'+I18N.tr('Verificando o Claude Code…')+'</span>';
  let r;try{r=await hc({type:'mcp-claude-status'})}catch(e){r={found:false}}
  if(!el.isConnected)return;
  if(!r.found)el.innerHTML='<span style="color:#ffb86b">● '+I18N.tr('Claude Code não encontrado neste computador. Instale-o em claude.com/claude-code e abra o ZL Cut de novo.')+'</span>';
  else if(!r.loggedIn){
    el.innerHTML='<span style="color:#ffb86b">● '+I18N.tr('Claude Code encontrado, mas ainda sem conexão com a sua conta.')+'</span> <button class="aiConn">'+I18N.tr('Conectar ao Claude')+'</button>';
    el.querySelector('.aiConn').onclick=()=>{
      HOST.postMessage({type:'mcp-claude-login'});
      el.innerHTML='<span class="aiWait">'+I18N.tr('Entre na sua conta na tela que abriu no navegador. Esta mensagem muda sozinha quando conectar…')+'</span>';
      let n=0;const iv=setInterval(async()=>{
        if(!el.isConnected||++n>80){clearInterval(iv);if(el.isConnected)claudeStatusLine(el);return}
        let s;try{s=await hc({type:'mcp-claude-status'})}catch(e){return}
        if(s&&s.loggedIn){clearInterval(iv);claudeStatusLine(el)}
      },3000);
    };
  }
  else el.innerHTML='<span style="color:var(--mint)">● '+I18N.tr('Claude Code conectado e pronto para editar.')+'</span>';
}

/* estado de cada IA e o botão do próximo passo: Como instalar → Entrar → Conectar → Pronto */
const AIHOW={
  claude:['Instale o Claude Code pela página oficial e abra o ZL Cut de novo.','https://claude.com/claude-code'],
  codex:['Instale o aplicativo Codex da OpenAI, pela Microsoft Store ou pela página oficial, e abra o ZL Cut de novo.','https://openai.com/codex'],
  antigravity:['Para pedir edições pelo ZL Cut, instale o Antigravity CLI: rode este comando no PowerShell (ele baixa o instalador do site do Google).','irm https://antigravity.google/cli/install.ps1 | iex']};
async function aiLine(el,ai,full){
  if(!el||!HOST)return;el.dataset.ai=ai;
  el.innerHTML='<span style="opacity:.7">'+I18N.tr('Verificando…')+'</span>';
  let s;try{s=(await hc({type:'agent-status',ai})).state}catch(e){s={installed:false}}
  if(!el.isConnected||el.dataset.ai!==ai)return;
  const dot=(c,t)=>`<span style="color:${c}">● ${t}</span>`,btn=(k,t)=>` <button type="button" data-aib="${k}">${t}</button>`;
  const how=()=>`<div class="aiHow" style="display:none;margin-top:6px">${I18N.tr(AIHOW[ai][0])}<div style="display:flex;gap:6px;align-items:center;margin-top:4px"><code style="user-select:text">${esc(AIHOW[ai][1])}</code>${btn('copy',I18N.tr('Copiar'))}</div></div>`;
  let h='';
  if(!s.installed)h=dot('#ffb86b',I18N.tr('Não instalado'))+btn('how',I18N.tr('Como instalar'))+how();
  else if(!s.cli&&!full)h=dot('#ffb86b',I18N.tr('Falta o Antigravity CLI para pedir por aqui'))+btn('how',I18N.tr('Como instalar'))+how();
  else if(s.logged===false)h=dot('#ffb86b',I18N.tr('Falta entrar na sua conta'))+btn('login',I18N.tr('Entrar'));
  else{
    if(!full)h=dot('var(--mint)',I18N.tr('Pronto'))+(s.logged==null?' · '+I18N.tr('se pedir login, use')+btn('login',I18N.tr('Entrar')):'');
    else{
      h=(s.connected?dot('var(--mint)',I18N.tr('Conectado'))+btn('off',I18N.tr('Desconectar')):dot('var(--mut)',I18N.tr('Não conectado'))+btn('on',I18N.tr('Conectar')));
      if(s.logged==null&&s.cli)h+=btn('login',I18N.tr('Entrar'));
      if(!s.cli)h+=' '+btn('how',I18N.tr('Instalar o CLI'))+how();
    }
  }
  el.innerHTML=h;
  el.onclick=async e=>{
    const b=e.target.closest('[data-aib]');if(!b)return;e.preventDefault();const k=b.dataset.aib;
    if(k==='how'){const d=el.querySelector('.aiHow');d.style.display=d.style.display==='none'?'':'none'}
    else if(k==='copy'){try{await navigator.clipboard.writeText(AIHOW[ai][1]);b.textContent=I18N.tr('Copiado ✓')}catch(_){}}
    else if(k==='login'){
      HOST.postMessage({type:'agent-login',ai});el.innerHTML='<span>'+I18N.tr('Entre na sua conta na janela que abriu. Depois clique em Verificar.')+'</span> <button type="button" data-aib="re">'+I18N.tr('Verificar')+'</button>';
    }else if(k==='re')aiLine(el,ai,full);
    else{
      b.disabled=true;
      if(k==='on'&&CFG.aiMode!=='read'&&CFG.aiMode!=='edit'){CFG.aiMode='edit';saveCfg();const st=await hc({type:'mcp-set',mode:'edit'});Object.assign(AIST,st,{loaded:true});const sel=document.getElementById('aiMode');if(sel)sel.value='edit'}
      const r=await hc({type:'agent-connect',ai,on:k==='on'});
      if(!r.ok)toast(r.error||I18N.tr('Não foi possível alterar a configuração.'));
      else if(k==='on')toast(I18N.tr('Conectado. Feche e abra a IA para ela enxergar o ZL Cut.'));
      aiLine(el,ai,full);
    }
  };
}
function aiTab(){
  const A=AIST,url=`http://127.0.0.1:${A.port||47820}/mcp`,tk=A.token||'…',hide=s=>s.split(tk).join('••••••••');
  const box=(id,txt)=>`<div style="position:relative;margin:6px 0 12px"><pre id="${id}" data-full="${esc(txt)}" style="margin:0;background:var(--panel2);border:1px solid var(--line);border-radius:6px;padding:8px 70px 8px 8px;font:11px/1.45 Consolas,monospace;white-space:pre-wrap;word-break:break-all;user-select:text">${esc(hide(txt))}</pre><button data-cp="${id}" style="position:absolute;right:6px;top:6px">Copiar</button></div>`;
  const on=A.on&&A.mode!=='off';
  return `<div class="hint" style="margin-bottom:10px">Deixe uma IA instalada neste computador (Claude Code, Codex ou Antigravity) ver e editar o seu projeto: ela lê a linha do tempo, vê o preview, corta, ajusta e adiciona textos. Funciona só neste computador, protegido por uma senha (token). Não passa pelo navegador.</div>`
  +`<div class="row"><label style="width:200px">Integração com IA</label><div style="flex:1"><select id="aiMode"><option value="off" ${A.mode==='off'?'selected':''}>Desligada</option><option value="read" ${A.mode==='read'?'selected':''}>Somente leitura (a IA vê, não altera)</option><option value="edit" ${A.mode==='edit'?'selected':''}>Leitura e edição</option></select></div></div>`
  +['claude','codex','antigravity'].map(k=>`<div class="row" style="align-items:flex-start"><label style="width:200px">${k==='claude'?'Claude Code':AINAMES[k]}</label><div id="aiS_${k}" class="hint" style="flex:1"></div></div>`).join('')
  +`<div class="hint" style="margin:-2px 0 10px">Conectar grava só o trecho do ZL Cut na configuração da IA (com cópia do arquivo anterior). Com o ZL Cut aberto, você pede a edição na própria IA.</div>`
  +(A.error?`<div class="hint" style="color:#ff8a8a;margin:6px 0">${esc(A.error)}</div>`:'')
  +(on?`<div class="hint" style="margin:6px 0 10px"><span>● Ativa neste computador, porta</span> ${A.port}. <span>Ela só funciona com o ZL Cut aberto. Cada alteração da IA pode ser desfeita com Ctrl+Z.</span></div>`
    +`<div class="row"><label style="width:200px">Token (senha)<div class="hint" style="margin-top:2px">Não compartilhe.</div></label><div style="flex:1;display:flex;gap:8px;align-items:center"><code id="aiTk" style="font:11px Consolas,monospace;user-select:text">${esc(tk.slice(0,6))}••••••••••••••••</code><button id="aiShow">Mostrar</button><button id="aiNew">Gerar novo</button></div></div>`
    +`<details style="margin-top:8px"><summary style="cursor:pointer">Configuração manual</summary><div class="hint" style="margin:6px 0">O token fica escondido aqui; o botão Copiar leva o texto completo.</div>`
    +`<div class="sub2" style="margin-top:8px">Claude Code</div>`+box('aiC1',`claude mcp add --transport http --scope user zlcut ${url} --header "Authorization: Bearer ${tk}"`)
    +`<div class="sub2">Codex (arquivo ~/.codex/config.toml)</div>`+box('aiC2',`[mcp_servers.zlcut]\nurl = "${url}"\nhttp_headers = { Authorization = "Bearer ${tk}" }`)
    +`<div class="sub2">Antigravity (arquivo ~/.gemini/config/mcp_config.json)</div>`+box('aiC3',`{\n  "mcpServers": {\n    "zlcut": {\n      "serverUrl": "${url}",\n      "headers": { "Authorization": "Bearer ${tk}" }\n    }\n  }\n}`)
    +`<div class="sub2">Claude Desktop (arquivo claude_desktop_config.json)</div>`+box('aiC4',JSON.stringify({mcpServers:{zlcut:{command:A.exe||'ZLCut.exe',args:['--mcp-stdio']}}},null,2))
    +`<div class="hint">O ChatGPT (aplicativo de conversa) e o aplicativo Gemini não são suportados: eles só se conectam a servidores na internet.</div></details>`
   :'');
}
function aiWire(bx,draft,redraw){
  const q=id=>bx.querySelector('#'+id);
  for(const k of ['claude','codex','antigravity'])aiLine(q('aiS_'+k),k,true);
  if(!AIST.loaded&&HOST)hc({type:'mcp-info'}).then(s=>{Object.assign(AIST,s,{loaded:true});redraw()});
  if(q('aiMode'))q('aiMode').onchange=async e=>{
    const v=e.target.value;draft.aiMode=v;CFG.aiMode=v;saveCfg();
    if(HOST){const s=await hc({type:'mcp-set',mode:v});Object.assign(AIST,s,{loaded:true})}else AIST.mode=v;
    redraw();
  };
  let shown=false;
  if(q('aiShow'))q('aiShow').onclick=()=>{shown=!shown;q('aiTk').textContent=shown?AIST.token:AIST.token.slice(0,6)+'••••••••••••••••';q('aiShow').textContent=shown?I18N.tr('Ocultar'):I18N.tr('Mostrar')};
  if(q('aiNew'))q('aiNew').onclick=async()=>{if(!confirm(I18N.tr('Gerar um novo token? As IAs conectadas por aqui são atualizadas; as configuradas à mão precisam do comando novo.')))return;const s=await hc({type:'mcp-regen'});Object.assign(AIST,s,{loaded:true});redraw()};
  bx.querySelectorAll('[data-cp]').forEach(b=>b.onclick=async()=>{try{await navigator.clipboard.writeText(q(b.dataset.cp).dataset.full);b.textContent=I18N.tr('Copiado ✓');setTimeout(()=>b.textContent=I18N.tr('Copiar'),1500)}catch(e){toast(I18N.tr('Não foi possível copiar'))}});
}


/* =================== 2.23 — timeline: seleção, guias, cursores, faixas, volume em grupo, fundir =================== */
{
  const cur=encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='26' height='26' viewBox='0 0 26 26'><g fill='none' stroke-linecap='round' stroke-linejoin='round'><path d='M13 4v18M7 9l-4 4 4 4M19 9l4 4-4 4' stroke='black' stroke-width='4.5'/><path d='M13 4v18M7 9l-4 4 4 4M19 9l4 4-4 4' stroke='white' stroke-width='2'/></g></svg>");
  const CUR="url(\"data:image/svg+xml,"+cur+"\") 13 13, ew-resize";
  const st=document.createElement('style');
  st.textContent=`.clip .h{cursor:${CUR}}body.tl-edge,body.tl-edge *{cursor:${CUR}!important}
#ph #phHit{position:absolute;top:0;bottom:0;left:-4px;width:8px;cursor:ew-resize;pointer-events:auto}
#gLine{position:absolute;top:0;bottom:0;width:0;border-left:2px solid #ffd24d;box-shadow:0 0 6px #ffd24d;z-index:61;pointer-events:none;display:none}`;
  document.head.appendChild(st);

  /* seleção por retângulo também na área vazia abaixo das faixas */
  $('#tli').addEventListener('pointerdown',e=>{
    if(e.button!==0||e.target!==$('#tli'))return;
    const mod=e.ctrlKey||e.shiftKey||e.metaKey;endSrc();startMarquee(e,mod);
  });

  /* arrastar o playhead direto na linha */
  {
    const hit=document.createElement('div');hit.id='phHit';$('#ph').appendChild(hit);
    hit.addEventListener('pointerdown',e=>{
      if(e.button!==0)return;e.preventDefault();e.stopPropagation();endSrc();
      const tli=$('#tli');
      const mv=ev=>{const r=tli.getBoundingClientRect();seek((ev.clientX-r.left)/pps)};
      const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);document.body.classList.remove('tl-edge')};
      document.body.classList.add('tl-edge');addEventListener('pointermove',mv);addEventListener('pointerup',up);
    });
  }

  /* regra das faixas: vídeo novo acima das de vídeo; áudio novo abaixo das de áudio */
  const _trkAdd=trkAdd;
  trkAdd=function(k,at){
    const mt=mainTrack(),fa=TL.findIndex(x=>x.k==='audio');
    if(k==='video'&&mt>=0)at=Math.min(at==null?mt:at,mt);
    else if(k==='audio'&&fa>=0)at=Math.max(at==null?TL.length:at,fa+1);
    return _trkAdd(k,at);
  };
  addMenu=function(x,y){
    const fv=TL.findIndex(q=>q.k==='video'),la=(()=>{let r=-1;TL.forEach((q,i)=>{if(q.k==='audio')r=i});return r})();
    trkMenu(x,y,[['＋ Faixa de vídeo (acima das de vídeo)',()=>trkAdd('video',fv<0?0:fv)],['＋ Faixa de áudio (abaixo das de áudio)',()=>trkAdd('audio',la<0?TL.length:la+1)],['＋ Faixa de texto',()=>trkAdd('text',0)]]);
  };

  /* apagar clipes: a faixa que ficar vazia some */
  const _del23=del;
  del=function(){
    const S=msel(),objs=clips.filter(k=>S.has(k.id)||k.id===selId).map(k=>TL[k.track]);
    _del23.apply(this,arguments);
    let ch=false;for(const o of new Set(objs))if(pruneEmpty(o))ch=true;
    if(ch)refresh();
  };
  $('#bDel').onclick=()=>del();

  /* aba Áudio: título duplicado; mexer em vários clipes ao mesmo tempo */
  const AUDK=['vol','afx','afxAmt','anorm','anormAmt','ans','ansAmt','voiso','voisoAmt','afi','afo','fi','fo','duck'];
  const VISK=['op','sc','px','py','rot'];
  $('#ibody').addEventListener('input',e=>{
    const k=e.target.dataset&&e.target.dataset.k,c=sel();if(!k||!c)return;
    const isA=AUDK.includes(k),isV=VISK.includes(k);if(!isA&&!isV)return;
    const S=new Set(msel());
    if(isA)for(const o of linkPartners(c))S.add(o.id);
    S.delete(c.id);if(!S.size)return;
    for(const o of clips){
      if(!S.has(o.id))continue;
      if(isA&&!(o.type==='audio'||(o.type==='video'&&!o.noAudio)))continue;
      if(isV&&o.type==='audio')continue;
      const v=c[k];
      if(k==='vol'&&o.kf&&o.kf.vol&&o.kf.vol.length)kfSet(o,'vol',clamp(t-o.start,0,o.dur),v);
      else if(VISK.includes(k)&&o.kf&&o.kf[k]&&o.kf[k].length)kfSet(o,k,clamp(t-o.start,0,o.dur),v);
      else o[k]=v;
    }
    renderTL();
  });
  const _ri23=renderInsp;
  renderInsp=function(){
    _ri23.apply(this,arguments);
    const p=document.getElementById('ibody'),c=sel();if(!p||!c)return;
    if(c.type==='audio'){const secs=[...p.children].filter(el=>el.classList&&el.classList.contains('sec')&&el.textContent.trim()==='Áudio');if(secs.length>1)secs[0].remove()}
    const n=msel().size;
    if(n>1){const h=document.createElement('div');h.className='hint';h.style.cssText='margin:0 0 8px;padding:7px 9px;border:1px solid var(--line);border-radius:8px;background:var(--deeper)';h.textContent=I18N.tr('As mudanças de volume e áudio valem para os')+' '+n+' '+I18N.tr('clipes selecionados (e para os vinculados).');const bar=p.querySelector('.itabs');p.insertBefore(h,bar?bar.nextSibling:p.firstChild)}
  };

  /* Criar composição: os clipes selecionados viram UM bloco na timeline (os originais continuam dentro; a exportação usa os originais) */
  window.fuseSel=function(c){
    const S=msel(),arr=clips.filter(k=>S.has(k.id)).sort((a,b)=>a.start-b.start);
    const ents=new Set(arr.map(k=>k.comp||k.id));
    if(ents.size<2){toast('Selecione dois ou mais clipes para criar a composição.');return}
    if(arr.some(k=>TRK.lock[k.track])){toast('Faixa travada');return}
    snap();
    const id='P'+(uid++),n=new Set(clips.filter(k=>k.comp).map(k=>k.comp)).size+1;
    const first=arr.find(k=>k.type==='video'||k.type==='image')||arr[0];
    const nm=I18N.tr('Composição')+' '+n;
    for(const k of arr){k.comp=id;k.compHome=first.track;k.compName=nm}
    setMulti(arr.map(k=>k.id),arr[0].id);refresh();
    toast(I18N.tr('Composição criada')+': '+arr.length+' '+I18N.tr('clipes')+'. '+I18N.tr('Ctrl+Z desfaz.'));
  };
  window.unfuseSel=function(c){
    const id=c&&c.comp;if(!id){return}
    snap();const ids=[];
    for(const k of clips)if(k.comp===id){ids.push(k.id);delete k.comp;delete k.compHome;delete k.compName}
    setMulti(ids,ids[0]);refresh();toast(I18N.tr('Composição desfeita: os clipes voltaram às faixas.'));
  };
}

/* ---------- prévias com cenas reais (imagens originais do próprio programa) ---------- */
(function(){
  const load=(cv,src)=>{
    const im=new Image();
    im.onload=()=>{
      cv.width=224;cv.height=140;const g=cv.getContext('2d');
      const r=Math.max(224/im.width,140/im.height),w=im.width*r,h=im.height*r;
      g.drawImage(im,(224-w)/2,(140-h)/2,w,h);
      try{if(typeof paintAllThumbs==='function')paintAllThumbs();if(typeof paintJAll==='function')paintJAll(document);if(typeof renderPanel==='function'&&['fx','filters','trans'].includes(tab))renderPanel()}catch(e){}
    };
    im.src=src;
  };
  load(THUMB_BG,'cenas/cena-a.jpg');load(THUMB_B,'cenas/cena-b.jpg');load(THUMB_C,'cenas/cena-c.jpg');
  window.THUMB_SC=[THUMB_BG];for(const n of 'def'){const cv=document.createElement('canvas');cv.width=112;cv.height=70;THUMB_SC.push(cv);load(cv,'cenas/cena-'+n+'.jpg')}
})();

/* ---------- lower thirds e texto carrossel (2.23) ---------- */
const LT_MODELS=[
 ['classic','Faixa clássica','#0a0a10','#7C5CE0','#ffffff'],
 ['news','Telejornal','#ffffff','#7C5CE0','#ffffff'],
 ['minimal','Minimalista','#000000','#7C5CE0','#ffffff'],
 ['pill','Pílula com ícone','#101018','#7C5CE0','#ffffff'],
 ['neon','Neon','#0b0b14','#7C5CE0','#ffffff'],
 ['social','Rede social','#16161d','#7C5CE0','#ffffff'],
 ['channel','Canal e chamada','#ffffff','#7C5CE0','#16161d'],
 ['glass','Vidro','#1e2230','#ffffff','#ffffff'],
 ['tag','Etiqueta diagonal','#7C5CE0','#ffffff','#ffffff'],
 ['series','Título de série','#000000','#7C5CE0','#ffffff']];
const LT_ICONS=[['','Sem ícone'],['at','@'],['play','Play'],['heart','Coração'],['star','Estrela'],['bell','Sino'],['like','Joinha'],['cam','Câmera'],['link','Link'],['custom','Meu ícone…']];
const LT_ANIMS=[['slide','Deslizar'],['reveal','Revelar'],['fade','Aparecer'],['rise','Subir'],['zoom','Zoom']];
const LT_FONTS=['Segoe UI','Arial','Arial Black','Impact','Georgia','Times New Roman','Trebuchet MS','Verdana','Tahoma','Consolas','Courier New','Comic Sans MS','Bahnschrift','Segoe Script','Candara'];
let LT_STATIC=false;
function ltRR(g,x,y,w,h,r){r=Math.max(0,Math.min(r,w/2,h/2));g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function ltIcon(g,k,cx,cy,r,col){
  g.save();g.translate(cx,cy);g.fillStyle=col;g.strokeStyle=col;g.lineWidth=r*.18;g.lineCap='round';g.lineJoin='round';
  const s=r;
  if(k==='at'){g.font=`800 ${s*1.5}px "Segoe UI"`;g.textAlign='center';g.textBaseline='middle';g.fillText('@',0,s*.05)}
  else if(k==='play'){g.beginPath();g.moveTo(-s*.4,-s*.55);g.lineTo(s*.6,0);g.lineTo(-s*.4,s*.55);g.closePath();g.fill()}
  else if(k==='heart'){g.beginPath();g.moveTo(0,s*.7);g.bezierCurveTo(-s*1.1,-.05*s,-s*.5,-s*.9,0,-s*.35);g.bezierCurveTo(s*.5,-s*.9,s*1.1,-.05*s,0,s*.7);g.fill()}
  else if(k==='star'){g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,R=i%2?s*.35:s*.8;g[i?'lineTo':'moveTo'](Math.cos(a)*R,Math.sin(a)*R)}g.closePath();g.fill()}
  else if(k==='bell'){g.beginPath();g.moveTo(-s*.6,s*.4);g.quadraticCurveTo(-s*.55,-s*.1,-s*.35,-s*.45);g.quadraticCurveTo(0,-s*.9,s*.35,-s*.45);g.quadraticCurveTo(s*.55,-s*.1,s*.6,s*.4);g.closePath();g.fill();g.beginPath();g.arc(0,s*.62,s*.16,0,7);g.fill()}
  else if(k==='like'){g.beginPath();g.rect(-s*.7,-s*.05,s*.34,s*.7);g.fill();g.beginPath();g.moveTo(-s*.25,-.05*s);g.lineTo(s*.05,-s*.7);g.quadraticCurveTo(s*.45,-s*.7,s*.3,-s*.15);g.lineTo(s*.65,-s*.15);g.quadraticCurveTo(s*.8,-s*.15,s*.72,s*.1);g.lineTo(s*.55,s*.6);g.lineTo(-s*.25,s*.6);g.closePath();g.fill()}
  else if(k==='cam'){ltRR(g,-s*.75,-s*.4,s*1.5,s*.9,s*.15);g.fill();g.globalCompositeOperation='destination-out';g.beginPath();g.arc(0,s*.05,s*.28,0,7);g.fill();g.globalCompositeOperation='source-over'}
  else if(k==='link'){g.lineWidth=s*.22;ltRR(g,-s*.75,-s*.25,s*.9,s*.5,s*.25);g.stroke();ltRR(g,-s*.15,-s*.25,s*.9,s*.5,s*.25);g.stroke()}
  g.restore();
}
function ltFit(g,txt,font,px,maxW,weight){let p=px;g.font=`${weight||700} ${p}px "${font}","Segoe UI Emoji",sans-serif`;let w=g.measureText(txt).width;if(w>maxW&&w>0){p=Math.max(6,p*maxW/w);g.font=`${weight||700} ${p}px "${font}","Segoe UI Emoji",sans-serif`}return p}
function ltText(g,txt,x,y,px,maxW,font,col,align,weight){
  if(!txt)return;g.textAlign=align||'left';g.textBaseline='middle';g.fillStyle=col;ltFit(g,txt,font,px,maxW,weight);g.fillText(txt,x,y);
}
function ltBadge(g,o,cx,cy,r,col,ic){
  if(o.nb)r*=o.img?1.15:1.45;
  // ícone do modelo, ou o ícone/logo que a pessoa subiu (PNG, JPG ou WebP) no lugar dele
  if(o.img){
    const w=o.img.naturalWidth||o.img.videoWidth||1,h=o.img.naturalHeight||o.img.videoHeight||1;
    g.save();
    if(o.round){g.beginPath();g.arc(cx,cy,r,0,7);g.clip()}
    const s=o.round?Math.max(2*r/w,2*r/h):Math.min(1.7*r/w,1.7*r/h);
    try{g.drawImage(o.img,cx-w*s/2,cy-h*s/2,w*s,h*s)}catch(e){}
    g.restore();return true;
  }
  if(ic&&ic!=='custom'){ltIcon(g,ic,cx,cy,r*.62,o.ik||col);return true}
  return false;
}
const ltLum=v=>(v==='transparent'||!v)?0:kLum(v);
function ltAutoIk(m,c2){return m==='glass'?'#ffffff':(ltLum(c2||'#7C5CE0')>.6?'#16161d':'#ffffff')}
const LT_IMGS=new Map();
function ltImgOf(c){
  const d=c.ltIc==='custom'?c.ltImgData:null;
  if(d){
    let e=LT_IMGS.get(d);
    if(!e){e=new Image();e.onload=()=>{try{draw(t)}catch(_){}};e.src=d;LT_IMGS.set(d,e)}
    return e.complete&&e.naturalWidth?{el:e,round:false}:null;
  }
  if(c.ltImg){const mm=media.get(c.ltImg);if(mm&&mm.kind==='image'){const o=getObj({id:'lt_'+c.id+'_'+c.ltImg,type:'image',media:c.ltImg});if(o&&o.el&&o.el.complete)return {el:o.el,round:true}}}
  return null;
}
function ltProgress(c){
  if(LT_STATIC)return 1;
  const ad=Math.max(.1,c.ltAd||.5),lp=CURT-c.start,rp=c.start+c.dur-CURT;
  const ez=x=>{x=Math.max(0,Math.min(1,x));return 1-Math.pow(1-x,3)};
  return Math.min(ez(lp/ad),ez(rp/ad));
}
function drawLower(g,c,W,H){
  const m=c.lt||'classic',w=c.bw/100*H,h=c.bh/100*H,t1=c.ltT1||'',t2=c.ltT2||'';
  const def=LT_MODELS.find(x=>x[0]===m)||LT_MODELS[0];
  const c1=c.ltC1||def[2],c2=c.ltC2||def[3],tc=c.ltTc||def[4],font=c.ltFont||'Segoe UI',f1=c.ltF1||font,f2=c.ltF2||font,ic=c.ltIc==null?'':c.ltIc;
  const im=ltImgOf(c),img=im?im.el:null,isz=Math.max(.3,Math.min(2.2,(c.ltIs||100)/100)),hasIc=!!(ic&&ic!=='custom'||img);
  const o={img,nb:c.ltIb===false,round:im?im.round:false,is:isz,ik:c.ltIk||ltAutoIk(m,c2)},p=ltProgress(c),an=c.ltAn||'slide';
  g.save();
  g.globalAlpha*=an==='slide'?Math.min(1,p*1.6):p;
  if(an==='slide')g.translate(-(1-p)*(w*.9),0);
  else if(an==='rise')g.translate(0,(1-p)*h*.9);
  else if(an==='zoom'){const s=.6+.4*p;g.scale(s,s)}
  else if(an==='reveal'){g.beginPath();g.rect(-w/2-4,-h,w*p+8,h*2);g.clip()}
  const L=-w/2,T=-h/2,u=h,light=ltLum(c1)>.6;
  const K1=(d)=>c.ltK1||d,K2=(d)=>c.ltK2||d;
  const two=!!t2,y1=T+h*(two?.37:.5),y2=T+h*.72;
  const bgOn=c.ltIb!==false,ex0=bgOn?Math.max(1,isz):Math.max(.45,isz),slot=hasIc?h*.9*ex0:0;
  if(m==='classic'){
    // barra de destaque + caixa escura (+ ícone no destaque, se houver)
    g.save();ltRR(g,L,T,w,h,u*.12);g.clip();g.globalAlpha*=.92;g.fillStyle=c1;g.fillRect(L,T,w,h);g.globalAlpha=1;g.fillStyle=c2;g.fillRect(L,T,u*.11,h);
    if(hasIc){const r=h*.34*isz,cx=L+u*.11+h*.45*ex0;if(bgOn){g.fillStyle=c2;g.beginPath();g.arc(cx,0,r,0,7);g.fill()}ltBadge(g,o,cx,0,r,'#ffffff',ic)}
    ltText(g,t1,L+u*.32+slot,y1,u*.4,w-u*.5-slot,f1,K1(tc),'left',800);ltText(g,t2,L+u*.32+slot,y2,u*.22,w-u*.5-slot,f2,K2(tc),'left',500);g.restore();
  }else if(m==='news'){
    // duas faixas: título na cor de destaque e subtítulo sobre faixa clara
    const tw=Math.max(w*.62,u*3);
    g.save();ltRR(g,L,T,w,h,u*.08);g.clip();g.fillStyle=c1;g.fillRect(L,T+h*.5,w,h*.5);g.fillStyle=c2;g.fillRect(L,T,Math.min(w,tw+slot),h*.54);
    if(hasIc){if(bgOn){g.fillStyle=c2;g.fillRect(L,T,slot,h)}ltBadge(g,o,L+slot/2,0,h*.34*isz,'#ffffff',ic)}
    ltText(g,t1,L+u*.28+slot,T+h*.27,u*.32,tw-u*.5,f1,K1(tc),'left',800);ltText(g,t2,L+u*.28+slot,T+h*.76,u*.24,w-u*.5-slot,f2,K2(light?'#16161d':tc),'left',600);g.restore();
  }else if(m==='minimal'){
    // linha fina de destaque à esquerda, texto sem caixa
    g.save();g.shadowColor='rgba(0,0,0,.65)';g.shadowBlur=u*.22;
    g.fillStyle=c2;ltRR(g,L,T+h*.06,u*.06,h*.88,u*.03);g.fill();
    if(hasIc){const r=h*.3*isz,cx=L+u*.24+h*.35*ex0;g.shadowBlur=0;if(bgOn){g.fillStyle=c2;g.beginPath();g.arc(cx,0,r,0,7);g.fill()}ltBadge(g,o,cx,0,r,'#ffffff',ic);g.shadowBlur=u*.22}
    ltText(g,t1,L+u*.24+slot,y1,u*.42,w-u*.3-slot,f1,K1(tc),'left',800);ltText(g,t2,L+u*.24+slot,y2,u*.23,w-u*.3-slot,f2,K2(tc),'left',500);g.restore();
  }else if(m==='pill'){
    g.save();ltRR(g,L,T,w,h,h/2);g.fillStyle=c1;g.fill();g.restore();
    const r=h*.4*isz,tx=L+h*(.65+.4*ex0);if(bgOn){g.fillStyle=c2;g.beginPath();g.arc(L+h/2,0,r,0,7);g.fill()}
    ltBadge(g,o,L+h/2,0,r,'#ffffff',ic);
    ltText(g,t1,tx+(hasIc?0:-h*.0),y1,u*.34,w-(tx-L)-h*.3,f1,K1(tc),'left',800);ltText(g,t2,tx,y2,u*.21,w-(tx-L)-h*.3,f2,K2(tc),'left',500);
  }else if(m==='neon'){
    g.save();g.shadowColor=c2;g.shadowBlur=u*.3;ltRR(g,L+u*.05,T+u*.05,w-u*.1,h-u*.1,u*.2);g.fillStyle=c1;g.fill();g.lineWidth=u*.04;g.strokeStyle=c2;g.stroke();g.restore();
    if(hasIc){const r=h*.3*isz,cx=L+u*.3+h*.3*ex0;if(bgOn){g.save();g.shadowColor=c2;g.shadowBlur=u*.2;g.fillStyle=c2;g.beginPath();g.arc(cx,0,r,0,7);g.fill();g.restore()}ltBadge(g,o,cx,0,r,'#ffffff',ic)}
    g.save();g.shadowColor=c2;g.shadowBlur=u*.18;ltText(g,t1,L+u*.3+slot,y1,u*.36,w-u*.6-slot,f1,K1(tc),'left',800);g.shadowBlur=u*.08;ltText(g,t2,L+u*.3+slot,y2,u*.21,w-u*.6-slot,f2,K2(tc),'left',500);g.restore();
  }else if(m==='social'){
    // caixa na cor de fundo; o ícone fica num selo na cor de destaque
    g.save();ltRR(g,L,T,w,h,h*.3);g.fillStyle=c1;g.fill();g.lineWidth=u*.025;g.strokeStyle=c2;g.stroke();g.restore();
    const r=h*.36*isz,tx=L+h*(.7+.4*ex0);if(bgOn){g.fillStyle=c2;g.beginPath();g.arc(L+h*.55,0,r,0,7);g.fill()}ltBadge(g,o,L+h*.55,0,r,'#ffffff',ic);
    ltText(g,t1,tx,y1,u*.34,w-(tx-L)-h*.3,f1,K1(tc),'left',800);ltText(g,t2,tx,y2,u*.21,w-(tx-L)-h*.3,f2,K2(tc),'left',500);
  }else if(m==='channel'){
    // quadrado de destaque com ícone, faixa na cor de fundo com texto e botão de chamada (cor e texto do botão editáveis)
    const s=h,cta=c.ltCta==null?'SEGUIR':c.ltCta,ctaW=cta?Math.min(w*.3,u*2.7):0;
    g.save();ltRR(g,L,T,w,h,u*.14);g.clip();g.fillStyle=c1;g.fillRect(L,T,w,h);if(bgOn){g.fillStyle=c2;g.fillRect(L,T,s,h)}
    if(ctaW){g.fillStyle=c.ltCb||'#0a0a10';g.fillRect(L+w-ctaW,T,ctaW,h);ltText(g,cta,L+w-ctaW/2,0,u*.22,ctaW-u*.2,f2,c.ltCbt||'#ffffff','center',800)}
    ltBadge(g,o,L+s/2,0,s*.34*isz,'#ffffff',ic);
    const tx=L+s+u*.26,mw=w-s-ctaW-u*.4;
    ltText(g,t1,tx,y1,u*.34,mw,f1,K1(light?'#16161d':tc),'left',800);ltText(g,t2,tx,y2,u*.21,mw,f2,K2(light?'#555566':tc),'left',500);g.restore();
  }else if(m==='glass'){
    const c1g=String(c1).toLowerCase()==='#ffffff'?'#1e2230':c1;
    g.save();ltRR(g,L,T,w,h,u*.26);g.globalAlpha*=.62;g.fillStyle=c1g;g.fill();g.globalAlpha=Math.min(1,g.globalAlpha/.62)*.8;g.lineWidth=u*.025;g.strokeStyle=c2;g.stroke();g.restore();
    let ox=L+u*.32;if(hasIc){const r=h*.28*isz;if(bgOn){g.save();g.globalAlpha*=.28;g.fillStyle=c2;g.beginPath();g.arc(L+h*.52,0,r,0,7);g.fill();g.restore()}ltBadge(g,o,L+h*.52,0,r,tc,ic);ox=L+h*(.7+.28*ex0)}
    g.save();g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=u*.12;
    ltText(g,t1,ox,y1,u*.36,w-(ox-L)-u*.3,f1,K1(tc),'left',800);ltText(g,t2,ox,y2,u*.22,w-(ox-L)-u*.3,f2,K2('rgba(255,255,255,.85)'),'left',500);g.restore();
  }else if(m==='tag'){
    // etiqueta inclinada na cor de fundo, com friso e selo do ícone na cor de destaque
    const sk=h*.32;g.fillStyle=c1;g.beginPath();g.moveTo(L,T);g.lineTo(L+w,T);g.lineTo(L+w-sk,T+h);g.lineTo(L,T+h);g.closePath();g.fill();
    g.fillStyle=c2;g.beginPath();g.moveTo(L+w-u*.09,T);g.lineTo(L+w,T);g.lineTo(L+w-sk,T+h);g.lineTo(L+w-sk-u*.09,T+h);g.closePath();g.fill();
    if(hasIc){const r=h*.3*isz,cx=L+u*.3+h*.3*ex0;if(bgOn){g.fillStyle=c2;g.beginPath();g.arc(cx,0,r,0,7);g.fill()}ltBadge(g,o,cx,0,r,'#ffffff',ic)}
    ltText(g,t1,L+u*.3+slot,y1,u*.4,w-sk-u*.5-slot,f1,K1(tc),'left',800);ltText(g,t2,L+u*.3+slot,y2,u*.22,w-sk-u*.5-slot,f2,K2(tc),'left',500);
  }else{
    // título grande de série, sem caixa
    g.save();g.shadowColor='rgba(0,0,0,.7)';g.shadowBlur=u*.2;
    const px=ltFit(g,t1,f1,u*.52,w,900);g.lineJoin='round';g.lineWidth=px*.12;g.strokeStyle=c1;g.textAlign='left';g.textBaseline='middle';g.strokeText(t1,L,T+h*.4);g.shadowBlur=0;g.fillStyle=K1(tc);g.fillText(t1,L,T+h*.4);
    g.fillStyle=c2;g.fillRect(L,T+h*.7,Math.min(w,u*2.2),u*.05);
    ltText(g,t2,L,T+h*.88,u*.2,w,f2,K2(tc),'left',600);g.restore();
  }
  g.restore();
}
function drawTicker(g,c,W,H){
  const bh=c.bh/100*H,L=-W/2,T=-bh/2,px=bh*.52,font=c.ltFont||'Segoe UI';
  const items=String(c.text||'').split(/\s*[●\n]\s*/).filter(Boolean),sep='   ●   ';
  let txt=(items.length?items:['Seu texto aqui']).join(sep)+sep;
  g.save();
  g.beginPath();g.rect(L,T,W,bh);g.clip();
  g.fillStyle=c.bg||'#0c1f3d';g.fillRect(L,T,W,bh);
  g.font=`800 ${px}px "${font}","Segoe UI Emoji",sans-serif`;g.textBaseline='middle';g.textAlign='left';g.fillStyle=c.color||'#ffffff';
  const unit=Math.max(10,g.measureText(txt).width),sp=(c.tkSpeed||12)/100*W,dir=c.tkDir===1?1:-1;
  let off=LT_STATIC?0:((CURT-c.start)*sp*dir)%unit;if(off>0)off-=unit;
  const lw=c.tkLabel?bh*0.2+(()=>{g.font=`900 ${px*.8}px "${font}",sans-serif`;return g.measureText(c.tkLabel.toUpperCase()).width})()+bh*.5:0;
  g.font=`800 ${px}px "${font}","Segoe UI Emoji",sans-serif`;g.fillStyle=c.color||'#ffffff';
  for(let x=L+off+lw;x<L+W+unit;x+=unit)g.fillText(txt,x,0);
  if(c.tkLabel){g.fillStyle=c.tkLabelC||'#E50914';g.fillRect(L,T,lw,bh);g.fillStyle='#ffffff';g.font=`900 ${px*.8}px "${font}",sans-serif`;g.textAlign='left';g.fillText(c.tkLabel.toUpperCase(),L+bh*.3,0)}
  g.restore();
}
function newLower(model,at,trk){
  const d=LT_MODELS.find(x=>x[0]===model)||LT_MODELS[0],st=at==null?t:at;
  snap();endSrc();
  const c=newClip({type:'shape',shape:'lt',lt:d[0],track:trk!=null?trk:overlayTrack(st,5),start:st,dur:5,px:0,py:30,sc:100,bw:Math.round(Math.min(78,H>0?(W*.52)/H*100:62)),bh:13,fill:'',strokeW:0,stroke:'#ffffff',
    ltT1:I18N.tr('Seu título'),ltT2:I18N.tr('Subtítulo aqui'),ltC1:d[2],ltC2:d[3],ltTc:d[4],ltIc:d[0]==='social'?'at':d[0]==='pill'?'star':d[0]==='channel'?'play':'',ltAn:'slide',ltAd:.5,ltFont:'Segoe UI'});
  clips.push(c);selId=c.id;refresh();return c;
}
function newTicker(at,trk){
  const st=at==null?t:at;snap();endSrc();
  const c=newClip({type:'shape',shape:'tk',tk:1,track:trk!=null?trk:overlayTrack(st,8),start:st,dur:8,px:0,py:41,sc:100,bw:Math.round(W/H*100),bh:9,fill:'',strokeW:0,stroke:'#ffffff',
    text:I18N.tr('Notícia importante aqui')+'  ●  '+I18N.tr('Outra notícia logo em seguida'),bg:'#0c1f3d',color:'#ffffff',tkSpeed:12,tkDir:-1,tkLabel:'',tkLabelC:'#E50914',ltFont:'Segoe UI'});
  clips.push(c);selId=c.id;refresh();return c;
}
/* miniatura do modelo: desenha o próprio lower third num canvas pequeno */
function ltThumb(cv,model){
  const g=cv.getContext('2d');g.clearRect(0,0,cv.width,cv.height);
  g.drawImage(THUMB_BG,0,0,cv.width,cv.height);
  const d=LT_MODELS.find(x=>x[0]===model),fake={type:'shape',shape:'lt',lt:model,bw:84,bh:34,ltT1:'Título',ltT2:'Subtítulo',ltC1:d[2],ltC2:d[3],ltTc:d[4],ltIc:model==='social'?'at':model==='pill'?'play':model==='channel'?'play':'',ltFont:'Segoe UI',id:'th'};
  LT_STATIC=true;g.save();g.translate(cv.width/2,cv.height/2+4);const k=cv.height/100;g.scale(k,k);
  try{drawLower(g,fake,cv.width/k*1.2,100)}catch(e){}g.restore();LT_STATIC=false;
}
/* ---- painel: três opções na aba Texto ---- */
{
  const _rp=renderPanel;
  renderPanel=function(){
    _rp.apply(this,arguments);
    if(tab!=='text')return;
    const P=document.getElementById('panel');
    const first=P.querySelector('.grid3');
    if(first&&!first.querySelector('[data-lt]')){
      const d1=cardEl('▬\n▬','background:linear-gradient(135deg,#7C5CE0,#3b2a8a);color:#fff;font-size:13px;line-height:.8','Lower third');d1.dataset.lt='1';d1.title='Título animado sobre o vídeo (modelo, textos e animação em Detalhes)';
      d1.onclick=()=>newLower('classic');dragItem(d1,{k:'lower',m:'classic'},'video');first.appendChild(d1);
      const d2=cardEl('▭▭','background:#0c1f3d;color:#fff;font-size:15px;letter-spacing:2px','Texto carrossel');d2.dataset.tk='1';d2.title='Faixa de notícias com texto rolando';
      d2.onclick=()=>newTicker();dragItem(d2,{k:'ticker'},'video');first.appendChild(d2);
    }
  };
}
/* soltar lower third / carrossel vindo do painel */
{
  const lanes=document.getElementById('tls');
  lanes.addEventListener('drop',e=>{
    const j=e.dataTransfer&&e.dataTransfer.getData('text/zlcut-item');if(!j)return;let it;try{it=JSON.parse(j)}catch(_){return}
    if(it.k!=='lower'&&it.k!=='ticker')return;
    e.preventDefault();e.stopPropagation();const r0=document.getElementById('tli').getBoundingClientRect(),at=Math.max(0,(e.clientX-r0.left)/pps);
    const b=insBoundary(e.clientY,'video');window.DRAGKIND=null;hideIns();
    let trk=null;if(b>=0){snap();trk=insertTrack(b,'video')}
    if(it.k==='lower')newLower(it.m,at,trk);else newTicker(at,trk);
  },true);
}
/* carrega de antemão os ícones próprios, para a exportação já encontrá-los prontos */
{const _rtP=renderTL;renderTL=function(){const r=_rtP.apply(this,arguments);try{for(const c of clips)if(c.lt&&c.ltIc==='custom'&&c.ltImgData)ltImgOf(c)}catch(_){}return r}}
/* ---- ícone próprio da lower third: PNG, JPG ou WebP, reduzido e guardado dentro do projeto ---- */
function ltPickIcon(c){
  const prev=c.ltImgData?'custom':'';
  const inp=document.createElement('input');inp.type='file';inp.accept='image/png,image/jpeg,image/webp';
  inp.onchange=()=>{
    const f=inp.files&&inp.files[0];if(!f){c.ltIc=prev;renderInsp();return}
    const rd=new FileReader();
    rd.onload=()=>{
      const im=new Image();
      im.onload=()=>{
        const k=Math.min(1,256/Math.max(im.naturalWidth,im.naturalHeight)),cv2=document.createElement('canvas');
        cv2.width=Math.max(1,Math.round(im.naturalWidth*k));cv2.height=Math.max(1,Math.round(im.naturalHeight*k));
        cv2.getContext('2d').drawImage(im,0,0,cv2.width,cv2.height);
        snap();c.ltImgData=cv2.toDataURL('image/png');c.ltIc='custom';
        renderInsp();try{draw(t)}catch(_){}renderTL();if(typeof markDirty==='function')markDirty();
      };
      im.onerror=()=>{toast(I18N.tr('Não consegui abrir essa imagem.'));c.ltIc=prev;renderInsp()};
      im.src=rd.result;
    };
    rd.readAsDataURL(f);
  };
  inp.addEventListener('cancel',()=>{c.ltIc=prev;renderInsp()});
  inp.click();
}
/* ---- inspetor ---- */
let LTTAB='b';
{const st=document.createElement('style');st.textContent='.ltlist{display:grid;gap:8px}.ltrow{border:1px solid var(--line);border-radius:10px;overflow:hidden;cursor:pointer;background:var(--panel2)}.ltrow:hover{border-color:var(--ac)}.ltrow.sel{border-color:var(--ac);box-shadow:0 0 0 1px var(--ac) inset}.ltrow canvas{width:100%;display:block;aspect-ratio:560/150}.ltrow .cn{padding:5px 9px;font-size:11px;color:var(--mut)}';document.head.appendChild(st)}
function ltRowPaint(cv,model,ph,c){
  const g=cv.getContext('2d'),d=LT_MODELS.find(x=>x[0]===model);if(!d)return;
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,cv.width,cv.height);
  const r=Math.max(cv.width/THUMB_BG.width,cv.height/THUMB_BG.height),w=THUMB_BG.width*r,h=THUMB_BG.height*r;
  g.drawImage(THUMB_BG,(cv.width-w)/2,(cv.height-h)/2,w,h);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,0,cv.width,cv.height);
  const ic=model==='social'?'at':model==='pill'?'star':model==='channel'?'play':model==='glass'?'star':'';
  const fake={type:'shape',shape:'lt',lt:model,bw:84,bh:24,ltT1:(c&&c.ltT1)||'Título',ltT2:(c&&c.ltT2)||'Subtítulo',ltC1:d[2],ltC2:d[3],ltTc:d[4],ltIc:ic,ltFont:(c&&c.ltF1)||'Segoe UI',ltAn:(c&&c.ltAn)||'slide',ltAd:(c&&c.ltAd)||.6,start:0,dur:2,id:'row'};
  const k=cv.width*0.8/84,oldC=CURT;
  g.save();g.translate(cv.width/2,cv.height/2);g.scale(k,k);
  if(ph==null){LT_STATIC=true}else{LT_STATIC=false;CURT=ph}
  try{drawLower(g,fake,cv.width/k,100)}catch(e){}
  LT_STATIC=false;CURT=oldC;g.restore();
}
const LTH={cv:null,raf:0};
function ltStop(){if(LTH.raf)cancelAnimationFrame(LTH.raf);LTH.raf=0;if(LTH.cv){const cv=LTH.cv;LTH.cv=null;ltRowPaint(cv,cv.dataset.ltth,null,sel())}}
function ltStart(cv){
  ltStop();LTH.cv=cv;const t0=performance.now();
  const tick=now=>{if(LTH.cv!==cv)return;ltRowPaint(cv,cv.dataset.ltth,((now-t0)/1000)%2.8,sel());LTH.raf=requestAnimationFrame(tick)};
  LTH.raf=requestAnimationFrame(tick);
}
function ltInsp(c){
  const p=document.getElementById('ibody');
  const col=(k,l,d)=>{const tr=c[k]==='transparent';return `<div class="f"><label>${l}</label><span style="display:flex;gap:6px;align-items:center"><input type="color" data-ltk="${k}" value="${tr?d:(c[k]||d)}" style="width:46px;height:28px;padding:0;border:0;background:none;${tr?'opacity:.35':''}"><button type="button" data-lttr="${k}" data-lttd="${d}" title="${I18N.tr('Transparente')}" style="padding:2px 8px;${tr?'background:var(--ac);color:#fff':''}">⊘</button></span></div>`};
  const sel=(k,l,arr,v)=>`<div class="f"><label>${l}</label><select data-ltk="${k}">${arr.map(a=>{const kk=Array.isArray(a)?a[0]:a,ll=Array.isArray(a)?a[1]:a;return `<option value="${esc(kk)}" ${String(kk)===String(v)?'selected':''}>${esc(I18N.tr(ll))}</option>`}).join('')}</select></div>`;
  const rng=(k,l,mn,mx,st,v,u)=>`<div class="f"><label>${l}<span>${v}${u||''}</span></label><input type="range" data-ltk="${k}" data-num="1" min="${mn}" max="${mx}" step="${st}" value="${v}"></div>`;
  let h='';
  if(c.tk){
    h+=`<div class="sec">Texto carrossel</div>
      <div class="f"><label>Texto (separe itens com ●)</label><textarea data-ltk="text" rows="3" style="width:100%;box-sizing:border-box">${esc(c.text||'')}</textarea></div>
      ${col('bg','Cor da faixa','#0c1f3d')}${col('color','Cor do texto','#ffffff')}
      <div class="f"><label>Etiqueta fixa (ex.: URGENTE)</label><input type="text" data-ltk="tkLabel" value="${esc(c.tkLabel||'')}"></div>${col('tkLabelC','Cor da etiqueta','#E50914')}
      ${sel('tkDir','Direção',[[-1,'Da direita para a esquerda'],[1,'Da esquerda para a direita']],c.tkDir===1?1:-1)}
      ${rng('tkSpeed','Velocidade',3,40,1,c.tkSpeed||12,'')}${rng('bh','Altura da faixa',4,20,0.5,c.bh,'%')}
      ${sel('ltFont','Fonte',LT_FONTS,c.ltFont||'Segoe UI')}
      <div class="hint">Arraste a faixa na tela para mudar a posição. O texto repete e roda durante todo o clipe.</div>`;
  }else{
    const stdIc=!!c.ltIc&&c.ltIc!=='custom';
    const basic=`<div class="h4">Título</div>
      <div class="f"><input type="text" data-ltk="ltT1" value="${esc(c.ltT1||'')}" style="width:100%"></div>
      ${sel('ltF1','Fonte do título',LT_FONTS,c.ltF1||c.ltFont||'Segoe UI')}${col('ltK1','Cor do título',c.ltK1||c.ltTc||'#ffffff')}
      <div class="h4">Subtítulo (opcional)</div>
      <div class="f"><input type="text" data-ltk="ltT2" value="${esc(c.ltT2||'')}" style="width:100%"></div>
      ${sel('ltF2','Fonte do subtítulo',LT_FONTS,c.ltF2||c.ltFont||'Segoe UI')}${col('ltK2','Cor do subtítulo',c.ltK2||c.ltC2||'#ffffff')}
      ${col('ltC1','Cor do fundo','#101018')}${col('ltC2','Cor de destaque','#7C5CE0')}
      ${sel('ltIc','Ícone',LT_ICONS,c.ltIc||'')}
      ${c.ltIc==='custom'?`<div class="f"><label>Meu ícone</label>${c.ltImgData?`<img src="${c.ltImgData}" style="height:34px;max-width:70px;object-fit:contain;background:#0003;border-radius:6px;padding:2px">`:''}<button id="ltIcPick">${c.ltImgData?'Trocar':'Escolher arquivo'}</button>${c.ltImgData?'<button id="ltIcDel">Remover</button>':''}<div class="hint">${I18N.tr('Imagem ideal: PNG quadrado de 512 × 512 com fundo transparente.')}</div></div>`:''}
      ${stdIc?col('ltIk','Cor do ícone',ltAutoIk(c.lt,c.ltC2||(LT_MODELS.find(x=>x[0]===c.lt)||[])[3])):''}
      ${c.ltIc?`<div class="f"><label><span>Fundo do ícone</span><input type="checkbox" data-ltk="ltIb" ${c.ltIb===false?'':'checked'}></label></div>`+rng('ltIs','Tamanho do ícone',40,200,1,Math.round(c.ltIs||100),'%'):''}
      ${c.lt==='channel'?`<div class="f"><label>Texto do botão (modelo Canal)</label><input type="text" data-ltk="ltCta" value="${esc(c.ltCta==null?'SEGUIR':c.ltCta)}"></div>${col('ltCb','Cor do botão','#0a0a10')}${col('ltCbt','Cor do texto do botão','#ffffff')}`:''}
      ${sel('ltAn','Animação de entrada e saída',LT_ANIMS,c.ltAn||'slide')}${rng('ltAd','Duração da animação',0.2,1.5,0.05,c.ltAd||.5,' s')}
      ${transformBlock(c)}`;
    const models=`<div class="hint" style="margin:6px 0">Passe o mouse para ver a animação. Clique para usar o modelo.</div><div class="ltlist">${LT_MODELS.map(([k,n])=>`<div class="ltrow ${c.lt===k?'sel':''}" data-ltm="${k}"><canvas width="560" height="150" data-ltth="${k}"></canvas><div class="cn">${esc(I18N.tr(n))}</div></div>`).join('')}</div>`;
    const ai=`<div class="hint" style="margin:6px 0">${I18N.tr('Descreva como quer o lower third e a IA ajusta textos, cores e animação.')}</div>
      <textarea id="ltAiTxt" rows="4" placeholder="${esc(I18N.tr('Ex.: título do anime em letras grandes, cor vermelha, entrada rápida'))}" style="width:100%;box-sizing:border-box;resize:vertical"></textarea>
      <button id="ltAiGo" style="margin-top:6px">✦ ${I18N.tr('Gerar com IA')}</button><div class="hint" id="ltAiSt"></div>`;
    if(!['b','m','a'].includes(LTTAB))LTTAB='b';
    const tb=[['b','Básico'],['m','Modelos'],['a','Gerar com IA']];
    h+=`<div class="itabs" id="ltTabs">${tb.map(([k,n])=>`<button data-lttab="${k}" class="${k===LTTAB?'on':''}">${I18N.tr(n)}</button>`).join('')}</div>`+(LTTAB==='b'?basic:LTTAB==='m'?models:ai);
  }
  p.innerHTML=h+(c.tk?transformBlock(c):'');
  for(const cv of p.querySelectorAll('canvas[data-ltth]'))ltRowPaint(cv,cv.dataset.ltth,null,c);
}
{
  const _rs=renderShapeTabs;
  renderShapeTabs=function(c){if(c&&(c.lt||c.tk))return ltInsp(c);return _rs.apply(this,arguments)};
  const ib=document.getElementById('ibody');
  ib.addEventListener('focusin',e=>{if(e.target.dataset&&e.target.dataset.ltk!==undefined)snap()});
  ib.addEventListener('input',e=>{
    const k=e.target.dataset&&e.target.dataset.ltk,c=sel();if(!k||!c||!(c.lt||c.tk))return;
    let v=e.target.value;if(e.target.type==='checkbox')v=e.target.checked;else if(e.target.dataset.num)v=+v;else if(k==='tkDir')v=+v;
    c[k]=v;
    if(k==='ltIc'){if(v==='custom'&&!c.ltImgData)ltPickIcon(c);else renderInsp()}
    if(k==='bw'){c.bh=Math.round(c.bw*.26*10)/10}
    if(k==='ltC1'||k==='ltC2'||k==='ltTc'||k==='bg'||k==='color'||k==='tkLabelC'){}
    const sp=e.target.parentNode.querySelector('label span');if(sp&&e.target.dataset.num)sp.textContent=v+(k==='ltAd'?' s':(k==='bw'||k==='bh'||k==='ltIs')?'%':'');
    try{draw(t)}catch(_){}
    if(typeof markDirty==='function')markDirty();
  });
  ib.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.ltk,c=sel();if(k&&c&&(c.lt||c.tk)){try{draw(t)}catch(_){}renderTL()}});
  ib.addEventListener('mouseover',e=>{const cv=e.target.closest('.ltrow canvas');if(cv&&cv!==LTH.cv)ltStart(cv)});
  ib.addEventListener('mouseout',e=>{const row=e.target.closest('.ltrow');if(row&&!row.contains(e.relatedTarget))ltStop()});
  ib.addEventListener('click',e=>{
    const trb=e.target.closest&&e.target.closest('[data-lttr]');
    if(trb){const c1=sel();if(c1&&(c1.lt||c1.tk)){const k=trb.dataset.lttr;snap();c1[k]=c1[k]==='transparent'?'':'transparent';renderInsp();try{draw(t)}catch(_){}renderTL();if(typeof markDirty==='function')markDirty()}return}
    if(e.target.id==='ltIcPick'){const c1=sel();if(c1&&c1.lt)ltPickIcon(c1);return}
    if(e.target.id==='ltIcDel'){const c1=sel();if(c1&&c1.lt){snap();c1.ltImgData='';c1.ltIc='';renderInsp();try{draw(t)}catch(_){}renderTL()}return}
    const tb=e.target.closest('[data-lttab]'),c0=sel();
    if(tb&&c0&&c0.lt){LTTAB=tb.dataset.lttab;ltStop();renderInsp();return}
    const m=e.target.closest('[data-ltm]'),c=sel();
    if(m&&c&&c.lt){snap();const d=LT_MODELS.find(x=>x[0]===m.dataset.ltm);c.lt=d[0];c.ltC1=d[2];c.ltC2=d[3];c.ltTc=d[4];c.ltK1=c.ltK2=null;if(d[0]==='social'&&!c.ltIc)c.ltIc='at';renderInsp();draw(t);return}
    if(e.target.id==='ltAiGo'&&c&&c.lt){
      const txt=document.getElementById('ltAiTxt').value.trim();if(!txt)return;
      if(!HOST){toast(I18N.tr('Disponível no aplicativo instalado.'));return}
      const stl=document.getElementById('ltAiSt');if(stl)stl.textContent=I18N.tr('A IA está trabalhando…');
      AIRUN.ai=aiWho();AIRUN.buf='';AIRUN.cap=false;
      HOST.postMessage({type:'mcp-claude-run',ai:aiWho(),prompt:`Use a ferramenta update_lower_third no clipe ${c.id} (lower third já existente) para ajustar conforme o pedido do usuário: ${txt}`,folder:''});
    }
  });
}

/* ---- ferramentas para a IA ---- */
(function(){
  const T=window.AITOOLS;if(!T)return;
  const ok=o=>({content:[{type:'text',text:typeof o==='string'?o:JSON.stringify(o)}]}),bad=s=>({content:[{type:'text',text:s}],isError:true});
  const str={type:'string'},num={type:'number'};
  const mk=n=>{n=String(n||'').toLowerCase();const x=LT_MODELS.find(m=>m[0]===n||m[1].toLowerCase()===n);return x?x[0]:null};
  const ANIMK={deslizar:'slide',slide:'slide',revelar:'reveal',reveal:'reveal',aparecer:'fade',fade:'fade',subir:'rise',rise:'rise',zoom:'zoom'};
  const apply=(c,a)=>{
    if(a.title!=null)c.ltT1=String(a.title);if(a.subtitle!=null)c.ltT2=String(a.subtitle);
    if(a.model&&mk(a.model)){const d=LT_MODELS.find(x=>x[0]===mk(a.model));c.lt=d[0];c.ltC1=d[2];c.ltC2=d[3];c.ltTc=d[4]}
    if(a.color_bg)c.ltC1=a.color_bg;if(a.color_accent)c.ltC2=a.color_accent;if(a.color_text)c.ltTc=a.color_text;
    if(a.icon!=null){const ik=String(a.icon).toLowerCase();c.ltIc=LT_ICONS.some(i=>i[0]===ik)?ik:'';}
    if(a.animation&&ANIMK[String(a.animation).toLowerCase()])c.ltAn=ANIMK[String(a.animation).toLowerCase()];
    if(a.animation_seconds)c.ltAd=Math.max(.1,Math.min(2,+a.animation_seconds));
    if(a.font&&LT_FONTS.includes(a.font))c.ltFont=c.ltF1=c.ltF2=a.font;if(a.title_font&&LT_FONTS.includes(a.title_font))c.ltF1=a.title_font;if(a.subtitle_font&&LT_FONTS.includes(a.subtitle_font))c.ltF2=a.subtitle_font;if(a.title_color)c.ltK1=a.title_color;if(a.subtitle_color)c.ltK2=a.subtitle_color;
    if(a.size){c.bw=Math.max(20,Math.min(150,+a.size));c.bh=Math.round(c.bw*.26*10)/10}
    if(a.x!=null)c.px=+a.x;if(a.y!=null)c.py=+a.y;
  };
  const props={start:num,duration:num,title:str,subtitle:str,model:{type:'string',description:'classic, news, minimal, pill, neon, social, channel, glass, tag, series'},color_bg:str,color_accent:str,color_text:str,icon:{type:'string',description:'at, play, heart, star, bell, like, cam, link ou vazio'},animation:{type:'string',description:'slide, reveal, fade, rise, zoom'},animation_seconds:num,font:str,title_font:str,subtitle_font:str,title_color:str,subtitle_color:str,size:{type:'number',description:'largura em % da altura da tela (padrão ~92)'},x:num,y:num};
  T.push(
   {n:'create_lower_third',d:'Cria um lower third livre (título e subtítulo à escolha, sem campos fixos). Use para nome de anime, usuário de rede social, assunto do vídeo etc. Não usa logos de marcas: só ícones genéricos.',s:{type:'object',properties:props,required:['start','duration','title']},w:1,
    f:a=>{const c=newLower(mk(a.model)||'classic',Math.max(0,+a.start||0));c.dur=Math.max(.5,+a.duration||5);apply(c,a);refresh();return ok({clip_id:c.id,model:c.lt})}},
   {n:'update_lower_third',d:'Altera um lower third existente (clip_id).',s:{type:'object',properties:Object.assign({clip_id:str},props),required:['clip_id']},w:1,
    f:a=>{const c=clips.find(k=>k.id===a.clip_id);if(!c||!c.lt)return bad('Esse clipe não é um lower third.');snap();apply(c,a);if(a.start!=null)c.start=Math.max(0,+a.start);if(a.duration)c.dur=Math.max(.5,+a.duration);refresh();return ok({clip_id:c.id})}},
   {n:'create_ticker',d:'Cria um texto carrossel (faixa de notícias com texto rolando). Itens separados por ●. label opcional fixa na esquerda (ex.: URGENTE).',
    s:{type:'object',properties:{start:num,duration:num,text:str,label:str,color_bg:str,color_text:str,color_label:str,speed:num,direction:{type:'string',description:'left (padrão) ou right'},y:num},required:['start','duration','text']},w:1,
    f:a=>{const c=newTicker(Math.max(0,+a.start||0));c.dur=Math.max(1,+a.duration||8);c.text=String(a.text);if(a.label!=null)c.tkLabel=String(a.label);if(a.color_bg)c.bg=a.color_bg;if(a.color_text)c.color=a.color_text;if(a.color_label)c.tkLabelC=a.color_label;if(a.speed)c.tkSpeed=Math.max(3,Math.min(40,+a.speed));if(a.direction)c.tkDir=String(a.direction).toLowerCase()==='right'?1:-1;if(a.y!=null)c.py=+a.y;refresh();return ok({clip_id:c.id})}}
  );
})();

/* ---------- catálogos maiores: filtros, efeitos, stickers ---------- */
(function(){
  const F=(n,v)=>({n,v});
  const add=[F('Dourado',{hu:-6,sp:35,sa:130,br:104,temp:25}),F('Verão',{br:108,sa:135,temp:18,ct:105}),F('Inverno',{hu:-12,sa:90,br:104,temp:-25}),F('Outono',{hu:6,sp:25,sa:120,temp:15,ct:108}),
    F('Pastel',{br:112,ct:85,sa:80}),F('Drama',{ct:145,sa:90,br:92,vg:35}),F('Suave',{bl:.6,br:106,ct:92,sa:105}),F('Alto contraste',{ct:165,sa:110}),
    F('Baixa saturação',{sa:55,ct:108}),F('Sépia',{sp:100,ct:95}),F('Retrô',{sp:45,ct:88,br:108,sa:85,vg:30}),F('Lavado',{ct:80,br:112,sa:70}),
    F('Cyberpunk',{hu:-40,sa:190,ct:130,br:96,tint:20}),F('Floresta',{hu:20,sa:125,ct:110,br:96}),F('Oceano',{hu:-25,sa:130,ct:110,temp:-15}),F('Rosado',{hu:-18,sa:115,br:106,tint:15}),
    F('Preto e branco suave',{gr:100,ct:95,br:104}),F('P&B contraste',{gr:100,ct:155,br:95}),F('Película',{sp:25,ct:112,sa:90,vg:40}),F('Teal e laranja',{hu:-8,sa:140,ct:118,temp:12,tint:-8}),
    F('Brilhante',{br:115,ct:105,sa:115}),F('Escurecido',{br:78,ct:115}),F('Noite',{br:70,hu:-20,sa:90,ct:120,temp:-20}),F('Neblina',{br:112,ct:78,bl:.4})];
  for(const f of add)if(!FILTERS.some(x=>x.n===f.n))FILTERS.push({n:f.n,v:f.v});
  const X=(n,v,i)=>({n,v,i});
  const fx=[X('Vinheta forte',{vg:95},'◎'),X('Vinheta suave',{vg:35},'○'),X('Tremor forte',{shk:7},'📳'),X('Câmera na mão',{shk:1.4},'🎥'),X('Desfoque leve',{bl:2.5},'🌫'),X('Desfoque forte',{bl:14},'☁'),
    X('Pulso rápido',{zp:6,pls:30},'💓'),X('Batida de luz',{pls:100},'⚡'),X('Zoom lento',{zp:4},'🔎'),X('Sonho (desfoque e luz)',{bl:3,pls:35},'💭'),X('Impacto',{shk:5,zp:10},'💥')];
  fx.push(
    X('Tremor leve',{shk:.7},'〰'),X('Terremoto',{shk:13},'📳'),X('Batida de zoom',{zp:20},'💥'),X('Respiração',{zp:2},'🫁'),X('Impacto forte',{shk:10,zp:16},'💥'),
    X('Brilho suave',{br:115},'🔆'),X('Estouro de luz',{br:165,ct:110},'✨'),X('Penumbra',{br:82,ct:95},'🌘'),X('Cintilar',{pls:35},'✨'),X('Luz quente',{br:108,temp:30},'🕯'),X('Luz fria',{br:108,temp:-30},'❄'),X('Contraluz',{br:120,ct:135},'🔆'),
    X('Tom quente',{temp:45},'🟠'),X('Tom frio',{temp:-45},'🔵'),X('Tom ciano',{tint:-45},'🟢'),X('Tom magenta',{tint:45},'🟣'),X('Cores vivas',{sa:150,ct:108},'🌈'),X('Cores suaves',{sa:70,br:106},'🌸'),
    X('Desfoque médio',{bl:9},'🌫'),X('Desfoque total',{bl:30},'☁'),X('Névoa',{bl:2,br:115,ct:84},'🌁'),X('Desfoque escuro',{bl:10,br:68},'🌑'),X('Desfoque com vinheta',{bl:5,vg:65},'◎'),
    X('Vinheta média',{vg:55},'◉'),X('Vinheta escura',{vg:85,br:85},'⬤'),X('Vinheta quente',{vg:60,temp:30},'◎'),X('Vinheta fria',{vg:60,temp:-30},'◎'),X('Vinheta em preto e branco',{vg:70,gr:100},'◍'));
  for(const f of fx)if(!FXS.some(x=>x.n===f.n))FXS.push(f);
  const sp=s=>s.split(' ');
  STICKERS['Animais']=sp('🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🙈 🙉 🙊 🐔 🐧 🐦 🐤 🦆 🦅 🦉 🦇 🐺 🐗 🐴 🦄 🐝 🐛 🦋 🐌 🐞 🐜 🐢 🐍 🦎 🐙 🦑 🦀 🐡 🐠 🐟 🐬 🐳 🦈 🐊 🐘 🦒 🦓 🦘 🐪 🐕 🐈 🦜 🦩 🦚 🐿');
  STICKERS['Emoções']=STICKERS['Emoções'].concat(sp('😁 😅 😉 😋 😘 🤪 🤭 🤫 🤤 😤 😮 😳 🥵 🥶 😵 😷 🤠 🤑 🥱 😢 😞 😒 😌 🫠 🫡 🫣'));
  STICKERS['Gestos']=STICKERS['Gestos'].concat(sp('🫰 🤌 🤏 ✍️ 🙋 🤷 🤦 💃 🕺 🏃 🧠 👀 👁 👂 👃 🦾'));
  STICKERS['Símbolos']=STICKERS['Símbolos'].concat(sp('🆕 🆓 🆒 🔝 🔴 🟢 🟡 🔵 ⚪ ⚫ ▶️ ⏸ ⏩ 🔊 🔇 💬 💭 ♻️ 🔁 ➕ ➖ ✖️ ➗ 〰️ 🔶 🔷'));
  STICKERS['Objetos']=STICKERS['Objetos'].concat(sp('📷 📹 🎞 📺 📻 🔍 🔎 🧭 ⏳ 📅 📝 📎 ✂️ 🔧 🔨 🛒 🛍 💳 🏠 🏢 🎯 🧩 🎲 ⚽ 🏀 🏈 🎾 🥊 🎸 🥁'));
  STICKERS['Natureza']=STICKERS['Natureza'].concat(sp('🌍 🌋 🏔 🌳 🌵 🍁 🍂 🌻 🌼 🌷 🌠 ⛄ 🌪 🌅'));
  STICKERS['Comida']=STICKERS['Comida'].concat(sp('🍇 🍊 🍋 🍍 🥑 🥕 🌽 🥐 🍞 🧀 🍗 🥓 🌭 🥗 🍜 🍝 🍦 🧁 🍭 🥛 🧃'));
  STICKERS['Festas e datas']=sp('🎄 🎅 🤶 ⛄ 🎁 🕯 🎆 🎇 🧨 🎃 👻 🕸 🦃 🐰 🥚 💘 💝 🎂 🥂 🍾 🎓 🎖 🏅 🚩 🏁');
  const B=(n,o)=>({n,o:Object.assign({fill:'#ffffff',bw:22,bh:14,lsize:5,lcolor:'#000000'},o)});
  const bal=VSTICK['Balões+']||(VSTICK['Balões+']=[]);
  const more=[B('Fala amarela',{shape:'speech',fill:'#FFE14D',label:'Olha só!'}),B('Fala rosa',{shape:'speech',fill:'#FF4D8D',label:'Nossa!',lcolor:'#ffffff'}),B('Fala azul',{shape:'speech',fill:'#3b82f6',label:'Sério?',lcolor:'#ffffff'}),B('Fala verde',{shape:'speech',fill:'#22C55E',label:'Boa!',lcolor:'#06231c'}),
    B('Fala preta',{shape:'speech',fill:'#16161d',label:'Hum...',lcolor:'#ffffff',stroke:'#ffffff',strokeW:.4}),B('Fala larga',{shape:'speech',bw:34,bh:14,label:'Presta atenção nisso'}),B('Pensamento amarelo',{shape:'thought',fill:'#FFE14D',label:'Hmm...'}),B('Pensamento rosa',{shape:'thought',fill:'#FFC2DA',label:'🤔'}),
    B('Grito vermelho',{shape:'burst',fill:'#E50914',bw:26,bh:20,label:'AH!',lcolor:'#ffffff',lsize:7}),B('Explosão amarela',{shape:'burst',fill:'#FFE14D',bw:26,bh:20,label:'POW!',lsize:7}),B('Explosão laranja',{shape:'burst',fill:'#FF7A29',bw:26,bh:20,label:'BOOM',lcolor:'#ffffff',lsize:7}),B('Explosão roxa',{shape:'burst',fill:'#7C5CE0',bw:26,bh:20,label:'WOW',lcolor:'#ffffff',lsize:7}),
    B('Coração',{shape:'heart',fill:'#FF4D8D',bw:16,bh:16,label:'❤',lcolor:'#ffffff',lsize:8}),B('Estrela',{shape:'star',fill:'#FFE14D',bw:18,bh:18,label:'★',lsize:8}),B('Nuvem de texto',{shape:'ellipse',fill:'#ffffff',bw:26,bh:14,label:'Aqui!',lsize:5}),B('Etiqueta',{shape:'rounded',fill:'#F3B95F',bw:28,bh:10,label:'DICA',lsize:5})];
  for(const b of more)if(!bal.some(x=>x.n===b.n))bal.push(b);
})();

/* proxy de áudio pronto: recarrega o elemento mantendo a posição */
{
  const _ohP=onHost;
  onHost=function(m){
    if(m&&m.type==='proxy-ready'){
      try{
        const ids=new Set([...media.values()].filter(x=>x.url&&x.url.includes('/'+m.mid+'/')).map(x=>x.id));
        for(const c of clips){
          if(!ids.has(c.media))continue;const o=objs.get(c.id);if(!o||!o.el||!o.el.src)continue;
          const el=o.el,ct=el.currentTime,was=!el.paused;
          el.addEventListener('loadedmetadata',()=>{try{el.currentTime=ct}catch(e){}if(was)el.play().catch(()=>{})},{once:true});
          el.src=el.src;
        }
      }catch(e){}
      return;
    }
    return _ohP.apply(this,arguments);
  };
}

/* ---------- painéis Equalizador e Dinâmica (compressor + de-esser) ---------- */
const EQ_PRESETS=[['','Personalizado'],['flat','Plano'],['voz','Voz (narração)'],['clara','Voz mais clara'],['grave','Mais graves'],['agudo','Realçar agudos'],['tel','Telefone / rádio'],['musica','Música suave']];
const EQ_PRESET_V={flat:[0,0,0,0,0],voz:[-3,-1,1,3,1],clara:[-4,-2,0,4,3],grave:[6,3,0,0,-1],agudo:[0,0,0,3,6],tel:[-12,-3,4,2,-9],musica:[2,0,-1,1,2]};
const DYN_PRESETS=[['','Personalizado'],['narr','Narração (compressor + de-esser)'],['suave','Voz suave'],['forte','Voz forte (rádio)'],['musica','Música (leve)'],['off','Desligar tudo']];
function apPanel(c,kind){
  const R=(k,l,mn,mx,st,v,u)=>`<div class="f"><label>${l}<span data-apv="${k}">${(+v).toString().replace('.',',')}${u||''}</span></label><input type="range" data-ap="${k}" min="${mn}" max="${mx}" step="${st}" value="${v}"></div>`;
  const T=(k,l,v,h)=>`<div class="f"><label><span>${l}${h?` <small>${h}</small>`:''}</span><input type="checkbox" data-ap="${k}" data-bool="1" ${v?'checked':''}></label></div>`;
  if(kind==='e'){
    const v=eqVals(c);
    return `<div class="sec">${I18N.tr('Equalizador')}</div>`+T('eqOn',I18N.tr('Ligado'),c.eqOn)+
      `<div class="f"><label>${I18N.tr('Predefinição')}</label><select data-apre="eq">${EQ_PRESETS.map(([k,n])=>`<option value="${k}">${I18N.tr(n)}</option>`).join('')}</select></div>`+
      EQ_BANDS.map(([n,f],i)=>R('eq'+i,`${I18N.tr(n)} <small>${f>=1000?(f/1000)+' kHz':f+' Hz'}</small>`,-12,12,0.5,v[i],' dB')).join('')+
      `<div class="f"><button data-apre="eqreset">${I18N.tr('Zerar equalizador')}</button></div><div class="hint">${I18N.tr('Sobe ou desce cada faixa de frequência. Você ouve na hora e o mesmo ajuste vale na exportação.')}</div>`;
  }
  const th=c.cmpThr==null?-24:c.cmpThr,ra=c.cmpRat||3,at=c.cmpAtk||10,re=c.cmpRel||150,mk=c.cmpMk||0,da=c.desAmt==null?50:c.desAmt,df=c.desFreq||6500;
  return `<div class="sec">${I18N.tr('Compressor')}</div>`+T('cmpOn',I18N.tr('Ligado'),c.cmpOn,I18N.tr('(deixa o volume mais uniforme)'))+
    `<div class="f"><label>${I18N.tr('Predefinição')}</label><select data-apre="dyn">${DYN_PRESETS.map(([k,n])=>`<option value="${k}">${I18N.tr(n)}</option>`).join('')}</select></div>`+
    R('cmpThr',I18N.tr('Limite'),-60,0,1,th,' dB')+R('cmpRat',I18N.tr('Razão'),1,20,0.5,ra,':1')+R('cmpAtk',I18N.tr('Ataque'),1,100,1,at,' ms')+R('cmpRel',I18N.tr('Liberação'),20,500,10,re,' ms')+R('cmpMk',I18N.tr('Ganho de saída'),0,24,0.5,mk,' dB')+
    `<div class="sec">${I18N.tr('De-esser')}</div>`+T('desOn',I18N.tr('Ligado'),c.desOn,I18N.tr('(suaviza o chiado dos "S")'))+
    R('desAmt',I18N.tr('Intensidade'),0,100,1,da,'%')+R('desFreq',I18N.tr('Frequência do "S"'),4000,10000,100,df,' Hz')+
    `<div class="hint">${I18N.tr('Use o de-esser em narrações com "S" estridentes. O compressor deixa a voz mais firme.')}</div>`;
}
{
  const ib=document.getElementById('ibody');
  const rebuild=c=>{try{const o=objs.get(c.id);if(o&&o.gain)buildFx(o,c)}catch(e){}if(typeof markDirty==='function')markDirty()};
  ib.addEventListener('focusin',e=>{if(e.target.dataset&&(e.target.dataset.ap!==undefined||e.target.dataset.apre!==undefined))snap()});
  ib.addEventListener('input',e=>{
    const k=e.target.dataset&&e.target.dataset.ap,c=sel();if(!k||!c)return;
    if(e.target.dataset.bool)return;
    const v=+e.target.value;
    if(/^eq\d$/.test(k)){const a=eqVals(c);a[+k[2]]=v;c.eq=a;if(!c.eqOn){c.eqOn=true;const ch=ib.querySelector('[data-ap="eqOn"]');if(ch)ch.checked=true}}
    else{c[k]=v;if(k==='desAmt'||k==='desFreq')c.desOn=true;else c.cmpOn=true;const ch=ib.querySelector('[data-ap="'+(k.startsWith('des')?'desOn':'cmpOn')+'"]');if(ch)ch.checked=true}
    const sp=ib.querySelector('[data-apv="'+k+'"]');if(sp){const u=sp.textContent.replace(/^[-\d,.]+/,'');sp.textContent=String(v).replace('.',',')+u}
    rebuild(c);
  });
  ib.addEventListener('change',e=>{
    const t=e.target,c=sel();if(!c||!t.dataset)return;
    if(t.dataset.ap&&t.dataset.bool){c[t.dataset.ap]=t.checked;if(t.dataset.ap==='cmpOn'&&t.checked&&c.cmpThr==null){c.cmpThr=-24;c.cmpRat=3}rebuild(c);return}
    if(t.dataset.apre==='eq'&&EQ_PRESET_V[t.value]){c.eq=EQ_PRESET_V[t.value].slice();c.eqOn=t.value!=='flat';rebuild(c);renderInsp()}
    if(t.dataset.apre==='dyn'){
      const P={narr:{cmpOn:true,cmpThr:-22,cmpRat:3,cmpAtk:12,cmpRel:180,cmpMk:3,desOn:true,desAmt:55,desFreq:6500},suave:{cmpOn:true,cmpThr:-18,cmpRat:2,cmpAtk:20,cmpRel:250,cmpMk:1.5,desOn:true,desAmt:35,desFreq:6500},forte:{cmpOn:true,cmpThr:-30,cmpRat:6,cmpAtk:5,cmpRel:120,cmpMk:6,desOn:true,desAmt:65,desFreq:6000},musica:{cmpOn:true,cmpThr:-16,cmpRat:1.8,cmpAtk:30,cmpRel:300,cmpMk:1,desOn:false},off:{cmpOn:false,desOn:false}}[t.value];
      if(P){Object.assign(c,P);rebuild(c);renderInsp()}
    }
  });
  ib.addEventListener('click',e=>{
    if(e.target.dataset&&e.target.dataset.apre==='eqreset'){const c=sel();if(c){snap();c.eq=[0,0,0,0,0];c.eqOn=false;rebuild(c);renderInsp()}}
  });
}

/* mensagem de timeline vazia */
{const _rt=renderTL;renderTL=function(){const r=_rt.apply(this,arguments);const e=document.getElementById('tlEmpty');if(e)e.style.display=(clips.length===0&&!(typeof HOME!=='undefined'&&HOME.open))?'block':'none';return r}}

/* campos de cor marcados como transparentes */
{const _riT=renderInsp;renderInsp=function(){const r=_riT.apply(this,arguments);try{const c=sel();if(c)for(const el of document.querySelectorAll('#ibody input[type=color]')){const k=el.dataset.k||el.dataset.ltk;el.classList.toggle('tr',!!k&&c[k]==='transparent')}}catch(_){}return r}}

/* =================== timeline repaginada =================== */
(function(){
  const st=document.createElement('style');
  st.textContent=`#tli #lanes .lane{background:var(--deep)}#tli #lanes .lane.main{background:color-mix(in srgb,var(--ac) 7%,var(--deep))}#tli #lanes .lane.over{background:color-mix(in srgb,var(--vio) 18%,var(--deep))}
#labels .trk{position:relative;padding-left:12px}#labels .trk::before{content:"";position:absolute;left:0;top:6px;bottom:6px;width:3px;border-radius:0 3px 3px 0}
#labels .trk.k-text::before{background:#d9639f}#labels .trk.k-video::before{background:#3aa7a0}#labels .trk.k-audio::before{background:#5aab57}
#labels .trk.main{background:var(--panel2);color:var(--tx)}#labels .trk.main .lblt{font-weight:700}
#labels .trk .lblt{white-space:nowrap}#labels .trk .tb{width:20px;height:20px;padding:0;display:inline-flex;align-items:center;justify-content:center;border:0;background:none;border-radius:6px;flex:none}#labels .trk .tb:hover{background:var(--panel3)}
.clip{border-radius:7px}
.clip.text{background:#b4507f;border:1px solid #e58ab8}
.clip.audio{background-color:#2f6b33;border:1px solid #5aab57}.lane:not(.main) .clip.audio{background-color:#2b5d66;border-color:#4a98a6}
.clip.video .tl{background:#1f5a60}.clip.video .vw{background-color:#0a2a2c99}
.clip.sel{outline:2px solid var(--ac);box-shadow:0 0 12px color-mix(in srgb,var(--ac) 45%,transparent)}.clip.sel .h{background:var(--ac)}.clip.sel .h::after{content:"";position:absolute;left:calc(50% - 1px);top:35%;bottom:35%;width:2px;background:#fff;border-radius:2px}
.clip.audio .lb{position:absolute;left:8px;top:2px;z-index:3;font-weight:600}
.xfd{position:absolute;top:calc(4px*var(--tz));height:calc(44px*var(--tz));z-index:3;pointer-events:none;background:#0005}.xfd svg{width:100%;height:100%;display:block}.xfd path{fill:none;stroke:#fff;stroke-width:1.5;vector-effect:non-scaling-stroke}
canvas.wvc{position:absolute;left:0;bottom:0;pointer-events:none;z-index:1;display:block}
#ph{border-left-color:var(--ac)}#ph::before{left:-7px;width:12px;height:14px;border:0;background:var(--ac);clip-path:polygon(0 0,100% 0,100% 55%,50% 100%,0 55%)}
#ruler{background:repeating-linear-gradient(90deg,var(--line) 0 1px,transparent 1px var(--tick,16px)) bottom left/100% 5px no-repeat,var(--panel)}
#addTrk{width:auto;padding:0 9px 0 6px;display:flex;gap:4px;font:700 11px "Segoe UI";background:var(--vio);border:0;color:#fff}#addTrk:hover{background:var(--vio);filter:brightness(1.15)}
#tlTc{position:absolute;z-index:21;top:4px;font:700 12px Consolas,monospace;color:var(--ac);pointer-events:none}
#tlbar{gap:8px;padding:5px 8px}#tlbar .vs{display:none}#tlbar .grp{display:flex;align-items:center;gap:2px;background:var(--panel2);border-radius:9px;padding:2px}#tlbar .grp button{border-radius:7px}#tlbar .grp button:hover{background:var(--panel3)}#tlbar .grp button.on{background:color-mix(in srgb,var(--ac) 18%,transparent)}`;
  document.head.appendChild(st);
  const add=document.getElementById('addTrk'),L=$('#labels');
  if(add){const s=document.createElement('span');s.textContent='Faixa';add.appendChild(s)}
  /* barra: botões vizinhos viram grupos */
  setTimeout(()=>{const bar=$('#tlbar');if(!bar)return;let g=null;
    for(const el of [...bar.children]){if(el.classList.contains('sp')||el.classList.contains('vs')){g=null;continue}
      if(!g){g=document.createElement('div');g.className='grp';bar.insertBefore(g,el)}g.appendChild(el)}},0);
  /* onda sonora em barras, da base para cima, com o áudio real de cada clipe */
  const WV=new Map();
  function waveCanvas(c,m,w,h){
    const vol=(typeof waveVol==='function'?waveVol(c):100)/100,cw=Math.max(2,Math.min(16000,Math.round(w))),per=m.wavePer||0.25,sp=c.speed||1;
    const key=[cw,Math.round(w),h,m.id,m.peaks.length,(+c.in||0).toFixed(2),sp,vol.toFixed(2)].join('|');
    let o=WV.get(c.id);if(o&&o.key===key)return o.cv;
    const cv=o?o.cv:document.createElement('canvas');cv.className='wvc';cv.width=cw;cv.height=h;cv.style.width=w+'px';cv.style.height=h+'px';
    const g=cv.getContext('2d'),k=w/cw;g.clearRect(0,0,cw,h);g.fillStyle='#ffffffa8';
    for(let x=0;x<cw;x+=3){
      const a=(c.in||0)+(x*k/pps)*sp,b=(c.in||0)+((x+3)*k/pps)*sp;let i0=Math.floor(a/per),i1=Math.max(i0+1,Math.ceil(b/per)),mx=0;
      for(let i=i0;i<i1&&i<m.peaks.length;i++)if(m.peaks[i]>mx)mx=m.peaks[i];
      const bh=Math.max(1,Math.min(h,mx/255*h*.95*vol));g.fillRect(x,h-bh,2,bh);
    }
    WV.set(c.id,{key,cv});return cv;
  }
  function paint(){
    const ruler=$('#ruler'),sp=ruler&&ruler.querySelectorAll('span');
    if(sp&&sp.length>1)ruler.style.setProperty('--tick',((parseFloat(sp[1].style.left)-parseFloat(sp[0].style.left))/5)+'px');
    document.querySelectorAll('#lanes .lane').forEach(ln=>{const i=+ln.dataset.tr,tr=TL[i];if(!tr)return;ln.classList.add('k-'+tr.k);if(isMainTrk(i))ln.classList.add('main')});
    for(const d of document.querySelectorAll('#lanes .clip')){
      if(d.classList.contains('comp'))continue;
      const c=clips.find(k=>k.id===d.dataset.id);if(!c||(c.type!=='audio'&&c.type!=='video'))continue;
      const m=media.get(c.media);if(!m||!m.peaks)continue;
      const host=c.type==='audio'?d:d.querySelector('.vw');if(!host)continue;
      host.style.backgroundImage='none';
      const h=Math.max(8,Math.round((c.type==='audio'?30:18)*TZ));
      host.appendChild(waveCanvas(c,m,c.dur*pps,h));
    }
  }
  const prev=renderTL;renderTL=function(){const r=prev.apply(this,arguments);try{paint()}catch(e){console.error(e)}return r};
  try{renderLabels();renderTL()}catch(e){console.error(e)}
})();

/* ---- imagens geradas pelo Codex, pedidas pela IA que está editando ---- */
(function(){
  const T=window.AITOOLS;if(!T)return;
  const ok=o=>({content:[{type:'text',text:typeof o==='string'?o:JSON.stringify(o)}]}),bad=s=>({content:[{type:'text',text:s}],isError:true}),str={type:'string'};
  const DONE={};
  T.push({n:'generate_image',d:'Gera uma imagem nova a partir de uma descrição, usando o Codex do usuário (gasta a cota dele; só quando precisar). Demora alguns minutos: devolve job_id; depois chame image_status.',s:{type:'object',properties:{prompt:{type:'string',description:'descrição detalhada da imagem, com o formato (ex.: 16:9)'},name:str},required:['prompt']},w:1,
    f:async a=>{if(CFG.aiImages==='off')return bad('O usuário desligou a geração de imagens (opção Imagens com: Nenhuma).');
      const r=await hc({type:'img-gen',prompt:String(a.prompt||''),name:String(a.name||'')});return r.ok?ok({job_id:r.job,status:'gerando'}):bad(r.error)}});
  T.push({n:'image_status',d:'Acompanha uma imagem pedida com generate_image (espera até 20 s). Quando ficar pronta, já vem importada: use o media_id em add_clip. Se status for "gerando", chame de novo.',s:{type:'object',properties:{job_id:str},required:['job_id']},w:1,
    f:async a=>{const id=String(a.job_id||'');if(DONE[id])return ok(DONE[id]);
      const r=await hc({type:'img-status',job:id});if(!r.ok)return bad(r.error);if(!r.done)return ok({status:'gerando'});
      const add=T.find(t=>t.n==='add_media'),res=await add.f({path:r.path});if(res.isError)return res;
      DONE[id]=Object.assign({status:'pronta',path:r.path},JSON.parse(res.content[0].text));return ok(DONE[id])}});
})();
{const st=document.createElement('style');st.textContent='.aiPickRow{display:flex;gap:8px;align-items:center;margin:0 0 8px}.aiPickRow select{background:var(--panel2);border:1px solid var(--line);border-radius:6px;padding:4px 8px;margin-right:8px}[data-aib]{padding:2px 9px;margin-left:4px}';document.head.appendChild(st)}

/* =================== Detalhes: título com o tipo do clipe, cores redondas, campos lado a lado =================== */
(function(){
  const st=document.createElement('style');
  st.textContent=`input[type=color]{-webkit-appearance:none;appearance:none;width:28px!important;height:28px!important;min-width:28px;padding:0!important;border:0!important;border-radius:50%;background:none!important;cursor:pointer}
input[type=color]::-webkit-color-swatch-wrapper{padding:0}input[type=color]::-webkit-color-swatch{border:2px solid var(--line);border-radius:50%}
#ibody input[type=color].tr{opacity:.35;outline:0}
button[data-lttr]{width:28px;height:28px;padding:0!important;border:0!important;border-radius:50%;background:none!important;color:var(--mut)!important;font-size:26px;line-height:28px}
button[data-lttr].on{color:var(--ac)!important;box-shadow:0 0 0 2px var(--ac)}
#ibody .tkcols{display:grid;grid-template-columns:repeat(3,1fr);gap:10px 4px;align-items:end}#ibody .tkcols>.frow{display:contents}#ibody .tkcols .f{margin:0;text-align:center}#ibody .tkcols .f label{display:block;text-align:center;margin-bottom:4px}#ibody .tkcols .f>span{justify-content:center;gap:2px!important}#ibody .tkcols input[type=color]{width:30px!important}#ibody .frow{display:flex;flex-wrap:wrap;gap:8px}#ibody .frow>.f{flex:1 1 70px;min-width:0}#ibody .frow .nk input[type=number]{width:100%;min-width:0}#ibody .frow>.f label{justify-content:flex-start;gap:6px}`;
  document.head.appendChild(st);
  const TIT=['Vídeo','Imagem','Áudio','Texto','Legenda','Sticker','Forma / Sticker','Texto carrossel','Lower third'];
  const _ri=renderInsp;
  renderInsp=function(){
    const r=_ri.apply(this,arguments);
    try{
      const p=document.getElementById('ibody'),head=document.querySelector('#insp .ph b'),c=sel();if(!p||!head)return r;
      let name='Detalhes';
      if(typeof SELJ!=='undefined'&&SELJ)name='Transição';
      else if(c)name=c.comp?'Composição':c.tk?'Carrossel':c.lt?'Lower third':c.type==='text'?(c.sticker?'Sticker':c.caption?'Legenda':'Texto'):c.type==='shape'?'Forma':({video:'Vídeo',image:'Imagem',audio:'Áudio'})[c.type]||'Detalhes';
      head.textContent=I18N.tr(name);
      if(c){const first=[...p.querySelectorAll('.sec')].find(el=>!el.classList.contains('secrow'));
        if(first&&!c.tk&&TIT.some(k=>first.textContent.trim()===k||first.textContent.trim()===I18N.tr(k)))first.remove()}
      /* campos de cor vizinhos ficam na mesma linha */
      const isCol=el=>el&&el.classList&&el.classList.contains('f')&&el.querySelectorAll('input[type=color]').length===1&&!el.querySelector('input[type=checkbox],input[type=range],select,textarea,input[type=number]');
      for(const el of [...p.querySelectorAll('.f')]){
        if(!el.parentElement||el.parentElement.classList.contains('frow')||!isCol(el)||!isCol(el.nextElementSibling))continue;
        const row=document.createElement('div');row.className='frow';if(el.dataset.g)row.dataset.g=el.dataset.g;row.style.display=el.style.display;el.before(row);
        while(isCol(row.nextElementSibling))row.appendChild(row.nextElementSibling);
      }
    }catch(e){}
    return r;
  };
  renderInsp();
})();

/* =================== texto carrossel: itens com ícone, faixa ajustável =================== */
const TK_EMO={'Destaque':['🔥','⭐','🌟','⚡','💥','✨','📢','📣','🚨','⚠️','❗','❓','✅','❌','🆕','🔔','📌','🎯','💡','👉','▶️','❤️','👍','👏'],
  'Esporte':['⚽','🏀','🏐','🏈','🎾','🏓','🥊','🥋','🏎️','🏁','🏆','🥇','🥈','🥉','🏃','🚴','🏊','🎮'],
  'Notícia e negócios':['📰','🎙️','📺','📱','💻','🌎','📍','🕒','📅','💰','💵','📈','📉','🛒','🏷️','🎁','🚀','🔧'],
  'Lazer':['🎬','🍿','🎵','🎧','🎤','🎉','🎂','🍔','🍕','☕','✈️','🏖️','🚗','🐶','🐱','🦁','☀️','🌧️'],
  'Cores':['🔴','🟠','🟡','🟢','🔵','🟣','⚫','⚪','🔶','🔷']};
const TK_FONTS=LT_FONTS;
const TK_IMG=new Map();
function tkImg(src){let e=TK_IMG.get(src);if(!e){const im=new Image();im.src=src;e={im};im.onload=()=>{try{draw(t)}catch(_){}};TK_IMG.set(src,e)}return e.im.complete&&e.im.naturalWidth?e.im:null}
/* itens do carrossel; um projeto antigo (ou um texto mudado por fora, ex.: pela IA) é convertido a partir do texto corrido */
function tkItems(c){
  if(!Array.isArray(c.items)||c.itemsFor!==c.text){
    const L=String(c.text||'').split(/\s*[●\n]\s*/).filter(Boolean),old=c.items||[];
    c.items=(L.length?L:['Seu texto aqui']).map((x,i)=>Object.assign({ic:'',img:'',s:'l'},old[i],{t:x}));c.itemsFor=c.text;
  }
  return c.items;
}
const tkSync=c=>{c.text=c.items.map(n=>n.t).join('  ●  ');c.itemsFor=c.text};
drawTicker=function(g,c,W,H){
  const k=Math.max(.05,(c.sc==null?100:c.sc)/100),full=c.tkFull!==false;
  const bh=c.bh/100*H,bw=full?W/k:c.bw/100*H,L=full?(-W/2-(c.px||0)/100*W)/k:-bw/2,T=-bh/2;
  const px=(c.tkTs||c.bh*.52)/100*H,font=c.ltFont||'Segoe UI',items=tkItems(c),none=v=>v==='transparent';
  g.save();
  g.beginPath();if(c.tkRd&&g.roundRect)g.roundRect(L,T,bw,bh,c.tkRd/100*bh);else g.rect(L,T,bw,bh);g.clip();
  const bg=c.bg||'#0c1f3d';
  if(!none(bg)){const a=g.globalAlpha;g.globalAlpha=a*(c.tkOp==null?100:c.tkOp)/100;g.fillStyle=bg;g.fillRect(L,T,bw,bh);g.globalAlpha=a}
  g.textBaseline='middle';g.textAlign='left';g.font=`800 ${px}px "${font}","Segoe UI Emoji",sans-serif`;
  const gap=g.measureText(' '.repeat(c.tkGap||3)).width,ih=px*1.15,fg=c.color||'#ffffff',sc=c.tkSepC||fg,parts=[];
  const txt=(s,col)=>parts.push({s,col,w:g.measureText(s).width});
  for(const n of items){
    const im=n.img?tkImg(n.img):null,ic=im?{im,w:ih*im.naturalWidth/(im.naturalHeight||1)}:n.ic?{s:n.ic,col:'#ffffff',w:g.measureText(n.ic).width}:null;
    if(ic&&n.s!=='r')parts.push(ic,{w:px*.35});
    txt(n.t||' ',fg);
    if(ic&&n.s==='r')parts.push({w:px*.35},ic);
    parts.push({w:gap});txt(c.tkSep||'●',sc);parts.push({w:gap});
  }
  const unit=Math.max(10,parts.reduce((a,p)=>a+p.w,0)),sp=(c.tkSpeed||12)/100*W,dir=c.tkDir===1?1:-1;
  let off=LT_STATIC?0:((CURT-c.start)*sp*dir)%unit;if(off>0)off-=unit;
  const label=String(c.tkLabel||'').toUpperCase();
  for(let x=L+off;x<L+bw;x+=unit){let at=x;for(const p of parts){if(at<L+bw&&at+p.w>L){if(p.im)g.drawImage(p.im,at,-ih/2,p.w,ih);else if(p.s&&!none(p.col)){g.fillStyle=p.col;g.fillText(p.s,at,0)}}at+=p.w}}
  if(label){
    g.font=`900 ${px*.85}px "${font}",sans-serif`;const lw=g.measureText(label).width+bh*.7;
    const lb=c.tkLabelC||'#E50914',lt=c.tkLabelT||'#ffffff';
    if(!none(lb)){g.fillStyle=lb;g.fillRect(L,T,lw,bh)}
    if(!none(lt)){g.fillStyle=lt;g.fillText(label,L+bh*.35,0)}
  }
  g.restore();
};
let TK_OPEN=-1;
function tkPickImage(c,i){
  const f=document.createElement('input');f.type='file';f.accept='image/png,image/jpeg,image/webp';
  f.onchange=()=>{const file=f.files[0];if(!file)return;const im=new Image(),url=URL.createObjectURL(file);
    im.onload=()=>{const s=Math.min(1,256/Math.max(im.width,im.height)),cn=document.createElement('canvas');cn.width=Math.max(1,Math.round(im.width*s));cn.height=Math.max(1,Math.round(im.height*s));
      cn.getContext('2d').drawImage(im,0,0,cn.width,cn.height);URL.revokeObjectURL(url);snap();const n=c.items[i];if(!n)return;n.img=cn.toDataURL('image/png');n.ic='';TK_OPEN=-1;tkDone(c,true)};
    im.onerror=()=>{URL.revokeObjectURL(url);toast(I18N.tr('Não consegui abrir essa imagem.'))};im.src=url};
  f.click();
}
function tkDone(c,redraw){
  if(typeof markDirty==='function')markDirty();if(redraw)renderInsp();try{draw(t)}catch(_){}
}
function tkPanel(c){
  const T=s=>I18N.tr(s),items=tkItems(c),full=c.tkFull!==false,fullW=Math.round(RATIO*100);
  const sec=n=>`<div class="sec">${T(n)}</div>`;
  const rng=(k,l,mn,mx,st,v,u,dis)=>`<div class="f"><label>${T(l)}<span>${+(+v).toFixed(1)}${u}</span></label><input type="range" data-tk="${k}" data-u="${u}" min="${mn}" max="${mx}" step="${st}" value="${v}" ${dis?'disabled':''}></div>`;
  const seg=(k,opts,v)=>`<div class="tkseg">${opts.map(([val,l])=>`<button type="button" data-tkseg="${k}" data-v="${val}" class="${String(v)===String(val)?'on':''}">${T(l)}</button>`).join('')}</div>`;
  const col=(k,l,d)=>{const none=c[k]==='transparent';return `<div class="f"><label>${T(l)}</label><span class="tkcol"><input type="color" data-tk="${k}" value="${none?d:(c[k]||d)}" class="${none?'tr':''}"><button type="button" data-tktr="${k}" data-d="${d}" class="tknone${none?' on':''}" title="${T('Transparente')}">⊘</button></span></div>`};
  let h=sec('Texto')+items.map((n,i)=>`<div class="tkit" data-i="${i}">
    <div class="tkrow"><button type="button" class="tkico" data-tka="pal" title="${T('Ícone')}">${n.img?`<img src="${n.img}">`:n.ic||'＋'}</button><input type="text" data-tktext="${i}" value="${esc(n.t)}" placeholder="${T('Seu texto')}"></div>
    <div class="tkrow">${n.ic||n.img?`<button type="button" data-tka="l" class="tks${n.s!=='r'?' on':''}">${T('Ícone à esquerda')}</button><button type="button" data-tka="r" class="tks${n.s==='r'?' on':''}">${T('Ícone à direita')}</button>`:`<span class="hint" style="flex:1;margin:0">${T('Sem ícone')}</span>`}
      <button type="button" data-tka="up" title="${T('Subir')}">↑</button><button type="button" data-tka="down" title="${T('Descer')}">↓</button><button type="button" data-tka="del" title="${T('Remover')}">✕</button></div>
    ${TK_OPEN===i?`<div class="tkrow"><button type="button" data-tka="img" style="flex:1">${T('Minha imagem…')}</button><button type="button" data-tka="none" style="flex:1">${T('Sem ícone')}</button></div>
      <div class="hint" style="margin:5px 0 0">${T('Imagem ideal: PNG quadrado de 512 × 512 com fundo transparente.')}</div>
      <div class="tklib">${Object.entries(TK_EMO).map(([g,l])=>`<div class="hint" style="margin:6px 0 2px">${T(g)}</div><div class="tkpal">${l.map(e=>`<button type="button" data-tka="emo">${e}</button>`).join('')}</div>`).join('')}</div>`:''}</div>`).join('')
  +`<button type="button" data-tka="add" style="width:100%;margin-bottom:6px">＋ ${T('Adicionar texto')}</button>
    <div class="f"><label>${T('Fonte')}</label><select data-tk="ltFont">${TK_FONTS.map(f=>`<option ${f===(c.ltFont||'Segoe UI')?'selected':''}>${f}</option>`).join('')}</select></div>`
  +rng('tkTs','Tamanho do texto',2,14,.1,c.tkTs||c.bh*.52,'%')
  +sec('Faixa')+`<div class="f"><label><span>${T('Ocupar a tela inteira')}</span><input type="checkbox" data-tk="tkFull" ${full?'checked':''}></label></div>`
  +rng('tkW','Largura',20,100,1,full?100:Math.min(100,Math.round(c.bw/fullW*100)),'%',full)+rng('bh','Altura da faixa',3,20,.5,c.bh,'%')
  +`<div class="f"><label>${T('Posição')}</label>${seg('pos',[[-43,'Topo'],[0,'Meio'],[41,'Rodapé']],Math.round(c.py))}</div>`
  +rng('tkRd','Cantos arredondados',0,50,1,c.tkRd||0,'%')+rng('tkOp','Opacidade da faixa',0,100,1,c.tkOp==null?100:c.tkOp,'%')
  +sec('Movimento')+`<div class="f"><label>${T('Direção')}</label>${seg('tkDir',[[-1,'← Para a esquerda'],[1,'Para a direita →']],c.tkDir===1?1:-1)}</div>`
  +rng('tkSpeed','Velocidade',3,40,1,c.tkSpeed||12,'')
  +`<div class="f"><label>${T('Separador')}</label>${seg('tkSep',[['●','●'],['◆','◆'],['|','|'],['★','★']],c.tkSep||'●')}</div>`
  +rng('tkGap','Espaço entre textos',1,10,1,c.tkGap||3,'')
  +sec('Cores')+`<div class="tkcols">${col('bg','Faixa','#0c1f3d')}${col('color','Texto','#ffffff')}${col('tkSepC','Separador',c.color&&c.color!=='transparent'?c.color:'#ffffff')}${col('tkLabelC','Etiqueta','#e50914')}${col('tkLabelT','Texto da etiqueta','#ffffff')}</div>`
  +sec('Etiqueta fixa')+`<div class="f"><input type="text" data-tk="tkLabel" value="${esc(c.tkLabel||'')}" placeholder="${T('Ex.: URGENTE')}" style="width:100%"></div>`;
  return h;
}
{
  const _li=ltInsp;
  ltInsp=function(c){
    if(!c.tk)return _li.apply(this,arguments);
    const p=document.getElementById('ibody'),y=p.scrollTop;p.innerHTML=tkPanel(c)+transformBlock(c);p.scrollTop=y;
  };
  const st=document.createElement('style');
  st.textContent=`.tkit{background:var(--panel2);border:1px solid var(--line);border-radius:8px;padding:7px;margin-bottom:6px}.tkrow{display:flex;gap:5px;align-items:center}.tkrow+.tkrow{margin-top:5px}
.tkrow input[type=text]{flex:1;min-width:0}.tkrow .tkico{width:32px;height:30px;padding:0;display:grid;place-items:center;font-size:15px;flex:none}.tkico img{max-width:24px;max-height:22px}
.tkrow .tks{flex:1;font-size:11px;padding:3px 4px}.tkrow button.on,.tkseg button.on{background:var(--vio);border-color:var(--ac);color:#fff}
.tklib{max-height:190px;overflow:auto;margin-top:4px}.tkpal{display:flex;flex-wrap:wrap;gap:4px}.tkpal button{width:32px;height:28px;padding:0}
.tkseg{display:flex;gap:4px}.tkseg button{flex:1;padding:5px 4px}.tkcol{display:flex;gap:6px;align-items:center}
button.tknone{width:28px;height:28px;padding:0;border:0;border-radius:50%;background:none;color:var(--mut);font-size:26px;line-height:28px}button.tknone.on{color:var(--ac);box-shadow:0 0 0 2px var(--ac)}`;
  document.head.appendChild(st);
  const ib=document.getElementById('ibody'),cur=()=>{const c=sel();return c&&c.tk?c:null};
  ib.addEventListener('focusin',e=>{if(e.target.dataset&&(e.target.dataset.tk!==undefined||e.target.dataset.tktext!==undefined))snap()});
  ib.addEventListener('input',e=>{
    const d=e.target.dataset||{},c=cur();if(!c)return;
    if(d.tktext!==undefined){tkItems(c)[+d.tktext].t=e.target.value;tkSync(c);tkDone(c);return}
    const k=d.tk;if(!k)return;
    let v=e.target.type==='checkbox'?e.target.checked:e.target.type==='range'?+e.target.value:e.target.value;
    if(k==='tkW'){c.bw=+(v*RATIO).toFixed(1)}else c[k]=v;
    if(k==='tkFull'&&!v&&c.bw>RATIO*98)c.bw=+(RATIO*70).toFixed(1);
    if(k==='tkTs'&&v>c.bh*.85)c.bh=Math.min(20,Math.ceil(v/.85*2)/2);
    if(k==='bh'&&c.tkTs>v*.85)c.tkTs=+(v*.85).toFixed(1);
    const sp=e.target.parentNode.querySelector('label span');if(sp&&e.target.type==='range')sp.textContent=v+(d.u||'');
    tkDone(c,k==='tkFull');
  });
  ib.addEventListener('change',e=>{if(cur()&&e.target.dataset&&(e.target.dataset.tk||e.target.dataset.tktext!==undefined))renderTL()});
  ib.addEventListener('click',e=>{
    const c=cur();if(!c)return;const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    if(d.tkseg){snap();if(d.tkseg==='pos')c.py=+d.v;else c[d.tkseg]=d.tkseg==='tkDir'?+d.v:d.v;tkDone(c,true);return}
    if(d.tktr){snap();c[d.tktr]=c[d.tktr]==='transparent'?d.d:'transparent';tkDone(c,true);return}
    const a=d.tka;if(!a)return;
    const box=b.closest('.tkit'),i=box?+box.dataset.i:-1,L=tkItems(c),n=L[i];
    if(a==='pal'){TK_OPEN=TK_OPEN===i?-1:i;renderInsp();return}
    if(a==='img'){tkPickImage(c,i);return}
    snap();
    if(a==='add'){L.push({t:I18N.tr('Novo texto'),ic:'',img:'',s:'l'});TK_OPEN=-1}
    else if(a==='l'||a==='r')n.s=a;
    else if(a==='emo'){n.ic=b.textContent;n.img='';TK_OPEN=-1}
    else if(a==='none'){n.ic='';n.img='';TK_OPEN=-1}
    else if(a==='del'){L.splice(i,1);TK_OPEN=-1;if(!L.length)L.push({t:I18N.tr('Seu texto'),ic:'',img:'',s:'l'})}
    else{const j=i+(a==='up'?-1:1);if(j<0||j>=L.length)return;L[i]=L[j];L[j]=n;TK_OPEN=-1}
    tkSync(c);tkDone(c,true);renderTL();
    if(a==='add'){const q=document.querySelector(`#ibody [data-tktext="${L.length-1}"]`);if(q){q.focus();q.select()}}
  });
  /* imagens dos itens carregadas de antemão, para a exportação já encontrá-las prontas */
  const _rt=renderTL;renderTL=function(){const r=_rt.apply(this,arguments);try{for(const c of clips)if(c.tk&&c.items)for(const n of c.items)if(n.img)tkImg(n.img)}catch(_){}return r};
}

/* =================== faixas: cor, grupos e faixa oculta =================== */
const TRK_PAL=['#e0559a','#e05555','#e8943b','#e0c23b','#57c25f','#2fb3b3','#3f86e8','#8d6be8','#c46be8','#8a93a6'];
const trkColor=tr=>tr.color||(tr.k==='text'?'#d9639f':tr.k==='video'?'#3aa7a0':'#5aab57');
const trkMulti=new Set();
/* um grupo é um trecho de faixas vizinhas; os dados ficam na própria faixa (salvam e desfazem junto) */
function grpFix(){
  for(let i=1;i<TL.length-1;i++)if(!TL[i].g&&TL[i-1].g&&TL[i+1].g===TL[i-1].g)Object.assign(TL[i],{g:TL[i-1].g,gn:TL[i-1].gn,gc:TL[i-1].gc});
  const seen=new Set();let prev=null;
  for(const tr of TL){if(tr.g&&tr.g!==prev){if(seen.has(tr.g)){delete tr.g;delete tr.gn;delete tr.gc}else seen.add(tr.g)}prev=tr.g||null}
}
const grpIdx=g=>TL.map((x,i)=>x.g===g?i:-1).filter(i=>i>=0);
function grpMake(a,b){
  const lo=Math.min(a,b),hi=Math.max(a,b);if(hi<=lo||!TL[lo]||!TL[hi])return;snap();
  const old=TL.slice(lo,hi+1).find(x=>x.g);let n=1;const used=new Set(TL.map(x=>x.gn));while(used.has('Grupo '+n))n++;
  const g=old?old.g:'g'+(uid++),gn=old?old.gn:'Grupo '+n;
  for(let i=lo;i<=hi;i++)Object.assign(TL[i],{g,gn,gc:0});
  trkMulti.clear();grpDraw();
}
function grpLeave(i){snap();const tr=TL[i],ids=grpIdx(tr.g);
  if(i>ids[0]&&i<ids[ids.length-1]){for(const j of ids.filter(j=>j>=i)){delete TL[j].g;delete TL[j].gn;delete TL[j].gc}}
  else{delete tr.g;delete tr.gn;delete tr.gc}grpDraw()}
function grpBreak(g){snap();for(const i of grpIdx(g)){delete TL[i].g;delete TL[i].gn;delete TL[i].gc}grpDraw()}
function grpSet(g,k,v){for(const i of grpIdx(g))TL[i][k]=v;markDirty();grpDraw()}
function grpToggle(g,key){
  const ids=grpIdx(g).filter(i=>key!=='mute'||TL[i].k!=='text'),v=ids.every(i=>TRK[key][i])?0:1;
  for(const i of ids)TRK[key][i]=v;if(key!=='lock')syncMedia(t);markDirty();grpDraw();
}
function grpDraw(){renderLabels();refresh()}
function grpRename(g){
  const el=document.querySelector(`#labels .grow[data-g="${g}"] .gnm`);if(!el)return;
  const inp=document.createElement('input');inp.value=el.textContent;inp.maxLength=24;inp.className='gin';el.replaceWith(inp);inp.focus();inp.select();let done=false;
  const ok=save=>{if(done)return;done=true;const v=inp.value.trim();if(save&&v){snap();grpSet(g,'gn',v)}else renderLabels()};
  inp.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')ok(true);else if(e.key==='Escape')ok(false)};inp.onblur=()=>ok(true);inp.onpointerdown=e=>e.stopPropagation();
}
function grpItems(i){
  const tr=TL[i],sel=[...trkMulti].filter(j=>TL[j]);
  if(sel.length>1)return [['▣ Agrupar faixas selecionadas',()=>grpMake(Math.min(...sel),Math.max(...sel))],'-'];
  if(tr.g)return [['▣ Tirar a faixa do grupo',()=>grpLeave(i)],['▣ Desfazer o grupo',()=>grpBreak(tr.g)],'-'];
  return [['▣ Agrupar com a faixa de cima',()=>grpMake(i-1,i),i>0],['▣ Agrupar com a faixa de baixo',()=>grpMake(i,i+1),i<TL.length-1],'-'];
}
function trkPalette(x,y,i){
  cm.innerHTML='';const box=document.createElement('div');box.className='tpal';
  for(const c of TRK_PAL){const b=document.createElement('button');b.style.background=c;if(c===trkColor(TL[i]))b.className='on';
    b.onclick=()=>{cm.style.display='none';snap();TL[i].color=c;grpDraw()};box.appendChild(b)}
  cm.appendChild(box);cm.style.left=Math.min(x,innerWidth-200)+'px';cm.style.top=Math.min(y,innerHeight-100)+'px';cm.style.display='block';
}
{const _rl=renderLabels;renderLabels=function(){
  grpFix();_rl.apply(this,arguments);
  const rows=[...document.querySelectorAll('#labels .trk')];let prev=null;
  rows.forEach(r=>{
    const i=+r.dataset.i,tr=TL[i];if(!tr)return;r.style.setProperty('--c',trkColor(tr));
    if(trkMulti.has(i))r.classList.add('multi');if(TRK.hide[i])r.classList.add('hid');
    const d=document.createElement('button');d.className='tdot';d.dataset.dot=i;d.title='Cor da faixa';r.querySelector('.lblt').after(d);
    if(tr.g){r.classList.add('ing');if(tr.g!==prev){
      const ids=grpIdx(tr.g),all=k=>{const L=ids.filter(j=>k!=='mute'||TL[j].k!=='text');return L.length&&L.every(j=>TRK[k][j])};
      const h=document.createElement('div');h.className='grow'+(tr.gc?' shut':'')+(all('hide')?' hid':'');h.dataset.g=tr.g;
      h.innerHTML=`<button class="tb" data-gc title="Recolher ou abrir o grupo"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="${tr.gc?'M9 5l7 7-7 7':'M5 9l7 7 7-7'}"/></svg></button><span class="gnm" title="Duplo clique para renomear">${esc(tr.gn)}</span><button class="tb${all('lock')?' on':''}" data-gk="lock" title="Travar/destravar o grupo">${all('lock')?LOCK:UNLK}</button><button class="tb${all('hide')?' on':''}" data-gk="hide" title="Ocultar/mostrar o grupo">${all('hide')?EYEX:EYE}</button><button class="tb${all('mute')?' on':''}" data-gk="mute" title="Silenciar/ativar o som do grupo">${all('mute')?SPKX:SPK}</button>`;
      r.before(h)}
      if(tr.gc)r.style.display='none'}
    prev=tr.g||null;
  });
  syncLabelScroll();
}}
function grpPaint(){
  const lanes=$('#lanes');if(!lanes)return;lanes.querySelectorAll('.glane').forEach(e=>e.remove());let prev=null;
  for(const ln of [...lanes.querySelectorAll('.lane')]){
    const i=+ln.dataset.tr,tr=TL[i];if(!tr)continue;
    ln.classList.toggle('hid',!!TRK.hide[i]);ln.style.display=tr.g&&tr.gc?'none':'';
    if(tr.g&&tr.g!==prev){const h=document.createElement('div');h.className='glane'+(tr.gc?' shut':'');
      if(tr.gc){const ids=grpIdx(tr.g),n=ids.length;
        ids.forEach((j,row)=>{for(const c of clips)if(c.track===j){const s=document.createElement('i');s.style.cssText=`left:${c.start*pps}px;width:${Math.max(2,c.dur*pps-1)}px;top:${3+row*22/n}px;height:${Math.max(2,22/n-1)}px;background:${trkColor(TL[j])};opacity:${TRK.hide[j]?.3:1}`;h.appendChild(s)}})}
      ln.before(h)}
    prev=tr.g||null;
  }
}
{const _rt=renderTL;renderTL=function(){const r=_rt.apply(this,arguments);try{grpPaint()}catch(e){console.error(e)}return r}}
{const L=$('#labels');
  L.addEventListener('click',e=>{
    const dot=e.target.closest('[data-dot]');if(dot){e.stopPropagation();trkPalette(e.clientX,e.clientY+8,+dot.dataset.dot);return}
    const h=e.target.closest('.grow');if(h){const g=h.dataset.g,k=e.target.closest('[data-gk]');
      if(k)grpToggle(g,k.dataset.gk);else if(e.target.closest('[data-gc]'))grpSet(g,'gc',TL[grpIdx(g)[0]].gc?0:1);return}
    const row=e.target.closest('.trk');if(!row||e.target.closest('button,input'))return;
    const i=+row.dataset.i;
    if(e.shiftKey&&trkPrev>=0){   /* Shift pega o intervalo inteiro, com as faixas do meio */
      if(!e.ctrlKey)trkMulti.clear();for(let j=Math.min(trkPrev,i);j<=Math.max(trkPrev,i);j++)if(TL[j])trkMulti.add(j)}
    else{if(e.ctrlKey){if(!trkMulti.size&&trkPrev>=0&&trkPrev!==i)trkMulti.add(trkPrev);trkMulti.has(i)?trkMulti.delete(i):trkMulti.add(i)}else trkMulti.clear();trkPrev=i}
    L.querySelectorAll('.trk').forEach(r=>{const on=trkMulti.has(+r.dataset.i);r.classList.toggle('multi',on);if(trkMulti.size)r.classList.toggle('sel',on)});
  });
  L.addEventListener('dblclick',e=>{const n=e.target.closest('.gnm');if(n)grpRename(n.closest('.grow').dataset.g)});
  L.addEventListener('contextmenu',e=>{const h=e.target.closest('.grow');if(!h)return;e.preventDefault();e.stopImmediatePropagation();const g=h.dataset.g;
    trkMenu(e.clientX,e.clientY,[['✎ Renomear grupo',()=>grpRename(g)],['▣ Desfazer o grupo',()=>grpBreak(g)]])},true);
  const st=document.createElement('style');
  st.textContent=`#labels .trk{background:color-mix(in srgb,var(--c,#888) 22%,transparent);padding-right:9px;gap:2px}#labels .trk.main{background:color-mix(in srgb,var(--c,#888) 34%,var(--panel2))}
#labels .trk::before,#labels .trk.k-text::before,#labels .trk.k-video::before,#labels .trk.k-audio::before{background:var(--c);top:0;bottom:0;width:4px;border-radius:0}
#labels .trk .lblt{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}
#labels .trk .tdot{width:11px;height:11px;flex:none;padding:0;border-radius:50%;border:1px solid #fff8;background:var(--c);margin:0 2px}
#labels .trk.ing{padding-left:20px}
#labels .trk.sel,#labels .trk.multi,#labels .trk.main.sel,#labels .trk.main.multi{background:color-mix(in srgb,var(--c,#888) 30%,#05070c);outline:2px solid var(--ac);outline-offset:-2px}
#labels .grow [data-gc]{width:24px;height:24px;flex:none;display:grid;place-items:center;padding:0;border-radius:6px;background:var(--panel3);border:1px solid var(--line);color:var(--tx)}#labels .grow [data-gc]:hover{border-color:var(--ac);color:var(--ac)}
#labels .trk.hid .lblt,#labels .trk.hid .ti,#labels .grow.hid .gnm{opacity:.4}
#labels .trk .tb.on[data-h],#labels .grow .tb.on[data-gk="hide"]{background:var(--vio);color:#fff}
#labels .grow,#lanes .glane{height:30px;box-sizing:border-box;border-bottom:1px solid var(--line);position:relative}
#labels .grow{display:flex;align-items:center;gap:2px;padding:0 9px 0 3px;background:var(--panel2);font-size:11px;color:var(--tx)}
#labels .grow .gnm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700}
#labels .grow .tb{width:20px;height:20px;padding:0;display:inline-flex;align-items:center;justify-content:center;border:0;background:none;border-radius:6px;flex:none;color:var(--mut)}
#labels .grow .gin{flex:1;min-width:0;background:var(--deeper);color:var(--tx);border:1px solid var(--ac);border-radius:5px;font:inherit;padding:1px 4px}
#lanes .glane{background:color-mix(in srgb,var(--tx) 6%,transparent)}#lanes .glane i{position:absolute;border-radius:3px}
#lanes .lane.hid .clip{filter:brightness(.34) saturate(.35)}
.tpal{display:grid;grid-template-columns:repeat(5,26px);gap:7px;padding:8px}.tpal button{width:26px;height:26px;border-radius:50%;border:2px solid transparent;padding:0}.tpal button.on{border-color:#fff}`;
  document.head.appendChild(st);
}
var trkPrev=-1;

/* =================== configurações com menu lateral =================== */
{const st=document.createElement('style');
  st.textContent=`.cfgbx h3{margin-bottom:8px}.cfg{display:flex;height:min(430px,60vh);border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
.cfg nav{width:170px;flex:none;display:flex;flex-direction:column;gap:2px;padding:8px 8px 8px 0;border-right:1px solid var(--line);overflow:auto}
.cfg nav button{text-align:left;background:none;border:0;border-radius:8px;padding:8px 10px;color:var(--mut)}.cfg nav button:hover{background:var(--panel2);color:var(--tx)}
.cfg nav button.on{background:color-mix(in srgb,var(--ac) 20%,transparent);color:var(--tx);font-weight:700}
.cfg .pg{flex:1;min-width:0;overflow:auto;padding:8px 6px 8px 16px}
.cfg .pg>.row{padding:9px 0;margin:0;border-bottom:1px solid var(--line);align-items:center!important}.cfg .pg>.row>label{width:250px!important;flex:none}.cfg .pg>.row>div{justify-content:flex-end;min-width:0}
.cfg input.sw{appearance:none;width:36px;height:20px;border-radius:999px;background:var(--panel3);border:1px solid var(--line);position:relative;cursor:pointer;margin:0;flex:none}
.cfg input.sw::after{content:"";position:absolute;left:2px;top:2px;width:14px;height:14px;border-radius:50%;background:#fff;box-shadow:0 1px 3px #0006;transition:left .15s}
.cfg input.sw:checked{background:var(--vio);border-color:var(--vio)}.cfg input.sw:checked::after{left:18px}
.stcats{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:6px;margin-bottom:10px}.stcats button{height:34px;padding:0 6px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;border:1px solid var(--line);background:var(--panel2);border-radius:8px}
.stcats button.on{border-color:var(--ac);background:color-mix(in srgb,var(--ac) 20%,transparent)}.stcats button.mine{grid-column:1/-1}
[data-my]{position:relative}.stx{position:absolute;top:3px;right:3px;width:20px;height:20px;padding:0;border-radius:50%;border:1px solid var(--line);background:#000c;color:#fff;font-size:11px;line-height:1;cursor:pointer;z-index:2}.stx:hover{background:#e5384b}
/* cores nos Detalhes: uma por linha, "rótulo ○ ⊘" */
#ibody .f:not(.tkcols .f):has(input[type=color]):not(:has(input[type=checkbox],input[type=range],select,textarea,input[type=number],input[type=text])){display:flex;align-items:center;justify-content:space-between;gap:8px;flex:1 1 100%}
#ibody .f:not(.tkcols .f):has(input[type=color]):not(:has(input[type=checkbox],input[type=range],select,textarea,input[type=number],input[type=text]))>label{margin:0}
/* barra de título no topo de cada clipe: nome e o que foi aplicado nele */
#lanes .clip:not(.comp) .lb{position:absolute;left:0;right:0;top:0;bottom:auto;max-width:none;height:15px;line-height:15px;padding:0 8px;margin:0;background:#0008;border-radius:0;display:flex;align-items:center;gap:4px;font-size:10px;overflow:hidden;white-space:nowrap;z-index:3}
#lanes .clip .lb .nm{overflow:hidden;text-overflow:ellipsis;min-width:0;flex:0 1 auto}
#lanes .clip .lb b{flex:none;font-weight:700;font-size:9px;line-height:11px;padding:0 5px;border-radius:6px;background:var(--vio);color:#fff;text-shadow:none}
.zlq{width:100%;box-sizing:border-box;background:var(--panel2);border:1px solid var(--line);color:var(--tx);border-radius:8px;padding:7px 10px;margin-bottom:8px;font-size:12px}
#panel .two{grid-template-columns:repeat(2,minmax(0,1fr))!important}
#insp .ph{display:flex;align-items:center;gap:8px}#insp .ph svg{color:var(--ac)}#insp .ph #iRest{margin-left:auto;padding:2px 9px}`;
  document.head.appendChild(st);}

/* =================== transições, efeitos e filtros: busca e categorias =================== */
{const CATS={
  filters:[['Cores quentes',/Quente|Sol|Dourado|Outono|Verão|laranja/i],['Frios',/Frio|Inverno|Oceano|Noite|Neblina|Floresta/i],['Vivos',/Vívido|Neon|Cyberpunk|saturad|Brilh|Pastel|Rosado/i],['Preto e branco',/P&B|Preto|Noir|Cinza|saturação/i],['Retrô',/Retr|Vintage|Sépia|Película|Filme|Lavado/i],['Cinema',/Cinema|Drama|Contraste|Teal|Escur|Suave/i]],
  fx:[['Movimento',/Foco|Tremor|Pulso|Zoom|Câmera|Impacto|Balan|Terremoto|Respira/i],['Luz',/Brilho|Escuro|Flash|Batida de luz|Alerta|Sonho|Neon|Penumbra|Cintilar|Luz |Estouro|Contraluz/i],['Cor',/Sépia|Preto|satur|Mudar cor|Lavado|Frio|Dramático|Retrô|Filme|Contraste|Esmaecido|Tom |Cores /i],['Desfoque',/Desfoque|Sonho|Névoa/i],['Vinheta',/Vinheta/i]],
  trans:[['Básicas',/Nenhuma|Fade|Desfoque|Clar|Escur/i],['Deslizar',/Desliz|Revelar|Íris|Círculo/i],['Zoom',/Zoom|Pop|Crescer/i],['Movimento',/Girar|Quicar|Cair|Subir|Tremer|Balan|Giro|Virar|Espremer|Flash/i]]};
  const Q={},C={};
  const nm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  window.zlFilterCards=function(){
    if(!CATS[tab])return;
    const bar=document.getElementById('zlCatBar');if(!bar)return;const root=bar.parentElement;
    const q=nm(Q[tab]||''),re=(CATS[tab].find(x=>x[0]===C[tab])||[])[1];
    for(const d of root.querySelectorAll('.card,.jcard')){const el=d.querySelector('.cn,span:last-of-type'),n=d.dataset.n||(el?el.textContent:d.textContent),pt=d.title||n;
      d.style.display=(!q||nm(n+' '+pt).includes(q))&&(!re||re.test(n+' '+pt))?'':'none'}
  };
  const _rp=renderPanel;
  renderPanel=function(){
    const r=_rp.apply(this,arguments);
    try{
      if(!CATS[tab])return r;
      const first=document.querySelector('#panel .card,#panel .jcard'),g=first&&first.parentElement;if(!g)return r;
      document.getElementById('zlCatBar')?.remove();
      const bar=document.createElement('div');bar.id='zlCatBar';const k=tab;
      bar.innerHTML=`<input type="text" class="zlq" placeholder="${I18N.tr('Buscar')}" value="${esc(Q[k]||'')}"><div class="zlchips">${[['','Todos'],...CATS[k].map(x=>[x[0],x[0]])].map(([v,n])=>`<button type="button" data-v="${v}" class="${(C[k]||'')===v?'on':''}">${I18N.tr(n)}</button>`).join('')}</div>`;
      g.before(bar);   /* os cards voltam ao tamanho de antes: painel mais largo = mais colunas */
      bar.querySelector('input').oninput=e=>{Q[k]=e.target.value;zlFilterCards()};
      bar.querySelector('input').onkeydown=e=>e.stopPropagation();
      bar.querySelector('.zlchips').onclick=e=>{const b=e.target.closest('button');if(!b)return;C[k]=b.dataset.v;bar.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));zlFilterCards()};
      zlFilterCards();
    }catch(e){console.error(e)}
    return r;
  };
}

/* =================== detalhes: cabeçalho com ícone, tipo e restaurar =================== */
{const ICO={video:TKI.video,image:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M5 18l5-5 4 4 2-2 3 3"/>',audio:TKI.audio,text:TKI.text,shape:'<rect x="4" y="4" width="16" height="16" rx="4"/>'};
  const RESET=['px','py','sc','rot','op','sx','sy','flip','flipV','br','ct','sa','sp','gr','hu','temp','tint','bl','vg','shk','zp','pls'];
  const _ri=renderInsp;
  renderInsp=function(){
    const r=_ri.apply(this,arguments);
    try{
      const ph=document.querySelector('#insp .ph'),c=sel();if(!ph)return r;
      ph.querySelectorAll('.hico,#iRest').forEach(e=>e.remove());
      if(c&&!(typeof SELJ!=='undefined'&&SELJ)){
        ph.insertAdjacentHTML('afterbegin',`<span class="hico">${IC(ICO[c.type]||ICO.shape,'width="16" height="16"')}</span>`);
        const b=document.createElement('button');b.type='button';b.id='iRest';b.textContent='↺';b.title=I18N.tr('Restaurar posição, tamanho e cor');
        b.onclick=()=>{const k=sel();if(!k)return;snap();const d=newClip({type:k.type});uid--;for(const p of RESET){if(p in d)k[p]=d[p];else if(p in DEF)k[p]=DEF[p];else delete k[p]}if(k.kf)for(const p of RESET)delete k.kf[p];refresh();draw(t);toast('Restaurado')};
        ph.appendChild(b);
      }
    }catch(e){console.error(e)}
    return r;
  };
}

/* =================== sons de "exportação pronta" =================== */
const SND=(()=>{const N={C5:523.25,E5:659.25,G5:783.99,B5:987.77,C6:1046.5,E6:1318.5,G6:1568};
return {
 sininho:{n:'Sininho',k:1.85,h:[[1,1],[2,.35],[3,.12]],notas:[[N.C5,0,.6,.7],[N.E5,.16,.6,.7],[N.G5,.32,.8,.75],[N.E5,.75,.6,.6],[N.G5,.91,.6,.65],[N.C6,1.07,2.4,.8],[N.G5,1.07,2.4,.35],[N.E5,1.07,2.4,.3]]},
 conquista:{n:'Conquista',k:1.1,tipo:'triangle',h:[[1,1],[2,.25]],notas:[[N.C5,0,.2,.6],[N.E5,.13,.2,.6],[N.G5,.26,.2,.6],[N.C6,.39,.55,.7],[N.G5,.72,.2,.55],[N.C6,.9,.25,.6],[N.E6,1.1,2.4,.6],[N.C6,1.1,2.4,.55],[N.G5,1.1,2.4,.45],[N.E5,1.1,2.4,.35],[N.C5,1.1,2.4,.35]]},
 melodia:{n:'Melodia',k:1.7,h:[[1,1],[2,.4],[4,.1]],notas:[[N.G5,0,.35,.7],[N.E5,.16,.35,.65],[N.G5,.32,.35,.7],[N.C6,.48,.6,.8],[N.B5,.82,.35,.65],[N.G5,.98,.35,.65],[N.B5,1.14,.35,.7],[N.E6,1.3,.6,.75],[N.C6,1.68,2,.8],[N.G5,1.68,2,.4],[N.E5,1.68,2,.35]]},
 brilho:{n:'Brilho',k:1.8,h:[[1,1],[2,.3],[3,.15]],notas:[[N.C5,0,1.2,.5],[N.E5,.11,1.2,.5],[N.G5,.22,1.2,.55],[N.B5,.33,1.2,.55],[N.C6,.44,1.4,.6],[N.E6,.55,1.4,.55],[N.G6,.66,1.6,.5],[N.C6,1.15,2.2,.6],[N.E6,1.15,2.2,.4],[N.G5,1.15,2.2,.45],[N.C5,1.15,2.2,.4]]}
}})();
let sndOut=null;
function beep(id){
  try{
    ensureAudio();actx.resume();const s=SND[id||CFG.sound]||SND.sininho;
    if(sndOut)sndOut.disconnect();
    const vol=actx.createGain(),lim=actx.createDynamicsCompressor(),fim=actx.createGain();
    vol.gain.value=s.k*.9;lim.threshold.value=-2;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.002;fim.gain.value=.88;
    vol.connect(lim);lim.connect(fim);fim.connect(actx.destination);sndOut=vol;
    const t0=actx.currentTime+.03,soma=s.h.reduce((a,x)=>a+x[1],0);
    for(const [f,ini,dur,forca] of s.notas)for(const [m,p] of s.h){
      if(f*m>12000)continue;
      const o=actx.createOscillator(),g=actx.createGain();o.type=s.tipo||'sine';o.frequency.value=f*m;
      g.gain.setValueAtTime(.0001,t0+ini);g.gain.exponentialRampToValueAtTime(Math.max(.001,forca*p/soma*.8),t0+ini+.012);
      g.gain.exponentialRampToValueAtTime(.0001,t0+ini+dur/(m>2?2:1));
      o.connect(g);g.connect(vol);o.start(t0+ini);o.stop(t0+ini+dur+.05);
    }
  }catch(e){console.error(e)}
}

/* =================== tela de exportação: andamento e conclusão =================== */
(function(){
  const ov=$('#ov .bx'),done=$('#doneBox .bx');if(!ov||!done)return;
  const T=s=>I18N.tr(s),hm=s=>{s=Math.max(0,Math.round(s));return s>=3600?Math.floor(s/3600)+'h '+Math.floor(s%3600/60)+'m':s>=60?Math.floor(s/60)+'m '+(s%60)+'s':s+'s'};
  const mb=b=>b>=1073741824?(b/1073741824).toFixed(2).replace('.',',')+' GB':Math.max(1,Math.round(b/1048576))+' MB';
  const chips=(o,size,approx)=>`<div class="xchips">${[['Duração',hm(o.dur)],[approx?'Tamanho':'Tamanho',size],['Resolução',o.res],['Qualidade',o.q],['Formato',o.fmt],['Quadros',o.fps+' fps']].map(([k,v])=>`<div><small>${T(k)}</small><b>${esc(String(v))}</b></div>`).join('')}</div>`;
  let X=null;
  const bar=$('#bar'),ovt=$('#ovt'),ovs=$('#ovs'),cancel=$('#bCancel'),show=$('#doneShow'),close=$('#doneClose'),txt=$('#doneTxt');
  ov.className='bx xbx';done.className='bx xbx';ov.style.width=done.style.width='';ov.style.textAlign=done.style.textAlign='';
  ov.innerHTML=`<div class="xhd">${T('Exportar')}</div><div class="xhero"><img class="fly" src="img/ui/exportando.png" alt=""><h2>${T('Exportando o seu vídeo')}</h2><p class="xname"></p></div><div class="xprog"><div class="xpc">0%</div></div><div class="xinfo"></div><div class="xft"></div>`;
  const pg=ov.querySelector('.xprog');pg.appendChild(bar);pg.insertAdjacentHTML('beforeend','<div class="xtm"><span class="dec"></span><span class="rest"></span></div>');
  pg.appendChild(ovt);pg.appendChild(ovs);ov.querySelector('.xft').appendChild(cancel);
  done.innerHTML=`<div class="xhd">${T('Exportar')}</div><div class="xhero"><img class="pop" src="img/ui/sucesso.png" alt=""><h2>${T('Exportação pronta!')}</h2><p class="xname"></p></div><div class="xinfo"></div><div class="xft"></div>`;
  const play=document.createElement('button');play.id='donePlay';play.textContent=T('Assistir');
  show.textContent=T('Abrir pasta');show.className='';close.textContent=T('Concluir');close.className='pri';
  done.querySelector('.xft').append(show,play,close);
  play.onclick=()=>{if(HOST&&lastOut)HOST.postMessage({type:'play-file',path:lastOut})};
  function info(){
    const o={mode:xMode,short:+$('#xRes').value,fps:+$('#xFps').value,venc:$('#xEnc').value};
    const[w,h]=dimsFor(o.short),audio=o.mode==='audio',gif=o.mode==='gif',dur=total();
    const q=xRc==='crf'?(document.querySelector('#xQ button.on')||{}).textContent||'—':(+$('#xKbps').value||12000)+' kbps';
    const fmt=audio?$('#xAenc').value.toUpperCase():gif?'GIF':(o.venc==='libvpx-vp9'?'webm · VP9':'mp4 · '+(/265|hevc/i.test(o.venc)?'H.265':/av1/i.test(o.venc)?'AV1':'H.264'));
    const abr=+$('#xAbr').value||192,vkb=audio?0:xRc==='crf'?w*h*o.fps*.07*Math.pow(2,(23-xQ)/6)/1000:(+$('#xKbps').value||12000);
    return {dur,fps:o.fps,fmt,q:q.trim(),res:audio?'—':o.short+'p',est:gif?0:(vkb+abr)*1000/8*dur};
  }
  window.xpStart=path=>{
    X={o:info(),t0:Date.now(),path};
    ov.querySelector('.xname').textContent=$('#pname').value;ov.querySelector('.xpc').textContent='0%';
    ov.querySelector('.dec').innerHTML=`${T('Decorrido')} <b>0s</b>`;ov.querySelector('.rest').textContent='';
    ov.querySelector('.xinfo').innerHTML=chips(X.o,X.o.est?'≈ '+mb(X.o.est):'—')+`<div class="xdest">${T('Salvar em')} <b>${esc(path||'')}</b></div>`;
  };
  window.xpProgress=m=>{
    if(!X)return;const p=m.pct,el=(Date.now()-X.t0)/1000;
    ov.querySelector('.xpc').textContent=(p*100).toFixed(1).replace('.',',')+'%';
    ov.querySelector('.rest').textContent=p>.03?T('Falta cerca de')+' '+hm(m.secs*(1-p)/p):'';
    ov.querySelector('.dec').innerHTML=`${T('Decorrido')} <b>${hm(el)}</b>`;
  };
  setInterval(()=>{if(X&&exporting){const d=ov.querySelector('.dec');if(d)d.innerHTML=`${T('Decorrido')} <b>${hm((Date.now()-X.t0)/1000)}</b>`}},1000);
  window.xpDone=async m=>{
    if(!X)return;const el=(Date.now()-X.t0)/1000,o=X.o;
    done.querySelector('.xname').textContent=$('#pname').value+' · '+T('levou')+' '+hm(el);
    const put=size=>{done.querySelector('.xinfo').innerHTML=chips(o,size)+`<div class="xdest">${T('Salvo em')} </div>`;const d=done.querySelector('.xdest'),b=document.createElement('b');d.appendChild(txt);txt.textContent=m.path};
    put('…');
    try{const r=HOST?await hc({type:'file-size',path:m.path}):null;put(r&&r.size?mb(r.size):'—')}catch(e){put('—')}
  };
  const st=document.createElement('style');
  st.textContent=`.xbx{width:min(460px,94vw)!important;padding:0!important;overflow:hidden;text-align:left}
.xhd{padding:12px 18px;border-bottom:1px solid var(--line);font-weight:700}
.xhero{text-align:center;padding:16px 18px 4px;background:radial-gradient(60% 75% at 50% 45%,#7454e040,transparent 70%)}
.xhero img{width:190px;height:120px;object-fit:contain}.xhero img.fly{animation:xboia 2.4s ease-in-out infinite}.xhero img.pop{animation:xsurge .5s cubic-bezier(.2,1.6,.4,1)}
@keyframes xboia{50%{transform:translateY(-6px)}}@keyframes xsurge{from{transform:scale(.4);opacity:0}}
.xhero h2{font-size:18px;margin:4px 0 0}.xhero p{color:var(--mut);font-size:12px;margin:2px 0}
.xprog{padding:10px 26px 0;text-align:center}.xpc{font-size:30px;font-weight:800;font-variant-numeric:tabular-nums}
.xprog #bar{height:10px;border-radius:10px;background:var(--line);overflow:hidden;margin:6px 0;width:100%}.xprog #bar i{display:block;height:100%;border-radius:10px;background:linear-gradient(90deg,#7454e0,#a98bf2,#4fd6b0);position:relative;overflow:hidden}
.xprog #bar i::after{content:"";position:absolute;inset:0;background:linear-gradient(100deg,transparent 35%,#fff7 50%,transparent 65%);animation:xbri 1.3s linear infinite}
@keyframes xbri{from{transform:translateX(-100%)}to{transform:translateX(100%)}}
.xtm{display:flex;justify-content:space-between;color:var(--mut);font-size:11px;font-variant-numeric:tabular-nums}.xtm b{color:var(--tx)}
.xprog #ovt{font-size:11px;font-weight:400;color:var(--mut);margin-top:6px}.xprog #ovs{display:none}
.xchips{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 18px 10px}.xchips div{background:var(--panel2);border-radius:10px;padding:8px 10px;min-width:0}
.xchips small{display:block;color:var(--mut);font-size:10px;text-transform:uppercase;letter-spacing:.05em}.xchips b{font-size:12px;font-weight:600;white-space:nowrap}
.xdest{margin:0 18px 14px;background:var(--panel2);border-radius:10px;padding:8px 10px;color:var(--mut);font-size:12px;word-break:break-all}.xdest b,.xdest #doneTxt{color:var(--tx);display:inline;margin:0}
.xft{display:flex;gap:10px;justify-content:flex-end;padding:12px 18px;border-top:1px solid var(--line)}`;
  document.head.appendChild(st);
})();

/* =================== Foco: aproxima uma área da imagem, dentro do próprio clipe =================== */
/* c.focus = [{id,s,d,x,y,w,h,z,v,end}]  s/d em segundos a partir do começo do clipe; x,y centro e w,h tamanho (fração do quadro);
   z = aproximação em %, v = velocidade 0..100 (20 s .. 0,3 s), end = 'back' (volta) ou 'stay' (fica) */
let focusSel=null;
const focEase=p=>p<=0?0:p>=1?1:.5-.5*Math.cos(Math.PI*p);
const focWant=o=>20-19.7*o.v/100;
const focRamp=o=>Math.min(focWant(o),o.end==='back'?o.d-Math.min(1,o.d/2):o.d);
function focAmount(o,r){
  const up=focRamp(o);if(r<o.s)return 0;let e=focEase((r-o.s)/up);
  if(o.end==='back'){const back=Math.min(up,o.d-up);if(r>o.s+o.d-back)e=focEase((o.s+o.d-r)/back)}
  return e;
}
/* rel = segundos desde o começo do clipe */
function focusCam(c,rel){
  let s=1,fx=.5,fy=.5;
  for(const o of [...c.focus].sort((a,b)=>a.s-b.s)){const e=focAmount(o,rel);if(!e)continue;s+=(o.z/100-s)*e;fx+=(o.x-fx)*e;fy+=(o.y-fy)*e}
  const h=.5/s;return {s,fx:Math.max(h,Math.min(1-h,fx)),fy:Math.max(h,Math.min(1-h,fy))};
}
/* tudo que tem imagem aceita Foco: vídeo, imagem, forma, sticker, terço inferior e ticker */
const focOk=c=>!!(c&&c.type!=='audio'&&!(c.type==='text'&&!c.sticker));
const focusOn=c=>!!(focOk(c)&&c.focus&&c.focus.length);
/* cópia própria antes de mexer: clipes duplicados não compartilham o mesmo foco */
const focOwn=c=>c.focus=(c.focus||[]).map(o=>Object.assign({},o));
const focGet=()=>{const c=sel();return c&&c.focus&&focusSel!=null?c.focus.find(o=>o.id===focusSel):null};
function focusSplit(c,r,l){
  if(!c.focus)return;
  r.focus=c.focus.filter(o=>o.s+o.d>l+.2).map(o=>Object.assign({},o,{id:'z'+uid++,s:Math.max(0,o.s-l),d:o.s+o.d-Math.max(o.s,l)}));
  c.focus=c.focus.filter(o=>o.s<l-.2).map(o=>Object.assign({},o,{d:Math.min(o.d,l-o.s)}));
  if(!c.focus.length)delete c.focus;if(!r.focus.length)delete r.focus;
}
function focusAdd(c,at){
  if(!focOk(c)){toast('Selecione um clipe com imagem na linha do tempo');return}
  if(TRK.lock[c.track]){toast('A faixa está travada');return}
  let s=at!=null&&at>=c.start&&at<c.start+c.dur?at-c.start:0;
  const L=[...(c.focus||[])].sort((a,b)=>a.s-b.s);
  for(const o of L)if(s>=o.s-.5&&s<o.s+o.d)s=o.s+o.d;
  const next=L.reduce((m,o)=>o.s>s?Math.min(m,o.s):m,c.dur),d=Math.min(3,next-s);
  if(d<.5){toast('Não há espaço para outro Foco neste ponto');return}
  snap();focOwn(c);const o={id:'z'+uid++,s:+s.toFixed(2),d:+d.toFixed(2),x:.5,y:.5,w:.5,h:.5,z:200,v:92,end:'back'};
  c.focus.push(o);c.focus.sort((a,b)=>a.s-b.s);selId=c.id;focusSel=o.id;stop();seek(c.start+o.s);refresh();
  toast('Desenhe no reprodutor a área que você quer aproximar');
}
function focusDel(){
  const c=sel(),o=focGet();if(!o)return;snap();c.focus=c.focus.filter(x=>x.id!==o.id).map(x=>Object.assign({},x));if(!c.focus.length)delete c.focus;focusSel=null;refresh();draw(t);
}
let focPrevT=0;
function focPreview(){const c=sel(),o=focGet();if(!o)return;endSrc();seek(c.start+o.s);play();clearTimeout(focPrevT);focPrevT=setTimeout(()=>{if(playing)stop();seek(c.start+o.s)},(focRamp(o)+.6)*1000)}

/* ---- barrinhas dentro do clipe ---- */
function focBars(){
  for(const el of document.querySelectorAll('#lanes .clip')){
    el.querySelectorAll('.foc').forEach(e=>e.remove());
    const c=clips.find(k=>k.id===el.dataset.id);if(!focusOn(c))continue;
    [...c.focus].sort((a,b)=>a.s-b.s).forEach((o,i)=>{
      const b=document.createElement('div');b.className='foc'+(focusSel===o.id&&selId===c.id?' on':'');b.style.left=(o.s*pps)+'px';b.style.width=Math.max(8,Math.min(o.d,c.dur-o.s)*pps)+'px';
      b.title=I18N.tr('Foco')+' '+(i+1)+' · '+o.z+'%';b.innerHTML=`<i class="l"></i><span>${o.d*pps>26?'🔍 ':''}${o.d*pps>60?I18N.tr('Foco')+' ':''}${i+1}</span><i class="r"></i>`;
      b.addEventListener('pointerdown',e=>focDrag(e,c,o.id));
      for(const ev of ['click','dblclick','contextmenu'])b.addEventListener(ev,e=>e.stopPropagation());
      el.appendChild(b);
    });
  }
}
function focDrag(e,c,id){
  if(e.button)return;e.preventDefault();e.stopPropagation();if(TRK.lock[c.track])return;
  const edge=e.target.classList.contains('l')?'l':e.target.classList.contains('r')?'r':'';
  selId=c.id;focusSel=id;stop();
  const o0=c.focus.find(o=>o.id===id),others=c.focus.filter(o=>o.id!==id),x0=e.clientX,s0=o0.s,end=o0.s+o0.d,d0=o0.d;
  const lo=others.reduce((m,o)=>o.s<s0?Math.max(m,o.s+o.d):m,0),hi=others.reduce((m,o)=>o.s>s0?Math.min(m,o.s):m,c.dur);
  seek(c.start+s0);refresh();let moved=false;
  const mv=ev=>{const dx=(ev.clientX-x0)/pps;if(!moved&&Math.abs(ev.clientX-x0)<3)return;if(!moved){snap();focOwn(c);moved=true}
    const o=c.focus.find(k=>k.id===id);
    if(edge==='r')o.d=Math.max(.5,Math.min(hi,end+dx)-o.s);
    else if(edge==='l'){o.s=Math.max(lo,Math.min(end-.5,s0+dx));o.d=end-o.s}
    else o.s=Math.max(lo,Math.min(hi-d0,s0+dx));
    seek(c.start+o.s);renderTL()};
  const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);if(moved){c.focus.sort((a,b)=>a.s-b.s);refresh()}};
  addEventListener('pointermove',mv);addEventListener('pointerup',up);
}
{const _rt=renderTL;renderTL=function(){const r=_rt.apply(this,arguments);try{focBars()}catch(e){console.error(e)}return r}}
addEventListener('keydown',e=>{
  if(!focGet()||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||anyModal())return;
  if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();e.stopImmediatePropagation();focusDel()}
  else if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();focusSel=null;refresh();draw(t)}
},true);

/* com um Foco selecionado, Delete apaga o Foco, não o clipe */
{const _d=del;del=function(){if(focGet()){focusDel();return}return _d.apply(this,arguments)}}

/* ---- área desenhada no reprodutor ---- */
const focLay=document.createElement('div');focLay.id='focLay';focLay.innerHTML='<div class="fg"></div><div class="fr"><b></b><i data-c="nw"></i><i data-c="ne"></i><i data-c="sw"></i><i data-c="se"></i></div>';
$('#stage').appendChild(focLay);
function focEditing(){const c=sel(),o=focGet();return o&&!playing&&!exporting&&!src&&t>=c.start&&t<c.start+c.dur?{c,o}:null}
function focLayout(){
  const E=focEditing();document.body.classList.toggle('focedit',!!E);
  const was=window.__focEdit;window.__focEdit=E?E.c.id:null;
  if(!E){focLay.style.display='none';if(was&&!playing)draw(t);return}
  if(was!==E.c.id)draw(t);
  const r=cv.getBoundingClientRect(),sr=$('#stage').getBoundingClientRect(),o=E.o;
  focLay.style.cssText=`display:block;left:${r.left-sr.left}px;top:${r.top-sr.top}px;width:${r.width}px;height:${r.height}px`;
  const box=(el,cx,cy,w,h)=>{el.style.left=((cx-w/2)*100)+'%';el.style.top=((cy-h/2)*100)+'%';el.style.width=(w*100)+'%';el.style.height=(h*100)+'%'};
  const fr=focLay.querySelector('.fr');box(fr,o.x,o.y,o.w,o.h);fr.querySelector('b').textContent=[...E.c.focus].sort((a,b)=>a.s-b.s).findIndex(k=>k.id===o.id)+1;
  const s=o.z/100,h=.5/s;box(focLay.querySelector('.fg'),Math.max(h,Math.min(1-h,o.x)),Math.max(h,Math.min(1-h,o.y)),1/s,1/s);
}
setInterval(()=>{try{focLayout()}catch(e){console.error(e)}},120);
focLay.addEventListener('pointerdown',e=>{
  const E=focEditing();if(!E||e.button)return;e.preventDefault();e.stopPropagation();
  const {c,o}=E,r=focLay.getBoundingClientRect(),at=ev=>[Math.max(0,Math.min(1,(ev.clientX-r.left)/r.width)),Math.max(0,Math.min(1,(ev.clientY-r.top)/r.height))];
  const corner=e.target.dataset.c,inside=!corner&&!window.__focRedraw&&e.target.closest('.fr');window.__focRedraw=false;const[ax,ay]=at(e),x0=o.x,y0=o.y;
  const fixX=corner?(corner.includes('w')?o.x+o.w/2:o.x-o.w/2):ax,fixY=corner?(corner.includes('n')?o.y+o.h/2:o.y-o.h/2):ay;
  let done=false;
  const mv=ev=>{const[x,y]=at(ev);if(!done&&Math.hypot((x-ax)*r.width,(y-ay)*r.height)<4)return;if(!done){snap();focOwn(c);done=true}
    const k=c.focus.find(z=>z.id===o.id);
    if(inside){k.x=Math.max(k.w/2,Math.min(1-k.w/2,x0+x-ax));k.y=Math.max(k.h/2,Math.min(1-k.h/2,y0+y-ay))}
    else{k.w=Math.max(.04,Math.abs(x-fixX));k.h=Math.max(.04,Math.abs(y-fixY));k.x=(x+fixX)/2;k.y=(y+fixY)/2;k.z=Math.round(Math.max(120,Math.min(400,Math.min(1/k.w,1/k.h)*100)))}
    focLayout()};
  const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);if(done)refresh()};
  addEventListener('pointermove',mv);addEventListener('pointerup',up);
});

{const st=document.createElement('style');
  st.textContent=`.clip .foc{position:absolute;bottom:1px;height:19px;gap:3px;background:#7454e0;border:1px solid #c9b8ff;border-radius:4px;z-index:4;cursor:grab;color:#fff;font:700 9px "Segoe UI";display:flex;align-items:center;justify-content:center;overflow:hidden}
.clip .foc.on{background:#a98bf2;border-color:#fff}.clip .foc span{pointer-events:none}.clip .foc i{position:absolute;top:0;bottom:0;width:6px;cursor:ew-resize;background:#fff5}.clip .foc i.l{left:0}.clip .foc i.r{right:0}
#focLay{position:absolute;display:none;z-index:12;cursor:crosshair;overflow:hidden}
#focLay .fr{position:absolute;border:2px solid #fff;box-shadow:0 0 0 1px #000a;cursor:move}
#focLay .fr b{position:absolute;left:0;top:0;background:#7454e0;color:#fff;font-size:11px;padding:1px 7px;pointer-events:none}
#focLay .fr i{position:absolute;width:11px;height:11px;background:#fff;border:1px solid #333}
#focLay .fr i[data-c=nw]{left:-6px;top:-6px;cursor:nwse-resize}#focLay .fr i[data-c=ne]{right:-6px;top:-6px;cursor:nesw-resize}#focLay .fr i[data-c=sw]{left:-6px;bottom:-6px;cursor:nesw-resize}#focLay .fr i[data-c=se]{right:-6px;bottom:-6px;cursor:nwse-resize}
#focLay .fg{position:absolute;border:2px dashed #ffd35c;pointer-events:none}
body.focedit #gz{display:none!important}`;
  document.head.appendChild(st);}
renderPanel();
