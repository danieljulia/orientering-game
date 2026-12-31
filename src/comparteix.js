// Compartir el resultat: una imatge amb el mapa i el recorregut, i un enllaç per desafiar algú al mateix bosc
import{T,km}from'./t.js';import{M}from'./terreny.js';import{data}from'./dia.js';
const $=i=>document.getElementById(i),mmss=t=>`${t/60|0}:${String(t%60|0).padStart(2,'0')}`,W=1080,H=1350,MA=48,Q=W-2*MA;
const foto=u=>new Promise(f=>{const i=new Image();i.onload=()=>f(i);i.onerror=()=>f(null);i.src=u});
export const enllac=({es,total,temps})=>{const u=new URL('./',location.href);u.search='';u.hash='';u.searchParams.set(es.dia?'dia':'escenari',es.dia||es.id);if(temps&&total){u.searchParams.set('punts',total);u.searchParams.set('segons',Math.round(temps))}return u.href};
// sencer: el mapa amb els recorreguts. Si la cursa és la d'avui no surt ni el mapa ni les fites, per no donar pistes a qui encara no l'ha corregut
export async function dibuixa({es,fetes,rastre,total,temps,m},sencer,secret){const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),lletra=(p,s)=>x.font=`${p} ${s}px Figtree,system-ui,sans-serif`;try{await Promise.all([600,700,800].map(p=>document.fonts.load(`${p} 40px Figtree`)))}catch{}
 x.fillStyle='#141d16';x.fillRect(0,0,W,H);const l=await foto('logo.svg');if(l)x.drawImage(l,MA,36,72,72);x.fillStyle='#fffefa';x.textBaseline='alphabetic';lletra(800,44);x.fillText(T('Orientació al bosc'),MA+92,87);
 const P=[...rastre.map(p=>[p[0],p[1]]),es.sortida,...es.fites.filter(f=>fetes[f[0]]!==undefined).map(f=>[f[1],f[2]])],a=P.map(p=>p[0]),b=P.map(p=>p[1]),mi=A=>A.reduce((u,v)=>Math.min(u,v),1e9),ma=A=>A.reduce((u,v)=>Math.max(u,v),-1e9),lim=v=>Math.max(-M,Math.min(M,v));
 const L=Math.min(2*M,Math.max(180,(lim(ma(a))-lim(mi(a)))+70,(lim(ma(b))-lim(mi(b)))+70)),o=(A)=>Math.max(-M,Math.min(M-L,(lim(mi(A))+lim(ma(A)))/2-L/2)),ox=o(a),oz=o(b),e=Q/L,X=v=>MA+(v-ox)*e,Y=v=>136+(v-oz)*e;
 x.save();x.beginPath();x.roundRect(MA,136,Q,Q,14);x.clip();
 if(!secret){const k=sencer.width/(2*M);x.imageSmoothingQuality='high';x.drawImage(sencer,(ox+M)*k,(oz+M)*k,L*k,L*k,MA,136,Q,Q)}
 else{x.fillStyle='#25352a';x.fillRect(MA,136,Q,Q);x.lineJoin=x.lineCap='round';x.strokeStyle='#f26a1b';x.lineWidth=9;x.beginPath();for(const p of rastre)x.lineTo(X(p[0]),Y(p[1]));x.stroke();x.strokeStyle='#fffefa';x.lineWidth=7;x.beginPath();for(let k=0;k<3;k++)x.lineTo(X(es.sortida[0])+Math.sin(k*2.0944)*30,Y(es.sortida[1])-Math.cos(k*2.0944)*30);x.closePath();x.stroke()}
 x.restore();
 x.fillStyle='#fffefa';lletra(800,96);const y=136+Q+92;x.fillText(temps?T`${total} punts`:T('No he tornat a temps'),MA,y,Q);
 const n=Object.keys(fetes).length;lletra(600,36);x.fillText([T`${n} de ${es.fites.length} fites`,temps&&mmss(temps),m>0&&(m<1000?`${Math.round(m)} m`:km(m))].filter(Boolean).join('  ·  '),MA,y+52,Q);
 x.fillStyle='#ff9a5c';lletra(700,30);x.fillText(es.dia?T`Cursa del dia, ${data(es.dia,{day:'numeric',month:'long'})}`:T(es.nom),MA,y+98);x.textAlign='right';x.fillStyle='#c9d2c6';lletra(600,26);x.fillText(location.host,W-MA,y+98);
 return new Promise(f=>c.toBlob(f,'image/png'))}
export function fesComparteix(){let F=null,dades=null,sencer=null,secret=false,url='';const tanca=()=>{$('comp').hidden=true;URL.revokeObjectURL(url);url='';$('fcom').focus({preventScroll:true})},diu=t=>$('coa').textContent=t;
 const missatge=()=>T`${dades.temps?T`He fet ${dades.total} punts`:T('He corregut')} ${dades.es.dia?T('a la cursa del dia'):T`al bosc «${T(dades.es.nom)}»`} d’Orientació al bosc.${dades.temps&&dades.total?T(' Em superes?'):''}`;
 $('fcom').onclick=async()=>{$('fcom').disabled=true;try{const b=await dibuixa(dades,sencer,secret);F=new File([b],'orientacio.png',{type:'image/png'});url=URL.createObjectURL(b);$('coi').src=url;$('cob1').hidden=!navigator.canShare?.({files:[F]});$('cob2').className=$('cob1').hidden?'':'s';$('cop').textContent=secret?T('Com que és la cursa d’avui, la imatge no ensenya el mapa: així no dones pistes.'):T('L’enllaç porta al mateix bosc, amb els teus punts per superar.');diu('');$('coe').value=enllac(dades);$('comp').hidden=false;($('cob1').hidden?$('cob2'):$('cob1')).focus({preventScroll:true})}catch(e){console.error(e)}$('fcom').disabled=false};
 $('cob1').onclick=async()=>{try{await navigator.share({files:[F],text:`${missatge()} ${enllac(dades)}`})}catch(e){if(e.name!='AbortError')diu(T('No s’ha pogut compartir. Desa la imatge i copia l’enllaç.'))}};
 $('cob2').onclick=async()=>{const t=`${missatge()} ${enllac(dades)}`;try{await navigator.clipboard.writeText(t);diu(T('Copiat. Ja ho pots enganxar on vulguis.'))}catch{$('coe').focus();$('coe').select();diu(T('Copia l’enllaç d’aquí a sobre.'))}};
 $('cob3').onclick=()=>{const a=document.createElement('a');a.href=url;a.download=F.name;a.click()};$('cob4').onclick=tanca;$('comp').addEventListener('keydown',e=>{if(e.key=='Escape'){e.stopPropagation();tanca()}});
 return{posa(d,s,q){dades=d;sencer=s;secret=q;$('fcom').hidden=!d;if(!$('comp').hidden)tanca()}}}
