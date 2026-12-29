/* =================== molduras de webcam e gravação de tela, webcam e voz =================== */
'use strict';
/* id, nome, proporção (l/a), canto padrão, borda padrão, tipo */
const CAMS=[['circ','Círculo',1,50,8,'cor'],['quad','Quadrado',1,14,8,'cor'],['ret','Retângulo',16/9,8,6,'cor'],
  ['grad','Anel degradê',1,50,14,'grad'],['neon','Neon',16/9,10,6,'neon'],['duplo','Borda dupla',1,50,8,'duplo'],
  ['caps','Cápsula',.68,50,8,'grad'],['hexa','Hexágono',1,0,10,'cor'],['gota','Gota',1,50,10,'grad'],
  ['janela','Janela',4/3,6,4,'janela'],['polar','Polaroide',1,3,0,'polar'],['vivo','Ao vivo',16/9,10,5,'vivo'],
  ['canto','Cantoneiras',16/9,0,9,'canto'],['desl','Fundo deslocado',4/3,12,0,'desl'],['limpa','Sem borda',16/9,0,0,'cor']];
const camDef=id=>id==='user'?['user','Minha moldura',1,0,0,'user']:CAMS.find(a=>a[0]===id)||CAMS[0];
const camNew=(m='circ')=>{const d=camDef(m);return{m,sz:26,rd:d[3],bw:d[4],zm:100,mi:false,c1:'#7c5ce0',c2:'#2fd4c4',sh:true,ds:6,dd:'br',nw:30,nh:30,nm:'',nf:'Segoe UI',ns:30,nb:true,ni:false,nu:false,nk:'pill',np:45,nc:'#ffffff',ng:'#7c5ce0',ngt:false,nl:'base'}};

