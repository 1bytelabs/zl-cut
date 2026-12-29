/* =================== ajustes 2.33 =================== */
'use strict';
{const st=document.createElement('style');
st.textContent=`#labels::before{content:"";position:absolute;left:0;right:0;top:0;height:24px;background:var(--panel);border-bottom:1px solid var(--line);z-index:6}
.clip.mini{border:0!important;border-radius:2px!important;padding:0!important;box-shadow:none!important;background-image:none!important;background-color:#7d6ad6!important}
.clip.mini.text{background-color:#b9609a!important}.clip.mini.audio{background-color:#3f8a57!important}
.clip.mini>:not(.h){display:none!important}.clip.mini.sel{outline:2px solid #fff!important}`;
document.head.appendChild(st);}

/* clipes muito estreitos viram blocos lisos (só o desenho muda) */
{const _rt=renderTL;
renderTL=function(){const r=_rt.apply(this,arguments);for(const d of document.querySelectorAll('#lanes .clip'))d.classList.toggle('mini',parseFloat(d.style.width)<22);return r};}

/* reprodutor: fundo "brilho do tema"; no modo vertical, topo em uma linha e Play no centro */
{const st=document.createElement('style');
st.textContent=`#stage{background:radial-gradient(120% 90% at 50% 45%,color-mix(in srgb,var(--vio) 26%,var(--panel2)),var(--panel) 75%)!important}
#stage #cv{box-shadow:0 10px 30px #0007,0 0 0 1px color-mix(in srgb,var(--ac) 45%,transparent)}
:fullscreen #stage,#stage:fullscreen{background:#000!important}:fullscreen #stage #cv{box-shadow:none}
#pvM,#pvP,#tpl{display:none}
body.vert #player .ph{flex-wrap:nowrap!important;gap:4px!important;overflow:hidden}
body.vert #player .ph>*:first-child{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
body.vert #selRatio{width:56px}body.vert #selPrev{width:58px}body.vert #player .ph{padding-left:8px!important;padding-right:6px!important}body.vert #player .ph button{padding-left:7px;padding-right:7px}body.vert #pvz{margin-left:auto;gap:2px;flex:none}
body.vert #pvz>span,body.vert #pvRange{display:none}body.vert #pvM,body.vert #pvP{display:block}
body.vert #pvz button{min-width:22px;padding:0 4px}body.vert #pvz #pvVal{min-width:40px}
body.vert #ctl{display:grid!important;grid-template-columns:minmax(max-content,1fr) auto minmax(max-content,1fr);column-gap:6px;container-type:inline-size}
body.vert #tc{grid-column:1/-1;width:auto}body.vert #tpl{display:flex;justify-self:start}
body.vert #tpc{flex-wrap:nowrap}body.vert #tpr{justify-self:end;white-space:nowrap}
body.vert #tpl .ico,body.vert #tpr .ico{padding:4px 5px;margin:0}
@container (max-width:370px){body.vert #tpc .ico,body.vert #tpl .ico,body.vert #tpr .ico{width:25px;padding:3px 0}body.vert #tpc{gap:1px}}`;
document.head.appendChild(st);}
{const tpc=document.getElementById('tpc'),loop=document.getElementById('bLoop'),tpl=document.createElement('span');tpl.id='tpl';tpc.parentElement.insertBefore(tpl,tpc);
const put=()=>{const v=document.body.classList.contains('vert');if(v&&loop.parentElement!==tpl)tpl.appendChild(loop);else if(!v&&loop.parentElement!==tpc)tpc.appendChild(loop)};
new MutationObserver(put).observe(document.body,{attributes:true,attributeFilter:['class']});put();}

