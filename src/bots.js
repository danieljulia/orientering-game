// Rivals virtuals: trien fites, busquen camí, es cansen, xoquen i s'equivoquen. Aquí no hi ha res de gràfics: també corre amb node
// (eines/bots.mjs) per ajustar els nivells. Les velocitats i l'energia són les mateixes que les de qui juga
import{T,GENT}from'./t.js';import{macro,cami,bio,camp,vora,fondaria,distMur,roques,blocs,barraques,cella,TC,LLOCS,rodones,noise,clamp,lerp,sm,LLACS}from'./mon.js';import{M}from'./terreny.js';import{punts,multa,lloc,ABAST,MARGE}from'./normes.js';
export const NIVELLS=[['facil',T('Principiants')],['mitja',T('Bons')],['dificil',T('Experts')]];
// ritme: part de la velocitat màxima. llegir: segons mirant el mapa a cada fita. perd: probabilitat de no trobar la fita a la primera, i radi: a
// quants metres va a parar. vista: quant té en compte el terreny en triar camí. marge: part del temps que es guarda. onada: quant es desvia
const N={facil:{ritme:.56,llegir:[10,19],perd:.5,radi:[18,42],busca:[2,4],vista:.35,marge:.24,onada:.42,baix:.05,alt:.6},
 mitja:{ritme:.74,llegir:[4,8],perd:.28,radi:[12,30],busca:[1,3],vista:.75,marge:.16,onada:.26,baix:.12,alt:.75},
 dificil:{ritme:.84,llegir:[3,6],perd:.16,radi:[7,16],busca:[1,1],vista:1,marge:.08,onada:.13,baix:.2,alt:.85}};