/* largura e altura da moldura (k = escala do clipe) */
function camSize(o,k,CW,CH){const r=o.m==='user'?o.fr||1:camDef(o.m)[2];let w=o.sz/100*CW*k,h=w/r;if(h>CH*.8*k){h=CH*.8*k;w=h*r}return[w,h]}
function camPath(g,id,x,y,w,h,rd){
  g.beginPath();
  if(id==='hexa'){for(let i=0;i<6;i++){const a=i*Math.PI/3;g[i?'lineTo':'moveTo'](x+w/2+Math.cos(a)*w/2,y+h/2+Math.sin(a)*h/2)}g.closePath();return}
  const r=rd/100*Math.min(w,h);
  if(id==='gota')g.roundRect(x,y,w,h,[r,r,Math.min(r,w*.07),r]);else g.roundRect(x,y,w,h,r);
}
/* molduras enviadas: o PNG fica na pasta de dados do programa; o clipe guarda o caminho, a proporção (fr) e o miolo transparente (fh) */
const FIMG=new Map();
function camImg(path){
  let f=FIMG.get(path);
  if(!f){
    f={img:null};FIMG.set(path,f);
    f.ready=(async()=>{
      const r=await hc({type:'reg-media',paths:[path]}),a=r.files&&r.files[0];if(!a)return;
      const i=new Image();i.crossOrigin='anonymous';i.src=`https://media.local/${a.id}/${encodeURIComponent(a.name)}`;await i.decode();f.img=i;try{draw(t)}catch(_){}
    })().catch(()=>{});
  }
  return f.img;
}
const camReady=o=>{if(o.m!=='user'||!o.fp)return Promise.resolve();camImg(o.fp);return FIMG.get(o.fp).ready};
/* recorte da imagem: a forma da moldura, ou o miolo transparente do PNG enviado */
function camPathO(g,o,x,y,w,h){
  if(o.m==='user'){const [a,b,c,d]=o.fh||[0,0,1,1];g.beginPath();g.rect(x+a*w,y+b*h,c*w,d*h);return}
  camPath(g,o.m,x,y,w,h,o.rd);
}
/* área que a imagem da câmera precisa cobrir, sempre centrada no clipe (igual na prévia e na exportação) */
function camFit(o,w,h){
  if(o.m!=='user')return[w,h];const [a,b,c,d]=o.fh||[0,0,1,1];
  return[2*Math.max(Math.abs(a-.5),Math.abs(a+c-.5))*w,2*Math.max(Math.abs(b-.5),Math.abs(b+d-.5))*h];
}
/* miolo transparente a partir do centro do PNG */
function camHole(bm){
  const s=Math.min(1,256/Math.max(bm.width,bm.height)),w=Math.max(1,Math.round(bm.width*s)),h=Math.max(1,Math.round(bm.height*s));
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(bm,0,0,w,h);
  const a=x.getImageData(0,0,w,h).data,seen=new Uint8Array(w*h),st=[(h>>1)*w+(w>>1)];let x0=w,y0=h,x1=0,y1=0,n=0;
  while(st.length){const i=st.pop();if(seen[i]||a[i*4+3]>127)continue;seen[i]=1;n++;const px=i%w,py=(i/w)|0;x0=Math.min(x0,px);x1=Math.max(x1,px);y0=Math.min(y0,py);y1=Math.max(y1,py);if(px)st.push(i-1);if(px<w-1)st.push(i+1);if(py)st.push(i-w);if(py<h-1)st.push(i+w)}
  return{hole:n?[x0/w,y0/h,(x1-x0+1)/w,(y1-y0+1)/h]:[0,0,1,1],solid:!n,thumb:c.toDataURL('image/png')};
}
async function camAddFrame(f){
  if(!HOST){toast(I18N.tr('Disponível no aplicativo instalado.'));return null}
  let bm;try{bm=await createImageBitmap(f)}catch(e){toast(I18N.tr('Não foi possível ler essa imagem.'));return null}
  const bytes=new Uint8Array(await f.arrayBuffer());let s='';for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode.apply(null,bytes.subarray(i,i+8192));
  const id='fr'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),r=await hostCall({type:'save-temp',id,folder:'mystickers',name:f.name,data:btoa(s)},id);
  if(!r||!r.path){toast(I18N.tr('Não foi possível salvar a moldura'));return null}
  const h=camHole(bm),it={id,n:f.name.replace(/\.[^.]+$/,'').slice(0,18),fp:r.path,fr:bm.width/bm.height,fh:h.hole,th:h.thumb};
  CFG.frames=CFG.frames||[];CFG.frames.push(it);saveCfg();
  if(h.solid)toast(I18N.tr('Essa imagem não tem o meio transparente, então ela cobre a câmera.'));
  return it;
}
const camUse=(o,it)=>Object.assign(o,{m:'user',fp:it.fp,fr:it.fr,fh:it.fh});
function camPick(done){
  const i=document.createElement('input');i.type='file';i.accept='image/png,image/webp';
  i.onchange=async()=>{const f=i.files[0];if(!f)return;const it=await camAddFrame(f);if(it)done(it)};i.click();
}
function camDelFrame(id,o){
  const L=CFG.frames||[],i=L.findIndex(x=>x.id===id);if(i<0)return;const it=L.splice(i,1)[0];saveCfg();
  if(o&&o.m==='user'&&o.fp===it.fp)Object.assign(o,{m:'circ',rd:50,bw:8});
}
function camMineHtml(o){
  const T=s=>I18N.tr(s),L=CFG.frames||[];
  return (L.length?`<div class="camgrid">${L.map(it=>`<button type="button" data-fr="${it.id}" class="minha ${o.m==='user'&&o.fp===it.fp?'on':''}" title="${esc(it.n)}"><i data-frdel="${it.id}" title="${T('Excluir')}">✕</i><img src="${it.th}" alt=""><span>${esc(it.n)}</span></button>`).join('')}</div>`:'')+
    `<button type="button" data-fradd="1" style="width:100%">＋ ${T('Adicionar minha moldura')}</button><div class="hint" style="margin-top:6px">${T('PNG com o meio transparente. Ideal: 512 a 1024 px. A câmera aparece no espaço transparente.')}</div>`;
}
/* o que fica atrás da imagem: fundo deslocado, cartão da polaroide e sombra */
function camUnder(g,o,w,h){
  const d=camDef(o.m),tp=d[5],x=-w/2,y=-h/2;
  if(tp==='user')return;
  g.save();g.filter='none';
  if(tp==='desl'){const [dx,dy]={br:[1,1],bl:[-1,1],tr:[1,-1],tl:[-1,-1]}[o.dd||'br'];g.fillStyle=o.c1;camPath(g,o.m,x+dx*w*o.ds/100,y+dy*w*o.ds/100,w,h,o.rd);g.fill()}
  if(tp==='polar'){if(o.sh){g.shadowColor='#000a';g.shadowBlur=w*.08;g.shadowOffsetY=w*.03}g.fillStyle='#f4f1ea';g.fillRect(x-w*.05,y-w*.05,w*1.1,h+w*.24)}
  else if(o.sh){g.shadowColor='#000b';g.shadowBlur=w*.09;g.shadowOffsetY=w*.035;g.fillStyle='#000';camPath(g,o.m,x,y,w,h,o.rd);g.fill()}
  g.restore();
}
/* bordas, barra de janela, selo "ao vivo" e nome */
function camOver(g,o,w,h,CH){
  const tp=camDef(o.m)[5],x=-w/2,y=-h/2,bw=o.bw*w/400;
  g.save();g.filter='none';g.lineJoin='round';
  const gr=g.createLinearGradient(x,y,x+w,y+h);gr.addColorStop(0,o.c1);gr.addColorStop(1,o.c2);
  const line=(s,lw,off=0)=>{if(!lw)return;g.strokeStyle=s;g.lineWidth=lw;camPath(g,o.m,x-off,y-off,w+off*2,h+off*2,o.rd);g.stroke()};
  if(tp==='user'){const im=camImg(o.fp);if(im)g.drawImage(im,x,y,w,h)}
  else if(tp==='cor')line(o.c1,bw);
  else if(tp==='grad')line(gr,bw);
  else if(tp==='neon'){g.shadowColor=o.c2;g.shadowBlur=w*.085;line(o.c2,bw);line(o.c2,bw);g.shadowBlur=0;line('#fff',bw*.35)}
  else if(tp==='duplo'){line(o.c1,bw);line(o.c2,bw*.6,bw*1.6)}
  else if(tp==='canto'&&bw){g.strokeStyle=o.c1;g.lineWidth=bw;g.lineCap='round';const k=w*.14,e=bw;
    for(const [px,py,dx,dy] of [[x-e,y-e,1,1],[x+w+e,y-e,-1,1],[x-e,y+h+e,1,-1],[x+w+e,y+h+e,-1,-1]]){g.beginPath();g.moveTo(px+dx*k,py);g.lineTo(px,py);g.lineTo(px,py+dy*k);g.stroke()}}
  else if(tp==='janela'){const bar=w*.085,r=o.rd/100*h;g.fillStyle=o.c1;g.beginPath();g.roundRect(x,y-bar,w,bar,[r,r,0,0]);g.fill();
    ['#ff5f57','#febc2e','#28c840'].forEach((c,i)=>{g.fillStyle=c;g.beginPath();g.arc(x+bar*.6+i*bar*.55,y-bar/2,bar*.17,0,7);g.fill()});
    if(bw){g.strokeStyle=o.c1;g.lineWidth=bw;g.strokeRect(x,y,w,h)}}
  else if(tp==='vivo'){line(o.c1,bw);const f=w*.055;g.fillStyle='#e50914';g.beginPath();g.roundRect(x+f*.7,y+f*.7,f*5,f*1.6,f*.4);g.fill();
    g.fillStyle='#fff';g.beginPath();g.arc(x+f*1.5,y+f*1.5,f*.3,0,7);g.fill();
    g.font=`800 ${f}px "Segoe UI"`;g.textAlign='left';g.textBaseline='middle';g.fillText(I18N.tr('AO VIVO'),x+f*2.1,y+f*1.55)}
  g.restore();
  if(o.nm)camName(g,o,w,h,CH);
}
/* o fundo é medido pelo texto: cresce e encolhe junto com o nome */
function camName(g,o,w,h,CH){
  const tp=camDef(o.m)[5],x=-w/2,y=-h/2,f=o.ns*CH/720,txt=o.nu?o.nm.toUpperCase():o.nm;
  g.save();g.filter='none';g.font=`${o.ni?'italic ':''}${o.nb?800:400} ${f}px "${o.nf}","Segoe UI Emoji"`;g.textAlign='center';g.textBaseline='middle';
  if(tp==='polar'){g.fillStyle='#2b2b35';g.fillText(txt,0,y+h+w*.095,w);g.restore();return}
  /* largura e altura do fundo separadas; projetos antigos só tinham a folga (np) */
  const old=f*(.15+o.np/100*1.2),bw=g.measureText(txt).width+(o.nw==null?old*2:f*o.nw/50),bh=o.nh==null?f*1.2+old*.6:f*(1+o.nh/50);
  const cy=o.nl==='fora'?y+h+bh/2+f*.35:o.nl==='cima'?y-bh/2-f*.35:y+h-bh*.2;
  if(!o.ngt&&o.nk!=='none'){g.fillStyle=o.ng;
    if(o.nk==='line')g.fillRect(-bw/2,cy+bh/2-f*.14,bw,f*.14);
    else{g.beginPath();g.roundRect(-bw/2,cy-bh/2,bw,bh,o.nk==='pill'?bh/2:o.nk==='soft'?bh*.22:0);g.fill()}}
  if(o.ngt||o.nk==='none'||o.nk==='line'){g.shadowColor='#000c';g.shadowBlur=f*.25}
  g.fillStyle=o.nc;g.fillText(txt,0,cy);g.restore();
}
/* prévia: desenha o clipe já com a moldura (o contexto está centrado no clipe) */
function camDraw(g,c,src,vw,vh,Sc,tt){
  const o=c.cam,[w,h]=camSize(o,Sc/100,W,H),[fw,fh]=camFit(o,w,h),s=Math.max(fw/vw,fh/vh)*o.zm/100,filter=g.filter;
  camUnder(g,o,w,h);
  g.save();camPathO(g,o,-w/2,-h/2,w,h);g.clip();g.filter=filter;if(o.mi)g.scale(-1,1);g.drawImage(src,-vw*s/2,-vh*s/2,vw*s,vh*s);g.restore();
  camOver(g,o,w,h,H);
}
/* exportação: a imagem sai cortada por uma máscara; o fundo e o enfeite vão como imagens por baixo e por cima */
function camSpec(spec,c,base,vw,vh,W2,H2,anim){
  const o=c.cam,k=anim?1:c.sc/100,[w,h]=camSize(o,k,W2,H2),[fw,fh]=camFit(o,w,h),s=Math.max(fw/vw,fh/vh)*o.zm/100,tw=ev2(vw*s),th=ev2(vh*s);
  const m=document.createElement('canvas');m.width=tw;m.height=th;const q=m.getContext('2d');q.translate(tw/2,th/2);camPathO(q,o,-w/2,-h/2,w,h);q.fillStyle='#fff';q.fill();
  Object.assign(base,{tw,th,mask:m.toDataURL('image/png').split(',')[1],maskSeq:null,flip:!!o.mi,vg:0});delete base.bd;delete base.bdc;
  const layer=fn=>{
    const nameW=o.nm?(o.nm.length+(o.nw||0)/50)*o.ns*H2/720:0,cw=Math.min(8192,ev2(Math.max(w*1.8,nameW*1.4)+80)),ch=Math.min(8192,ev2(h*1.8+(o.nm?o.ns*H2/720*5:0)+80));
    const cn=document.createElement('canvas');cn.width=cw;cn.height=ch;const g=cn.getContext('2d');g.translate(cw/2,ch/2);fn(g);
    const it={k:'overlay',png:cn.toDataURL('image/png').split(',')[1]};
    for(const key of ['extH','extT','start','dur','fi','fo','op','tin','tind','tout','toutd','x','y','kx','ky','ks','kr','ko','ksm'])if(base[key]!==undefined)it[key]=base[key];
    return it;
  };
  const i=spec.items.indexOf(base);
  spec.items.splice(i+1,0,layer(g=>camOver(g,o,w,h,H2)));
  spec.items.splice(i,0,layer(g=>camUnder(g,o,w,h)));
}