/* ---------- dicas próprias em todo o programa ---------- */
(function(){
  const tr=s=>window.I18N?I18N.tr(s):s;
  const st=document.createElement('style');
  st.textContent=`#zltip{position:fixed;left:0;top:0;z-index:100000;pointer-events:none;opacity:0;transform:translateY(4px);transition:opacity .12s,transform .12s;background:var(--panel3);color:var(--tx);border:1px solid var(--line);border-radius:9px;padding:6px 10px;box-shadow:0 8px 22px #000a;max-width:290px;font:12.5px/1.4 "Segoe UI",system-ui,sans-serif}
#zltip.on{opacity:1;transform:none}#zltip b{display:flex;gap:10px;align-items:center;font-weight:600}#zltip kbd{font:600 10.5px "Segoe UI";background:var(--deeper);border:1px solid var(--line);border-radius:5px;padding:0 6px;color:var(--ac);white-space:nowrap}
#zltip span{display:block;color:var(--mut);font-size:12px}#zltip i{position:absolute;width:8px;height:8px;background:var(--panel3);border:solid var(--line);border-width:0 1px 1px 0;bottom:-5px;margin-left:-4px;transform:rotate(45deg)}#zltip.below i{bottom:auto;top:-5px;border-width:1px 0 0 1px}`;
  document.head.appendChild(st);
  const tip=document.createElement('div');tip.id='zltip';document.body.appendChild(tip);
  const ACTOF={bPlay:'play',bFull:'full',bSplit:'split',bDel:'delete',bDup:'dup',bSnap:'snap',bMain:'main',bLink:'link',bAxis:'axis',bUndo:'undo',bRedo:'redo',bLoop:'loopT',bStart:'home',bEnd:'end',bMic:'mic',bMarker:'marker'};
  const WHY={bSplit:'Corta os clipes onde está a agulha.',bDel:'Remove o que está selecionado.',bDup:'Faz uma cópia do clipe selecionado.',bSnap:'Os clipes grudam uns nos outros ao arrastar.',bUndo:'Volta a última alteração.',bRedo:'Refaz o que foi desfeito.',bMain:'Mantém a faixa principal sem buracos.',bAxis:'Mostra o quadro sob o mouse na linha do tempo.',bMic:'Grava sua voz direto na linha do tempo.',bMon:'Mostra o vídeo em outra tela.'};
  let cur=null,saved='',timer=0,last=0;
  function parts(el,text){
    let name=text,key='',why='';
    const m=name.match(/^(.*?)\s*\(([^()]*(?:\([^)]*\))?[^()]*)\)\s*[.:]?\s*(.*)$/);
    if(m&&m[2].length<=40){name=m[1];key=m[2];why=m[3]}
    const c=name.match(/^([^.:]{3,40})[.:]\s+(.+)$/);if(c){name=c[1];why=c[2]+(why?' '+why:'')}
    const id=el.id,a=ACTOF[id];
    if(a&&typeof ACT!=='undefined'){const x=ACT.find(v=>v[0]===a);if(x){const k=keysOf(x);key=k&&k.length?k[0]:''}}
    if(!why&&WHY[id])why=tr(WHY[id]);
    return{name,key,why};
  }
  function show(){
    if(!cur||!cur.isConnected)return;
    const p=parts(cur,saved);tip.textContent='';
    const b=document.createElement('b');b.textContent=p.name;if(p.key){const k=document.createElement('kbd');k.textContent=p.key;b.appendChild(k)}tip.appendChild(b);
    if(p.why){const s=document.createElement('span');s.textContent=p.why;tip.appendChild(s)}
    const a=document.createElement('i');tip.appendChild(a);
    const r=cur.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight,c=r.left+r.width/2,x=Math.max(6,Math.min(innerWidth-w-6,c-w/2)),below=r.top-h-10<0;
    tip.style.left=x+'px';tip.style.top=(below?r.bottom+9:r.top-h-9)+'px';a.style.left=Math.max(10,Math.min(w-10,c-x))+'px';tip.classList.toggle('below',below);tip.classList.add('on');
  }
  function leave(){
    clearTimeout(timer);if(tip.classList.contains('on'))last=Date.now();tip.classList.remove('on');
    if(cur&&!cur.hasAttribute('title'))cur.setAttribute('title',saved);
    cur=null;
  }
  document.addEventListener('pointerover',e=>{
    if(e.buttons)return;
    const el=e.target.closest&&e.target.closest('[title]');
    if(cur&&(el===null||el===cur)&&cur.contains(e.target))return;
    leave();
    if(!el||el.tagName==='IFRAME'||!el.getAttribute('title'))return;
    cur=el;saved=el.getAttribute('title');el.removeAttribute('title');if(!el.getAttribute('aria-label')&&!el.textContent.trim())el.setAttribute('aria-label',saved);
    if(Date.now()-last<400)show();else timer=setTimeout(show,350);
  },true);
  document.addEventListener('pointerout',e=>{if(cur&&!cur.contains(e.relatedTarget))leave()},true);
  for(const ev of ['pointerdown','wheel','keydown','dragstart','scroll'])document.addEventListener(ev,()=>{if(cur)leave()},true);
})();