// caràcters: canvien una mica el nivell. valor: quant pesen els punts d'una fita davant de la distància
const ESTILS=[{ritme:1,marge:0,valor:1},{ritme:1.08,marge:-.05,valor:1,baix:-1},{ritme:.96,marge:.09,valor:.7},{ritme:1,marge:-.02,valor:1.6},{ritme:.94,marge:.02,valor:1,perd:.6}];
const P=4,LG=M+40,n=2*LG/P|0,NN=n*n,DI=[1,-1,n,-n,n+1,n-1,-n+1,-n-1];
const cel=(x,z)=>clamp((z+LG)/P|0,0,n-1)*n+clamp((x+LG)/P|0,0,n-1),cx=k=>(k%n+.5)*P-LG,cz=k=>((k/n|0)+.5)*P-LG;
const sol=(x,z,her)=>{const B=bio(x,z);return lerp(1-.26*sm(.2,.6,B[2])*(1-B[3])-.12*sm(.3,.8,B[4])-her,1.08,cami(x,z))};
// Camins: per a cada fita i la sortida, quant costa arribar-hi des de qualsevol lloc del mapa (Dijkstra) i cap on s'ha d'anar.
// Es calcula a trossos, perquè el joc no s'aturi: cada pas del generador són pocs mil·lisegons
export class Camins{constructor(es,niv){this.es=es;this.vi=N[niv].vista;this.F={};this.llest=false;this.g=this.fes()}
 // feina durant uns quants ms; diu si ja està
 treballa(ms){const a=performance.now();while(!this.llest&&performance.now()-a<ms)if(this.g.next().done)this.llest=true;return this.llest}
 *fes(){const C=this.c=new Float32Array(NN),H=new Float32Array(NN),vi=this.vi;for(let j=0;j<n;j++){for(let i=0;i<n;i++){const k=j*n+i,x=cx(k),z=cz(k);H[k]=macro(x,z);let s=sol(x,z,.04);const v=LLACS().length?vora(x,z):99;if(v<1.5)s*=v<-.8?0:.7;C[k]=s>0?1/lerp(.9,s,vi):0}if(j%6==5)yield}
  const posa=(x,z,r,f)=>{for(let b=-r;b<=r;b+=P/2)for(let a=-r;a<=r;a+=P/2){const k=cel(x+a,z+b);if(Math.hypot(cx(k)-x,cz(k)-z)<=r)f(k)}};
  for(const t of blocs(0,0,LG*1.5))posa(t.x,t.z,t.s*1.15+.6,k=>C[k]=0);for(const t of barraques(0,0,LG*1.5))posa(t.x,t.z,3,k=>C[k]=0);for(const o of LLOCS())for(const[x,z,r]of rodones(o))posa(x,z,r+.4,k=>C[k]=0);yield;
  for(let j=0;j<n;j++){for(let i=0;i<n;i++){const k=j*n+i;if(C[k]&&distMur(cx(k),cz(k))<2.2)C[k]*=1+.35*vi}if(j%6==5)yield}
  for(const[c,x,z]of[...this.es.fites,['s',...this.es.sortida]]){this.F[c]=this.camp(x,z,C,H);yield}}
 camp(x,z,C,H){const D=new Float32Array(NN).fill(1e9),S=new Int32Array(NN).fill(-1),K=[],V=[],k0=cel(x,z);const puja=(k,v)=>{let i=K.length;K.push(k);V.push(v);while(i){const p=i-1>>1;if(V[p]<=v)break;K[i]=K[p];V[i]=V[p];i=p}K[i]=k;V[i]=v},treu=()=>{const k=K[0],uk=K.pop(),uv=V.pop(),L=K.length;if(L){let i=0;for(;;){let c=2*i+1;if(c>=L)break;if(c+1<L&&V[c+1]<V[c])c++;if(V[c]>=uv)break;K[i]=K[c];V[i]=V[c];i=c}K[i]=uk;V[i]=uv}return k};
  D[k0]=0;puja(k0,0);while(K.length){const v=V[0],k=treu();if(v>D[k])continue;const i=k%n,j=k/n|0;if(i<1||j<1||i>n-2||j>n-2)continue;for(let q=0;q<8;q++){const m=k+DI[q];if(!C[m])continue;if(q>3&&(!C[k+(DI[q]>0?n:-n)]||!C[k+(DI[q]==n+1||DI[q]==-n+1?1:-1)])&&k!==k0)continue;
    // el cost és d'anar de m cap a k, que és el sentit en què es correrà
    const d=q<4?P:P*1.4142,g=(H[k]-H[m])/d,p=1/clamp(1-g*.744,.40,1.12),e=v+d*(C[m]+(C[k]||C[m]))/2*lerp(1,p,this.vi);if(e<D[m]){D[m]=e;S[m]=k;puja(m,e)}}}return{D,S,x,z}}
 // cost des d'un punt. Si cau dins d'un obstacle, val el del veí més barat
 lliure(f,x,z){let k=cel(x,z);if(f.D[k]<1e9)return k;let m=k,b=1e9;for(let r=1;r<6&&b==1e9;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const q=cel(x+i*P,z+j*P);if(f.D[q]<b){b=f.D[q];m=q}}return m}
 cost(c,x,z){const f=this.F[c];return Math.min(f.D[this.lliure(f,x,z)],1e6)}
 cap(c,x,z,pas){const f=this.F[c];let k=this.lliure(f,x,z);for(let i=0;i<pas&&f.S[k]>=0;i++)k=f.S[k];return[cx(k),cz(k)]}}
// obstacles d'una cel·la d'arbres: rodones [x, z, radi, matèria] i troncs a terra [x, z, dx, dz, mig llarg]
let OB=new Map();export const oblidaBosc=()=>{OB=new Map()};
function obstacles(i,j){const k=i+','+j;let o=OB.get(k);if(o)return o;const c=cella(i,j),R=[],T=[],x=(i+.5)*TC,z=(j+.5)*TC;for(const t of c.A)R.push([t.x,t.z,t.R+.24,t.j?'prim':'tronc']);for(const q of c.Q)R.push([q.x,q.z,q.R*.95+.12,'pedra']);for(const t of blocs(x,z,TC*.72))R.push([t.x,t.z,t.s*1.1+.2,'pedra']);for(const t of barraques(x,z,TC*.72+3))R.push([t.x,t.z,2.55,'pedra']);for(const t of LLOCS())for(const[a,b,r]of rodones(t))if(Math.hypot(a-x,b-z)<TC*.72+r)R.push([a,b,r,'tronc']);
 for(const t of c.T)if(t.m<6)T.push([t.x,t.z,Math.cos(t.a),Math.sin(t.a),t.L/2]);else if(t.m==9)R.push([t.x,t.z,.45,'tronc']);o={R,T};OB.set(k,o);return o}
