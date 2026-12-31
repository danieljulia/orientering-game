// Lectura del terreny, sense res de gràfics: la fan servir el mapa i el traçador d'escenaris
import{macro,camiF,bio,roques,barraques,murs}from'./mon.js';
export const M=320;      // mig costat del mapa, en metres
export const EQ=2.5;     // equidistància de les corbes de nivell
// graella de valors d'una funció f(x,z)
export function graella(f,pas,m=M){const n=Math.round(2*m/pas)+1,d=new Float32Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++)d[j*n+i]=f(i*pas-m,j*pas-m);return{n,d,pas,m}}
// isolínies (marching squares) encadenades: cada una és una llista de punts [x, z]
export function isolinies(g,niv){const{n,d,pas,m}=g,E=new Map(),pt=(a,b)=>{const u=d[a]-niv,v=d[b]-niv,t=u/(u-v),ax=a%n,ay=a/n|0,bx=b%n,by=b/n|0;return[(ax+(bx-ax)*t)*pas-m,(ay+(by-ay)*t)*pas-m]};
 const veins=new Map(),lliga=(p,q)=>{for(const[a,b]of[[p,q],[q,p]]){if(!veins.has(a))veins.set(a,[]);veins.get(a).push(b)}},cl=(a,b)=>{const k=a*n*n+b;if(!E.has(k))E.set(k,pt(a,b));return k};
 for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const a=j*n+i,b=a+1,c=a+n+1,e=a+n,k=(d[a]>niv)|(d[b]>niv)<<1|(d[c]>niv)<<2|(d[e]>niv)<<3;if(!k||k==15)continue;const N=()=>cl(a,b),L=()=>cl(b,c),S=()=>cl(e,c),O=()=>cl(a,e);
  const T={1:[[O,N]],2:[[N,L]],3:[[O,L]],4:[[L,S]],5:[[O,N],[L,S]],6:[[N,S]],7:[[O,S]],8:[[S,O]],9:[[N,S]],10:[[N,L],[S,O]],11:[[L,S]],12:[[O,L]],13:[[N,L]],14:[[O,N]]}[k];for(const[p,q]of T)lliga(p(),q())}
 const vist=new Set(),R=[],tira=k0=>{const P=[];let k=k0;while(k!==undefined&&!vist.has(k)){vist.add(k);P.push(E.get(k));k=veins.get(k).find(q=>!vist.has(q))}return P};
 for(const[k,v]of veins)if(v.length==1&&!vist.has(k))R.push(tira(k));for(const k of veins.keys())if(!vist.has(k)){const P=tira(k);P.push(P[0]);P.tancada=true;R.push(P)}return R.filter(P=>P.length>3)}
// turons i clots: màxims i mínims que al mapa surten com una corba tancada petita
export function cims(sig){const g=graella((x,z)=>sig*macro(x,z),4),{n,d}=g,R=[];for(let j=6;j<n-6;j++)for(let i=6;i<n-6;i++){const h=d[j*n+i];let mx=true;for(let b=-4;b<=4&&mx;b++)for(let a=-4;a<=4;a++)if((a||b)&&d[(j+b)*n+i+a]>=h){mx=false;break}if(!mx)continue;
  let niv=Math.floor(h/EQ)*EQ;if(h-niv<.5)niv-=EQ;const vist=new Set([j*n+i]),Q=[j*n+i];let obert=false;while(Q.length){const k=Q.pop(),x=k%n,y=k/n|0;if(x<1||y<1||x>n-2||y>n-2||vist.size>220){obert=true;break}for(const q of[k-1,k+1,k-n,k+n])if(d[q]>niv&&!vist.has(q)){vist.add(q);Q.push(q)}}if(!obert&&vist.size>=6)R.push({x:i*4-M,z:j*4-M,area:vist.size*16,al:h-niv})}return R}
export const obert=(x,z)=>bio(x,z)[3];
const dins=(o,m=M-28)=>Math.abs(o.x)<m&&Math.abs(o.z)<m;
// tots els llocs on es podria posar una fita: base és com de difícil és trobar-la un cop hi ets a prop (0 a 1)
export function llocs(){const L=[];for(const t of cims(1))L.push({x:t.x,z:t.z,desc:'Cim del turó',tipus:'turo',base:.35});for(const t of cims(-1))L.push({x:t.x,z:t.z,desc:'Fons del clot',tipus:'clot',base:.75});
 for(const t of roques(0,0,M*1.42)){let w=null;for(let k=0;k<12;k++){const a=k*.5236,q=t.s*1.25+.7,x=t.x+Math.cos(a)*q,z=t.z+Math.sin(a)*q,c=Math.abs(camiF(x,z))-.002*macro(x,z);if(!w||c>w.c)w={x,z,c}}L.push({x:w.x,z:w.z,desc:'Peu de la roca',tipus:'roca',base:.6})}
 for(const t of barraques(0,0,M*1.42)){const a=t.rot+Math.PI;L.push({x:t.x+Math.cos(a)*3.1,z:t.z+Math.sin(a)*3.1,desc:'Darrere la barraca',tipus:'barraca',base:.3})}
 for(const P of murs(0,0,M))for(const[k,s]of[[0,-1],[P.length-1,1]]){const[x,z,a]=P[k];L.push({x:x+Math.cos(a)*s*1.1,z:z+Math.sin(a)*s*1.1,desc:'Extrem del mur',tipus:'mur',base:.45})}
 return L.filter(o=>dins(o))}
export function distCami(x,z,max=140){for(let r=0;r<max;r+=4){const n=Math.max(1,r*1.6|0);let s=0;for(let k=0;k<n;k++){const a=k/n*6.2832,v=camiF(x+Math.cos(a)*r,z+Math.sin(a)*r);if(Math.abs(v)<.01)return r;if(!s)s=Math.sign(v);else if(Math.sign(v)!=s)return r}}return max}