/* ---------- ícones de traço no lugar dos emojis (stickers não mudam: são conteúdo) ---------- */
(function(){
  const P={
    '🎙':'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/>',
    '🔁':'<path d="M17 2l4 4-4 4M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v1a4 4 0 0 1-4 4H3"/>',
    '🏛':'<path d="M3 9l9-6 9 6M5 9v9M9.5 9v9M14.5 9v9M19 9v9M3 21h18"/>',
    '🕳':'<path d="M3 20c0-9 4-15 9-15s9 6 9 15M8 20c0-4 2-7 4-7s4 3 4 7M2 20h20"/>',
    '📻':'<rect x="3" y="9" width="18" height="11" rx="2"/><path d="M6 9l11-5M7 13h4M7 16h4"/><circle cx="16" cy="14.5" r="2.5"/>',
    '🧱':'<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 12h18M12 5v7M8 12v7M16 12v7"/>',
    '✨':'<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 3v4M21 5h-4"/>',
    '🔊':'<path d="M4 10v4h4l5 4V6L8 10zM16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/>',
    '🤖':'<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 8V4M9 16h6M3 12v3M21 12v3"/><circle cx="9.5" cy="12.5" r="1"/><circle cx="14.5" cy="12.5" r="1"/>',
    '📢':'<path d="M4 10v4h3l9 5V5l-9 5zM19 9v6M8 14l1 6h3l-1-5"/>',
    '🖥':'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    '📷':'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7l2-3h4l2 3"/><circle cx="12" cy="13.5" r="3.5"/>',
    '🎵':'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    '🤫':'<path d="M4 10v4h4l5 4V6L8 10zM16 9l5 6M21 9l-5 6"/>',
    '📋':'<rect x="5" y="5" width="14" height="16" rx="2"/><path d="M9 5V3h6v2M9 11h6M9 15h6"/>',
    '📌':'<path d="M9 4h6l-1 6 3 4H7l3-4zM12 14v7"/>',
    '🔗':'<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>',
    '🔇':'<path d="M4 10v4h4l5 4V6L8 10zM16 9l5 6M21 9l-5 6"/>',
    '🗑':'<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/>',
    '📁':'<path d="M3 6h6l2 2h10v11H3z"/>',
    '🌐':'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    '🔍':'<circle cx="11" cy="11" r="6"/><path d="M16 16l5 5"/>'};
  const keys=Object.keys(P),rx=new RegExp('^\\s*('+keys.join('|')+')\\uFE0F?\\s*','u');
  const svg=k=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('class','zlic');s.innerHTML=P[k];return s};
  window.zlIcon=k=>svg(k);
  const st=document.createElement('style');
  st.textContent=`svg.zlic{width:1.15em;height:1.15em;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;vertical-align:-.2em;margin-right:6px;flex:none}svg.zlic:only-child{margin:0}.card .sw svg.zlic,.ri svg.zlic{width:26px;height:26px;margin:0}`;
  document.head.appendChild(st);
  const SKIP='.emo,.tklib,.tkpal,[data-tka],.tkrow,#lanes,#stage,#ruler,textarea,input,select,option,script,style,#zltip';
  function fix(n){
    const t=n.nodeValue,m=t&&rx.exec(t);if(!m)return;
    const el=n.parentElement;if(!el||el.closest(SKIP))return;
    n.nodeValue=t.slice(m[0].length);el.insertBefore(svg(m[1]),n);
  }
  function walk(root){
    if(root.nodeType===3){fix(root);return}
    if(root.nodeType!==1||root.closest('svg'))return;
    const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),L=[];while(w.nextNode())L.push(w.currentNode);L.forEach(fix);
  }
  walk(document.body);
  new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')fix(m.target);else m.addedNodes.forEach(walk)}}).observe(document.body,{childList:true,subtree:true,characterData:true});
})();