export class Bot{constructor(i,niv,es,cam,V,EN,XO,aj,rnd=Math.random){const n0=N[niv],e=ESTILS[i%ESTILS.length],g=this.niv={...n0};g.ritme*=e.ritme*(.9+.2*rnd())*aj.velocitat;g.marge+=e.marge;g.perd*=(e.perd||1)*aj.errors;g.baix=e.baix<0?0:g.baix+.22*rnd();g.alt=Math.min(1,g.alt-.15+.3*rnd());this.lateral=(rnd()-.5)*9;this.valor=e.valor;Object.assign(this,{i,es,cam,V,EN,XO,rnd,t:0,fetes:{},ordre:[],rastre:[],m:0,temps:0,plega:false,en:1,cansat:false,recupera:false,atur:0,len:0,h:0,vh:0,vx:0,vz:0,obj:null,punt:null,cua:[],pausa:rnd()*1.2*n0.llegir[0]*.6,tx:-9,xoc:0,enc:0,mira:0,lat:0,sem:rnd()*999});
  [this.x,this.z]=lloc(es,i+2);this.cara=Math.atan2(es.sortida[0]-this.x,es.sortida[1]-this.z);this.gust={};for(const f of es.fites)this.gust[f[0]]=.6+.8*rnd();this.rastre.push([Math.round(this.x),Math.round(this.z),0])}
 R(a,b){return a+(b-a)*this.rnd()}
 // metres de cost que fa per segon, comptant que s'ha d'aturar a recuperar
 get mitjana(){const{niv:g,V,EN}=this,c=EN.corrent,p=EN.parat;return V.correr*g.ritme*c/(c+p)*.9}
 queda(){return this.es.minuts*60-this.t}
 // tria la fita següent. Principiants: la que els crida més, d'una en una. Els altres: la millor volta sencera amb el temps que queda
 tria(){const{es,cam,niv:g}=this,L=es.fites.filter(f=>this.fetes[f[0]]===undefined),v=this.mitjana,extra=(g.llegir[0]+g.llegir[1])/2+g.perd*g.radi[1]*2/v,T=this.queda()-g.marge*es.minuts*60,tor=L.map(f=>cam.cost('s',f[1],f[2])/v),ini=L.map(f=>cam.cost(f[0],this.x,this.z)/v*this.R(.85,1.2)+extra);if(!L.length)return's';
  const val=L.map(f=>f[3]**this.valor*this.gust[f[0]]);if(g.vista<.5){let m=-1,b=0;L.forEach((f,i)=>{const q=val[i]**.6/ini[i];if(ini[i]+tor[i]<T&&q>b){b=q;m=i}});return m<0?'s':L[m][0]}
  const K=L.length,Z=1<<K,D=new Float32Array(Z*K).fill(1e9),A=new Int8Array(Z*K).fill(-1),E=L.map(a=>L.map(b=>cam.cost(b[0],a[1],a[2])/v+extra));for(let i=0;i<K;i++){D[(1<<i)*K+i]=ini[i];A[(1<<i)*K+i]=i}
  let mi=-1,bo=-1;for(let m=1;m<Z;m++){let s=0;for(let i=0;i<K;i++)if(m>>i&1)s+=val[i];for(let i=0;i<K;i++){const d=D[m*K+i];if(d>=T)continue;if(d+tor[i]<T){const q=s*100-(d+tor[i])*.5;if(q>bo){bo=q;mi=A[m*K+i]}}for(let j=0;j<K;j++)if(!(m>>j&1)){const o=(m|1<<j)*K+j,e=d+E[i][j];if(e<D[o]){D[o]=e;A[o]=A[m*K+i]}}}}return mi<0?'s':L[mi][0]}
 // decideix on va, i si hi anirà de dret o a parar a un altre lloc
 decideix(){let c=this.tria();if(c=='s'&&!this.ordre.length)c=[...this.es.fites].sort((a,b)=>this.cam.cost(a[0],this.x,this.z)-this.cam.cost(b[0],this.x,this.z))[0][0];this.obj=c;this.cua=[];this.enc=0;const g=this.niv;if(c=='s'){const[x,z]=this.es.sortida;this.on=[x,z];return}const f=this.es.fites.find(f=>f[0]==c);this.on=[f[1],f[2]];
  if(this.rnd()<g.perd){const a=this.rnd()*6.283,r=this.R(...g.radi);this.cua.push([f[1]+Math.cos(a)*r,f[2]+Math.sin(a)*r]);for(let i=0,k=Math.round(this.R(...g.busca))-1;i<k;i++){const w=a+this.R(-2,2),q=r*this.R(.4,1);this.cua.push([f[1]+Math.cos(w)*q,f[2]+Math.sin(w)*q])}this.cua=this.cua.filter(p=>vora(...p)>2&&Math.abs(p[0])<M&&Math.abs(p[1])<M)}}
 pas(dt){if(this.temps||this.plega)return;this.t+=dt;const{niv:g,V,EN,XO}=this,t=this.t;if(this.queda()<-MARGE){this.plega=true;return}
  if(!this.obj)this.decideix();
  // amb el temps just, deixa la fita i torna
  if(this.obj!='s'&&this.ordre.length&&(this.tq=(this.tq||0)-dt)<0){this.tq=3;const v=this.mitjana;if(this.cam.cost('s',this.x,this.z)/v>this.queda()-g.marge*this.es.minuts*30-Math.hypot(this.on[0]-this.x,this.on[1]-this.z)/v){this.obj='s';this.on=this.es.sortida;this.cua=[]}}
  const d=Math.hypot(this.on[0]-this.x,this.on[1]-this.z);if(this.obj=='s'){if(d<ABAST){this.temps=Math.round(t*10)/10;this.apunta(true);return this.diu?.('arriba')}}else if(d<ABAST-.3){const c=this.obj;this.fetes[c]=Math.round(t*10)/10;this.ordre.push(c);this.obj=null;this.pausa=this.R(...g.llegir);this.diu?.('fita',c)}
  // energia: corre fins que li'n queda poca, i llavors s'atura a recuperar mirant el mapa
  let quiet=false;if(this.atur>0){this.atur-=dt;quiet=true}else if(this.pausa>0){this.pausa-=dt;quiet=true}if(this.len>0)this.len-=dt;if(this.en<=g.baix)this.recupera=true;if(this.en>=g.alt)this.recupera=false;
  const curt=d<25&&this.obj;if(this.recupera&&!curt)quiet=true;if(this.en<=0)this.cansat=true;else if(this.cansat&&this.en>=EN.minimPerCorrer)this.cansat=false;const cor=!quiet&&!this.cansat&&this.len<=0&&!(this.recupera&&curt);this.en=clamp(this.en+dt*(cor?-1/EN.corrent:quiet?1/EN.parat:1/EN.caminant));
  // cap on: seguint el camí calculat; a prop, de dret
  let ax=0,az=0;if(!quiet&&this.obj){let p;const q=this.cua[0];if(q&&Math.hypot(q[0]-this.x,q[1]-this.z)<3){this.cua.shift();this.pausa=this.R(.6,2.2)}
   const lluny=q?d>g.radi[1]*1.6&&Math.hypot(q[0]-this.x,q[1]-this.z)>g.radi[1]*1.3:d>9;p=lluny?this.cam.cap(this.obj,this.x,this.z,4):q||this.on;if(lluny&&d>30){const u=p[0]-this.x,w=p[1]-this.z,h=Math.hypot(u,w)||1,a=p[0]+w/h*this.lateral,b=p[1]-u/h*this.lateral;if(this.cam.c[cel(a,b)])p=[a,b]}const w=Math.atan2(p[0]-this.x,p[1]-this.z)+(lluny||q?(noise(t*.22,this.sem,3)-.5)*2*g.onada:0);ax=Math.sin(w);az=Math.cos(w)}
  // obstacles: aparta's del primer que té al davant
  const I=Math.floor(this.x/TC),J=Math.floor(this.z/TC),L=[],TT=[];for(let j=J-1;j<=J+1;j++)for(let i=I-1;i<=I+1;i++){const o=obstacles(i,j);for(const s of o.R)if(Math.hypot(s[0]-this.x,s[1]-this.z)<s[2]+6)L.push(s);for(const s of o.T)if(Math.hypot(s[0]-this.x,s[1]-this.z)<s[4]+3)TT.push(s)}
  const sp=Math.hypot(this.vx,this.vz);if(ax||az){let b=1e9,o=null;const A=1+sp*(.34+.3*g.vista);for(const s of L){const u=s[0]-this.x,v=s[1]-this.z,e=u*ax+v*az,l=u*az-v*ax;if(e>0&&e-s[2]<A&&Math.abs(l)<s[2]+.35&&e-s[2]<b){b=e-s[2];o=[l,s[2]+.45,e]}}
   if(o){if(!this.lat||t>this.tl)this.lat=o[0]>0?-1:1;this.tl=t+.5;const k=clamp((o[1]+this.lat*-o[0]*-1)/Math.max(.8,o[2]),.25,2.2),s=this.lat*k;const x=ax+az*s,z=az-ax*s,h=Math.hypot(x,z);ax=x/h;az=z/h}else if(t>(this.tl||0))this.lat=0}
  const O=ax||az?camp(this.x,this.z,false):null,B=ax||az?sol(this.x,this.z,O?.14*sm(.3,.8,O[2]):0):1;let v=0;if(ax||az){const pe=macro(this.x+ax*.6,this.z+az*.6)-macro(this.x-ax*.6,this.z-az*.6);v=(cor?V.correr*g.ritme:V.caminar)*B*(1-.55*sm(.9,.3,distMur(this.x,this.z)))*clamp(1-pe*.62,.40,1.12)*(1-.62*sm(.03,.65,fondaria(this.x,this.z)));if(d<8&&this.obj)v=Math.min(v,2.2+d*.8)}
  const k=1-Math.exp(-dt*(this.h>0?1.2:v?5:8));this.vx+=(ax*v-this.vx)*k;this.vz+=(az*v-this.vz)*k;let x=this.x+this.vx*dt,z=this.z+this.vz*dt;
  // troncs a terra: els salta
  if(this.h<=0&&sp>1)for(const s of TT){const f=(x,z)=>{const u=x-s[0],w=z-s[1],e=clamp(u*s[2]+w*s[3],-s[4],s[4]);return Math.hypot(u-s[2]*e,w-s[3]*e)},a=f(x,z);if(a<.5+sp*.16&&f(x+this.vx*.1,z+this.vz*.1)<a-.02*sp){this.vh=5.1;this.h=.01;break}}
  if(this.h>0){this.h+=this.vh*dt;this.vh-=13*dt;if(this.h<=0)this.h=0}
  this.xoc=Math.max(0,this.xoc-dt);for(const[a,b,r,m]of L){const u=x-a,w=z-b,q=Math.hypot(u,w);if(q>=r)continue;const ux=u/(q||1),uz=w/(q||1),vn=this.vx*ux+this.vz*uz;x=a+ux*r;z=b+uz*r;if(vn<0){const e=this.vx*-uz+this.vz*ux;const l=(e<0?-1:1)*-vn*.7*dt;x-=uz*l;z+=ux*l;if(t-this.tx>.8&&-vn>.9&&-vn>sp*.45){this.tx=t;if(m=='prim')this.len=XO.frenada;else if(sp>V.caminar*1.4){this.atur=XO.aturada;this.xoc=.4;this.vx=ux*1.6;this.vz=uz*1.6}}}}
  for(const o of this.altres||[]){if(o===this||o.temps||o.plega)continue;const u=x-o.x,w=z-o.z,q=Math.hypot(u,w);if(q<.9&&q>0){x+=u/q*Math.min(.9-q,3*dt);z+=w/q*Math.min(.9-q,3*dt)}}
  for(let i=0;i<8&&fondaria(x,z)>.7;i++){let ux=vora(x+.3,z)-vora(x-.3,z),uz=vora(x,z+.3)-vora(x,z-.3);const l=Math.hypot(ux,uz)||1;x+=ux/l*.1;z+=uz/l*.1}
  const mo=Math.hypot(x-this.x,z-this.z);this.m+=mo;this.x=x;this.z=z;const V2=Math.hypot(this.vx,this.vz);this.v=Math.min(V2,mo/dt*1.3);if(V2>.5){const c=Math.atan2(-this.vx,-this.vz)-this.cara;this.cara+=Math.atan2(Math.sin(c),Math.cos(c))*(1-Math.exp(-dt*8))}
  // encallat: si fa estona que no avança, deixa el que buscava o fa una volta curta
  if(!quiet){if((this.te=(this.te||0)+dt)>3){this.te=0;if(this.ex!==undefined&&Math.hypot(x-this.ex,z-this.ez)<2.5){this.enc++;if(this.enc>1||!this.cua.length){const a=this.rnd()*6.283;this.cua=[[x+Math.cos(a)*7,z+Math.sin(a)*7]]}else this.cua.shift()}else if(this.enc>1){this.enc=0;this.cua=[]}this.ex=x;this.ez=z}}else{this.te=0;this.ex=undefined}
  this.apunta()}
 apunta(fi){const r=this.rastre,u=r[r.length-1],T=Math.round(this.t*10),x=Math.round(this.x),z=Math.round(this.z);if(fi||Math.hypot(u[0]-x,u[1]-z)>4){if(T-u[2]>25&&this.ant)r.push([this.ant[0],this.ant[1],Math.max(u[2],T-1)]);r.push([x,z,T])}this.ant=[x,z]}
 // on és, en el mateix format que envien els corredors de les curses amb altres
 estat(){return[this.t,this.x,this.z,this.h,this.cara,this.cara,this.atur>0||this.temps?0:this.v||0,(this.h>0?1:0)|(this.cansat||this.recupera?2:0)|(this.xoc>0?4:0)]}
 resultat(){const es=this.es,p=punts(es,this.fetes),q=this.temps?multa(this.temps,es.minuts):0;return{punts:p,multa:q,total:Math.max(0,p-q),temps:this.temps,m:this.m,fetes:this.fetes,rastre:this.rastre}}}
