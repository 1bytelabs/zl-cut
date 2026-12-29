'use strict';
/* ===== ZL Cut: idiomas (pt / en / es) =====
   O texto original do programa é em português. Para outros idiomas, os textos são trocados
   por dicionários JSON em lang/<codigo>.json  (formato: {"x":{"pt":"traducao"},"re":[["regex","$1"]]}).
   Novos idiomas podem ser adicionados no futuro apenas colocando um arquivo lang/<codigo>.json. */
(function(){
  const I={lang:'pt',x:{},re:[],dicts:{},list:['pt','en','es']};
  window.I18N=I;
  const cache=new Map();
  const HAS=/[A-Za-zÀ-ÿ]/;
  function look(core){
    let t=I.x[core];if(t!==undefined)return t;
    const flat=core.replace(/\s*\n+\s*/g,' ');
    if(flat!==core){t=I.x[flat];if(t!==undefined)return t}
    for(const [re,rep] of I.re){const m=re.exec(core);if(m)return rep.replace(/\$(\d)/g,(_,d)=>{const g=m[+d];return g===undefined?'':trCore(g)})}
    return undefined;
  }
  function trCore(core){
    let t=look(core);if(t!==undefined)return t;
    /* partes separadas por " · " */
    if(core.indexOf(' · ')>0){
      const ps=core.split(' · ');let ch=false;
      const out=ps.map(p=>{const r=trCore(p);if(r!==p)ch=true;return r});
      if(ch)return out.join(' · ');
    }
    /* número na frente: "30 quadros por segundo" */
    let m=/^(\d+(?:[.,]\d+)?)\s+(\D.*)$/s.exec(core);
    if(m){const r=trCore(m[2]);if(r!==m[2])return m[1]+' '+r}
    /* símbolo na frente: "● Gravar" */
    m=/^([^\wÀ-ÿ\s]{1,3})\s+(.+)$/s.exec(core);
    if(m&&HAS.test(m[2])){const r=trCore(m[2]);if(r!==m[2])return m[1]+' '+r}
    /* linhas separadas */
    if(core.indexOf('\n')>0){
      const ls=core.split('\n');let ch=false;
      const out=ls.map(l=>{if(!l.trim())return l;const r=I.tr(l);if(r!==l)ch=true;return r});
      if(ch)return out.join('\n');
    }
    /* frases em sequência: "Duração 00:05. Modo compatível (...)." */
    if(/\.\s+\S/.test(core)){
      const ss=core.split(/(?<=\.)\s+/);let ch=false;
      const out=ss.map(x=>{const r=trCore(x);if(r!==x)ch=true;return r});
      if(ch)return out.join(' ');
    }
    /* reticências/dois-pontos no fim */
    m=/^(.+?)([:…]|\.{3})$/s.exec(core);
    if(m){const r=trCore(m[1]);if(r!==m[1])return r+m[2]}
    return core;
  }
  I.tr=function(s){
    if(I.lang==='pt'||typeof s!=='string'||s.length<2||!HAS.test(s))return s;
    let r=cache.get(s);if(r!==undefined)return r;
    const m=/^(\s*)([\s\S]*?)(\s*)$/.exec(s);
    r=m[2]?m[1]+trCore(m[2])+m[3]:s;
    if(cache.size>4000)cache.clear();
    cache.set(s,r);return r;
  };
  /* ---- DOM ---- */
  const ATTRS=['title','placeholder','aria-label','alt'];
  const SKIP={SCRIPT:1,STYLE:1,NOSCRIPT:1,TEXTAREA:1,INPUT:1};
  function okText(n){const p=n.parentNode;if(!p||p.nodeType!==1)return false;if(SKIP[p.nodeName])return false;if(p.isContentEditable)return false;return true}
  function tnode(n){
    const v=n.nodeValue;let o;
    if(n.__t!==undefined&&v===n.__t)o=n.__o;else o=v;
    const t=I.tr(o);n.__o=o;n.__t=t;if(t!==v)n.nodeValue=t;
  }
  function anode(el){
    for(const a of ATTRS){
      if(!el.hasAttribute||!el.hasAttribute(a))continue;
      const v=el.getAttribute(a);const st=el.__oa||(el.__oa={});const s=st[a];
      const o=(s&&v===s.t)?s.o:v;const t=I.tr(o);st[a]={o,t};if(t!==v)el.setAttribute(a,t);
    }
  }
  function walk(n){
    if(n.nodeType===3){if(okText(n))tnode(n);return}
    if(n.nodeType!==1||SKIP[n.nodeName]&&n.nodeName!=='INPUT')return;
    anode(n);
    for(let c=n.firstChild;c;c=c.nextSibling)walk(c);
  }
  let obs=null;
  function observe(){
    if(obs)return;
    obs=new MutationObserver(ms=>{
      for(const m of ms){
        if(m.type==='childList')m.addedNodes.forEach(walk);
        else if(m.type==='characterData'){if(okText(m.target))tnode(m.target)}
        else if(m.type==='attributes')anode(m.target);
      }
    });
    obs.observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTRS});
  }
  /* ---- carregar / trocar ---- */
  async function load(l){
    if(I.dicts[l])return I.dicts[l];
    try{
      const r=await fetch('lang/'+l+'.json',{cache:'no-cache'});
      const d=await r.json();
      d.rex=(d.re||[]).map(([p,rep])=>{try{return[new RegExp(p,'s'),rep]}catch(e){return null}}).filter(Boolean);
      return I.dicts[l]=d;
    }catch(e){return I.dicts[l]={x:{},rex:[]}}
  }
  I.set=async function(l){
    if(!I.list.includes(l))l='en';
    if(l!=='pt'){const d=await load(l);I.x=d.x||{};I.re=d.rex||[]}else{I.x={};I.re=[]}
    I.lang=l;cache.clear();
    document.documentElement.lang={pt:'pt-BR',en:'en',es:'es'}[l]||l;
    if(document.body){walk(document.body);observe()}
    try{document.dispatchEvent(new CustomEvent('i18n',{detail:l}))}catch(e){}
  };
  I.system=function(){
    const n=(window.__ZLLANG||navigator.language||'en').toLowerCase().slice(0,2);
    return I.list.includes(n)?n:'en';
  };
  /* diálogos nativos */
  const _al=window.alert.bind(window),_co=window.confirm.bind(window);
  window.alert=m=>_al(I.tr(String(m)));
  window.confirm=m=>_co(I.tr(String(m)));
  /* início */
  let saved=null;try{saved=JSON.parse(localStorage.getItem('zlcut.cfg')||'{}').lang}catch(e){}
  const first=I.list.includes(saved)?saved:I.system();
  const go=()=>I.set(first).finally(()=>{document.documentElement.style.visibility=''});
  I.ready=new Promise(ok=>{
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>go().then(ok));
    else go().then(ok);
  });
})();