/* ---------- cor forte só no selecionado e no Exportar ---------- */
{const st=document.createElement('style');
const N='color-mix(in srgb,var(--tx) 11%,var(--panel2))';
st.textContent=`.itabs button.on,#ibody .itabs button.on,#ibody .tsub button.on,.seg button.on,.row .chips button.on,.tkrow button.on,.tkseg button.on,#zlLay button.on,#ibody .zfseg button.on,.cfg2 .seg button.on{background:${N}!important;color:var(--tx)!important;border-color:var(--line)!important}
#addTrk,#addTrk:hover{background:var(--panel2);border:1px solid var(--line);color:var(--tx)}#addTrk:hover{background:var(--panel3);filter:none}
input[type=range]{accent-color:color-mix(in srgb,var(--tx) 62%,var(--panel3))!important}
#tc b{color:var(--tx);font-weight:600}
#ibody .zfi i,#ibody .zfadd{background:${N};border-color:var(--line);color:var(--tx)}`;
document.head.appendChild(st);}

/* ---------- painel direito sem seleção: dados do projeto e atalhos ---------- */
{const st=document.createElement('style');
st.textContent=`.pjbox{border:1px solid var(--line);border-radius:10px;padding:9px 11px;background:var(--panel2);margin-bottom:10px}.pjbox h5{margin:0 0 6px;font-size:10px;text-transform:uppercase;letter-spacing:.08em;color:var(--mut)}.pjkv{display:flex;justify-content:space-between;gap:8px;padding:2px 0}.pjkv span{color:var(--mut)}.pjkv kbd{font:600 10.5px "Segoe UI";border:1px solid var(--line);border-radius:5px;padding:0 6px;background:var(--deeper);white-space:nowrap}`;
document.head.appendChild(st);
const tr=s=>window.I18N?I18N.tr(s):s;
function info(){
  const p=document.getElementById('ibody');if(!p||sel()||(typeof msel==='function'&&msel().size))return;
  const r=document.getElementById('selRatio');
  const kv=(a,b,k)=>`<div class="pjkv"><span>${a}</span>${k?`<kbd>${b}</kbd>`:`<b>${b}</b>`}</div>`;
  const keyOf=id=>{const x=ACT.find(v=>v[0]===id),k=x&&keysOf(x);return k&&k.length?k[0].replace('Space',tr('Espaço')):'—'};
  const d=Math.round(total()),dur=(d>=3600?Math.floor(d/3600)+':':'')+String(Math.floor(d/60)%60).padStart(2,'0')+':'+String(d%60).padStart(2,'0');
  p.innerHTML=`<div class="pjbox"><h5>${tr('Projeto')}</h5>${kv(tr('Proporção'),r&&r.selectedOptions[0]?r.selectedOptions[0].textContent:'—')}${kv(tr('Tamanho'),dimsFor(CFG.projQ||1080).join(' × '))}${kv(tr('Quadros por segundo'),FPS)}${kv(tr('Duração'),dur)}</div>
<div class="pjbox"><h5>${tr('Atalhos')}</h5>${kv(tr('Tocar ou pausar'),keyOf('play'),1)}${kv(tr('Dividir no cursor'),keyOf('split'),1)}${kv(tr('Duplicar clipe'),keyOf('dup'),1)}${kv(tr('Excluir'),keyOf('delete'),1)}${kv(tr('Buscar ações'),'Ctrl K',1)}</div><p class="sub">${tr('Clique em um clipe para editar.')}</p>`;
}
const head=document.querySelector('#ibody').previousElementSibling.querySelector('b');
const _ri=renderInsp;
renderInsp=function(){const r=_ri.apply(this,arguments);const none=!sel()&&!(typeof msel==='function'&&msel().size),h=none?'Detalhes do projeto':'Detalhes';if(head&&head.textContent!==tr(h))head.textContent=tr(h);info();return r};
let sig='';setInterval(()=>{if(sel())return;const s=total()+'|'+cv.width+'x'+cv.height;if(s!==sig){sig=s;info()}},800);
setTimeout(info,300);}

