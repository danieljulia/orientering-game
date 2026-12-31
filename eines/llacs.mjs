// Tria els llacs de cada escenari i els desa a src/escenaris.js:  npm run llacs
// Són clots naturals plens fins a un nivell, lluny de fites, sortida, corriols, murs, roques i barraques
import fs from'fs';import{ESCENARIS}from'../src/escenaris.js';import{setLlavor,macro,cami,roques,barraques,distMur,vora,LLACS}from'../src/mon.js';
const M=320,P=1,N=2*M/P+1,MIDES=[2100,950,380];let src=fs.readFileSync('src/escenaris.js','utf8');
for(const e of ESCENARIS){setLlavor(e.llavor);const H=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++)H[j*N+i]=macro(i*P-M,j*P-M);const pt=[e.sortida,...e.fites.map(f=>[f[1],f[2]])],C=[];
 for(let j=52;j<N-52;j++)for(let i=52;i<N-52;i++){const h=H[j*N+i];let ok=true;for(let b=-6;b<=6&&ok;b++)for(let a=-6;a<=6;a++)if((a||b)&&H[(j+b)*N+i+a]<=h){ok=false;break}if(!ok)continue;const x=i*P-M,z=j*P-M;const bo=[];
  for(let d=.3;d<7;d+=.1){const S=new Set([j*N+i]),Q=[j*N+i];let mal=false;while(Q.length&&!mal){const k=Q.pop(),u=k%N,v=k/N|0;if(Math.abs(u-i)>48||Math.abs(v-j)>48||S.size>3000){mal=true;break}for(const q of[k-1,k+1,k-N,k+N])if(H[q]<h+d&&!S.has(q)){S.add(q);Q.push(q)}}if(mal)break;
   const L=[...S].filter((_,k)=>k%3==0).map(k=>[k%N-M,(k/N|0)-M]);if(L.some(([a,b])=>{for(let w=0;w<8;w++)if(cami(a+3*Math.cos(w*.785),b+3*Math.sin(w*.785))>0)return true;return false})||pt.some(p=>L.some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<14))||roques(x,z,70).some(r=>L.some(q=>Math.hypot(r.x-q[0],r.z-q[1])<r.s*1.3+2))||barraques(x,z,75).some(r=>L.some(q=>Math.hypot(r.x-q[0],r.z-q[1])<8))||L.some((q,k)=>k%4==0&&distMur(q[0],q[1])<3.5))break;bo.push({x,z,niv:+(h+d).toFixed(2),area:S.size})}
  C.push(...bo)}
 // repartits, més aviat grossos, i algun a prop d'on es passa
 const seg=pt.flatMap((p,i)=>pt.slice(i+1).filter(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<230).map(q=>[p,q])),pas=c=>Math.min(...seg.map(([p,q])=>{const dx=q[0]-p[0],dz=q[1]-p[1],t=Math.max(0,Math.min(1,((c.x-p[0])*dx+(c.z-p[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(p[0]+dx*t-c.x,p[1]+dz*t-c.z)}));
 // un de gros, un de mitjà i un de petit (metres quadrats)
 const T=[];for(const m of MIDES){let b=null,bv=-1e9;for(const c of C){const d=Math.min(400,...T.map(t=>Math.hypot(t.x-c.x,t.z-c.z)));if(d<100+Math.sqrt(m)*.4)continue;const v=-3*Math.abs(Math.log(c.area/m))-pas(c)/50+Math.min(d,220)/220-Math.hypot(c.x-e.sortida[0],c.z-e.sortida[1])/300;if(v>bv){bv=v;b=c}}if(b)T.push(b)}
 console.log(e.id,'possibles',C.length,T.map(t=>`(${t.x}, ${t.z}) ${t.area} m², a ${Math.hypot(t.x-e.sortida[0],t.z-e.sortida[1])|0} m de la sortida`).join(' | '));
 src=src.replace(new RegExp(`(\\{id:'${e.id}'.*?sortida:\\[[^\\]]*\\],)(llacs:\\[.*?\\]\\],)?fites`,'s'),(_,a)=>`${a}llacs:${JSON.stringify(T.map(t=>[t.x,t.z,t.niv]))},fites`)}
fs.writeFileSync('src/escenaris.js',src);
