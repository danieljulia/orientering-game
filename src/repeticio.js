// Repetició de la cursa: tots els corredors es mouen alhora sobre el mapa. Els recorreguts són punts [x, z, dècimes de segon]
import{T}from'./t.js';import{pintaTraç}from'./mapa.js';import{M}from'./terreny.js';
const $=i=>document.getElementById(i),mmss=t=>`${t/60|0}:${String(t%60|0).padStart(2,'0')}`,CUA=45;
export class Repeticio{
 constructor(){Object.assign(this,{t:0,va:false,vel:30,C:[],fi:0,rf:0});
  $('rpb').onclick=()=>this.va?this.para():this.engega();$('rpt').oninput=()=>{this.t=+$('rpt').value;this.para();this.pinta()};
  for(const b of document.querySelectorAll('#rpv button'))b.onclick=()=>{this.vel=+b.dataset.v;this.velocitat()};this.velocitat()}
 velocitat(){for(const b of document.querySelectorAll('#rpv button'))b.setAttribute('aria-pressed',+b.dataset.v==this.vel)}
 // C: corredors, [{nom, c: color, r: recorregut, fetes: {fita: segons}, temps, jo}]; sencer: la imatge amb els recorreguts acabats
 posa(es,mapa,sencer,C){this.tanca();this.es=es;this.sencer=sencer;const lloc=Object.fromEntries(es.fites.map(f=>[f[0],f]));
  this.C=C.map(c=>{const P=(c.r||[]).filter(p=>Number.isFinite(p[2])).map(([x,z,t])=>[x,z,t/10]);if(P.length)for(const k in c.fetes)if(lloc[k])P.push([lloc[k][1],lloc[k][2],c.fetes[k]]);if(P.length&&c.temps)P.push([...es.sortida,c.temps]);P.sort((a,b)=>a[2]-b[2]);return{...c,P}}).filter(c=>c.P.length>1).sort((a,b)=>!!a.jo-!!b.jo);
  this.fi=Math.max(0,...this.C.map(c=>c.P[c.P.length-1][2]));const pot=this.fi>3;$('rep').hidden=!pot;if(!pot)return;
  // el fons no canvia: el mapa i les fites, sense cap recorregut. Més petit que el mapa sencer, perquè vagi fi també al telèfon
  const W=this.W=Math.min(1400,mapa.width),b=this.base=document.createElement('canvas'),o=document.createElement('canvas');b.width=b.height=W;pintaTraç(o,W,es,{});const x=b.getContext('2d');x.drawImage(mapa,0,0,W,W);x.drawImage(o,0,0);
  this.F=this.C.flatMap(c=>Object.entries(c.fetes).filter(([k])=>lloc[k]).map(([k,t])=>({t,c,f:lloc[k]}))).sort((a,b)=>a.t-b.t);$('rpt').max=this.fi;this.t=this.fi;this.text()}
 engega(){if(this.t>=this.fi)this.t=0;this.va=true;$('rpb').textContent=T('Pausa');let a=performance.now();const pas=n=>{if(!this.va)return;this.t=Math.min(this.fi,this.t+Math.min(100,n-a)/1e3*this.vel);a=n;this.pinta();if(this.t>=this.fi)return this.para();this.rf=requestAnimationFrame(pas)};this.rf=requestAnimationFrame(pas)}
 para(){this.va=false;cancelAnimationFrame(this.rf);$('rpb').textContent=this.t>=this.fi?T('Torna a veure la cursa'):T('Continua')}
 tanca(){this.t=this.fi;this.para();this.base=null;this.C=[]}
 // índex de l'últim punt abans de t
 i(P,t){let a=0,b=P.length-1;while(a<b){const m=a+b+1>>1;P[m][2]<=t?a=m:b=m-1}return a}
 text(){$('rpt').value=this.t;$('rph').textContent=T`${mmss(this.t)} de ${mmss(this.fi)}`;$('rpt').setAttribute('aria-valuetext',mmss(this.t));const u=this.F.filter(e=>e.t<=this.t).pop(),ar=this.C.filter(c=>c.temps&&c.temps<=this.t).sort((a,b)=>b.temps-a.temps)[0];
  $('rpq').textContent=ar&&(!u||ar.temps>=u.t)?(ar.jo?T`${mmss(ar.temps)}  Tu arribes a la sortida`:T`${mmss(ar.temps)}  ${ar.nom} arriba a la sortida`):u?(u.c.jo?T`${mmss(u.t)}  Tu marques la ${u.f[0]}`:T`${mmss(u.t)}  ${u.c.nom} marca la ${u.f[0]}`):T('Sortida')}
 // on és cadascú ara mateix: [C corredor, x, z, i últim punt, p punts, fet si ja ha acabat]
 ara(){const t=this.t;return this.C.map(C=>{const{P,fetes}=C,i=this.i(P,t),a=P[i],b=P[i+1],k=b&&t>a[2]?(t-a[2])/(b[2]-a[2]||1):0;let p=0;for(const[q,,,v]of this.es.fites)if(fetes[q]<=t)p+=v;return{C,i,p,x:a[0]+(b?(b[0]-a[0])*k:0),z:a[1]+(b?(b[1]-a[1])*k:0),fet:!b}})}
 // vol: en la repetició volant el mapa no es veu, i no cal pintar-lo
 pinta(){const f=$('fm'),x=f.getContext('2d');this.text();if(this.vol)return;if(this.t>=this.fi&&!this.va||!this.base){if(f.width!=this.sencer.width)f.width=f.height=this.sencer.width;x.drawImage(this.sencer,0,0);return}
  const W=this.W,e=W/(2*M),X=v=>(v+M)*e,t=this.t,G=innerWidth<760?2:1.35;if(f.width!=W)f.width=f.height=W;x.drawImage(this.base,0,0);x.lineJoin=x.lineCap='round';const N=[];
  for(const{P,c,nom,jo,fetes}of this.C){const i=this.i(P,t),a=P[i],b=P[i+1],k=b&&t>a[2]?(t-a[2])/(b[2]-a[2]||1):0,px=X(a[0]+(b?(b[0]-a[0])*k:0)),pz=X(a[1]+(b?(b[1]-a[1])*k:0));
   const tr=(j,am,co,al)=>{x.globalAlpha=al;x.strokeStyle=co;x.lineWidth=am*e*G;x.beginPath();for(;j<=i;j++)x.lineTo(X(P[j][0]),X(P[j][1]));x.lineTo(px,pz);x.stroke()};tr(0,1.4,c,.45);const j=this.i(P,Math.max(0,t-CUA));tr(j,3.6,'#1c1c1c',.8);tr(j,2.4,c,1);x.globalAlpha=1;
   let p=0;for(const[q,,,v]of this.es.fites)if(fetes[q]<=t)p+=v;N.push({px,pz,c,jo,s:`${nom} ${p}`})}
  // una rodona que s'obre quan algú marca una fita
  for(const{t:u,c,f}of this.F)if(t>=u&&t-u<this.vel*.9){const k=(t-u)/(this.vel*.9);x.globalAlpha=1-k;x.strokeStyle=c.c;x.lineWidth=5*e*G;x.beginPath();x.arc(X(f[1]),X(f[2]),(9+22*k)*e,0,7);x.stroke()}x.globalAlpha=1;
  x.font=`700 ${10.5*G*e}px Figtree,system-ui,sans-serif`;x.textBaseline='middle';x.textAlign='left';const h=15*G*e,oc=[];
  for(const n of N){x.fillStyle=n.c;x.strokeStyle='#1c1c1c';x.lineWidth=1.6*e*G;x.beginPath();x.arc(n.px,n.pz,(n.jo?6.5:5.2)*e*G,0,7);x.fill();x.stroke()}
  // els noms, sense que es tapin: si no hi caben, baixen
  for(const n of N.reverse()){const w=x.measureText(n.s).width+8*e*G;let a=n.px+9*e*G,b=n.pz-h/2;if(a+w>W)a=n.px-9*e*G-w;for(let k=0;k<9&&oc.some(o=>a<o[0]+o[2]&&a+w>o[0]&&b<o[1]+h&&b+h>o[1]);k++)b+=h*1.05;b=Math.max(0,Math.min(W-h,b));oc.push([a,b,w]);x.fillStyle='rgba(18,27,20,.86)';x.fillRect(a,b,w,h);x.fillStyle=n.c=='#26262b'?'#fffefa':n.c;x.fillRect(a,b,3*e*G,h);x.fillStyle='#fffefa';x.fillText(n.s,a+5.5*e*G,b+h/2)}}}
