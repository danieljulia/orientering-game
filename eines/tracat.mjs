// Peces per fer recorreguts: les fan servir tria.mjs (els tres boscos fixos), llacs.mjs i dies.mjs (la cursa del dia)
import{setLlavor,cami,camiF,macro,bio,cella,TC,rng,roques,barraques,distMur}from'../src/mon.js';import{M,llocs,distCami,cims}from'../src/terreny.js';
const H=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const lliure=(x,z,m)=>{for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const c=cella(Math.floor(x/TC)+i,Math.floor(z/TC)+j);for(const t of c.A)if(Math.hypot(t.x-x,t.z-z)<t.R+m)return false;for(const t of c.Q)if(Math.hypot(t.x-x,t.z-z)<t.R+.12+m*.5)return false;for(const t of c.T){const ca=Math.cos(t.a),sa=Math.sin(t.a),u=Math.max(-t.L/2,Math.min(t.L/2,(x-t.x)*ca+(z-t.z)*sa));if(Math.hypot(t.x+ca*u-x,t.z+sa*u-z)<m+.3)return false}}return true};
// si hi ha un arbre al damunt, mou la fita una mica
const encaixa=o=>{for(let k=0;k<40;k++){const a=k*2.4,r=k*.05,x=o.x+Math.cos(a)*r,z=o.z+Math.sin(a)*r;if(lliure(x,z,.35))return{...o,x:+x.toFixed(2),z:+z.toFixed(2)}}return null};
const volta=(s,F)=>{let R=[s,...F,s],mi=true;const L=()=>R.slice(1).reduce((a,p,i)=>a+H(p,R[i]),0);while(mi){mi=false;for(let i=1;i<R.length-2;i++)for(let j=i+1;j<R.length-1;j++){const V=R;const a=L();R=[...R.slice(0,i),...R.slice(i,j+1).reverse(),...R.slice(j+1)];if(L()<a-.01)mi=true;else R=V}}return L()};
export function traca(ll){setLlavor(ll);const r=rng(ll*31);
 let s=null;for(let k=0;k<900&&!s;k++){const x=(r()-.5)*220,z=(r()-.5)*220;if(Math.abs(camiF(x,z))<.004&&bio(x,z)[3]<.9&&lliure(x,z,1.2))s={x:+x.toFixed(2),z:+z.toFixed(2)}}if(!s)return null;
 const L=llocs().map(encaixa).filter(Boolean);for(const o of L){o.ds=H(o,s);o.dc=distCami(o.x,o.z);o.dif=.42*Math.min(1,o.ds/380)+.33*Math.min(1,o.dc/70)+.25*o.base}
 const F=[],num={};let C=L.filter(o=>o.ds>55);while(F.length<10&&C.length){let b=null,bv=-1e9;for(const o of C){const d=Math.min(o.ds,...F.map(f=>H(f,o)));if(d<75)continue;const v=Math.min(d,170)/170-.30*(num[o.tipus]||0)+.2*r()+(F.length<2?-.004*o.ds:0);if(v>bv){bv=v;b=o}}if(!b)break;F.push(b);num[b.tipus]=(num[b.tipus]||0)+1;C=C.filter(o=>o!==b)}
 if(F.length<10)return null;F.sort((a,b)=>a.dif-b.dif);F.forEach((f,i)=>{f.punts=10*(1+(i/2|0))});
 // la primera xifra del codi diu els punts: la 53 en val 50
 for(const f of F)do f.codi=f.punts+1+(r()*9|0);while(F.some(o=>o!==f&&o.codi==f.codi));
 // com és el terreny
 let mn=1e9,mx=-1e9,ob=0,ro=0,n=0,pe=0;for(let x=-M;x<=M;x+=16)for(let z=-M;z<=M;z+=16){const h=macro(x,z),b=bio(x,z);mn=Math.min(mn,h);mx=Math.max(mx,h);ob+=b[3]>.5;ro+=b[2]>.5;pe+=Math.hypot(macro(x+4,z)-h,macro(x,z+4)-h)/4;n++}
 return{ll,s,F,des:mx-mn,ob:ob/n,ro:ro/n,pe:pe/n,L:volta(s,F),var:Object.keys(num).length,turons:cims(1).length+cims(-1).length}}
// clots naturals plens fins a un nivell, lluny de fites, sortida, corriols, murs, roques i barraques. Torna els triats i quants n'hi havia
const P=1,N=2*M/P+1,MIDES=[2100,950,380];
export function llacs(e){setLlavor(e.llavor);const H=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++)H[j*N+i]=macro(i*P-M,j*P-M);const pt=[e.sortida,...e.fites.map(f=>[f[1],f[2]])],C=[];
 for(let j=52;j<N-52;j++)for(let i=52;i<N-52;i++){const h=H[j*N+i];let ok=true;for(let b=-6;b<=6&&ok;b++)for(let a=-6;a<=6;a++)if((a||b)&&H[(j+b)*N+i+a]<=h){ok=false;break}if(!ok)continue;const x=i*P-M,z=j*P-M;const bo=[];
  for(let d=.3;d<7;d+=.1){const S=new Set([j*N+i]),Q=[j*N+i];let mal=false;while(Q.length&&!mal){const k=Q.pop(),u=k%N,v=k/N|0;if(Math.abs(u-i)>48||Math.abs(v-j)>48||S.size>3000){mal=true;break}for(const q of[k-1,k+1,k-N,k+N])if(H[q]<h+d&&!S.has(q)){S.add(q);Q.push(q)}}if(mal)break;
   const L=[...S].filter((_,k)=>k%3==0).map(k=>[k%N-M,(k/N|0)-M]);if(L.some(([a,b])=>{for(let w=0;w<8;w++)if(cami(a+3*Math.cos(w*.785),b+3*Math.sin(w*.785))>0)return true;return false})||pt.some(p=>L.some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<14))||roques(x,z,70).some(r=>L.some(q=>Math.hypot(r.x-q[0],r.z-q[1])<r.s*1.3+2))||barraques(x,z,75).some(r=>L.some(q=>Math.hypot(r.x-q[0],r.z-q[1])<8))||L.some((q,k)=>k%4==0&&distMur(q[0],q[1])<3.5))break;bo.push({x,z,niv:+(h+d).toFixed(2),area:S.size})}
  C.push(...bo)}
 // repartits, més aviat grossos, i algun a prop d'on es passa
 const seg=pt.flatMap((p,i)=>pt.slice(i+1).filter(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<230).map(q=>[p,q])),pas=c=>Math.min(...seg.map(([p,q])=>{const dx=q[0]-p[0],dz=q[1]-p[1],t=Math.max(0,Math.min(1,((c.x-p[0])*dx+(c.z-p[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(p[0]+dx*t-c.x,p[1]+dz*t-c.z)}));
 // un de gros, un de mitjà i un de petit (metres quadrats)
 const T=[];for(const m of MIDES){let b=null,bv=-1e9;for(const c of C){const d=Math.min(400,...T.map(t=>Math.hypot(t.x-c.x,t.z-c.z)));if(d<100+Math.sqrt(m)*.4)continue;const v=-3*Math.abs(Math.log(c.area/m))-pas(c)/50+Math.min(d,220)/220-Math.hypot(c.x-e.sortida[0],c.z-e.sortida[1])/300;if(v>bv){bv=v;b=c}}if(b)T.push(b)}
 return{T,n:C.length}}