/* ---------- efeito de voz em cards, pan e medidor de som ---------- */
{const st=document.createElement('style');
st.textContent=`.afxg{display:grid;grid-template-columns:repeat(auto-fill,minmax(72px,1fr));gap:6px}.afxc{display:flex;flex-direction:column;align-items:center;gap:4px;padding:9px 3px 6px;border:1px solid var(--line);border-radius:9px;background:var(--panel2);color:var(--tx);cursor:pointer;position:relative}.afxc span{height:26px;display:grid;place-items:center}.afxc svg.zlic{width:24px;height:24px;margin:0}.afxc small{font-size:10.5px}.afxc.on{border-color:var(--ac);box-shadow:0 0 0 1px var(--ac);color:var(--ac)}.afxc.on::after{content:"✓";position:absolute;top:2px;right:6px;font-size:11px}
.panoff{opacity:.4;pointer-events:none}
#tcw{display:flex;align-items:center;gap:8px}#vu{width:21px;height:30px;flex:none;border-radius:3px;border:1px solid var(--line);cursor:pointer}#vu.clip2{border-color:#ff4757;box-shadow:0 0 0 1px #ff4757}
body.vert #tcw{grid-column:1/-1;justify-content:center}body.vert #tc{width:auto}`;
document.head.appendChild(st);}
document.getElementById('ibody').addEventListener('click',e=>{const b=e.target.closest('[data-afx]'),c=sel();if(!b||!c)return;snap();c.afx=b.dataset.afx;refresh()});
document.getElementById('ibody').addEventListener('change',e=>{if(e.target.matches('[data-k="s8"]'))setTimeout(renderInsp,0)});
document.getElementById('ibody').addEventListener('dblclick',e=>{const i=e.target.closest('[data-k="pan"]'),c=sel();if(!i||!c)return;snap();c.pan=0;refresh()});
(function(){
  const tc=document.getElementById('tc'),w=document.createElement('span');w.id='tcw';tc.parentElement.insertBefore(w,tc);w.appendChild(tc);
  const cv2=document.createElement('canvas');cv2.id='vu';cv2.width=21;cv2.height=30;cv2.title='Nível do som (esquerda e direita). Borda vermelha = som estourou; clique para limpar';w.appendChild(cv2);
  const g=cv2.getContext('2d');let an=null,buf=null;const lv=[0,0],pk=[0,0],pt=[0,0];
  cv2.onclick=()=>cv2.classList.remove('clip2');
  function hook(){
    if(an||!master)return;const s=actx.createChannelSplitter(2),up=actx.createGain();up.channelCount=2;up.channelCountMode='explicit';master.connect(up);up.connect(s);
    an=[0,1].map(i=>{const a=actx.createAnalyser();a.fftSize=1024;s.connect(a,i);return a});buf=new Float32Array(1024);
  }
  const grad=g.createLinearGradient(0,30,0,0);for(const[p,c]of[[0,'#2fd07a'],[.7,'#2fd07a'],[.7,'#f2c94c'],[.9,'#f2c94c'],[.9,'#ff4757'],[1,'#ff4757']])grad.addColorStop(p,c);
  let drawn=true;
  (function loop(now){
    requestAnimationFrame(loop);hook();
    let any=false;
    for(let i=0;i<2;i++){
      let m=0;if(an){an[i].getFloatTimeDomainData(buf);for(let k=0;k<buf.length;k++){const v=Math.abs(buf[k]);if(v>m)m=v}}
      if(m>=0.999)cv2.classList.add('clip2');
      const d=m>0.001?Math.max(0,1+20*Math.log10(m)/48):0;
      lv[i]=Math.max(d,lv[i]-0.03);if(d>=pk[i]){pk[i]=d;pt[i]=now}else if(now-pt[i]>900)pk[i]=Math.max(0,pk[i]-0.02);
      if(lv[i]>0||pk[i]>0)any=true;
    }
    if(!any&&!drawn)return;drawn=any;
    g.clearRect(0,0,21,30);
    for(let i=0;i<2;i++){const x=i*12;g.fillStyle='#00000066';g.fillRect(x,0,9,30);const h=Math.min(1,lv[i])*30;g.fillStyle=grad;g.fillRect(x,30-h,9,h);if(pk[i]>0){g.fillStyle='#fff';g.fillRect(x,Math.max(0,30-Math.min(1,pk[i])*30),9,1.5)}}
  })(0);
})();

