/* =================== 2.32: cards nos Detalhes e conta-gotas (segue preview-detalhes.html) =================== */
'use strict';
{
const T=s=>I18N.tr(s),ib=document.getElementById('ibody');
const st=document.createElement('style');
st.textContent=`
#ibody .zc{border:1px solid var(--line);border-radius:11px;background:var(--panel2);margin:0 0 8px;overflow:hidden}
#ibody .zc>.sec,#ibody .zc>.sec:first-child{margin:0!important;padding:8px 11px!important;border-radius:0!important;background:transparent!important;text-transform:uppercase;letter-spacing:.07em;font-size:10.5px}
#ibody .zc>.zc-c{padding:2px 11px 10px}
#ibody .zc>.zc-c>:last-child,#ibody .zc>.zc-c>:last-child .f:last-child{margin-bottom:0}
#ibody .zc select,#ibody .zc input[type=text],#ibody .zc input[type=number],#ibody .zc textarea{background:var(--panel)}
#ibody .zc [data-v]{background:var(--panel)}
#ibody .zc .itabs{background:var(--panel)}
#ibody .itabs{border:1px solid var(--line)!important}
#ibody .itabs{flex-wrap:wrap}#ibody .itabs button{flex:1 0 auto;padding-inline:6px!important}
#ibody .itabs button.on{background:var(--vio)!important;color:#fff!important;font-weight:600}
#ibody .agrid,#ibody .tgrid{max-height:300px;overflow-y:auto;align-content:start}
#ibody .tsub{display:flex;gap:2px;background:var(--panel2);border:1px solid var(--line);border-radius:9px;padding:3px}#ibody .tsub button{flex:1;border:0;background:none;border-radius:7px;color:var(--mut)}#ibody .tsub button.on{background:var(--vio);color:#fff}
#cwv{accent-color:var(--ac)}
#cwp #cwd{width:32px;height:30px;padding:0;display:grid;place-items:center;flex:none;border:1px solid var(--line);border-radius:8px;background:var(--panel2);color:var(--tx);cursor:pointer}
#cwp #cwd svg{width:18px;height:18px;fill:currentColor}#cwp #cwd:hover{border-color:var(--ac)}#cwp #cwd.on{background:var(--vio);border-color:var(--vio);color:#fff}
body.zlpick #stage,body.zlpick #stage *{cursor:crosshair!important}
#zlLoupe{position:fixed;z-index:400;display:none;flex-direction:column;align-items:center;gap:4px;pointer-events:none}
#zlLoupe canvas{width:110px;height:110px;border-radius:50%;border:6px solid #fff;background:#10141d;box-shadow:0 6px 20px #000a}
#zlLoupe span{background:#000d;color:#fff;border-radius:6px;padding:1px 8px;font:700 11px "Segoe UI"}`;
document.head.appendChild(st);

/* ---- cada seção vira um card (título + conteúdo na mesma moldura) ---- */
/* o que sobra antes da primeira seção também vira card, com o nome da aba */
const isBar=e=>e.classList.contains('itabs')||e.classList.contains('tsub')||e.classList.contains('ltTabs')||e.id==='ltTabs';
function loose(){
  if(!sel())return;
  const on=ib.querySelector('.itabs button.on'),head=document.querySelector('#insp .ph');
  const name=MS&&MS.s&&MS.s.size>1&&!sel().comp?T('Seleção'):(on?on.textContent.trim():(head?head.textContent.replace('↺','').trim():''));
  if(!name)return;
  let run=[];
  const flush=()=>{
    if(run.some(e=>e.tagName!=='BUTTON')){const h=document.createElement('div');h.className='sec';h.textContent=name;h.dataset.loose='1';run[0].before(h)}
    run=[];
  };
  for(const e of [...ib.children]){
    if(e.classList.contains('zc')||e.classList.contains('sec')||e.querySelector('.sec')){flush();if(e.classList.contains('sec'))return;continue}
    if(isBar(e)||e.style.display==='none'){flush();continue}
    run.push(e);
  }
  flush();
}
function cards(){
  loose();
  for(const h of [...ib.querySelectorAll('.sec')]){
    if(h.parentNode.classList.contains('zc'))continue;
    const card=document.createElement('div');card.className='zc';
    const body=document.createElement('div');body.className='zc-c';
    const rest=[];for(let n=h.nextElementSibling;n&&!n.classList.contains('sec')&&!n.classList.contains('zc')&&!isBar(n)&&n.id!=='camBox'&&n.id!=='zfoc'&&!n.querySelector('.sec,.zc');n=n.nextElementSibling)rest.push(n);
    h.before(card);card.append(h,body);body.append(...rest);
    if(h.style.display==='none')card.style.display='none';
    if(h.classList.contains('shut'))body.classList.add('zlshut');
  }
}
new MutationObserver(cards).observe(ib,{childList:true,subtree:true});
window.zlCards=cards;cards();

/* ---- conta-gotas dentro da janela de cores ---- */
const pop=document.getElementById('cwp'),hx=document.getElementById('cwh');
const dp=document.createElement('button');dp.type='button';dp.id='cwd';
dp.innerHTML='<svg viewBox="0 0 24 24"><path d="M15.2 2.9a3.1 3.1 0 0 1 5.9 2.2 3.1 3.1 0 0 1-.9 2.2l-2.4 2.4.6.6a1.4 1.4 0 0 1-2 2l-.6-.6-6.9 6.9c-.5.5-1.1.8-1.8.9l-1.6.3-.5.5a1.2 1.2 0 0 1-1.7-1.7l.5-.5.3-1.6c.1-.7.4-1.3.9-1.8l6.9-6.9-.6-.6a1.4 1.4 0 0 1 2-2l.6.6zM13 9.1l-6.6 6.6c-.3.3-.5.6-.5 1l-.2 1.4 1.4-.2c.4 0 .7-.2 1-.5l1.7-1.7H9l5.1-5.1z"/><path d="M4 19.6s1.7 1.9 1.7 2.9a1.7 1.7 0 0 1-3.4 0c0-1 1.7-2.9 1.7-2.9z"/></svg>';
hx.parentNode.appendChild(dp);
const title=()=>dp.title=T('Conta-gotas: clique numa cor do reprodutor');title();document.addEventListener('i18n',title);
let target=null;
document.addEventListener('click',e=>{if(e.target.matches&&e.target.matches('input[type=color]'))target=e.target},true);
window.addEventListener('click',e=>{if(e.target.matches&&e.target.matches('input[type=color]'))target=e.target},true);
const loupe=document.createElement('div');loupe.id='zlLoupe';loupe.innerHTML='<canvas width="110" height="110"></canvas><span></span>';document.body.appendChild(loupe);
const lg=loupe.firstChild.getContext('2d');
let pick=null;
const setHex=(h,fin)=>{hx.value=h;hx.dispatchEvent(new Event('input',{bubbles:true}));if(fin)hx.dispatchEvent(new Event('change',{bubbles:true}))};
function snapshot(){
  const s=document.createElement('canvas');s.width=cv.width;s.height=cv.height;
  const c=sel(),chroma=target&&target.dataset.k==='ckc'&&c,keep=chroma?{ck:c.ck,fl:c.fl,fx:c.fx}:null;
  if(chroma){c.ck=false;c.fl='';c.fx='';draw(t)}
  const g=s.getContext('2d',{willReadFrequently:true});g.drawImage(cv,0,0);
  if(chroma){Object.assign(c,keep);draw(t)}
  return{s,g};
}
function start(){
  if(playing)togglePlay();
  const c=sel(),k=target&&(target.dataset.k||target.dataset.ltk||target.dataset.tk||target.dataset.cam);
  const modals=[...document.querySelectorAll('.modal')].filter(m=>getComputedStyle(m).display!=='none');
  modals.forEach(m=>m.style.visibility='hidden');
  pick=Object.assign(snapshot(),{old:hx.value,c,k,raw:c&&k?c[k]:undefined,modals});
  dp.classList.add('on');document.body.classList.add('zlpick');
}
function end(cancel){
  if(!pick)return;const p=pick;pick=null;
  if(cancel){setHex(p.old,true);if(p.raw==='transparent'&&p.c){p.c[p.k]=p.raw;draw(t);refresh()}}
  p.modals.forEach(m=>m.style.visibility='');
  dp.classList.remove('on');document.body.classList.remove('zlpick');loupe.style.display='none';
}
dp.onclick=e=>{e.stopPropagation();pick?end(true):start()};
function at(e){
  const r=cv.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom||(e.target instanceof Node&&pop.contains(e.target)))return null;
  const x=Math.min(pick.s.width-1,(e.clientX-r.left)*pick.s.width/r.width|0),y=Math.min(pick.s.height-1,(e.clientY-r.top)*pick.s.height/r.height|0),d=pick.g.getImageData(x,y,1,1).data;
  return{x,y,hex:'#'+[d[0],d[1],d[2]].map(n=>n.toString(16).padStart(2,'0')).join('').toUpperCase()};
}
window.addEventListener('pointermove',e=>{
  if(!pick)return;const p=at(e);
  if(!p){if(loupe.style.display!=='none'){loupe.style.display='none';setHex(pick.old)}return}
  lg.imageSmoothingEnabled=false;lg.clearRect(0,0,110,110);lg.drawImage(pick.s,p.x-5,p.y-5,11,11,0,0,110,110);
  lg.strokeStyle='#000';lg.strokeRect(50,50,10,10);lg.strokeStyle='#fff';lg.strokeRect(49,49,12,12);
  loupe.firstChild.style.borderColor=p.hex;loupe.lastChild.textContent=p.hex;loupe.style.display='flex';setHex(p.hex);
  const w=loupe.offsetWidth,h=loupe.offsetHeight,r=cv.getBoundingClientRect(),right=Math.min(innerWidth,r.right+60);
  loupe.style.left=(e.clientX+18+w>right?e.clientX-18-w:e.clientX+18)+'px';loupe.style.top=(e.clientY-18-h<0?e.clientY+18:e.clientY-18-h)+'px';
},true);
let swallow=0;
window.addEventListener('pointerdown',e=>{
  if(!pick)return;if(pop.contains(e.target))return;
  e.preventDefault();e.stopImmediatePropagation();swallow=Date.now();
  const p=e.button===0?at(e):null;
  if(p){setHex(p.hex,true);end(false)}else end(true);
},true);
window.addEventListener('click',e=>{if(Date.now()-swallow<400){e.preventDefault();e.stopImmediatePropagation()}},true);
window.addEventListener('keydown',e=>{if(pick&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();end(true)}},true);
new MutationObserver(()=>{if(pick&&pop.style.display==='none')end(false)}).observe(pop,{attributes:true,attributeFilter:['style']});
}

