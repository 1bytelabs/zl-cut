/* =================== visual novo (segue preview-programa.html): só aparência e atalhos de interface =================== */
'use strict';
{
const T=s=>I18N.tr(s),$i=id=>document.getElementById(id);
const svg=(p,w=16)=>`<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
window.ZL_ST=26;   /* altura da barra de status, descontada ao arrastar a linha do tempo */
const gearPath=(()=>{let d='';for(let i=0;i<8;i++){const a=i*Math.PI/4;for(const [da,r] of [[-.25,7.4],[-.16,10],[.16,10],[.25,7.4]])d+=(d?'L':'M')+(12+Math.cos(a+da)*r).toFixed(1)+' '+(12+Math.sin(a+da)*r).toFixed(1)}return `<path d="${d}Z"/><circle cx="12" cy="12" r="3"/>`})();
const MOON='<path d="M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z"/>';
const flip=()=>{CFG.theme=effTheme()==='light'?'dark':'light';saveCfg();applyTheme()};

const st=document.createElement('style');
st.textContent=`
#app{grid-template-rows:42px minmax(0,1fr) var(--tlh,310px) 20px;grid-template-areas:"top top top" "left player insp" "tl tl tl" "st st st"}
#app .box{border:1px solid var(--line);border-radius:10px}
:root[data-theme=light] .box{box-shadow:0 1px 3px #1b20300f}
#zlStatus{grid-area:st;display:flex;gap:16px;align-items:center;padding:0 8px;color:var(--mut);font-size:11px;white-space:nowrap;overflow:hidden}#zlStatus .sp{flex:1}
#zlStatus kbd{border:1px solid var(--line);border-radius:5px;padding:0 5px;font:10px Consolas,monospace}
#top .g{background:none;border-color:transparent;display:inline-flex;align-items:center;gap:6px;padding:4px 8px}#top .g:hover{background:var(--panel2);border-color:var(--line)}
#top .g kbd{border:1px solid var(--line);border-radius:5px;padding:0 5px;font:10px Consolas,monospace;color:var(--mut)}
/* o nome do projeto fica sempre no centro da janela; o resto se arruma dos lados */
#top{position:relative}#top #pname{position:absolute;left:50%;transform:translateX(-50%);width:min(260px,20vw)}#top #dirtyHint{display:none}#top #zlSaved{position:absolute;left:calc(50% + min(130px,10vw) + 10px)}
#exm #xPreset button.on{border-color:var(--ac);background:color-mix(in srgb,var(--ac) 22%,transparent);color:var(--tx)}
#zlSaved{display:inline-flex;gap:5px;align-items:center;color:var(--mut);font-size:11px;white-space:nowrap;min-width:72px}#zlSaved i{width:7px;height:7px;border-radius:50%;background:#3fce7f}#zlSaved.no i{background:var(--amb)}
@media(max-width:1180px){#zlSaved,#top .g kbd{display:none}}
/* categorias na lateral */
#left{flex-direction:row!important}
#rail{width:44px;flex:none;display:flex;flex-direction:column;border-right:1px solid var(--line);overflow-x:hidden;overflow-y:auto;scrollbar-width:none}
#rail>button{background:none;border:0;border-bottom:1px solid var(--line);border-radius:0;color:var(--mut);padding:8px 0;flex:none}
#rail #tabs{flex-direction:column;border:0;padding:4px;gap:2px;container-type:normal;overflow:visible}
#rail #tabs button{flex:none;font-size:0;padding:9px 0;border:0;border-radius:8px;width:100%;overflow:visible}
#rail #tabs button i{font-size:17px}
#rail #tabs button.on{background:color-mix(in srgb,var(--ac) 16%,transparent)}
#left.open #rail{width:max-content}
#left.open #rail #tabs button{flex-direction:row;justify-content:flex-start;gap:8px;font-size:11px;padding:8px 10px 8px 8px;white-space:nowrap}
#libcol{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column}
#libcol .ph{padding:8px 12px}
.zlchips{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:10px}.zlchips button{border-radius:999px;padding:3px 11px;font-size:11px}.zlchips button.on{background:color-mix(in srgb,var(--ac) 20%,transparent);border-color:var(--ac);color:var(--ac)}
/* seções que abrem e fecham nos Detalhes */
#ibody .sec{cursor:pointer}#ibody .sec::after{content:"▾";margin-left:auto;padding-left:8px;opacity:.6}#ibody .sec.shut::after{content:"▸"}
#ibody .zlshut{display:none!important}
/* layout vertical: reprodutor na altura toda */
#zlLay{display:none;gap:2px;background:var(--panel2);border-radius:8px;padding:2px}#zlLay button{padding:2px 8px;border:0;background:none;color:var(--mut)}#zlLay button.on{background:var(--vio);color:#fff}
body.vert #app{grid-template-columns:minmax(0,1fr) 300px var(--vw)!important;grid-template-areas:"top top top" "left insp player" "tl tl player" "st st st"}
body.vert{--vw:clamp(320px,calc(100vh * .5),36vw)}
body.vert .rsz{display:none}
body.vert #player .ph{flex-wrap:wrap;gap:4px;padding:6px 8px}
body.vert #ctl{display:flex;flex-wrap:wrap;justify-content:center;gap:4px}body.vert #tc{width:100%;text-align:center}
body.vert #tpc{flex-wrap:wrap;gap:0}body.vert #tpc .ico{padding:4px 5px;margin:0}
/* exportar */
#exm .xhead{display:flex;gap:14px;align-items:center;margin-bottom:10px}#exm .xhead canvas{width:150px;max-height:110px;object-fit:contain;border-radius:8px;border:1px solid var(--line);background:#000}
/* paleta de ações */
#zlPal{position:fixed;inset:0;z-index:130;background:#0007;display:flex;justify-content:center;align-items:flex-start;padding-top:12vh}
#zlPal .bx{width:min(520px,92vw);max-height:64vh;display:flex;flex-direction:column;background:var(--panel);border:1px solid var(--line);border-radius:14px;box-shadow:0 20px 60px #000a;overflow:hidden}
#zlPal input{border:0;border-bottom:1px solid var(--line);background:none;padding:14px 16px;font-size:14px;outline:0}
#zlPal .ls{overflow:auto}#zlPal .it{display:flex;justify-content:space-between;gap:10px;padding:9px 16px;cursor:pointer}#zlPal .it.on{background:var(--panel3)}
#zlPal kbd{color:var(--mut);border:1px solid var(--line);border-radius:5px;padding:0 6px;font:11px Consolas,monospace}
/* janela da IA fixa no lugar dos Detalhes */
.aidock{position:fixed;z-index:65;display:flex}.aidock .bx{width:100%!important;height:100%;max-width:none;max-height:none;margin:0;overflow:auto;border:1px solid var(--line);border-radius:10px;box-shadow:none;background:var(--panel);padding:12px;box-sizing:border-box}
.aidock #aiLog{height:200px!important}
.aidock .aiPickRow{flex-wrap:wrap}.aidock .bt{position:sticky;bottom:-12px;background:var(--panel);padding:8px 0;border-top:1px solid var(--line);flex-wrap:wrap}
body.vert #player .zllab{display:none}
/* sobre e atualização */
.zlupd{border:1px solid var(--line);border-radius:10px;padding:12px;margin-top:12px;background:var(--panel2)}.zlupd .ul{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
`;
document.head.appendChild(st);

/* ---- cabeçalho ---- */
{
  const top=$i('top'),menus=$i('menus'),exp=$i('bExport');
  for(const b of [...menus.children])if(b.textContent.trim()===T('Configurações'))b.remove();
  const mk=(id,html,fn)=>{const b=document.createElement('button');b.id=id;b.className='g';b.innerHTML=html;b.onclick=fn;return b};
  const saved=document.createElement('span');saved.id='zlSaved';saved.innerHTML='<i></i><span></span>';$i('pname').after(saved);
  const pal=mk('zlPalB',svg('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>')+'<kbd>Ctrl K</kbd>',()=>palette());
  const rec=$i('bRec')||$i('bAI');top.insertBefore(pal,rec);
  const gear=mk('zlGear',svg(gearPath),()=>openSettings());
  top.insertBefore(gear,exp);
  const titles=()=>{pal.title=T('Buscar qualquer ação');gear.title=T('Configurações')};titles();document.addEventListener('i18n',titles);
}

/* ---- paleta de ações (Ctrl K) ---- */
function palette(){
  if($i('zlPal'))return;
  const extra=[['zlRec','Gravar','',[],()=>recModalOpen()],['zlAi','Pedir uma edição à IA','',[],()=>$i('bAI').click()],['zlHome','Voltar à tela inicial','',[],()=>$i('bHome')&&$i('bHome').click()]];
  const all=[...extra,...ACT.filter(a=>a[0]!=='mic')];
  const d=document.createElement('div');d.id='zlPal';d.innerHTML=`<div class="bx"><input type="text" placeholder="${T('Buscar qualquer ação')}"><div class="ls"></div></div>`;document.body.appendChild(d);
  const i=d.querySelector('input'),ls=d.querySelector('.ls');let cur=0,list=[];
  const close=()=>d.remove(),run=a=>{close();if(a)a[4]()};
  const paint=()=>{const q=i.value.toLowerCase();list=all.filter(a=>T(a[1]).toLowerCase().includes(q));cur=Math.max(0,Math.min(cur,list.length-1));
    ls.innerHTML=list.map((a,n)=>`<div class="it ${n===cur?'on':''}" data-n="${n}"><span>${esc(T(a[1]))}</span>${a[3]&&a[3][0]?`<kbd>${esc((CFG.keys&&CFG.keys[a[0]]||a[3])[0]||'')}</kbd>`:''}</div>`).join('')||`<div class="it">${T('Nada encontrado.')}</div>`;
    const on=ls.querySelector('.it.on');if(on)on.scrollIntoView({block:'nearest'})};
  i.oninput=()=>{cur=0;paint()};
  i.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')close();else if(e.key==='Enter')run(list[cur]);else if(e.key==='ArrowDown'){e.preventDefault();cur++;paint()}else if(e.key==='ArrowUp'){e.preventDefault();cur--;paint()}};
  d.onclick=e=>{const it=e.target.closest('.it');if(it)run(list[+it.dataset.n]);else if(e.target===d)close()};
  paint();i.focus();
}
window.zlPalette=palette;
addEventListener('keydown',e=>{if(e.ctrlKey&&!e.shiftKey&&!e.altKey&&e.key.toLowerCase()==='k'&&!document.getElementById('home')?.offsetParent&&![...document.querySelectorAll('.modal')].some(m=>getComputedStyle(m).display!=='none')){e.preventDefault();e.stopImmediatePropagation();palette()}},true);
{const a=ACT.find(x=>x[0]==='mic');if(a){a[1]='Gravar';a[4]=()=>recModalOpen();buildKeymap()}}

/* ---- biblioteca: categorias na lateral, título e filtros ---- */
{
  const left=$i('left'),tabs=$i('tabs'),panel=$i('panel');
  const rail=document.createElement('div');rail.id='rail';const col=document.createElement('div');col.id='libcol';
  const head=document.createElement('div');head.className='ph';head.innerHTML='<b></b>';
  const more=document.createElement('button');more.type='button';more.innerHTML=svg('<path d="M4 6h16M4 12h16M4 18h16"/>');
  left.insertBefore(rail,tabs);rail.append(more,tabs);left.appendChild(col);col.append(head,panel);
  left.classList.toggle('open',!!CFG.railOpen);
  more.onclick=()=>{CFG.railOpen=!CFG.railOpen;saveCfg();left.classList.toggle('open',CFG.railOpen);dispatchEvent(new Event('resize'))};
  let filt='';
  const _rp=renderPanel;
  renderPanel=function(){
    const r=_rp.apply(this,arguments);
    let title='';
    for(const b of tabs.querySelectorAll('button')){const n=b.lastChild&&b.lastChild.nodeType===3?b.lastChild.textContent.trim():'';if(n)b.title=n;if(b.classList.contains('on'))title=b.title}
    head.firstChild.textContent=title;more.title=T('Mostrar ou esconder os nomes');
    if(tab==='media'){
      const g=panel.querySelector('.grid3');
      if(g){
        const list=[...media.values()].filter(m=>!m.lib&&!m.st),cards=[...g.querySelectorAll('.card')];
        const c=document.createElement('div');c.className='zlchips';
        c.innerHTML=[['','Todos'],['video','Vídeos'],['image','Imagens'],['audio','Áudios']].map(([k,l])=>`<button type="button" data-f="${k}" class="${filt===k?'on':''}">${T(l)}</button>`).join('');
        const apply=()=>cards.forEach((d,i)=>{d.style.display=!filt||(list[i]&&list[i].kind===filt)?'':'none'});
        c.onclick=e=>{const b=e.target.closest('button');if(!b)return;filt=b.dataset.f;for(const x of c.children)x.classList.toggle('on',x===b);apply()};
        g.before(c);apply();
      }
    }
    return r;
  };
  renderPanel();
}

/* ---- Detalhes: seções que abrem e fecham (lembra quais ficaram fechadas) ---- */
{
  const shut=new Set(),ib=$i('ibody');
  const apply=()=>{let on=false;for(const h of ib.querySelectorAll('.sec')){const k=h.textContent.trim();on=shut.has(k);h.classList.toggle('shut',on);let n=h.nextElementSibling;while(n&&!n.classList.contains('sec')){if(n.id==='camBox')break;n.classList.toggle('zlshut',on);n=n.nextElementSibling}}};
  ib.addEventListener('click',e=>{const h=e.target.closest('.sec');if(!h||e.target.closest('button,input,select'))return;const k=h.textContent.trim();shut.has(k)?shut.delete(k):shut.add(k);apply()});
  new MutationObserver(()=>{if(shut.size)apply()}).observe(ib,{childList:true,subtree:true});
}

/* ---- barra de status, "Salvo" e layout vertical ---- */
{const st=document.createElement('style');st.textContent='#zlVer{color:var(--mut);opacity:.8;margin-right:14px}#menus #bSup{font-weight:400;color:var(--mut);font-size:12px;gap:5px;margin-left:8px}#menus #bSup svg{color:var(--ac)}#menus #bSup:hover{color:var(--tx)}';document.head.appendChild(st)}
{
  const bar=document.createElement('div');bar.id='zlStatus';bar.innerHTML='<span id="zlVer" translate="no"></span><span></span><span class="sp"></span><span></span><span></span><span></span>';$i('app').appendChild(bar);
  const [ver,a,,b,g,k]=bar.children;ver.textContent='ZL Cut '+VERSION;
  const sr=$i('selRatio'),lay=document.createElement('span');lay.id='zlLay';lay.innerHTML='<button type="button" data-l="0"></button><button type="button" data-l="1"></button>';
  for(const s of [sr,$i('selPrev')])s.previousElementSibling.classList.add('zllab');
  sr.previousElementSibling.before(lay);
  lay.onclick=e=>{const x=e.target.closest('button');if(!x)return;CFG.vert=x.dataset.l==='1';saveCfg();tick()};
  const set=(el,v)=>{if(el.textContent!==v)el.textContent=v};
  const NAMES={video:'Vídeo',image:'Imagem',audio:'Áudio',text:'Texto',shape:'Forma'};
  let wasVert=false;
  function tick(){
    const nine=sr.value==='9:16',vert=nine&&!!CFG.vert;
    lay.style.display=nine?'inline-flex':'none';
    set(lay.children[0],T('Padrão'));set(lay.children[1],T('Vertical'));lay.children[0].classList.toggle('on',!vert);lay.children[1].classList.toggle('on',vert);
    if(vert!==wasVert){wasVert=vert;document.body.classList.toggle('vert',vert);dispatchEvent(new Event('resize'));setTimeout(()=>dispatchEvent(new Event('resize')),80)}
    const c=sel();
    set(a,c?`${T(NAMES[c.type]||'Clipe')} · ${fmt(c.dur)}`:`${clips.length} ${T(clips.length===1?'clipe':'clipes')} · ${fmt(total())}`);
    const [w,h]=dimsFor(CFG.projQ||1080);set(b,`${w} × ${h} · ${FPS} fps`);
    set(g,HOST&&typeof GPUS!=='undefined'&&GPUS.length?T('Placa de vídeo detectada'):'');
    const key=`${T('Espaço')} ${T('tocar')} · Ctrl K ${T('buscar ações')}`;set(k,key);
    const s=$i('zlSaved');s.classList.toggle('no',!!dirty);set(s.lastChild,T(dirty?'Não salvo':'Salvo'));
  }
  tick();setInterval(tick,400);
}

/* ---- exportar: miniatura e modelos prontos ---- */
{
  const bx=$i('exm').querySelector('.bx');
  const head=document.createElement('div');head.className='xhead';head.innerHTML='<canvas></canvas><div style="flex:1;min-width:0"><div class="chips" id="xPreset"></div><div class="hint" style="margin-top:6px"></div></div>';
  bx.querySelector('h3').after(head);
  const PRE=[['YouTube 1080p','video','1080','23'],['4K','video','2160','18'],['Arquivo leve','video','720','28'],['Só áudio','audio']];
  const chips=head.querySelector('#xPreset');
  chips.onclick=e=>{const b=e.target.closest('button');if(!b)return;const p=PRE[+b.dataset.p];
    bx.querySelector(`#xTabs [data-x="${p[1]}"]`).click();
    if(p[2]){const s=$i('xRes');s.value=p[2];s.dispatchEvent(new Event('change',{bubbles:true}));bx.querySelector('#xRc [data-r="crf"]').click();bx.querySelector(`#xQ [data-q="${p[3]}"]`).click()}
    for(const x of chips.children)x.classList.toggle('on',x===b);updInfo()};
  /* mudou algum ajuste à mão: o modelo deixa de valer */
  const unmark=e=>{if(e.isTrusted&&!chips.contains(e.target)&&e.target.closest('button,select,input')&&!e.target.matches('#xName'))for(const x of chips.children)x.classList.remove('on')};
  bx.addEventListener('click',unmark);bx.addEventListener('change',unmark);
  $i('bExport').addEventListener('click',()=>{
    chips.innerHTML=PRE.map((p,i)=>`<button type="button" data-p="${i}">${T(p[0])}</button>`).join('');
    head.lastChild.lastChild.textContent=T('Escolha um modelo ou ajuste abaixo.');
    const c=head.querySelector('canvas');c.width=cv.width/4;c.height=cv.height/4;c.getContext('2d').drawImage(cv,0,0,c.width,c.height);
  });
}

/* ---- janela da IA fixa ---- */
{
  let dock=null,lastSel=null;
  const place=()=>{if(!dock||!dock.isConnected){dock=null;return}const r=$i('insp').getBoundingClientRect();Object.assign(dock.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'})};
  const paint=(m,on)=>{m.classList.toggle('aidock',on);m.classList.toggle('modal',!on);
    if(on){dock=m;m.style.display='flex';place()}else{dock=null;Object.assign(m.style,{display:'flex',left:'',top:'',width:'',height:''})}};
  window.zlAiDock=m=>{
    const h=m.querySelector('h3');h.style.display='flex';h.style.alignItems='center';h.style.gap='8px';
    const pin=document.createElement('button');pin.type='button';pin.style.cssText='margin-left:auto;font-size:11px;font-weight:400';
    const label=()=>{pin.textContent='📌 '+T(CFG.aiPin?'Soltar janela':'Fixar janela')};label();h.appendChild(pin);
    pin.onclick=()=>{CFG.aiPin=!CFG.aiPin;saveCfg();paint(m,CFG.aiPin);label();lastSel=selId};
    lastSel=selId;if(CFG.aiPin)paint(m,true);
  };
  addEventListener('resize',place);new ResizeObserver(place).observe($i('insp'));
  /* clicou num clipe: a janela fixa sai e mostra os Detalhes; o botão IA traz de volta */
  setInterval(()=>{if(dock&&!dock.isConnected)dock=null;else if(dock){if(selId!==lastSel&&selId&&!dock.dataset.busy){const b=dock.querySelector('#aiClose');lastSel=selId;if(b)b.click()}else{lastSel=selId;place()}}},200);
}
}

/* =================== Sobre e procura de atualização =================== */
let UPD=null;
const verNewer=(a,b)=>{const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);for(let i=0;i<3;i++){if((x[i]||0)!==(y[i]||0))return (x[i]||0)>(y[i]||0)}return false};
function aboutHtml(){
  const T=s=>I18N.tr(s);
  return `<div style="display:flex;gap:16px;align-items:center;margin-bottom:14px"><img src="img/zlcut.png" width="64" height="64" style="border-radius:16px"><div><div style="font-size:22px;font-weight:900">ZL <span style="color:var(--ac)">Cut</span></div><div class="hint">${T('Versão')} ${VERSION}</div></div></div>
  <div class="hint" style="font-size:12px">${T('Editor de vídeo leve, feito para ser direto e rápido. Legendas automáticas no próprio computador e exportação acelerada pela placa de vídeo.')}</div>
  <div class="zlupd"><div class="ul"><div><b id="upT"></b><div class="hint" id="upS"></div></div><button type="button" id="upGo"></button></div><div class="hint" id="upN" style="white-space:pre-wrap;max-height:90px;overflow:auto;margin-top:6px"></div>
    <label class="chk" style="margin-top:10px"><input type="checkbox" id="upAuto" ${CFG.upAuto!==false?'checked':''}> ${T('Procurar ao abrir o programa')}</label><div class="hint">${T('Só avisa; nada é instalado sem você mandar.')}</div></div>
  <div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap"><button id="aSite">🌐 Site</button><button class="pri" id="aSup">♡ ${T('Apoiar o projeto')}</button><button type="button" id="aLic">${T('Licenças')}</button></div>
  <div class="hint" style="margin-top:14px">${T('Um produto 1Byte Labs · gratuito e de código aberto')}</div>`;
}
function aboutWire(bx){
  const T=s=>I18N.tr(s),q=id=>bx.querySelector('#'+id);
  const paint=()=>{
    const t=q('upT');if(!t)return;const s=q('upS'),b=q('upGo'),n=q('upN');n.textContent='';
    b.textContent=T('Procurar atualização');b.disabled=false;b.onclick=check;
    if(!UPD){t.textContent=T('Atualizações');s.textContent=T('Você está usando a versão')+' '+VERSION+'.';return}
    if(UPD.busy){t.textContent=T('Procurando…');s.textContent='';b.disabled=true;return}
    if(UPD.configured===false){t.textContent=T('Ainda sem busca automática');s.textContent=T('Ela passa a funcionar quando o projeto for publicado no GitHub.');return}
    if(UPD.error){t.textContent=T('Não foi possível procurar agora');s.textContent=T('Verifique a internet e tente de novo.');return}
    if(verNewer(UPD.version,VERSION)){t.textContent=T('Versão nova disponível')+': '+UPD.version;s.textContent=T('Abre a página oficial para você baixar e instalar.');n.textContent=UPD.notes||'';b.textContent=T('Baixar');b.onclick=()=>openUrl(UPD.url)}
    else{t.textContent=T('Você está na versão mais recente');s.textContent=VERSION}
  };
  const check=async()=>{if(!HOST)return;UPD={busy:true};paint();UPD=await hc({type:'update-check'});paint()};
  paint();
  q('upAuto').onchange=e=>{CFG.upAuto=e.target.checked;saveCfg()};
  q('aLic').onclick=()=>{const m=modal(`<h3>${T('Licenças')}</h3><div class="hint" style="font-size:12px;line-height:1.7">${T('O ZL Cut usa componentes de terceiros, baixados só quando você pede, cada um com a sua própria licença, publicada no site oficial: ffmpeg, whisper.cpp e os modelos Whisper, e os modelos de IA dos Extras.')}</div><div style="text-align:right;margin-top:12px"><button class="pri" id="licX">${T('Fechar')}</button></div>`,440);m.style.zIndex=130;m.querySelector('#licX').onclick=()=>closeModal(m)};
}
setTimeout(async()=>{if(!HOST||CFG.upAuto===false)return;try{const r=await hc({type:'update-check'});UPD=r;if(r.configured&&r.version&&verNewer(r.version,VERSION))toast(I18N.tr('Versão nova disponível')+': '+r.version+' · '+I18N.tr('veja em Configurações → Sobre'))}catch(e){}},6000);