/* ---- painel Detalhes: moldura da câmera ---- */
const CAM_FONTS=['Segoe UI','Arial','Arial Black','Impact','Georgia','Verdana','Trebuchet MS','Consolas','Comic Sans MS','Segoe Script'];
function camPanel(c){
  const T=s=>I18N.tr(s),o=c.cam;
  if(!o)return `<div class="sec">${T('Moldura de câmera')}</div><div class="f"><button type="button" data-camadd="1" style="width:100%">＋ ${T('Colocar moldura neste vídeo')}</button></div>`;
  const tp=camDef(o.m)[5];
  const rng=(k,l,mn,mx,v,u,dis)=>`<div class="f"><label>${T(l)}<span>${v}${u}</span></label><input type="range" data-cam="${k}" data-u="${u}" min="${mn}" max="${mx}" step="1" value="${v}" ${dis?'disabled':''}></div>`;
  const chk=(k,l)=>`<div class="f"><label><span>${T(l)}</span><input type="checkbox" data-cam="${k}" ${o[k]?'checked':''}></label></div>`;
  const col=(k,l)=>`<div class="f"><label>${T(l)}</label><input type="color" data-cam="${k}" value="${o[k]}"></div>`;
  const sel=(k,l,arr)=>`<div class="f"><label>${T(l)}</label><select data-cam="${k}">${arr.map(([v,n])=>`<option value="${v}" ${o[k]===v?'selected':''}>${T(n)}</option>`).join('')}</select></div>`;
  return `<div class="sec">${T('Moldura de câmera')}</div><div class="camgrid">${CAMS.map(d=>`<button type="button" data-camm="${d[0]}" class="${o.m===d[0]?'on':''}" title="${T(d[1])}"><canvas width="100" height="76" data-camth="${d[0]}"></canvas><span>${T(d[1])}</span></button>`).join('')}</div>`+
    `<div class="sec">${T('Minhas molduras')}</div><div class="f">${camMineHtml(o)}</div>`+
    rng('sz','Tamanho',5,60,o.sz,'%')+rng('rd','Cantos arredondados',0,50,o.rd,'%',o.m==='hexa')+rng('bw','Espessura da borda',0,24,o.bw,'')+
    (tp==='desl'?rng('ds','Quanto desloca',0,20,o.ds,'%')+`<div class="f"><label>${T('Para qual lado')}</label><div class="tkseg">${[['tl','↖'],['tr','↗'],['bl','↙'],['br','↘']].map(([k,s])=>`<button type="button" data-camdd="${k}" class="${(o.dd||'br')===k?'on':''}">${s}</button>`).join('')}</div></div>`:'')+rng('zm','Zoom na imagem',100,200,o.zm,'%')+
    `<div class="frow">${col('c1','Cor 1')}${col('c2','Cor 2')}</div>`+chk('sh','Sombra')+chk('mi','Espelhar')+
    `<div class="f"><label>${T('Posição')}</label><div class="tkseg">${[['tl','↖'],['tr','↗'],['bl','↙'],['br','↘']].map(([k,s])=>`<button type="button" data-campos="${k}">${s}</button>`).join('')}</div><div class="hint">${T('Ou arraste no reprodutor.')}</div></div>`+
    `<div class="sec">${T('Nome (opcional)')}</div><div class="f"><input type="text" data-cam="nm" value="${esc(o.nm)}" placeholder="${T('Seu nome')}" style="width:100%"></div>`+
    (o.nm?sel('nf','Fonte',CAM_FONTS.map(f=>[f,f]))+rng('ns','Tamanho do nome',10,90,o.ns,'')+
      `<div class="f"><div class="tkseg"><button type="button" data-camt="nb" class="${o.nb?'on':''}"><b>N</b></button><button type="button" data-camt="ni" class="${o.ni?'on':''}"><i>I</i></button><button type="button" data-camt="nu" class="${o.nu?'on':''}">AA</button></div></div>`+
      (tp==='polar'?'':sel('nk','Fundo do nome',[['pill','Pílula'],['soft','Arredondado'],['rect','Reto'],['line','Sublinhado'],['none','Sem fundo']])+rng('nw','Largura do fundo',0,100,o.nw==null?30:o.nw,'%')+rng('nh','Altura do fundo',0,100,o.nh==null?30:o.nh,'%')+
        `<div class="frow">${col('nc','Cor do texto')}${col('ng','Cor do fundo')}</div>`+chk('ngt','Fundo transparente')+sel('nl','Onde fica',[['base','Sobre a borda'],['fora','Abaixo'],['cima','Acima']])):'')+
    `<div class="f"><button type="button" data-camdel="1" style="width:100%">${T('Tirar a moldura')}</button></div>`;
}
function camThumbs(p){
  for(const cv0 of p.querySelectorAll('canvas[data-camth]')){
    const g=cv0.getContext('2d',{willReadFrequently:true}),d=camDef(cv0.dataset.camth),o=Object.assign(camNew(d[0]),{bw:d[4]*1.3,sh:false}),r=d[2];
    let w=66,h=w/r;if(h>52){h=52;w=h*r}
    g.clearRect(0,0,100,76);g.save();g.translate(50,38+(d[5]==='janela'?3:d[5]==='polar'?-6:0));
    camUnder(g,o,w,h);g.save();camPath(g,o.m,-w/2,-h/2,w,h,o.rd);g.clip();
    g.fillStyle='#41536f';g.fillRect(-w/2,-h/2,w,h);const u=Math.min(w,h);g.fillStyle='#2f8f86';g.beginPath();g.ellipse(0,h/2,u*.42,u*.3,0,Math.PI,0);g.fill();g.fillStyle='#d9a179';g.beginPath();g.ellipse(0,-u*.04,u*.17,u*.2,0,0,7);g.fill();g.restore();
    camOver(g,o,w,h,720);g.restore();
  }
}
function camCorner(c,k){
  const [w,h]=camSize(c.cam,c.sc/100,W,H),x=50-w/2/W*100-3,y=50-h/2/H*100-5;
  c.px=+(k[1]==='l'?-x:x).toFixed(1);c.py=+(k[0]==='t'?-y:y).toFixed(1);
  if(c.kf){delete c.kf.px;delete c.kf.py}
}
{
  const st=document.createElement('style');
  st.textContent=`.camgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(78px,1fr));gap:6px;margin-bottom:10px}.camgrid button{padding:3px;display:block;font-size:10px}.camgrid canvas{width:100%;height:auto;display:block}
.camgrid span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.camgrid img{width:100%;aspect-ratio:100/76;object-fit:contain;display:block}.camgrid .minha{position:relative}.camgrid .minha i{position:absolute;top:2px;right:2px;width:17px;height:17px;border-radius:50%;background:#000c;color:#fff;font-style:normal;font-size:10px;line-height:17px;z-index:1}.camgrid .minha i:hover{background:#e5384b}.camgrid button.on{border-color:var(--ac);box-shadow:0 0 0 1px var(--ac) inset}
#recPill{position:fixed;left:50%;top:54px;transform:translateX(-50%);z-index:200;display:flex;gap:10px;align-items:center;background:var(--panel);border:1px solid #E5384B;border-radius:30px;padding:7px 14px;box-shadow:0 8px 30px #000a}
#recPill i{width:10px;height:10px;border-radius:50%;background:#E5384B;animation:recb 1s infinite}@keyframes recb{50%{opacity:.25}}
#recCount{position:fixed;inset:0;z-index:250;display:grid;place-items:center;background:#000a;color:#fff;font:800 120px "Segoe UI"}
.rtiles{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px}.rtile{display:flex;flex-direction:column;align-items:center;gap:4px;padding:14px 6px;text-align:center}
.rtile b{font-size:13px}.rtile small{color:var(--mut);font-size:11px}.rtile.on{border-color:var(--ac);background:color-mix(in srgb,var(--ac) 18%,var(--panel2))}.rtile .ri{font-size:24px}
#bRec i{display:inline-block;width:9px;height:9px;border-radius:50%;background:#E5384B;margin-right:5px}`;
  document.head.appendChild(st);
  const _ri=renderInsp;
  renderInsp=function(){
    const r=_ri.apply(this,arguments);
    const p=document.getElementById('ibody'),c=sel();
    if(!p||!c||c.type!=='video'||c.comp||(typeof SELJ!=='undefined'&&SELJ))return r;
    const tab=p.querySelector('[data-it="v"]');if(tab&&!tab.classList.contains('on'))return r;
    const box=document.createElement('div');box.id='camBox';box.innerHTML=camPanel(c);p.appendChild(box);camThumbs(box);
    return r;
  };
  const ib=document.getElementById('ibody'),cur=()=>{const c=sel();return c&&c.type==='video'?c:null};
  const redo=()=>{if(typeof markDirty==='function')markDirty();try{draw(t)}catch(_){}};
  const repaint=()=>{const y=ib.scrollTop;renderInsp();ib.scrollTop=y};
  ib.addEventListener('focusin',e=>{if(e.target.dataset&&e.target.dataset.cam!==undefined)snap()});
  ib.addEventListener('input',e=>{
    const k=e.target.dataset&&e.target.dataset.cam,c=cur();if(!k||!c||!c.cam)return;
    const had=!!c.cam.nm;
    c.cam[k]=e.target.type==='checkbox'?e.target.checked:e.target.type==='range'?+e.target.value:e.target.value;
    const sp=e.target.parentNode.querySelector('label span');if(sp&&e.target.type==='range')sp.textContent=e.target.value+(e.target.dataset.u||'');
    redo();
    if(k==='nm'&&had!==!!c.cam.nm){repaint();const i=ib.querySelector('[data-cam="nm"]');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}}
  });
  ib.addEventListener('click',e=>{
    const c=cur(),b=e.target.closest('button');if(!c||!b)return;const d=b.dataset;
    if(d.camadd){snap();c.cam=camNew();camCorner(c,'br');repaint();redo()}
    else if(!c.cam)return;
    else if(e.target.dataset.frdel){camDelFrame(e.target.dataset.frdel,c.cam);repaint();redo()}
    else if(d.fradd)camPick(it=>{snap();camUse(c.cam,it);repaint();redo()});
    else if(d.fr){const it=(CFG.frames||[]).find(x=>x.id===d.fr);if(it){snap();camUse(c.cam,it);repaint();redo()}}
    else if(d.camdd){snap();c.cam.dd=d.camdd;repaint();redo()}
    else if(d.camdel){snap();delete c.cam;c.px=0;c.py=0;repaint();redo()}
    else if(d.camm){snap();const def=camDef(d.camm);Object.assign(c.cam,{m:d.camm,rd:def[3],bw:def[4]});repaint();redo()}
    else if(d.camt){snap();c.cam[d.camt]=!c.cam[d.camt];repaint();redo()}
    else if(d.campos){snap();camCorner(c,d.campos);redo()}
  });
}

