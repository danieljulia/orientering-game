// Textos de l'idioma de la pàgina. Cada idioma té la seva adreça (/ca/, /es/, /en/, /sv/) i la seva pàgina, que build.mjs ja fa traduïda;
// aquí només hi ha els textos que escriu el joc. Va a part de joc.js i es llegeix abans.
// Els textos són a textos.txt, una línia per text: català | castellà | anglès | suec. El català fa de clau
import TX from'./textos.txt';
const LANG=document.documentElement.lang,n=['ca','es','en','sv'].indexOf(LANG);
const D=new Map(TX.split('\n').filter(Boolean).map(l=>{const c=l.split(' | ');return[c[0],c[n]]}));
// T('text') o T`text amb ${valors}`
const T=(s,...v)=>{const k=Array.isArray(s)?s.reduce((a,p,i)=>a+`{${i-1}}`+p):s;return(D.get(k)??k).replace(/\{(\d)\}/g,(m,i)=>i in v?v[i]:m)};
window.IDIOMA={LANG,T};
// en triar-ne un altre es va a la seva adreça amb la mateixa cursa o el mateix repte, i l'arrel (/) se'n recorda
const S=document.getElementById('idi');S.value=LANG;addEventListener('pageshow',()=>S.value=LANG);
S.onchange=()=>{try{localStorage.setItem('orientacio-idioma',S.value)}catch{}location.assign(`/${S.value}/${location.search}`)};