/* ---------- ajustar recorte da IA com pincel ---------- */
(function(){
  const tr=s=>window.I18N?I18N.tr(s):s,$q=s=>document.querySelector(s),EW=960;
  /* ajuste guardado no clipe (PNG: preto = remover, branco = restaurar) */
  const cache=new Map();
  window.zlEditImg=c=>{const u=c.ai&&c.ai.edit;if(!u)return null;let i=cache.get(u);if(!i){i=new Image();i.onload=()=>draw(t);i.src=u;cache.set(u,i);if(cache.size>60)cache.delete(cache.keys().next().value)}return i.complete&&i.naturalWidth?i:null};
  const A={id:null,mode:1,size:30,show:true,hand:false,space:false,drag:null,last:null,cur:null};
  const clip=()=>A.id&&clips.find(k=>k.id===A.id);
  const st=document.createElement('style');
  st.textContent=`#adjL{position:absolute;inset:0;z-index:30;overflow:hidden;touch-action:none}#adjC{position:absolute;pointer-events:none}#stage:has(#adjL)>:not(#cv):not(#adjL){visibility:hidden!important}#adjR{position:absolute;border:2px solid #fff;border-radius:50%;box-shadow:0 0 0 1px #000a;pointer-events:none;transform:translate(-50%,-50%);display:none}
#adjZ{position:absolute;right:10px;bottom:10px;display:flex;gap:6px;align-items:center;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:5px}#adjZ button{padding:3px 9px}#adjZ b{min-width:46px;text-align:center}#adjZ button.on{background:var(--vio);border-color:var(--vio);color:#fff}
#adjH{position:absolute;left:10px;right:300px;bottom:10px;color:var(--mut);font-size:11px;pointer-events:none;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:5px 9px}
.adjc{display:flex;flex-direction:column;gap:10px}.adjc .two{display:grid;grid-template-columns:1fr 1fr;gap:8px}.adjc .tool{display:flex;flex-direction:column;align-items:center;gap:3px;padding:9px}.adjc .tool small{color:var(--mut);font-size:11px}.adjc .tool.on{border-color:var(--ac);background:color-mix(in srgb,var(--ac) 18%,transparent)}.adjc .d1,.adjc .d2{width:20px;height:20px;border-radius:50%;background:#ff3b4f}.adjc .d2{background:repeating-conic-gradient(#ccd 0 25%,#778 0 50%) 0/10px 10px}.adjc .row{display:flex;justify-content:space-between;align-items:center;margin:0}`;
  document.head.appendChild(st);
  let layer=null,red=null,ring=null;
  function open(c){
    if(!c.ai)return;if(playing)togglePlay();A.id=c.id;A.mode=1;A.show=true;A.hand=false;
    if(t<c.start||t>=c.start+c.dur)seek(c.start+0.01);
    layer=document.createElement('div');layer.id='adjL';
    layer.innerHTML=`<canvas id="adjC"></canvas><div id="adjR"></div><div id="adjH">${tr('Pinte no reprodutor. Roda: zoom · Espaço + arrastar move a vista · X troca de pincel · [ ] espessura · Ctrl+Z desfaz')}</div><div id="adjZ"><button data-z="o" title="${tr('Diminuir')}">−</button><b id="adjV">100%</b><button data-z="i" title="${tr('Aumentar')}">+</button><button data-z="m" id="adjM" title="${tr('Mover a vista (ou segure Espaço)')}">✋ ${tr('Mover')}</button><button data-z="f">${tr('Ajustar')}</button></div>`;
    $q('#stage').appendChild(layer);red=layer.querySelector('#adjC');ring=layer.querySelector('#adjR');
    layer.querySelector('#adjZ').onclick=e=>{const b=e.target.closest('[data-z]');if(!b)return;const z=b.dataset.z;if(z==='i')PV.zoom(PV.z*1.4);else if(z==='o')PV.zoom(Math.max(1,PV.z/1.4));else if(z==='f'){A.hand=false;PV.fit()}else A.hand=!A.hand;mark()};
    layer.onwheel=e=>{e.preventDefault();e.stopPropagation();PV.zoom(Math.max(1,PV.z*(e.deltaY<0?1.2:1/1.2)),e.clientX,e.clientY);if(PV.z===1)PV.fit();moveRing(e)};
    layer.onpointerdown=down;layer.onpointermove=move;layer.onpointerup=layer.onpointercancel=up;layer.onpointerleave=()=>ring.style.display='none';
    renderInsp();draw(t);loop();
  }
  function close(){if(!A.id)return;A.id=null;layer&&layer.remove();layer=null;PV.fit();renderInsp();draw(t)}
  const panning=()=>A.hand||A.space;
  /* canvas do programa → posição na mídia (0 a 1) */
  function toUV(e){
    const c=clip(),b=clipBox(c,t);if(!b)return null;const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*cv.width/r.width-b.x,y=(e.clientY-r.top)*cv.height/r.height-b.y,a=-b.r*Math.PI/180;
    let u=(x*Math.cos(a)-y*Math.sin(a))/b.w+.5,v=(x*Math.sin(a)+y*Math.cos(a))/b.h+.5;if(c.flip)u=1-u;if(c.flipV)v=1-v;return[u,v,b.w*r.width/cv.width];
  }
  function moveRing(e){
    if(!ring)return;const s=layer.getBoundingClientRect(),over=!e.target.closest('#adjZ');
    ring.style.display=over&&!panning()?'block':'none';ring.style.left=e.clientX-s.left+'px';ring.style.top=e.clientY-s.top+'px';ring.style.width=ring.style.height=A.size+'px';ring.style.borderColor=A.mode?'#ff3b4f':'#fff';
    layer.style.cursor=!over?'default':panning()?(A.drag?'grabbing':'grab'):'none';
  }
  function paint(a,b){
    const g=A.cur.g,w=A.cur.c.width,h=A.cur.c.height;g.strokeStyle=A.mode?'#000':'#fff';g.lineWidth=Math.max(1,A.size/a[2]*w);g.lineCap=g.lineJoin='round';
    g.beginPath();g.moveTo(a[0]*w,a[1]*h);g.lineTo(b[0]*w+.01,b[1]*h);g.stroke();
    const c=clip(),k='live'+c.id;cache.set(k,Object.assign(A.cur.c,{complete:true,naturalWidth:w}));c.ai=Object.assign({},c.ai,{edit:k});draw(t);
  }
  function canvasFor(c){
    const m=media.get(c.media),w=EW,h=Math.max(2,Math.round(EW*((m&&m.vh)||9)/((m&&m.vw)||16))),cn=document.createElement('canvas');cn.width=w;cn.height=h;const g=cn.getContext('2d');
    const old=window.zlEditImg(c);if(old)g.drawImage(old,0,0,w,h);return{c:cn,g};
  }
  function down(e){
    if(e.target.closest('#adjZ'))return;e.preventDefault();e.stopPropagation();layer.setPointerCapture(e.pointerId);
    if(e.button===1||(e.button===0&&panning())){A.drag=[e.clientX,e.clientY];moveRing(e);return}
    if(e.button)return;const p=toUV(e),c=clip();if(!p||!c)return;snap();A.cur=canvasFor(c);A.last=p;paint(p,p);
  }
  function move(e){
    e.stopPropagation();
    if(A.drag){PV.pan(e.clientX-A.drag[0],e.clientY-A.drag[1]);A.drag=[e.clientX,e.clientY]}
    else if(A.cur){const p=toUV(e);if(p){paint(A.last,p);A.last=p}}
    moveRing(e);
  }
  function up(e){
    e.stopPropagation();A.drag=null;if(!A.cur)return;const c=clip(),u=A.cur.c.toDataURL('image/png'),done=A.cur.c;A.cur=null;
    const i=new Image();cache.delete('live'+c.id);cache.set(u,done);c.ai=Object.assign({},c.ai,{edit:u});refresh();
  }
  /* vermelho sobre o que está removido */
  const tmp=document.createElement('canvas');
  function loop(){
    if(!A.id)return;requestAnimationFrame(loop);const c=clip(),o=c&&ckCache.get(c.id);
    if(!c||selId!==c.id||!c.aiOn||!c.ai){close();return}
    const r=cv.getBoundingClientRect(),s=layer.getBoundingClientRect();
    Object.assign(red.style,{left:r.left-s.left+'px',top:r.top-s.top+'px',width:r.width+'px',height:r.height+'px'});
    if(red.width!==cv.width||red.height!==cv.height){red.width=cv.width;red.height=cv.height}
    const g=red.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,red.width,red.height);
    layer.querySelector('#adjV').textContent=Math.round(PV.z*100)+'%';
    const b=clipBox(c,t);if(!A.show||!o||!o.md||!b)return;
    if(o.mdSeen!==o.md){o.mdSeen=o.md;tmp.width=o.mdw;tmp.height=o.mdh;const tg=tmp.getContext('2d'),im=tg.createImageData(o.mdw,o.mdh),d=im.data,m=o.md;for(let i=0;i<d.length;i+=4){d[i]=255;d[i+3]=(255-m[i])*.5}tg.putImageData(im,0,0)}
    g.translate(b.x,b.y);g.rotate(b.r*Math.PI/180);g.scale(c.flip?-1:1,c.flipV?-1:1);g.drawImage(tmp,-b.w/2,-b.h/2,b.w,b.h);
  }
  const mark=()=>{const m=$q('#adjM');m&&m.classList.toggle('on',A.hand);document.querySelectorAll('.adjc .tool').forEach(b=>b.classList.toggle('on',!A.hand&&+b.dataset.mode===A.mode))};
  const _ri=renderInsp;
  renderInsp=function(){
    const r=_ri.apply(this,arguments),c=sel(),p=document.getElementById('ibody');
    if(!A.id||!c||c.id!==A.id)return r;
    const adj=p.querySelector('[data-ai="adj"]');if(!adj)return r;
    const box=document.createElement('div');box.className='adjc';
    box.innerHTML=`<div class="sec">${tr('Ajustar recorte')}</div><label class="row"><span>${tr('Mostrar área removida')}</span><input type="checkbox" data-adj="show" ${A.show?'checked':''}></label>
<div class="two"><button type="button" class="tool" data-mode="1"><i class="d1"></i>${tr('Remover')}<small>${tr('pinta de vermelho')}</small></button><button type="button" class="tool" data-mode="0"><i class="d2"></i>${tr('Restaurar')}<small>${tr('apaga o vermelho')}</small></button></div>
<label class="row"><span>${tr('Espessura do pincel')}</span><b data-adj="szv">${A.size} px</b></label><input type="range" data-adj="size" min="6" max="90" value="${A.size}">
<div class="two"><button type="button" data-adj="undo">↶ ${tr('Desfazer')}</button><button type="button" data-adj="redo">↷ ${tr('Refazer')}</button></div>
<button type="button" data-adj="clear">${tr('Limpar tudo (pintar do zero)')}</button><button type="button" data-adj="auto">${tr('Voltar ao recorte automático')}</button>
<button type="button" class="pri" data-adj="done">${tr('Concluir')}</button>`;
    adj.closest('.f').after(box);adj.style.display='none';
    box.addEventListener('click',e=>{
      const m=e.target.closest('[data-mode]');if(m){A.mode=+m.dataset.mode;A.hand=false;mark();return}
      const b=e.target.closest('button[data-adj]');if(!b)return;const a=b.dataset.adj,k=sel();
      if(a==='undo')undo();else if(a==='redo')redoF();else if(a==='done')close();
      else{snap();k.ai=Object.assign({},k.ai,{edit:'',manual:a==='clear'});refresh()}
    });
    box.addEventListener('input',e=>{e.stopPropagation();const i=e.target.dataset.adj;if(i==='size'){A.size=+e.target.value;box.querySelector('[data-adj="szv"]').textContent=A.size+' px'}else if(i==='show')A.show=e.target.checked});
    box.addEventListener('change',e=>e.stopPropagation());
    mark();return r;
  };
  document.getElementById('ibody').addEventListener('click',e=>{if(e.target.closest('[data-ai="adj"]')&&sel())open(sel())});
  addEventListener('keydown',e=>{
    if(!A.id||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)&&e.target.type!=='range'&&e.target.type!=='checkbox')return;const k=e.key.toLowerCase();
    if(e.code==='Space')A.space=true;else if(k==='x'){A.mode=1-A.mode;A.hand=false;mark()}else if(k==='['||k===']'){A.size=Math.max(6,Math.min(90,A.size+(k===']'?6:-6)));renderInsp()}else if(k==='escape')close();else return;
    e.preventDefault();e.stopImmediatePropagation();
  },true);
  addEventListener('keyup',e=>{if(e.code==='Space'&&A.id){A.space=false;e.preventDefault();e.stopImmediatePropagation()}},true);
  window.zlAdj={open,close,state:A};
})();