/* ---- gravação ---- */
let REC=null;
const recMime=audio=>(audio?['audio/webm;codecs=opus','audio/webm']:['video/webm;codecs=h264,opus','video/webm;codecs=h264','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm']).find(m=>MediaRecorder.isTypeSupported(m))||'';
const recB64=async blob=>{const b=new Uint8Array(await blob.arrayBuffer());let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode.apply(null,b.subarray(i,i+8192));return btoa(s)};
const recStamp=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}h${p(d.getMinutes())}`};

/* ---- gravar dentro da tela principal: prévia no reprodutor, duas abas à direita e a linha do tempo real enchendo ---- */
const RS={el:null};
const recStopStream=k=>{const s=RS.st&&RS.st[k];if(s){s.getTracks().forEach(x=>x.stop());RS.st[k]=null;RS.v[k].srcObject=null}};
const REC_HANDLES=[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]];
async function recModalOpen(){
  if(RS.el)return;
  if(REC){toast(I18N.tr('Já existe uma gravação em andamento.'));return}
  if(!HOST){toast(I18N.tr('Disponível no aplicativo instalado.'));return}
  if(playing)stop();endSrc();ensureAudio();
  /* "minimizar" passou a vir desligado: a linha do tempo agora mostra a gravação */
  if(CFG.rec&&!CFG.recV2)CFG.rec.min=false;CFG.recV2=1;
  const T=s=>I18N.tr(s),o=Object.assign({scr:true,cam:false,mic:true,sys:true,count:true,min:false},CFG.rec||{});
  const clip={cam:Object.assign(camNew(),CFG.recCam||{}),px:0,py:0,sc:100};
  camCorner(clip,CFG.recPos||'br');if(CFG.recXY){clip.px=CFG.recXY[0];clip.py=CFG.recXY[1]}
  const side=document.createElement('div');side.id='recSide';
  const sw=(id,l,v)=>`<label class="rrow">${T(l)}<input type="checkbox" class="rsw" id="${id}" ${v?'checked':''}></label>`;
  const rng=(k,l,mn,mx)=>`<div class="rrow">${T(l)}<b data-v="${k}"></b></div><input type="range" data-o="${k}" min="${mn}" max="${mx}">`;
  const opt=(k,l,a)=>`<div class="rrow">${T(l)}</div><select data-o="${k}">${a.map(([v,n])=>`<option value="${v}">${T(n)}</option>`).join('')}</select>`;
  const corners=[['tl','↖ Cima esq.'],['tr','↗ Cima dir.'],['bl','↙ Baixo esq.'],['br','↘ Baixo dir.']];
  side.innerHTML=`<div class="rtabs"><button type="button" data-tab="g" class="on">● ${T('Gravar')}</button><button type="button" data-tab="m">▣ ${T('Moldura da webcam')}</button></div>
<div class="rsc" id="rsG">
 <div class="rcard"><h4>${T('O que gravar')}</h4><div class="rtl">${[['scr','🖥','Tela'],['cam','📷','Webcam'],['mic','🎙','Narração']].map(([k,i,n])=>`<button type="button" data-r="${k}"><span>${i}</span>${T(n)}</button>`).join('')}</div></div>
 <div class="rcard" id="fCam"><h4>${T('Câmera')}</h4><select id="rcCam"></select></div>
 <div class="rcard" id="fMic"><h4>${T('Microfone')}</h4><select id="rcMic"></select><div class="rmic"><i id="rcLvl"></i></div><div class="rh">${T('Fale para testar: a barra deve se mexer.')}</div></div>
 <div class="rcard" id="fScr"><h4>${T('Tela')}</h4><button type="button" id="rcPick">${T('Escolher tela ou janela')}</button><div class="rh" id="rcTg"></div>${sw('rcSys','Som do computador',o.sys)}${sw('rcMin','Minimizar enquanto grava',o.min)}<div class="rh">${T('Para ver a linha do tempo enchendo, deixe desligado.')}</div></div>
 <div class="rcard">${sw('rcCnt','Contagem antes de começar',o.count)}</div></div>
