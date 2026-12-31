// Idiomes. Va a part del joc (dist/idioma.js) i es llegeix abans, perquè la pàgina ja surti traduïda mentre es baixa el bosc.
// Els textos són a textos.txt, una línia per text: català | castellà | anglès | suec. El català fa de clau
import TX from'./textos.txt';
const IDIOMES=[['ca','Català'],['es','Español'],['en','English'],['sv','Svenska']],CODIS=IDIOMES.map(i=>i[0]),K='orientacio-idioma';
let desat=null;try{desat=localStorage.getItem(K)}catch{}const q=new URLSearchParams(location.search).get('lang');
// primer el que diu l'adreça, després el que s'ha triat, després els del navegador
const LANG=[q,desat,...(navigator.languages||[navigator.language]).map(l=>String(l).slice(0,2).toLowerCase())].find(l=>CODIS.includes(l))||'en',n=CODIS.indexOf(LANG);
const D=new Map(TX.split('\n').filter(Boolean).map(l=>{const c=l.split(' | ');return[c[0],c[n]]}));
// T('text') o T`text amb ${valors}`
const T=(s,...v)=>{const k=Array.isArray(s)?s.reduce((a,p,i)=>a+`{${i-1}}`+p):s;return(D.get(k)??k).replace(/\{(\d)\}/g,(m,i)=>i in v?v[i]:m)};
window.IDIOMA={LANG,T};
const E=document.documentElement;E.lang=LANG;
if(LANG!='ca'){const w=document.createTreeWalker(document,NodeFilter.SHOW_TEXT,{acceptNode:t=>/^(SCRIPT|STYLE)$/.test(t.parentNode.nodeName)?2:1});for(let t;t=w.nextNode();){const s=t.data.trim();if(s&&D.has(s))t.data=t.data.replace(s,()=>D.get(s))}
 for(const a of['aria-label','placeholder','title','alt','content'])for(const e of document.querySelectorAll(`[${a}]`)){const s=e.getAttribute(a);if(D.has(s))e.setAttribute(a,D.get(s))}}
const S=document.getElementById('idi');for(const[c,t]of IDIOMES){const o=document.createElement('option');o.value=c;o.lang=c;o.textContent=t;S.append(o)}S.value=LANG;
S.onchange=()=>{try{localStorage.setItem(K,S.value)}catch{}const u=new URL(location.href);u.searchParams.delete('lang');let ok=false;try{ok=localStorage.getItem(K)==S.value}catch{}if(!ok)u.searchParams.set('lang',S.value);location.replace(u)};