/* =================== aba Foco nos Detalhes (segue a prévia) =================== */
{
const T=s=>I18N.tr(s),ib=document.getElementById('ibody');
let tabOn=false,lastId=null;
const st=document.createElement('style');
st.textContent=`
#ibody .zfi{display:flex;gap:8px;align-items:center;border:1px solid var(--line);border-radius:8px;padding:6px 8px;background:var(--panel);cursor:pointer;margin-bottom:6px}
#ibody .zfi.on{border-color:var(--ac);background:color-mix(in srgb,var(--ac) 14%,transparent)}
#ibody .zfi i{width:19px;height:19px;border-radius:50%;background:var(--vio);color:#fff;display:grid;place-items:center;font:700 11px "Segoe UI";font-style:normal;flex:none}
#ibody .zfi span{flex:1;min-width:0}#ibody .zfi button{border:0;background:none;color:var(--mut);padding:1px 6px}
#ibody .zfadd{width:100%;background:var(--vio);border-color:var(--vio);color:#fff;font-weight:600;margin-bottom:8px}
#ibody .zfseg{display:flex;gap:2px;background:var(--panel);border:1px solid var(--line);border-radius:9px;padding:2px}#ibody .zfseg button{flex:1;border:0;background:none;color:var(--mut)}#ibody .zfseg button.on{background:var(--vio);color:#fff}
#ibody .zfl{display:flex;justify-content:space-between;color:var(--mut);font-size:10px}
#ltTabs button[data-zfoc]{flex:1}`;
document.head.appendChild(st);
const num=v=>v.toFixed(1).replace('.',',')+' s';
const speed=o=>o.v+'% · '+T('leva')+' '+num(focRamp(o));
function paint(c){
  const L=[...(c.focus||[])].sort((a,b)=>a.s-b.s),o=focGet(),n=o?L.findIndex(k=>k.id===o.id)+1:0;
  const box=document.createElement('div');box.id='zfoc';
  box.innerHTML=`<div class="sec">${T('Foco')}</div><button type="button" class="zfadd">+ ${T('Adicionar foco')}</button>
    ${L.map((k,i)=>`<div class="zfi${o&&k.id===o.id?' on':''}" data-id="${k.id}"><i>${i+1}</i><span>${T('Foco')} ${k.z}% · ${num(k.s)} ${T('até')} ${num(k.s+k.d)}</span><button type="button" title="${T('Remover este Foco')}">✕</button></div>`).join('')}
    ${L.length?'':`<div class="hint">${T('O Foco aproxima uma área da imagem. Adicione e desenhe a área no reprodutor.')}</div>`}`+
    (o?`<div class="sec">${T('Ajustes do Foco')} ${n}</div>
    <div class="f"><label>${T('Aproximar')}<span id="fzV">${o.z}%</span></label><input type="range" id="fz" min="120" max="400" step="5" value="${o.z}"></div>
    <div class="f"><label>${T('Velocidade')}<span id="fvV">${speed(o)}</span></label><input type="range" id="fv" min="0" max="100" value="${o.v}"><div class="zfl"><span>0% · ${T('lenta')} (20 s)</span><span>${T('rápida')} · 100%</span></div><div class="hint">${T('Se o bloco for curto, ele estica sozinho.')}</div></div>
    <div class="f"><label>${T('Quando terminar')}</label><div class="zfseg" id="fe"><button type="button" data-e="back" class="${o.end==='back'?'on':''}">${T('Voltar')}</button><button type="button" data-e="stay" class="${o.end!=='back'?'on':''}">${T('Ficar no foco')}</button></div></div>
    <div class="f"><button type="button" id="fre" style="width:100%">▭ ${T('Desenhar de novo')}</button></div>`:'');
  ib.appendChild(box);
  box.querySelector('.zfadd').onclick=()=>focusAdd(c,t);
  for(const row of box.querySelectorAll('.zfi'))row.onclick=e=>{
    focusSel=row.dataset.id;
    if(e.target.closest('button')){focusDel();return}
    const k=c.focus.find(z=>z.id===focusSel);stop();seek(c.start+k.s);refresh();draw(t);
  };
  if(!o)return;
  let first=true;const own=()=>{if(first){snap();focOwn(c);first=false}return c.focus.find(k=>k.id===o.id)};
  const $=q=>box.querySelector(q)||document.querySelector('#ibody '+q);
  $('#fz').oninput=e=>{const k=own(),f=k.z/+e.target.value;k.w=Math.min(1,k.w*f);k.h=Math.min(1,k.h*f);k.z=+e.target.value;$('#fzV').textContent=k.z+'%';focLayout();draw(t)};
  $('#fz').onchange=()=>refresh();
  $('#fv').oninput=e=>{const k=own();k.v=+e.target.value;
    /* mais lento do que o trecho comporta: o trecho estica até onde houver espaço */
    const next=c.focus.reduce((m,z)=>z.s>k.s?Math.min(m,z.s):m,c.dur),need=focWant(k)+(k.end==='back'?1:0);if(need>k.d)k.d=Math.min(need,next-k.s);
    $('#fvV').textContent=speed(k);renderTL()};
  $('#fv').onchange=()=>{refresh();focPreview()};
  $('#fe').onclick=e=>{const b=e.target.closest('button');if(!b)return;own().end=b.dataset.e;refresh()};
  $('#fre').onclick=()=>{window.__focRedraw=true;stop();if(t<c.start+o.s||t>=c.start+o.s+o.d)seek(c.start+o.s);toast(T('Desenhe no reprodutor a área que você quer aproximar'))};
}
const single=()=>{const c=sel();return c&&focOk(c)&&!(MS&&MS.s&&MS.s.size>1&&!c.comp)&&!(typeof SELJ!=='undefined'&&SELJ)?c:null};
function tabs(){
  const c=single();if(!c)return;
  let bar=ib.querySelector('#ltTabs')||ib.querySelector('.itabs');
  if(!bar){bar=document.createElement('div');bar.className='itabs';bar.innerHTML=`<button type="button" class="on">${c.tk?'Ticker':T('Básico')}</button>`;ib.prepend(bar)}
  if(!bar.querySelector('[data-zfoc]')){const b=document.createElement('button');b.type='button';b.dataset.zfoc='1';b.textContent=T('Foco');bar.appendChild(b)}
  if(!tabOn)return;
  for(const x of bar.children)x.classList.toggle('on',!!x.dataset.zfoc);
  for(const e of [...ib.children])if(e!==bar&&!e.contains(bar))e.style.display='none';
  paint(c);
}
const _ri=renderInsp;
renderInsp=function(){
  const c=sel();if(focusSel!=null&&!focGet())focusSel=null;
  if(selId!==lastId){lastId=selId;tabOn=false}
  if(focusSel!=null)tabOn=true;
  const r=_ri.apply(this,arguments);
  ib.querySelector('#zfoc')?.remove();
  if(c)tabs();
  if(window.zlCards)zlCards();
  return r;
};
ib.addEventListener('click',e=>{
  const b=e.target.closest('.itabs button,#ltTabs button');if(!b||b.closest('.zc'))return;
  if(b.dataset.zfoc){e.stopImmediatePropagation();tabOn=true;renderInsp()}
  else if(tabOn){tabOn=false;focusSel=null;draw(t);setTimeout(renderInsp,0)}
},true);
/* clicar no clipe, fora da barrinha, volta para os Detalhes dele */
document.getElementById('tls').addEventListener('pointerdown',e=>{
  if(e.button||!e.target.closest('.clip')||e.target.closest('.foc'))return;
  if(tabOn||focusSel!=null){tabOn=false;focusSel=null;setTimeout(()=>{refresh();draw(t)},0)}
},true);
}

/* =================== filtros e efeitos também em texto, legenda, sticker, forma, terço inferior e ticker =================== */
{
const ib=document.getElementById('ibody');
const _ri=renderInsp;
renderInsp=function(){
  const r=_ri.apply(this,arguments);
  const c=sel();
  if(!c||(c.type!=='text'&&c.type!=='shape')||(typeof SELJ!=='undefined'&&SELJ)||ib.querySelector('.fxtools'))return r;
  if(ib.querySelector('[data-zfoc].on'))return r;
  /* só na aba principal (e na sub-aba Básico do texto) */
  const bar=ib.querySelector('#ltTabs')||ib.querySelector('.itabs'),on=bar&&bar.querySelector('button.on');
  if(bar&&on&&on!==bar.firstElementChild&&!(c.caption&&bar.firstElementChild===on))return r;
  const sub=ib.querySelector('.tsub button.on');
  if(sub&&sub.textContent.trim()!==I18N.tr('Básico'))return r;
  const box=document.createElement('div');box.className='fxtools';box.innerHTML=fxlTools(c);
  const after=ib.querySelector('.tsub')||bar;
  if(after&&after.parentNode===ib)after.after(box);else ib.prepend(box);
  if(window.zlCards)zlCards();
  return r;
};
}