// tots els rivals d'una cursa en solitari
export class Rivals{constructor(q,niv,es,V,EN,XO,aj,rnd=Math.random){const G=[...GENT];for(let i=G.length-1;i>0;i--){const j=rnd()*(i+1)|0;[G[i],G[j]]=[G[j],G[i]]}const s=rnd()*5|0;oblidaBosc();this.cam=new Camins(es,niv);this.L=Array.from({length:q},(_,i)=>{const b=new Bot((i+s)%5,niv,es,this.cam,V,EN,XO,aj,rnd);b.id='v'+i;[b.nom,b.pers]=G[i];b.color=i+1;return b});for(const b of this.L)b.altres=this.L;this.t=0}
 // avança fins al temps t. Mentre no hi ha els camins, esperen: tenen el compte enrere per calcular-los
 fins(t,ms,cada){if(!this.cam.treballa(ms))return;if(!this.L.some(b=>!b.temps&&!b.plega))return;let k=0;while(this.t+.1<=t&&k++<4){this.t+=.1;for(const b of this.L){const v=!b.temps&&!b.plega;b.pas(.1);if(v)cada(b)}}}
 acaba(){this.cam.treballa(1e9);while(this.L.some(b=>!b.temps&&!b.plega))for(const b of this.L)b.pas(.1)}}
// primer qui ha tornat, per punts i després per hora d'arribada; després qui no ha tornat (com al servidor)
export function classifica(L){L.sort((a,b)=>!a.temps-!b.temps||b.total-a.total||a.temps-b.temps||b.punts-a.punts);let k=0;L.forEach((l,i)=>{const u=L[i-1];l.lloc=l.temps?(u&&u.total===l.total&&u.temps===l.temps?k:k=i+1):0});return L}
