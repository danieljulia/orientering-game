// Traçador: busca llavors amb bon terreny, hi posa la sortida i 10 fites i ho desa a src/escenaris.js
//   npm run escenaris   (després, npm run llacs per tornar-hi a posar els llacs)
import fs from'fs';import{setLlavor,cami,camiF,macro,bio,cella,TC,rng}from'../src/mon.js';import{M,llocs,distCami,cims}from'../src/terreny.js';
const H=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const lliure=(x,z,m)=>{for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const c=cella(Math.floor(x/TC)+i,Math.floor(z/TC)+j);for(const t of c.A)if(Math.hypot(t.x-x,t.z-z)<t.R+m)return false;for(const t of c.Q)if(Math.hypot(t.x-x,t.z-z)<t.R+.12+m*.5)return false;for(const t of c.T){const ca=Math.cos(t.a),sa=Math.sin(t.a),u=Math.max(-t.L/2,Math.min(t.L/2,(x-t.x)*ca+(z-t.z)*sa));if(Math.hypot(t.x+ca*u-x,t.z+sa*u-z)<m+.3)return false}}return true};
// si hi ha un arbre al damunt, mou la fita una mica
const encaixa=o=>{for(let k=0;k<40;k++){const a=k*2.4,r=k*.05,x=o.x+Math.cos(a)*r,z=o.z+Math.sin(a)*r;if(lliure(x,z,.35))return{...o,x:+x.toFixed(2),z:+z.toFixed(2)}}return null};
const volta=(s,F)=>{let R=[s,...F,s],mi=true;const L=()=>R.slice(1).reduce((a,p,i)=>a+H(p,R[i]),0);while(mi){mi=false;for(let i=1;i<R.length-2;i++)for(let j=i+1;j<R.length-1;j++){const V=R;const a=L();R=[...R.slice(0,i),...R.slice(i,j+1).reverse(),...R.slice(j+1)];if(L()<a-.01)mi=true;else R=V}}return L()};
function traca(ll){setLlavor(ll);const r=rng(ll*31);
 let s=null;for(let k=0;k<900&&!s;k++){const x=(r()-.5)*220,z=(r()-.5)*220;if(Math.abs(camiF(x,z))<.004&&bio(x,z)[3]<.9&&lliure(x,z,1.2))s={x:+x.toFixed(2),z:+z.toFixed(2)}}if(!s)return null;
 const L=llocs().map(encaixa).filter(Boolean);for(const o of L){o.ds=H(o,s);o.dc=distCami(o.x,o.z);o.dif=.42*Math.min(1,o.ds/380)+.33*Math.min(1,o.dc/70)+.25*o.base}
 const F=[],num={};let C=L.filter(o=>o.ds>55);while(F.length<10&&C.length){let b=null,bv=-1e9;for(const o of C){const d=Math.min(o.ds,...F.map(f=>H(f,o)));if(d<75)continue;const v=Math.min(d,170)/170-.30*(num[o.tipus]||0)+.2*r()+(F.length<2?-.004*o.ds:0);if(v>bv){bv=v;b=o}}if(!b)break;F.push(b);num[b.tipus]=(num[b.tipus]||0)+1;C=C.filter(o=>o!==b)}
 if(F.length<10)return null;F.sort((a,b)=>a.dif-b.dif);F.forEach((f,i)=>{f.punts=10*(1+(i/2|0))});
 // la primera xifra del codi diu els punts: la 53 en val 50
 for(const f of F)do f.codi=f.punts+1+(r()*9|0);while(F.some(o=>o!==f&&o.codi==f.codi));
 // com és el terreny
 let mn=1e9,mx=-1e9,ob=0,ro=0,n=0,pe=0;for(let x=-M;x<=M;x+=16)for(let z=-M;z<=M;z+=16){const h=macro(x,z),b=bio(x,z);mn=Math.min(mn,h);mx=Math.max(mx,h);ob+=b[3]>.5;ro+=b[2]>.5;pe+=Math.hypot(macro(x+4,z)-h,macro(x,z+4)-h)/4;n++}
 return{ll,s,F,des:mx-mn,ob:ob/n,ro:ro/n,pe:pe/n,L:volta(s,F),var:Object.keys(num).length,turons:cims(1).length+cims(-1).length}}
const T=[];for(let ll=1;ll<=260;ll++){const t=traca(ll);if(t&&t.var>=4&&t.ob>.05&&t.ob<.35&&t.ro<.55)T.push(t)}
console.log('candidats',T.length);
// tres caràcters: suau, variat i trencat
const agafa=(v,ja)=>T.filter(t=>!ja.includes(t)).sort((a,b)=>v(b)-v(a))[0];
const suau=agafa(t=>-t.pe*6+t.ob*1.5-t.L/2500,[]),dur=agafa(t=>t.pe*8+t.turons*.03,[suau]),mig=agafa(t=>t.var*.3+t.ob+t.ro-Math.abs(t.ro-.3)*2-Math.abs(t.pe-.2)*5,[suau,dur]);
const N=[['planer','Bosc planer','Poc desnivell i clarianes: per començar.',suau,10],['mosaic','Mosaic','Pinedes, rouredes i prats barrejats.',mig,12],['turons','Turons i clots','Molt relleu: aquí manen les corbes de nivell.',dur,13]];
let o='// Fet amb eines/tria.mjs. Cada escenari és la llavor del bosc, la sortida i les fites: el terreny el calcula cada navegador\n// fites: [codi, x, z, punts, descripció]\nexport const ESCENARIS=[\n';
for(const[id,nom,text,t,min]of N){console.log(id,'llavor',t.ll,'desnivell',t.des.toFixed(0),'pendent',t.pe.toFixed(3),'obert',t.ob.toFixed(2),'roureda',t.ro.toFixed(2),'volta',t.L.toFixed(0)+' m');console.log('  '+t.F.map(f=>`${f.codi}:${f.punts} ${f.tipus} ${f.ds|0}m camí ${f.dc}`).join(' | '));
 o+=` {id:'${id}',nom:'${nom}',text:'${text}',llavor:${t.ll},minuts:${min},volta:${Math.round(t.L)},sortida:[${t.s.x},${t.s.z}],fites:[\n${t.F.map(f=>`  [${f.codi},${f.x},${f.z},${f.punts},'${f.desc}']`).join(',\n')}]},\n`}
fs.writeFileSync('src/escenaris.js',o+'];\n');