<div class="rsc" id="rsM" style="display:none">
 <div class="rcard"><h4>${T('Modelo')}</h4><div class="camgrid">${CAMS.map(d=>`<button type="button" data-m="${d[0]}" title="${T(d[1])}"><canvas width="100" height="76" data-camth="${d[0]}"></canvas><span>${T(d[1])}</span></button>`).join('')}</div></div>
 <div class="rcard"><h4>${T('Minhas molduras')}</h4><div id="rcMine"></div></div>
 <div class="rcard" id="rcDesl"><h4>${T('Fundo deslocado')}</h4>${rng('ds','Quanto desloca',0,20)}<div class="rrow">${T('Para qual lado')}<span class="rdir">${[['tl','↖'],['tr','↗'],['bl','↙'],['br','↘']].map(([k,s])=>`<button type="button" data-dd="${k}">${s}</button>`).join('')}</span></div></div>
 <div class="rcard"><h4>${T('Posição e tamanho')}</h4><div class="rpos">${corners.map(([k,n])=>`<button type="button" data-p="${k}">${T(n)}</button>`).join('')}</div>${rng('sz','Tamanho',5,60)}${rng('zm','Zoom da câmera',100,250)}${sw('rcMi','Espelhar',clip.cam.mi)}<div class="rh">${T('No reprodutor: arraste para mover e puxe as bolinhas para redimensionar.')}</div></div>
 <div class="rcard"><h4>${T('Cores da moldura')}</h4><div class="rrow">${T('Cor 1')}<input type="color" data-o="c1">${T('Cor 2')}<input type="color" data-o="c2"></div></div>
 <div class="rcard"><h4>${T('Nome na moldura')}</h4><input type="text" data-o="nm" placeholder="${T('Nome (opcional)')}">${rng('ns','Tamanho do texto',10,90)}<div class="rrow">${T('Cor da letra')}<input type="color" data-o="nc">${T('Cor do fundo')}<input type="color" data-o="ng"></div>${opt('nk','Formato do fundo',[['pill','Pílula'],['soft','Arredondado'],['rect','Reto'],['line','Sublinhado'],['none','Sem fundo']])}<div id="rcBg">${rng('nw','Largura do fundo',0,100)}${rng('nh','Altura do fundo',0,100)}</div>${opt('nl','Onde fica',[['base','Sobre a borda'],['fora','Abaixo'],['cima','Acima']])}${opt('nf','Fonte',CAM_FONTS.map(f=>[f,f]))}</div></div>`;
  document.getElementById('insp').appendChild(side);
  const stage=$('#stage'),cv2=document.createElement('canvas');cv2.id='rcCv';cv2.width=W;cv2.height=H;stage.appendChild(cv2);
  const cnt=document.createElement('div');cnt.id='rcCount';stage.appendChild(cnt);
  const foot=document.createElement('div');foot.id='rcFoot';$('#player').appendChild(foot);
  const title=$('#phTitle'),oldTitle=title.textContent;
  document.body.classList.add('recmode');$('#bRec').classList.add('on');title.textContent=T('Pré-visualização ao vivo');
  const q=s=>document.querySelector(s),g=cv2.getContext('2d');
  Object.assign(RS,{el:side,parts:[side,cv2,cnt,foot],oldTitle,o,clip,st:{},v:{},ev:[],state:'prep',wave:[],thumbs:{scr:[],cam:[]},an:null,surf:null});
  for(const k of ['scr','cam','mic']){const v=document.createElement('video');v.muted=true;v.playsInline=true;RS.v[k]=v}
  /* valores dos controles da moldura */
  const fillCam=()=>{
    const c=clip.cam;
    side.querySelectorAll('[data-o]').forEach(i=>{const k=i.dataset.o;if(document.activeElement!==i)i.value=c[k]==null?30:c[k]});
    side.querySelectorAll('[data-v]').forEach(b=>{const k=b.dataset.v;b.textContent=(c[k]==null?30:c[k])+(k==='ns'?'':'%')});
    side.querySelectorAll('[data-m]').forEach(b=>b.classList.toggle('on',b.dataset.m===c.m));
    side.querySelectorAll('[data-dd]').forEach(b=>b.classList.toggle('on',b.dataset.dd===(c.dd||'br')));
    q('#rcDesl').style.display=c.m==='desl'?'':'none';q('#rcBg').style.display=c.nk==='none'?'none':'';
  };
  const mine=()=>{q('#rcMine').innerHTML=camMineHtml(clip.cam)};
  mine();camThumbs(side);
  /* câmera e microfone ligam já na preparação */
  RS.cam=async()=>{recStopStream('cam');if(!o.cam)return;try{const s=await navigator.mediaDevices.getUserMedia({video:Object.assign({width:{ideal:1920},height:{ideal:1080},frameRate:{ideal:30}},CFG.camId?{deviceId:{exact:CFG.camId}}:{})});if(!RS.el||!o.cam){s.getTracks().forEach(x=>x.stop());return}RS.st.cam=s;RS.v.cam.srcObject=s;RS.v.cam.play()}catch(e){toast(T('Não foi possível abrir a câmera: ')+e.message)}devices()};
  RS.mic=async()=>{recStopStream('mic');RS.an=null;if(!o.mic)return;try{const s=await navigator.mediaDevices.getUserMedia({audio:CFG.mic?{deviceId:{exact:CFG.mic}}:true});if(!RS.el||!o.mic){s.getTracks().forEach(x=>x.stop());return}RS.st.mic=s;const a=actx.createAnalyser();a.fftSize=512;actx.createMediaStreamSource(s).connect(a);RS.an=a}catch(e){toast(T('Não foi possível abrir o microfone: ')+e.message)}devices()};
  async function devices(){
    let d=[];try{d=await navigator.mediaDevices.enumerateDevices()}catch(_){}
    const fill=(s,kind,cur,fb)=>{if(!RS.el||!s)return;s.innerHTML=`<option value="">${T('Padrão do sistema')}</option>`+d.filter(x=>x.kind===kind&&x.deviceId&&x.deviceId!=='default'&&x.deviceId!=='communications').map((x,i)=>`<option value="${esc(x.deviceId)}" ${x.deviceId===cur?'selected':''}>${esc(x.label||fb+' '+(i+1))}</option>`).join('')};
    fill(q('#rcCam'),'videoinput',CFG.camId,T('Câmera'));fill(q('#rcMic'),'audioinput',CFG.mic,T('Microfone'));
  }
  RS.pick=async()=>{
    try{const s=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:{ideal:30,max:60}},audio:o.sys?{echoCancellation:false,noiseSuppression:false,autoGainControl:false}:false});
      recStopStream('scr');RS.st.scr=s;RS.v.scr.srcObject=s;RS.v.scr.play();
      const tr=s.getVideoTracks()[0],se=tr.getSettings();RS.surf={label:tr.label,surface:se.displaySurface||'',w:se.width||0,h:se.height||0};
      tr.addEventListener('ended',()=>{if(!RS.el)return;if(RS.state==='rec')recStop();else{recStopStream('scr');RS.surf=null;ui()}});ui();return true;
    }catch(e){toast(e.name==='NotAllowedError'?T('Gravação cancelada ou sem permissão.'):T('Não foi possível começar a gravar: ')+e.message);return false}
  };
  const keep=()=>{CFG.rec=o;CFG.recCam=clip.cam;CFG.recXY=[clip.px,clip.py];saveCfg()};
  /* mudança de moldura durante a gravação vale daquele momento em diante */
  const mark=()=>{
    if(RS.state!=='rec'||!REC||REC.starting)return;const at=recElapsed(),e={t:at,cam:Object.assign({},clip.cam),px:clip.px,py:clip.py},last=RS.ev[RS.ev.length-1];
    if(last&&last.t>0&&at-last.t<1){e.t=last.t;RS.ev[RS.ev.length-1]=e}else RS.ev.push(e);
  };
  RS.mark=mark;
  function ui(){
    const busy=RS.state!=='prep';
    q('#fCam').style.display=o.cam?'':'none';q('#fMic').style.display=o.mic?'':'none';q('#fScr').style.display=o.scr?'':'none';
    const tm=side.querySelector('[data-tab="m"]');tm.disabled=!o.cam;tm.title=o.cam?'':T('Ligue a Webcam');if(!o.cam)tab('g');
    side.querySelectorAll('[data-r]').forEach(b=>{b.classList.toggle('on',!!o[b.dataset.r]);b.disabled=busy});
    for(const s of ['#rcCam','#rcMic','#rcPick','#rcSys','#rcMin','#rcCnt'])q(s).disabled=busy;
    fillCam();
    q('#rcTg').textContent=RS.surf?T('Escolhido: ')+(RS.surf.surface==='window'?T('uma janela'):RS.surf.surface==='monitor'?T('um monitor'):T('uma tela'))+(RS.surf.w?` (${RS.surf.w} × ${RS.surf.h})`:''):T('Nada escolhido ainda.');
    const any=o.scr||o.cam||o.mic,paused=REC&&REC.pauseAt;
    document.body.classList.toggle('recbusy',busy);
    foot.innerHTML=RS.state==='prep'?`<button type="button" data-f="no">${T('Cancelar')}</button><button type="button" id="rcGo" data-f="go" ${any?'':'disabled'}>● ${T('Gravar')}</button><span class="rh">${T('Nada é gravado até você clicar em Gravar.')}</span>`
      :RS.state==='rec'?`<b style="color:#e5384b">● <span id="recTm">00:00</span></b><button type="button" data-f="pz">${paused?T('Continuar'):T('Pausar')}</button><button type="button" id="rcStop" data-f="stop">■ ${T('Parar')}</button><span class="rh">Ctrl+Shift+F9 / F10</span>`
      :`<span class="rh">${T(RS.state==='save'?'Salvando a gravação…':'Preparando…')}</span>`;
  }
  RS.ui=ui;
  function tab(k){
    side.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('on',b.dataset.tab===k));
    q('#rsG').style.display=k==='g'?'':'none';q('#rsM').style.display=k==='m'?'':'none';
  }
  const click=e=>{
    const b=e.target.closest('button');if(!b)return;const d=b.dataset,del=e.target.dataset.frdel;
    if(del){camDelFrame(del,clip.cam);mark();keep();mine();fillCam()}
    else if(d.tab)tab(d.tab);
    else if(d.r){o[d.r]=!o[d.r];if(d.r==='cam')RS.cam();else if(d.r==='mic')RS.mic();else if(!o.scr){recStopStream('scr');RS.surf=null}keep();ui()}
    else if(d.m){const def=camDef(d.m);Object.assign(clip.cam,{m:d.m,rd:def[3],bw:def[4]});mark();keep();mine();fillCam()}
    else if(d.fradd)camPick(it=>{camUse(clip.cam,it);mark();keep();if(RS.el){mine();fillCam()}});
    else if(d.fr){const it=(CFG.frames||[]).find(x=>x.id===d.fr);if(it){camUse(clip.cam,it);mark();keep();mine();fillCam()}}
    else if(d.dd){clip.cam.dd=d.dd;mark();keep();fillCam()}
    else if(d.p){camCorner(clip,d.p);CFG.recPos=d.p;mark();keep()}
    else if(b.id==='rcPick')RS.pick();
    else if(d.f==='no')recScreenClose();
    else if(d.f==='go')recStart(o);
    else if(d.f==='pz'){recPause();ui()}
    else if(d.f==='stop')recStop();
  };
  side.addEventListener('click',click);foot.addEventListener('click',click);
  const setO=i=>{const k=i.dataset.o;clip.cam[k]=i.type==='range'?+i.value:i.value;mark();keep();fillCam();if(k==='c1'||k==='c2')camThumbs(side)};
  side.addEventListener('input',e=>{if(e.target.dataset.o)setO(e.target)});
  side.addEventListener('change',e=>{
    const i=e.target;
    if(i.dataset.o)setO(i);
    else if(i.id==='rcCam'){CFG.camId=i.value;saveCfg();RS.cam()}else if(i.id==='rcMic'){CFG.mic=i.value;saveCfg();RS.mic()}
    else if(i.id==='rcSys'){o.sys=i.checked;keep();if(RS.st.scr){recStopStream('scr');RS.surf=null;ui()}}
    else if(i.id==='rcMin'){o.min=i.checked;keep()}else if(i.id==='rcCnt'){o.count=i.checked;keep()}
    else if(i.id==='rcMi'){clip.cam.mi=i.checked;mark();keep()}
  });
  /* arrastar e redimensionar a câmera no reprodutor */
  let drag=null;
  const pt=e=>{const r=cv2.getBoundingClientRect(),s=Math.min(r.width/W,r.height/H);return[(e.clientX-r.left-(r.width-W*s)/2)/s,(e.clientY-r.top-(r.height-H*s)/2)/s,s]};
  const box=()=>{const [w,h]=camSize(clip.cam,1,W,H);return{w,h,x:W/2+clip.px/100*W,y:H/2+clip.py/100*H}};
  const hit=(x,y,s)=>{
    if(!o.cam||!o.scr)return null;const b=box(),R=14/s;
    for(const [hx,hy] of REC_HANDLES)if(Math.hypot(x-b.x-hx*b.w/2,y-b.y-hy*b.h/2)<R)return{hx,hy,ax:b.x-hx*b.w/2,ay:b.y-hy*b.h/2};
    return Math.abs(x-b.x)<b.w/2&&Math.abs(y-b.y)<b.h/2?{move:true,ox:x-b.x,oy:y-b.y}:null;
  };
  cv2.onpointerdown=e=>{e.stopPropagation();drag=hit(...pt(e));if(drag)cv2.setPointerCapture(e.pointerId)};
  cv2.onpointermove=e=>{
    const [x,y,s]=pt(e);
    if(!drag){const h=hit(x,y,s);cv2.style.cursor=!h?'default':h.move?'grab':h.hx&&h.hy?(h.hx===h.hy?'nwse-resize':'nesw-resize'):h.hx?'ew-resize':'ns-resize';return}
    const setPos=(cx,cy)=>{clip.px=+((cx/W-.5)*100).toFixed(1);clip.py=+((cy/H-.5)*100).toFixed(1)};
    if(drag.move)setPos(Math.max(0,Math.min(W,x-drag.ox)),Math.max(0,Math.min(H,y-drag.oy)));
    else{
      /* o lado oposto fica parado e a proporção é mantida */
      const b=box(),r=b.w/b.h,w=Math.max(drag.hx?Math.abs(x-drag.ax):0,drag.hy?Math.abs(y-drag.ay)*r:0);
      clip.cam.sz=Math.round(Math.max(5,Math.min(60,w/W*100)));const n=box();
      setPos(drag.hx?drag.ax+drag.hx*n.w/2:b.x,drag.hy?drag.ay+drag.hy*n.h/2:b.y);fillCam();
    }
  };
  cv2.onpointerup=cv2.onpointercancel=()=>{if(drag){drag=null;mark();keep()}};
  RS.key=e=>{if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)&&e.key!=='Escape')return e.stopImmediatePropagation();if(e.key==='Escape'&&RS.state==='prep')recScreenClose();e.stopImmediatePropagation();if(e.key!=='Tab')e.preventDefault()};
  addEventListener('keydown',RS.key,true);
  /* antes de gravar, mexer no resto do editor (um clipe, um projeto, a biblioteca) volta para os detalhes */
  RS.out=e=>{if(RS.state==='prep'&&e.target.closest&&!e.target.closest('#bSup')&&e.target.closest('.clip,#left,#tlbar,#top button:not(#bRec),#menus'))recScreenClose()};
  addEventListener('pointerdown',RS.out,true);
  const cover=(v,mi,z)=>{const s=Math.max(W/v.videoWidth,H/v.videoHeight)*z,w=v.videoWidth*s,h=v.videoHeight*s;g.save();g.translate(W/2,H/2);if(mi)g.scale(-1,1);g.drawImage(v,-w/2,-h/2,w,h);g.restore()};
  const buf=new Float32Array(512);let tick=0,shot=0;
  RS.iv=setInterval(()=>{
    let lv=0;if(RS.an){RS.an.getFloatTimeDomainData(buf);for(const v of buf)lv=Math.max(lv,Math.abs(v))}
    q('#rcLvl').style.width=Math.min(100,Math.sqrt(lv)*110)+'%';
    g.fillStyle='#000';g.fillRect(0,0,W,H);
    const sv=RS.v.scr,cam=RS.v.cam;
    if(o.scr&&RS.st.scr&&sv.videoWidth){const s=Math.min(W/sv.videoWidth,H/sv.videoHeight);g.drawImage(sv,(W-sv.videoWidth*s)/2,(H-sv.videoHeight*s)/2,sv.videoWidth*s,sv.videoHeight*s)}
    if(o.cam&&RS.st.cam&&cam.videoWidth){
      if(!o.scr)cover(cam,clip.cam.mi,clip.cam.zm/100);
      else{
        const b=box(),u=Math.max(1,W/(cv2.clientWidth||W));
        g.save();g.translate(b.x,b.y);camDraw(g,clip,cam,cam.videoWidth,cam.videoHeight,100,0);g.restore();
        g.save();g.strokeStyle='#fff';g.lineWidth=1.5*u;g.setLineDash([6*u,4*u]);g.strokeRect(b.x-b.w/2,b.y-b.h/2,b.w,b.h);g.setLineDash([]);
        for(const [hx,hy] of REC_HANDLES){g.fillStyle='#fff';g.strokeStyle='#7c5ce0';g.lineWidth=2*u;g.beginPath();g.arc(b.x+hx*b.w/2,b.y+hy*b.h/2,5*u,0,7);g.fill();g.stroke()}
        g.restore();
      }
    }else if(!(o.scr&&RS.st.scr)){g.fillStyle='#8b96ab';g.font=`${Math.round(H/24)}px "Segoe UI"`;g.textAlign='center';g.fillText(T(o.scr?'Clique em "Escolher tela ou janela"':o.cam?'Abrindo a câmera…':o.mic?'Somente narração':'Escolha o que gravar'),W/2,H/2)}
    const rec=(RS.state==='rec'||RS.state==='save')&&REC&&!REC.starting,el2=rec?recElapsed():0;
    if(!rec)return;
    const tm=q('#recTm');if(tm)tm.textContent=String(Math.floor(el2/60)).padStart(2,'0')+':'+String(Math.floor(el2%60)).padStart(2,'0');
    if(RS.state==='rec'&&!REC.pauseAt){
      RS.wave.push(lv);
      if(el2>=shot){shot=el2+1;for(const k of ['scr','cam']){const v=RS.v[k];if(o[k]&&v.videoWidth){const c=document.createElement('canvas');c.width=50;c.height=28;c.getContext('2d').drawImage(v,0,0,50,28);RS.thumbs[k].push([el2,c])}}}
    }
    if(!(++tick%4))recGhost(el2);
  },50);
  ui();devices();if(o.cam)RS.cam();if(o.mic)RS.mic();
}
/* faixas provisórias na linha do tempo de verdade, crescendo a partir do cursor */
function recGhost(el2){
  const lanes=$('#lanes'),lbl=document.getElementById('lblin'),tls=$('#tls'),o=RS.o;if(!lanes||!lbl||!REC)return;
  const L=[];if(o.cam&&RS.st.cam)L.push(['cam','Webcam','video']);if(o.scr&&RS.st.scr)L.push(['scr','Tela','video']);if(o.mic&&RS.st.mic)L.push(['mic','Narração','audio']);
  let added=false;
  const top=L.filter(x=>x[2]==='video'),bot=L.filter(x=>x[2]==='audio');
  for(const [list,first] of [[top.slice().reverse(),true],[bot,false]])for(const [k,n,kind] of list){
    if(document.getElementById('gh_'+k))continue;added=true;
    const lb=document.createElement('div');lb.className='trk ghost';lb.id='ghl_'+k;lb.innerHTML=`<span class="lblt">● ${esc(I18N.tr(n))}</span>`;
    const ln=document.createElement('div');ln.className='lane ghost';ln.id='gh_'+k;ln.innerHTML=`<div class="clip ${kind} ghost"><canvas></canvas></div>`;
    document.getElementById('ghl_'+k)?.remove();
    if(first){lbl.prepend(lb);lanes.prepend(ln)}else{lbl.append(lb);lanes.append(ln)}
  }
  if(added){tls.scrollTop=0;syncLabelScroll()}
  const at=REC.at,end=(at+el2)*pps;
  if(parseFloat($('#tli').style.width)<end+120)$('#tli').style.width=end+400+'px';
  for(const [k] of L){
    const cl=document.querySelector('#gh_'+k+' .clip'),w=Math.max(4,el2*pps);cl.style.left=at*pps+'px';cl.style.width=w+'px';
    const cc=cl.firstChild,cw=Math.min(4000,Math.round(w)),x=cc.getContext('2d');cc.width=cw;cc.height=42;
    if(k==='mic'){x.fillStyle='#FFE2A8';for(let i=0;i<cw;i+=3){const a=Math.min(1,RS.wave[Math.floor(i/cw*RS.wave.length)]||0);x.fillRect(i,21-a*19,2,a*38+1)}}
    else for(const [s,th] of RS.thumbs[k])x.drawImage(th,s/Math.max(.1,el2)*cw,0,Math.max(75,cw/Math.max(.1,el2)+1),42);
    /* onde a moldura mudou, a webcam será dividida */
    if(k==='cam'&&o.scr)for(const e of RS.ev){const px=e.t/Math.max(.1,el2)*cw;x.fillStyle='#000a';const n=I18N.tr(camDef(e.cam.m)[1]);x.font='11px "Segoe UI"';x.fillRect(px,0,x.measureText(n).width+10,15);x.fillStyle='#fff';x.fillText(n,px+5,11);if(e.t)x.fillRect(px-1,0,2,42)}
  }
  /* a agulha normal fica parada no cursor; esta marca até onde a gravação chegou */
  let ph=document.getElementById('gh_ph');if(!ph){ph=document.createElement('div');ph.id='gh_ph';ph.className='ghost';$('#tli').appendChild(ph)}
  ph.style.left=end+'px';
  if(end>tls.scrollLeft+tls.clientWidth-60)tls.scrollLeft=end-tls.clientWidth*.6;
}
function recScreenClose(){
  if(!RS.el)return;clearInterval(RS.iv);removeEventListener('keydown',RS.key,true);removeEventListener('pointerdown',RS.out,true);for(const k of ['scr','cam','mic'])recStopStream(k);
  RS.parts.forEach(x=>x.remove());RS.el=null;
  document.body.classList.remove('recmode','recbusy');$('#bRec').classList.remove('on');$('#phTitle').textContent=RS.oldTitle;
  document.querySelectorAll('.ghost').forEach(x=>x.remove());renderLabels();renderTL();try{seek(t)}catch(_){}
}
const recElapsed=()=>REC?((REC.pauseAt||performance.now())-REC.t0-REC.paused)/1000:0;
const recBorder=state=>HOST.postMessage(Object.assign({type:'rec-border',state},RS.surf||{}));

async function recStart(o){
  if(REC||!RS.el||RS.state!=='prep')return;
  /* a escolha da tela precisa do clique em "Gravar", por isso vem antes de qualquer espera */
  if(o.scr&&!RS.st.scr&&!await RS.pick())return;
  if(o.cam&&!RS.st.cam)await RS.cam();if(o.mic&&!RS.st.mic)await RS.mic();
  const src=[];
  if(o.scr&&RS.st.scr)src.push({kind:'scr',name:'Tela',stream:RS.st.scr,video:true,bps:12000000});
  if(o.cam&&RS.st.cam)src.push({kind:'cam',name:'Webcam',stream:RS.st.cam,video:true,bps:8000000});
  if(o.mic&&RS.st.mic)src.push({kind:'mic',name:'Narração',stream:RS.st.mic,video:false});
  if(!src.length)return;
  REC={src,starting:true};RS.state='count';RS.ui();
  if(o.count){const d=document.getElementById('rcCount');d.style.display='grid';for(let n=3;n>0;n--){d.textContent=n;await new Promise(r=>setTimeout(r,800))}d.style.display='none'}
  const stamp=recStamp();
  for(const s of src){
    const mime=recMime(!s.video),open=await hc({type:'rec-open',name:`${s.name} ${stamp}`});
    if(!open.ok){REC=null;RS.state='prep';RS.ui();alert(I18N.tr('Não foi possível criar o arquivo da gravação: ')+open.error);return}
    s.rid=open.id;s.h264=/h264|avc/.test(mime);s.queue=Promise.resolve();
    /* a tela com som do computador grava o áudio junto */
    s.mr=new MediaRecorder(s.stream,{mimeType:mime||undefined,videoBitsPerSecond:s.video?s.bps:undefined,audioBitsPerSecond:192000});
    s.mr.ondataavailable=e=>{if(!e.data.size)return;s.queue=s.queue.then(async()=>HOST.postMessage({type:'rec-chunk',rid:s.rid,data:await recB64(e.data)}))};
    s.done=new Promise(r=>s.mr.onstop=r);
  }
  Object.assign(REC,{starting:false,at:t,t0:performance.now(),paused:0,pauseAt:0});
  for(const s of src)s.mr.start(1000);
  const k=RS.clip;RS.ev=[{t:0,cam:Object.assign({},k.cam),px:k.px,py:k.py}];RS.wave=[];RS.thumbs={scr:[],cam:[]};RS.state='rec';RS.ui();
  const scr=src.some(s=>s.kind==='scr');
  if(scr)recBorder('on');
  const a=await hc({type:'rec-arm',minimize:!!(scr&&o.min)});
  if(!a.keys)toast(I18N.tr('Os atalhos Ctrl+Shift+F9/F10 estão em uso por outro programa. Use os botões.'));
}
function recPause(){
  if(!REC||REC.starting||REC.stopping)return;
  if(REC.pauseAt){REC.paused+=performance.now()-REC.pauseAt;REC.pauseAt=0;REC.src.forEach(s=>s.mr.state==='paused'&&s.mr.resume())}
  else{REC.pauseAt=performance.now();REC.src.forEach(s=>s.mr.state==='recording'&&s.mr.pause())}
  if(REC.src.some(s=>s.kind==='scr'))recBorder(REC.pauseAt?'paused':'on');
  if(RS.el)RS.ui();
}
async function recStop(){
  if(!REC||REC.starting||REC.stopping)return;REC.stopping=true;
  const R=REC,dur=recElapsed(),ev=RS.ev.slice();
  if(R.src.some(s=>s.kind==='scr'))recBorder('off');
  HOST.postMessage({type:'rec-disarm'});
  RS.state='save';if(RS.el)RS.ui();
  for(const s of R.src)if(s.mr.state!=='inactive')s.mr.stop();
  for(const s of R.src){await s.done;await s.queue}
  recScreenClose();
  const got=[];
  for(const s of R.src){
    const r=await hc({type:'rec-close',rid:s.rid,video:s.video,h264:!!s.h264});
    if(r.error){toast(I18N.tr('A gravação falhou')+': '+r.error);continue}
    const kind=s.video?'video':'audio';
    await loadMedia([{name:r.name,url:`https://media.local/${r.mid}/${encodeURIComponent(r.name)}`,path:r.path,size:r.size,kind}]);
    const md=[...media.values()].find(x=>x.path===r.path);
    if(md){if(!isFinite(md.dur)||md.dur<=0)md.dur=dur;got.push([s,md])}
  }
  REC=null;
  if(got.length)recPlace(R.at,dur,got,ev);
}
/* cada fonte entra numa faixa nova, no cursor: nada é coberto nem apagado */
function recPlace(at,dur,got,ev){
  snap();
  const order={scr:0,cam:1,mic:2};got.sort((a,b)=>order[a[0].kind]-order[b[0].kind]);
  const withScr=got.some(x=>x[0].kind==='scr');
  for(const [s,md] of got){
    let tr;
    if(s.kind==='mic')tr=insertTrack(TL.length,'audio');
    else{const first=TL.findIndex(x=>x.k==='video'),main=mainTrack();tr=(s.kind==='scr'&&main>=0&&!clips.some(c=>c.track===main))?main:insertTrack(first<0?TL.length:first,'video')}
    const len=Math.min(md.dur,dur+.5);
    /* a webcam é dividida onde a moldura mudou */
    const cuts=s.kind==='cam'&&withScr?ev.filter(e=>e.t<len-.2):[null];
    cuts.forEach((e,i)=>{
      const a=e?e.t:0,b=i+1<cuts.length?cuts[i+1].t:len;
      const c=newClip({type:md.kind,media:md.id,track:tr,start:at+a,in:a,dur:b-a});
      if(e){c.cam=Object.assign({},e.cam);c.px=e.px;c.py=e.py}
      clips.push(c);
    });
  }
  clearSel();seek(at);markDirty();renderLabels();refresh();
  toast(I18N.tr('Gravação adicionada em faixas novas.'));
}
{
  const st=document.createElement('style');
  st.textContent=`body.recmode #insp{overflow:hidden}body.recmode #insp>.ph,body.recmode #ibody{display:none!important}
body.recmode #cv,body.recmode #gz,body.recmode #ctl,body.recmode #player .ph>*:not(#phTitle){display:none!important}
body.recmode #stage{position:relative}#rcCv{position:absolute;inset:8px;width:calc(100% - 16px);height:calc(100% - 16px);object-fit:contain;touch-action:none;z-index:8}
#rcCount{position:absolute;inset:0;display:none;place-items:center;font:800 110px "Segoe UI";background:#0008;color:#fff;z-index:9}
#rcFoot{display:flex;justify-content:center;align-items:center;gap:10px;padding:8px;flex-wrap:wrap;flex:none;border-top:1px solid var(--line)}
#rcGo,#rcStop{background:#e5384b;border-color:#e5384b;color:#fff;font-weight:700;font-size:14px;border-radius:99px;padding:8px 24px}
#bRec.on{border-color:#E5384B}
body.recbusy #left,body.recbusy #top,body.recbusy #tlbar,body.recbusy #labels,body.recbusy #tls{pointer-events:none}body.recbusy #left{opacity:.55}body.recbusy #tlEmpty,body.recbusy #ph{display:none!important}#gh_ph{position:absolute;top:0;bottom:0;width:2px;background:#e5384b;z-index:6;pointer-events:none}
#recSide{display:flex;flex-direction:column;flex:1;min-height:0}
.rtabs{display:grid;grid-template-columns:1fr 1.4fr;border-bottom:1px solid var(--line);flex:none}.rtabs button{background:none;border:0;border-bottom:2px solid transparent;border-radius:0;padding:10px 4px;font-weight:600;color:var(--mut);white-space:nowrap;font-size:12px}.rtabs button.on{color:var(--tx);border-bottom-color:var(--ac)}
.rsc{overflow:auto;padding:8px;display:flex;flex-direction:column;gap:8px;flex:1;min-height:0}.rsc>*{flex:none}
.rcard{border:1px solid var(--line);border-radius:10px;background:var(--panel2);padding:10px;display:flex;flex-direction:column;gap:7px}.rcard h4{margin:0;font-size:10.5px;text-transform:uppercase;letter-spacing:.08em;color:var(--mut)}
.rcard select,.rcard input[type=text]{width:100%;background:var(--panel);color:var(--tx);border:1px solid var(--line);border-radius:7px;padding:6px 8px}.rcard input[type=range]{width:100%;accent-color:var(--ac);margin:0}.rcard input[type=color]{width:38px;height:24px;padding:0;background:var(--panel);border:1px solid var(--line);border-radius:5px}
.rcard .camgrid{margin:0}
.rtl{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.rtl button{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:11px;padding:8px 2px}.rtl span{font-size:20px}.rtl svg.zlic{margin:0;width:22px;height:22px}#recSide button.on:not([data-tab]){border-color:var(--ac);background:color-mix(in srgb,var(--ac) 20%,transparent)}
.rrow{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:0;font-size:12px}.rdir{display:flex;gap:4px}.rdir button{padding:3px 8px}
.rsw{appearance:none;width:38px;height:21px;border-radius:99px;background:var(--line);position:relative;cursor:pointer;flex:none;margin:0}.rsw::after{content:"";position:absolute;width:15px;height:15px;border-radius:50%;background:#fff;left:3px;top:3px;transition:.15s}.rsw:checked{background:var(--vio)}.rsw:checked::after{left:20px}
.rpos{display:grid;grid-template-columns:1fr 1fr;gap:6px}.rpos button{font-size:12px;padding:5px 4px}.rh{color:var(--mut);font-size:11.5px}.rmic{height:7px;background:var(--deeper);border-radius:4px;overflow:hidden}.rmic i{display:block;height:100%;width:0;background:#2fd07a}
#labels .trk.ghost{box-shadow:inset 3px 0 0 #e5384b;padding-left:10px;color:#ff8d99}.clip.ghost{padding:0;outline:2px solid #e5384b;outline-offset:-2px}.clip.ghost canvas{display:block;width:100%;height:100%}`;
  document.head.appendChild(st);
}
{
  const _oh=onHost;
  onHost=function(m){
    if(m&&m.type==='rec-key'){if(m.key==='pause')recPause();else{if(m.key==='error')toast(I18N.tr('A gravação falhou')+': '+m.error);recStop()}return}
    _oh(m);
  };
  const b=document.createElement('button');b.id='bRec';b.innerHTML='<i></i><span></span>';
  const name=()=>{b.lastChild.textContent=I18N.tr('Gravar');b.title=I18N.tr('Gravar a tela, a webcam e a voz')};name();document.addEventListener('i18n',name);
  b.onclick=()=>{if(RS.el){if(RS.state==='prep')recScreenClose()}else recModalOpen()};document.getElementById('bAI').before(b);
  const mic=document.getElementById('bMic');if(mic)mic.style.display='none';   /* gravar fica num lugar só: no topo */
}
