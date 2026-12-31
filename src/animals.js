// Animals del bosc: cossos continus fets amb volums fosos, esquelet i pelatge per capes
import*as THREE from'three';import{TACT,U,mat}from'./llum.js';
export const NB=21;
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>x<a?a:x>b?b:x;
// volum: con arrodonit de a (radi ra) a b (radi rb), de l'os o; k = fusió; [n,f] = aplanat f vegades en la direcció n
const V=(o,a,ra,b,rb,k=.02,n=null,f=1)=>({o,a,ra,b,rb,k,n,f,d:sub(b,a),l:dot(sub(b,a),sub(b,a))||1e-9});
const mir=L=>L.flatMap(v=>[v,{...v,o:v.o2??v.o,a:[v.a[0],v.a[1],-v.a[2]],b:[v.b[0],v.b[1],-v.b[2]],d:[v.d[0],v.d[1],-v.d[2]],n:v.n&&[v.n[0],v.n[1],-v.n[2]]}]);
const D=(v,x,y,z)=>{let a=x-v.a[0],b=y-v.a[1],c=z-v.a[2];const t=clamp((a*v.d[0]+b*v.d[1]+c*v.d[2])/v.l,0,1);a-=v.d[0]*t;b-=v.d[1]*t;c-=v.d[2]*t;if(v.n){const q=(a*v.n[0]+b*v.n[1]+c*v.n[2])*(v.f-1);a+=v.n[0]*q;b+=v.n[1]*q;c+=v.n[2]*q}return Math.sqrt(a*a+b*b+c*c)-(v.ra+(v.rb-v.ra)*t)};
const camp=(L,x,y,z)=>{let d=1e9;for(const v of L){const e=D(v,x,y,z),k=v.k,h=Math.max(k-Math.abs(d-e),0)/k;d=Math.min(d,e)-h*h*k*.25}return d};
class Malla{constructor(){this.P=[];this.N=[];this.T=[];this.I=[];this.bI=[];this.bW=[];this.uv=[]}
 v(p,n,b,w,tag=0,u=0,q=0){this.P.push(...p);this.N.push(...n);this.bI.push(...b);this.bW.push(...w);this.T.push(tag);this.uv.push(u,q);return this.P.length/3-1}
 // superfície dels volums fosos, amb una graella de pas s
 cos(L,s){let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const v of L)for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],v.a[i]-v.ra,v.b[i]-v.rb);hi[i]=Math.max(hi[i],v.a[i]+v.ra,v.b[i]+v.rb)}lo=lo.map(x=>x-2.5*s);const n=hi.map((h,i)=>Math.ceil((h+2.5*s-lo[i])/s)+1),[X,Y,Z]=n,F=new Float32Array(X*Y*Z).fill(1),at=(i,j,k)=>i+X*(j+Y*k),B=4,mk=Math.max(...L.map(v=>v.k)),far=s*B*.9+mk;
  for(let k=0;k<Z;k+=B)for(let j=0;j<Y;j+=B)for(let i=0;i<X;i+=B){const cx=lo[0]+(i+1.5)*s,cy=lo[1]+(j+1.5)*s,cz=lo[2]+(k+1.5)*s,M=L.filter(v=>D(v,cx,cy,cz)<far);if(!M.length)continue;for(let c=k;c<Math.min(k+B,Z);c++)for(let b=j;b<Math.min(j+B,Y);b++)for(let a=i;a<Math.min(i+B,X);a++)F[at(a,b,c)]=camp(M,lo[0]+a*s,lo[1]+b*s,lo[2]+c*s)}
  const id=new Int32Array(X*Y*Z).fill(-1),os=[...new Set(L.map(v=>v.o))];
  for(let k=0;k<Z-1;k++)for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){let m=0,x=0,y=0,z=0;const f=[];for(let c=0;c<8;c++)f.push(F[at(i+(c&1),j+(c>>1&1),k+(c>>2))]);let neg=0;for(const q of f)neg+=q<0;if(!neg||neg==8)continue;for(let a=0;a<8;a++)for(const bit of[1,2,4]){const b=a|bit;if(b==a)continue;if(f[a]<0!=f[b]<0){const t=f[a]/(f[a]-f[b]);x+=(a&1)+(bit==1?t:0);y+=(a>>1&1)+(bit==2?t:0);z+=(a>>2)+(bit==4?t:0);m++}}
   const p=[lo[0]+(i+x/m)*s,lo[1]+(j+y/m)*s,lo[2]+(k+z/m)*s],M=L.filter(v=>D(v,...p)<mk*1.2+s*2),e=s*.5;let g=[0,1,2].map(q=>{const a=[...p],b=[...p];a[q]+=e;b[q]-=e;return camp(M,...a)-camp(M,...b)});const d=camp(M,...p),gl=Math.hypot(...g)||1;g=g.map(q=>q/gl);const st=clamp(d,-s*.5,s*.5);p.forEach((_,q)=>p[q]-=g[q]*st);
   const W=os.map(o=>{let q=1e9;for(const v of M)if(v.o==o)q=Math.min(q,D(v,...p));return[o,Math.exp(-Math.max(q,-.3*mk)/(mk*.30+s*.4))]}).sort((a,b)=>b[1]-a[1]).slice(0,3);while(W.length<3)W.push([0,0]);const sw=W[0][1]+W[1][1]+W[2][1]||1;id[at(i,j,k)]=this.v(p,g,W.map(w=>w[0]),W.map(w=>w[1]/sw))}
  const quad=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;fl?this.I.push(a,b,c,a,c,d):this.I.push(a,c,b,a,d,c)};
  for(let k=1;k<Z-1;k++)for(let j=1;j<Y-1;j++)for(let i=1;i<X-1;i++){const a=F[at(i,j,k)]<0;if(a!=F[at(i+1,j,k)]<0)quad(id[at(i,j-1,k-1)],id[at(i,j,k-1)],id[at(i,j,k)],id[at(i,j-1,k)],a);if(a!=F[at(i,j+1,k)]<0)quad(id[at(i-1,j,k-1)],id[at(i-1,j,k)],id[at(i,j,k)],id[at(i,j,k-1)],a);if(a!=F[at(i,j,k+1)]<0)quad(id[at(i-1,j-1,k)],id[at(i,j-1,k)],id[at(i,j,k)],id[at(i-1,j,k)],a)}}
 // tub prim per una llista de punts [x,y,z,radi,os]
 tub(L,tag,m=7){const n0=this.P.length/3;L.forEach((q,i)=>{const a=L[Math.max(0,i-1)],b=L[Math.min(L.length-1,i+1)];let d=sub(b,a);const l=Math.hypot(...d);d=d.map(x=>x/l);let x=Math.abs(d[2])<.9?[d[1],-d[0],0]:[0,d[2],-d[1]];const xl=Math.hypot(...x);x=x.map(v=>v/xl);const y=[d[1]*x[2]-d[2]*x[1],d[2]*x[0]-d[0]*x[2],d[0]*x[1]-d[1]*x[0]];for(let j=0;j<=m;j++){const t=j/m*6.28318,n=x.map((v,h)=>v*Math.cos(t)+y[h]*Math.sin(t));this.v([0,1,2].map(h=>q[h]+n[h]*q[3]),n,[q[4],0,0],[1,0,0],tag,j/m,i/(L.length-1))}});for(let i=0;i<L.length-1;i++)for(let j=0;j<m;j++){const a=n0+i*(m+1)+j;this.I.push(a,a+m+1,a+1,a+1,a+m+1,a+m+2)}}
 // làmina de plomes: f(u,v) dona el punt; o(u) dona l'os
 lam(f,o,tag,nu,nv,u0=0,u1=1){const n0=this.P.length/3;for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=lerp(u0,u1,i/nu),v=j/nv;this.v(f(u,v),[0,1,0],[o,0,0],[1,0,0],tag,u,v)}for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=n0+i*(nv+1)+j;this.I.push(a,a+1,a+nv+1,a+1,a+nv+2,a+nv+1)}}
 geo(){const g=new THREE.InstancedBufferGeometry(),A=(n,a,k)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,k));A('position',this.P,3);A('normal',this.N,3);A('uv',this.uv,2);A('tag',this.T,1);A('bI',this.bI,3);A('bW',this.bW,3);g.setIndex(this.I);g.instanceCount=1;return g}}
// ossos: [pare, eix x, y, z]
const parell=(L,n)=>L.map(b=>[b[0]>=n?b[0]:b[0],b[1],b[2],b[3]]);
const OSC=[[-1,0,.6,0],[0,.24,.62,0],[1,.36,.80,0],[2,.43,.955,0],[3,.42,1.02,.04],[3,.42,1.02,-.04]];
for(const s of[1,-1]){const n=OSC.length;OSC.push([0,.20,.56,.07*s],[n,.17,.41,.072*s],[n+1,.19,.23,.07*s])}for(const s of[1,-1]){const n=OSC.length;OSC.push([0,-.35,.58,.07*s],[n,-.275,.41,.082*s],[n+1,-.42,.275,.07*s])}
const OSE=[[-1,-.045,.05,0],[0,.0,.055,0],[1,.066,.072,0]];
for(const s of[1,-1]){const n=OSE.length;OSE.push([1,.045,.048,.022*s],[n,.034,.026,.027*s])}for(const s of[1,-1]){const n=OSE.length;OSE.push([0,-.05,.046,.024*s],[n,-.020,.027,.036*s],[n+1,-.056,.012,.033*s])}
for(let i=0;i<5;i++)OSE.push([i?12+i:0,-.082-.037*i,.052,0]);
const OSO=[[-1,0,0,0],[0,.055,.018,0],[0,-.085,.008,0],[0,.02,.01,0],[0,.03,.018,.026],[4,.02,.02,.13],[0,.03,.018,-.026],[6,.02,.02,-.13],[0,-.008,-.028,0],[1,.098,.028,0]];
// el picot té un os més, el cap, perquè el coll faci una corba suau quan pica
const OSP=[...OSO.slice(0,9),[1,.070,.027,0],[9,.098,.028,0]];
// la guineu té les potes com el cabirol i, a més, tres ossos de cua
const OSG=[[-1,0,.325,0],[0,.11,.335,0],[1,.215,.395,0],[2,.262,.430,0],[3,.262,.462,.028],[3,.262,.462,-.028]];
for(const s of[1,-1]){const n=OSG.length;OSG.push([0,.115,.305,.040*s],[n,.105,.215,.042*s],[n+1,.125,.103,.042*s])}for(const s of[1,-1]){const n=OSG.length;OSG.push([0,-.190,.315,.040*s],[n,-.145,.213,.049*s],[n+1,-.232,.132,.045*s])}
OSG.push([0,-.245,.340,0],[18,-.36,.310,0],[19,-.48,.275,0]);
// salamandra: tronc, cap, tres trams de cua i quatre potes de dos ossos
const OSS=[[-1,-.02,.017,0],[0,.015,.018,0],[1,.050,.018,0],[0,-.042,.016,0],[3,-.080,.012,0],[4,-.114,.009,0]];
for(const x of[.030,-.034])for(const s of[1,-1]){const n=OSS.length;OSS.push([x>0?1:0,x,.015,.010*s],[n,x+.003,.012,.027*s])}
// porc senglar: la truja i el garrí tenen els mateixos ossos, amb proporcions diferents
const OSQ=[[-1,0,.52,0],[0,.30,.55,0],[1,.42,.55,0],[2,.50,.55,0],[3,.50,.645,.065],[3,.50,.645,-.065]],OSR=[[-1,0,.17,0],[0,.085,.195,0],[1,.115,.21,0],[2,.135,.215,0],[3,.135,.243,.022],[3,.135,.243,-.022]];
for(const[O,F,B,T]of[[OSQ,[[.27,.42,.085],[.248,.27,.09],[.262,.112,.09]],[[-.34,.47,.075],[-.285,.302,.094],[-.385,.202,.09]],[[-.505,.575,0],[-.535,.45,0]]],[OSR,[[.078,.150,.027],[.073,.089,.029],[.078,.039,.029]],[[-.083,.158,.026],[-.068,.102,.032],[-.100,.069,.030]],[[-.130,.190,0],[-.143,.158,0]]]]){for(const L of[F,B])for(const s of[1,-1]){const n=O.length;L.forEach(([x,y,z],i)=>O.push([i?n+i-1:0,x,y,z*s]))}O.push([0,...T[0]],[18,...T[1]])}
// eriçó: cos, cap, quatre potes i, a part, la bola de punxes, que creix mentre el cos s'encongeix. Gripau: cos, cap i quatre potes
const OSI=[[-1,0,.055,0],[0,.070,.054,0]],OSB=[[-1,0,.022,0],[0,.026,.044,0]];
for(const x of[.046,-.052])for(const s of[1,-1]){const n=OSI.length;OSI.push([0,x,.036,.030*s],[n,x+.002,.018,.035*s])}OSI.push([-1,0,.060,0]);
for(const[a,b]of[[[.020,.034,.022],[.027,.021,.038]],[[-.034,.022,.020],[-.006,.015,.041]]])for(const s of[1,-1]){const n=OSB.length;OSB.push([0,a[0],a[1],a[2]*s],[n,b[0],b[1],b[2]*s])}
function erico(){const m=new Malla,z=[0,0,1],o=(v,b)=>({...v,o2:b}),g=TACT?.0052:.0040;
 m.cos([V(0,[.034,.060,0],.046,[-.040,.064,0],.053,.025,z,1.02),V(0,[-.040,.062,0],.052,[-.078,.052,0],.038,.02),V(1,[.070,.056,0],.036,[.100,.050,0],.0255,.018),V(1,[.100,.047,0],.0205,[.136,.0365,0],.0088,.012),V(1,[.1385,.0375,0],.0062,[.1395,.0375,0],.0060,.002),
  ...mir([V(1,[.0855,.076,.0225],.0100,[.0835,.0835,.0265],.0085,.005,[.80,.10,.45],2.2),V(1,[.1105,.0555,.0162],.0050,[.1106,.0555,.0162],.0050,.0015),
   o(V(2,[.046,.040,.026],.0165,[.048,.020,.034],.0105,.012),4),o(V(3,[.048,.018,.035],.0098,[.054,.0065,.036],.0072,.006),5),o(V(6,[-.052,.042,.026],.0200,[-.050,.020,.034],.0115,.012),8),o(V(7,[-.050,.018,.035],.0105,[-.044,.0065,.037],.0076,.006),9)])],g);
 for(const s of[1,-1])for(const[x,b]of[[.056,s>0?3:5],[-.042,s>0?7:9]])for(let i=0;i<4;i++){const w=(i-1.5)*.0042;m.tub([[x,.0055,(.036+w)*s,.0030,b],[x+.009,.0040,(.036+w*1.4)*s,.0022,b],[x+.0155,.0012,(.036+w*1.6)*s,.0006,b]],2,5)}
 // la bola va a part, perquè no es fongui amb el cos; uv.x=1 la distingeix
 const n=m.P.length/3;m.cos([V(10,[.006,.062,0],.058,[-.006,.062,0],.058,.01)],g);for(let i=n;i<m.P.length/3;i++)m.uv[i*2]=1;
 return m.geo()}
function gripau(){const m=new Malla,y=[0,1,0],o=(v,b)=>({...v,o2:b});
 m.cos([V(0,[.016,.0385,0],.0275,[-.022,.0285,0],.0330,.015,y,1.24),V(0,[-.022,.0270,0],.0310,[-.046,.0210,0],.0170,.014,y,1.1),V(1,[.026,.0445,0],.0245,[.046,.0440,0],.0200,.010,y,1.42),V(1,[.046,.0425,0],.0195,[.0565,.0415,0],.0135,.008,y,1.5),
  ...mir([V(1,[.0440,.0560,.0142],.0070,[.0441,.0560,.0142],.0070,.0035),V(0,[.0230,.0580,.0165],.0055,[.0030,.0520,.0225],.0050,.006),
   o(V(2,[.018,.034,.020],.0105,[.027,.0215,.037],.0080,.008),4),o(V(3,[.027,.0205,.038],.0076,[.036,.0055,.034],.0050,.005),5),
   o(V(6,[-.034,.0225,.019],.0140,[-.007,.0165,.041],.0098,.010),8),o(V(7,[-.007,.0150,.042],.0086,[-.041,.0085,.043],.0062,.006),9),o(V(7,[-.041,.0065,.043],.0052,[-.018,.0040,.049],.0036,.005),9)])],TACT?.0029:.0022);
 for(const s of[1,-1]){for(let i=0;i<4;i++){const a=(i-1.5)*.52-.15;m.tub([[.036,.0042,.034*s,.0030,s>0?3:5],[.036+Math.cos(a)*.009,.0032,(.034+Math.sin(a)*.009)*s,.0021,s>0?3:5],[.036+Math.cos(a)*.0165,.0016,(.034+Math.sin(a)*.0165)*s,.0010,s>0?3:5]],1,5)}
  for(let i=0;i<5;i++){const a=(i-2)*.36+.30,l=[.013,.018,.024,.027,.018][i];m.tub([[-.020,.0040,.0485*s,.0028,s>0?7:9],[-.020+Math.cos(a)*l*.55,.0030,(.0485+Math.sin(a)*l*.55)*s,.0020,s>0?7:9],[-.020+Math.cos(a)*l,.0014,(.0485+Math.sin(a)*l)*s,.0009,s>0?7:9]],1,5)}}
 return m.geo()}
function senglar(){const m=new Malla,z=[0,0,1],o=(v,b)=>({...v,o2:b});
 m.cos([V(0,[.20,.505,0],.205,[-.10,.505,0],.212,.08,z,1.30),V(0,[-.10,.505,0],.212,[-.35,.525,0],.172,.08,z,1.18),V(0,[.24,.635,0],.120,[.00,.630,0],.100,.09,z,1.45),
  V(1,[.24,.560,0],.180,[.42,.550,0],.145,.07,z,1.18),V(2,[.42,.552,0],.137,[.52,.545,0],.116,.05,z,1.12),V(3,[.52,.545,0],.108,[.665,.480,0],.066,.05,z,1.06),V(3,[.665,.478,0],.058,[.800,.418,0],.0405,.04),V(3,[.800,.4175,0],.0430,[.812,.412,0],.0420,.006),V(3,[.53,.485,0],.074,[.735,.410,0],.030,.04,z,1.1),
  V(18,[-.500,.585,0],.020,[-.535,.45,0],.011,.02),V(19,[-.535,.45,0],.0105,[-.540,.330,0],.0095,.01),
  ...mir([o(V(4,[.497,.628,.062],.038,[.476,.712,.098],.036,.02,[.86,.12,.36],2.7),5),o(V(4,[.476,.712,.098],.036,[.466,.775,.116],.009,.02,[.86,.12,.36],2.7),5),V(3,[.592,.553,.074],.0105,[.5921,.553,.074],.0105,.006),
   o(V(6,[.255,.47,.070],.115,[.248,.285,.088],.057,.06,z,1.42),9),o(V(7,[.248,.275,.09],.047,[.262,.12,.09],.0290,.03),10),o(V(8,[.262,.112,.09],.0285,[.263,.045,.09],.0255,.02),11),
   o(V(12,[-.335,.48,.062],.152,[-.285,.315,.092],.074,.07,z,1.5),15),o(V(13,[-.285,.302,.094],.062,[-.385,.206,.09],.0345,.04,z,1.2),16),o(V(14,[-.385,.202,.09],.0315,[-.358,.045,.09],.0255,.03),17)])],TACT?.0165:.0128);
 for(const s of[1,-1])for(const[x,b]of[[.268,s>0?8:11],[-.352,s>0?14:17]])for(const e of[-1,1])m.tub([[x-.004,.052,(.09+e*.011)*s,.0165,b],[x+.012,.022,(.09+e*.0135)*s,.0180,b],[x+.030,.001,(.09+e*.0125)*s,.0135,b],[x+.030,-.004,(.09+e*.0125)*s,.002,b]],2,7);
 return m.geo()}
function garri(){const m=new Malla,z=[0,0,1],o=(v,b)=>({...v,o2:b});
 m.cos([V(0,[.062,.174,0],.056,[-.03,.181,0],.058,.03,z,1.32),V(0,[-.03,.181,0],.058,[-.086,.177,0],.052,.03,z,1.2),V(1,[.068,.186,0],.049,[.118,.209,0],.043,.025,z,1.14),
  V(3,[.133,.214,0],.043,[.166,.203,0],.031,.02,z,1.05),V(3,[.166,.201,0],.0275,[.205,.184,0],.0165,.015),V(3,[.206,.1835,0],.0172,[.2105,.182,0],.0170,.003),
  V(18,[-.126,.197,0],.0075,[-.143,.158,0],.0045,.006),V(19,[-.143,.158,0],.0042,[-.145,.118,0],.0038,.004),
  ...mir([o(V(4,[.133,.241,.022],.0135,[.123,.270,.035],.0125,.008,[.86,.12,.36],2.5),5),o(V(4,[.123,.270,.035],.0125,[.118,.290,.041],.0035,.008,[.86,.12,.36],2.5),5),V(3,[.1605,.2165,.0275],.0056,[.1606,.2165,.0275],.0056,.002),
   o(V(6,[.075,.158,.024],.035,[.073,.092,.028],.0185,.02,z,1.35),9),o(V(7,[.073,.089,.029],.0165,[.078,.041,.029],.0115,.01),10),o(V(8,[.078,.039,.029],.0113,[.078,.014,.029],.0100,.007),11),
   o(V(12,[-.082,.166,.022],.046,[-.068,.106,.031],.0235,.025,z,1.42),15),o(V(13,[-.068,.102,.032],.0205,[-.100,.071,.030],.0128,.012),16),o(V(14,[-.100,.069,.030],.0118,[-.093,.014,.030],.0100,.009),17)])],TACT?.0062:.0048);
 for(const s of[1,-1])for(const[x,b]of[[.080,s>0?8:11],[-.091,s>0?14:17]])for(const e of[-1,1])m.tub([[x-.002,.017,(.029+e*.0042)*s,.0064,b],[x+.004,.008,(.029+e*.0052)*s,.0068,b],[x+.011,.0005,(.029+e*.0048)*s,.0050,b],[x+.011,-.001,(.029+e*.0048)*s,.001,b]],2,6);
 return m.geo()}
function guineu(){const m=new Malla,z=[0,0,1];
 const L=[V(0,[.115,.312,0],.070,[-.05,.322,0],.063,.035,z,1.22),V(0,[-.05,.322,0],.063,[-.195,.325,0],.060,.035,z,1.15),V(1,[.105,.335,0],.062,[.215,.395,0],.048,.035,z,1.08),V(2,[.215,.395,0],.047,[.258,.426,0],.043,.03),
  V(3,[.272,.436,0],.0415,[.300,.432,0],.034,.02),V(3,[.302,.427,0],.028,[.372,.411,0],.0125,.018),V(3,[.372,.412,0],.0115,[.384,.411,0],.0095,.008),
  V(18,[-.235,.342,0],.030,[-.36,.310,0],.034,.03),V(19,[-.36,.310,0],.034,[-.48,.275,0],.036,.03),V(20,[-.48,.275,0],.035,[-.60,.243,0],.010,.03),
  ...mir([V(3,[.268,.420,.024],.026,[.290,.418,.022],.020,.016),{...V(4,[.262,.460,.026],.0245,[.251,.532,.043],.0050,.012,[.92,.05,.25],2.5),o2:5},
   {...V(6,[.118,.300,.034],.046,[.105,.215,.040],.025,.03,z,1.25),o2:9},{...V(7,[.105,.213,.042],.0225,[.124,.105,.042],.0140,.016),o2:10},{...V(8,[.124,.100,.042],.0138,[.121,.022,.042],.0118,.010),o2:11},{...V(8,[.124,.0135,.042],.0142,[.150,.0115,.042],.0112,.010),o2:11},
   {...V(12,[-.190,.312,.034],.060,[-.148,.215,.047],.032,.03,z,1.35),o2:15},{...V(13,[-.146,.212,.049],.0275,[-.232,.136,.045],.0148,.018),o2:16},{...V(14,[-.232,.130,.045],.0140,[-.211,.022,.045],.0118,.010),o2:17},{...V(14,[-.209,.0135,.045],.0142,[-.183,.0115,.045],.0112,.010),o2:17},
   V(3,[.3115,.4435,.0245],.0072,[.3116,.4435,.0245],.0072,.004)])];
 m.cos(L,TACT?.0098:.0072);
 for(const s of[1,-1])for(let i=0;i<5;i++)m.tub([[.366-.006*i,.410+.0015*(i%3),.010*s,.0006,3],[.362-.012*i,.408+.006*(i%3),.040*s,.0005,3],[.350-.016*i,.402+.010*(i%3),.072*s,.0001,3]],5,3);
 return m.geo()}
function salamandra(){const m=new Malla,y=[0,1,0];
 const L=[V(0,[-.040,.017,0],.0120,[.012,.018,0],.0142,.010,y,1.14),V(1,[.012,.018,0],.0142,[.046,.018,0],.0112,.010,y,1.12),V(2,[.055,.0185,0],.0135,[.074,.0165,0],.0100,.007,y,1.38),V(3,[-.040,.0165,0],.0112,[-.080,.0125,0],.0078,.008),V(4,[-.080,.0125,0],.0078,[-.114,.0092,0],.0050,.006),V(5,[-.114,.0092,0],.0050,[-.148,.0068,0],.0016,.005),
  ...mir([V(2,[.047,.0225,.0090],.0050,[.056,.0235,.0098],.0046,.005),V(2,[.0705,.0232,.0090],.0036,[.0706,.0232,.0090],.0036,.0015),
   {...V(6,[.030,.0155,.009],.0062,[.033,.0120,.027],.0044,.006),o2:8},{...V(7,[.033,.0118,.027],.0043,[.040,.0040,.034],.0036,.003),o2:9},{...V(10,[-.034,.0155,.009],.0068,[-.031,.0120,.027],.0048,.006),o2:12},{...V(11,[-.031,.0118,.027],.0047,[-.030,.0040,.036],.0038,.003),o2:13}])];
 m.cos(L,TACT?.0027:.0021);
 for(const s of[1,-1])for(const[x,w,o,n]of[[.040,.034,s>0?7:9,4],[-.030,.036,s>0?11:13,5]])for(let i=0;i<n;i++){const a=(i/(n-1)-.5)*2.0+(x>0?.55:.95);m.tub([[x,.0036,w*s,.0026,o],[x+Math.cos(a)*.007,.0028,(w+Math.sin(a)*.007)*s,.0019,o],[x+Math.cos(a)*.0125,.0014,(w+Math.sin(a)*.0125)*s,.0007,o]],2,5)}
 return m.geo()}
function cabirol(mascle){const m=new Malla,Q=[.86,.86,1.22];const z=[0,0,1];
 const L=[V(0,[-.36,.605,0],.112,[-.16,.585,0],.128,.05,z,1.22),V(0,[-.16,.585,0],.128,[.10,.575,0],.138,.05,z,1.25),V(0,[.10,.575,0],.138,[.24,.60,0],.108,.05,z,1.2),V(0,[-.36,.61,0],.112,[-.44,.60,0],.07,.05,z,1.05),V(1,[.22,.61,0],.098,[.365,.80,0],.062,.06,z,1.15),V(2,[.365,.80,0],.060,[.425,.94,0],.050,.04,z,1.05),
  V(3,[.435,.985,0],.054,[.49,.975,0],.046,.03),V(3,[.49,.970,0],.043,[.585,.935,0],.026,.03,z,1.05),V(3,[.585,.934,0],.025,[.600,.929,0],.0185,.02),
  ...mir([{...V(4,[.42,1.012,.034],.014,[.402,1.075,.070],.030,.015,[.80,.10,.30],2.6),o2:5},{...V(4,[.402,1.075,.070],.030,[.385,1.150,.108],.007,.012,[.80,.10,.30],2.6),o2:5},
   {...V(6,[.20,.59,.062],.074,[.175,.43,.070],.042,.045,z,1.35),o2:9},{...V(7,[.172,.42,.072],.036,[.19,.255,.070],.021,.025),o2:10},
   {...V(12,[-.355,.60,.050],.103,[-.285,.43,.078],.056,.05,z,1.5),o2:15},{...V(13,[-.282,.42,.080],.050,[-.408,.292,.070],.022,.03,z,1.25),o2:16},{...V(3,[.488,1.000,.038],.0135,[.489,1.000,.038],.0135,.008)}])];
 m.cos(L,TACT?.016:.0125);
 for(const s of[1,-1]){const f=s>0?6:9,h=s>0?12:15,w=.070*s;m.tub([[.188,.30,w,.020,f+1],[.190,.255,w,.021,f+1],[.193,.228,w,.0225,f+2],[.190,.195,w,.0165,f+2],[.187,.15,w,.0128,f+2],[.186,.095,w,.0128,f+2],[.186,.070,w,.0170,f+2],[.196,.042,w,.0140,f+2],[.206,.028,w,.0165,f+2]],1);m.tub([[.204,.030,w,.0168,f+2],[.216,.003,w,.0215,f+2],[.216,.000,w,.002,f+2]],2);
  m.tub([[-.385,.315,w,.023,h+1],[-.412,.287,w,.0235,h+1],[-.424,.266,w,.0225,h+2],[-.418,.225,w,.0165,h+2],[-.408,.15,w,.0132,h+2],[-.398,.095,w,.0132,h+2],[-.393,.070,w,.0175,h+2],[-.383,.042,w,.0142,h+2],[-.373,.028,w,.0168,h+2]],1);m.tub([[-.375,.030,w,.0170,h+2],[-.363,.003,w,.0215,h+2],[-.363,.000,w,.002,h+2]],2);
  if(mascle){m.tub([[.432,1.025,.026*s,.0150,3],[.430,1.036,.028*s,.0165,3],[.424,1.075,.034*s,.0115,3],[.416,1.125,.044*s,.0095,3],[.402,1.175,.050*s,.0070,3],[.385,1.225,.048*s,.0015,3]],3);m.tub([[.418,1.118,.043*s,.0080,3],[.445,1.150,.048*s,.0060,3],[.456,1.178,.050*s,.0012,3]],3)}}
 return m.geo()}
function esquirol(){const m=new Malla,z=[0,0,1];
 const L=[V(0,[-.055,.052,0],.034,[-.005,.053,0],.031,.02,z,1.08),V(1,[-.005,.053,0],.031,[.045,.056,0],.026,.02,z,1.05),V(1,[.045,.057,0],.024,[.068,.072,0],.019,.016),V(2,[.076,.080,0],.0215,[.088,.078,0],.018,.012),V(2,[.088,.077,0],.017,[.108,.070,0],.0085,.010),
  ...mir([V(2,[.090,.0745,.008],.010,[.094,.0725,.009],.008,.01),V(2,[.0925,.0845,.0155],.0052,[.0926,.0845,.0155],.0052,.002),{...V(2,[.070,.096,.0115],.0062,[.066,.113,.0155],.0042,.006,[.85,.1,.45],1.9)},
   {...V(3,[.045,.050,.019],.015,[.035,.028,.026],.0095,.010),o2:5},{...V(4,[.035,.027,.027],.0090,[.053,.006,.026],.0056,.006),o2:6},{...V(4,[.053,.0055,.026],.0055,[.068,.0045,.027],.0038,.004),o2:6},
   {...V(7,[-.052,.048,.018],.029,[-.024,.030,.033],.0165,.014,z,1.25),o2:10},{...V(8,[-.022,.027,.036],.014,[-.054,.013,.033],.0078,.009),o2:11},{...V(9,[-.054,.010,.033],.0074,[-.012,.0055,.036],.0056,.006),o2:12}]),
  ...[0,1,2,3,4].map(i=>V(13+i,[-.080-.037*i,.052,0],[.010,.009,.0085,.0075,.0065][i],[-.117-.037*i,.052,0],[.009,.0085,.0075,.0065,.004][i],.012))];
 m.cos(L,TACT?.0036:.0027);
 // plomalls de les orelles i bigotis
 for(const s of[1,-1]){for(let i=0;i<7;i++){const a=(i-3)*.0011;m.tub([[.066+a*.6,.111,(.0150+a*.3)*s,.0011,2],[.063+a*1.6,.128,(.0185+a*.8)*s,.0009,2],[.058+a*3,.140+.0015*(i%3),(.0215+a)*s,.0002,2]],4,4)}for(let i=0;i<4;i++)m.tub([[.104,.0705+.001*i,.006*s,.00022,2],[.107-.004*i,.073+.004*i,.020*s,.00018,2],[.100-.005*i,.072+.007*i,.034*s,.00006,2]],5,3)}
 return m.geo()}
// ocells: el gaig en mida real; la mallerenga té el cap més gros i la cua més curta
function ocell(q){const m=new Malla,z=[0,0,1],{cap,cx,cy,cos,bec,cua,ull,plom,c1=1,c2=9}=q,L=[V(0,[.018,-.004,0],.040*cos,[-.045,-.004,0],.032*cos,.02),V(0,[-.045,-.002,0],.031*cos,[-.095,.008,0],.013,.02),V(1,[.040,.012,0],.033*cos,[cx-.008,cy-.006,0],cap*.86,.025),V(c1,[cx-.004,cy,0],cap,[cx+.008,cy-.002,0],cap*.86,.012),
  ...mir([V(c1,[cx+.012,cy+.004,cap*.80],ull,[cx+.0121,cy+.004,cap*.80],ull,.002),V(3,[.026,.010,.030*cos],.017,[-.040,.010,.029*cos],.0165,.008,z,2.0),V(3,[-.040,.010,.029*cos],.0165,[-.128,.010,.009],.0065,.008,z,1.8),V(8,[-.014,-.022,.013],.0125,[-.010,-.040,.013],.0055,.012)])];
 // plomall: una cresta en punta, prima, amb unes quantes plomes soltes
 if(plom)L.push(V(c1,[cx-.002,cy+cap*.72,0],.0165,[cx-.022,cy+cap*1.55,0],.0085,.014,z,1.7),V(c1,[cx-.022,cy+cap*1.55,0],.0080,[cx-.030,cy+cap*2.25,0],.0016,.006,z,1.5));
 m.cos(L,TACT?.0062:.0046);if(plom)for(let i=0;i<9;i++){const t=i/8,a=cx+.010-.030*t,h=1.62+.75*Math.sin(t*2.2),w=(i%3-1)*.0034;m.tub([[a,cy+cap*.92,w*1.6,.0034,c1],[a-.010-.006*t,cy+cap*(.92+h)/2,w*1.2,.0026,c1],[a-.017-.012*t,cy+cap*h,w*.6,.0003,c1]],5,5)}
 const b=cx+cap*.80;m.tub([[b-.008,cy+.0005,0,.0098*bec.g,c1],[b+.004,cy,0,.0080*bec.g,c1],[b+.004+bec.l*.6,cy-.001,0,.0052*bec.g,c1],[b+.004+bec.l,cy-.004,0,.0007,c1]],6,9);m.tub([[b-.006,cy-.004,0,.0072*bec.g,c2],[b+.003+bec.l*.5,cy-.0048,0,.0045*bec.g,c2],[b+.002+bec.l*.90,cy-.0050,0,.0006,c2]],6,8);
 // cua: plomes en ventall
 for(let i=0;i<8;i++){const k=(i-3.5)/3.5;m.lam((u,v)=>[-.080-cua*u*(1-.05*k*k),.010-.0008*Math.abs(i-3.5)-.010*k*k*u*.4,(k*(.010+.016*u)+(v-.5)*(.009+.006*u)*(u>.93?1-(u-.93)*9:1))],2,7+i*.01,5,2)}
 // ales obertes: braç (secundàries) i mà (primàries)
 for(const s of[1,-1]){const o=s>0?4:6,cu=u=>.052*(1-u*u*.10)+.010*Math.sin(u*3.1);m.lam((u,v)=>[.045+.012*Math.sin(u*3)-v*(.095+.010*u),.020+.006*(1-v)*Math.sin(v*3.1),(.020+.110*u)*s],o,8,8,8);m.lam((u,v)=>{const w=u;return[.045+.012*Math.sin(3)-.050*w*w-v*(.105*(1-w*.55)),.020+.005*Math.sin(v*3.1)*(1-u),(.130+.150*w+v*.030*w)*s]},o+1,9,12,8)}
 // potes
 for(const s of[1,-1]){const w=.013*s;m.tub([[-.010,-.036,w,.0042,8],[-.004,-.050,w,.0027,8],[-.010,-.068,w,.0024,8]],10,6);for(const[a,l]of[[-.45,.024],[0,.028],[.45,.024],[3.14,.020]])m.tub([[-.010,-.067,w,.0025,8],[-.010+Math.cos(a)*l*.6,-.0685,w+Math.sin(a)*l*.6,.0022,8],[-.010+Math.cos(a)*l,-.0730,w+Math.sin(a)*l,.0008,8]],10,5)}
 return m.geo()}
// --- pell: color i llargada del pèl segons la posició en repòs
const H=`float hs(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}`;
const PELL={cabirol:{ll:`float pel(vec3 r){float c=smoothstep(.40,.50,r.x)*step(.86,r.y),g=1.-smoothstep(.28,.46,r.y);float e=smoothstep(1.02,1.04,r.y);float u=distance(vec3(r.xy,abs(r.z)),vec3(.489,1.000,.040));return mix(mix(.015,.006,max(c,g)),.004,e)*smoothstep(.013,.022,u)*(1.-smoothstep(.592,.606,r.x)*step(.86,r.y));}vec3 pent(vec3 r,vec3 n){return r.y>.86?vec3(-.8,.1,0.):vec3(-.75,-.45,0.);}`,
 c:`vec3 pell(vec3 r,vec3 n,float tag,vec2 u,out float br){br=0.;if(tag>2.5)return mix(vec3(.085,.060,.040),vec3(.42,.36,.27),smoothstep(.55,1.,u.y))*(.75+.5*texture2D(uN,u*vec2(2.,3.)).g);if(tag>1.5){br=.25;return vec3(.020,.017,.015);}
  float az=abs(r.z);vec3 k=mix(vec3(.205,.140,.088),vec3(.150,.108,.076),smoothstep(.60,.72,r.y)*step(r.x,.3));k=mix(k,vec3(.36,.29,.21),smoothstep(-.35,-.95,n.y)*smoothstep(.36,.46,r.y)*step(r.y,.86));if(tag>.5||r.y<.30)k=mix(vec3(.225,.155,.092),vec3(.17,.115,.07),smoothstep(.20,.05,r.y));
  float cu=smoothstep(.150,.105,length(vec3((r.x+.500)*.95,(r.y-.605)*.92,az*1.05)))*step(.38,r.y);k=mix(k,vec3(.82,.77,.66),cu);
  if(r.y>.84&&r.x>.36){k=mix(vec3(.215,.150,.098),vec3(.130,.100,.076),smoothstep(.52,.57,r.x)*.8);k=mix(k,vec3(.105,.075,.055),smoothstep(.985,1.03,r.y)*smoothstep(.47,.43,r.x)*.35);float mu=smoothstep(.560,.572,r.x);k=mix(k,vec3(.055,.045,.040),mu*smoothstep(.918,.930,r.y)*.85);k=mix(k,vec3(.66,.60,.50),smoothstep(.922,.908,r.y)*smoothstep(.50,.56,r.x));
   if(r.x>.603){k=vec3(.020,.017,.016);br=.22;}if(r.y>1.022){float in_=smoothstep(.15,.55,n.x);k=mix(k,vec3(.47,.40,.32),in_*.9);k=mix(k,vec3(.045,.035,.028),smoothstep(1.095,1.14,r.y)*.8);}
   float e=distance(vec3(r.xy,az),vec3(.489,1.000,.0385));k=mix(k,vec3(.07,.05,.038),smoothstep(.026,.016,e));if(e<.0150){k=vec3(.010,.007,.005);br=1.6;}}return k;}`,cel:.0034,capes:[14,8,4]},
 esquirol:{ll:`float pel(vec3 r){if(r.x<-.076&&r.y>.030&&abs(r.z)<.02){float t=(-.076-r.x)/.19;return mix(.011,.040,smoothstep(0.,.25,t))*(1.-.35*smoothstep(.85,1.05,t));}float u=distance(vec3(r.xy,abs(r.z)),vec3(.0926,.0845,.0165));float c=smoothstep(.055,.085,r.x);float g=smoothstep(.030,.012,r.y);float e=smoothstep(.098,.102,r.y);return mix(mix(mix(.0075,.0036,c),.0018,g),.0022,e)*smoothstep(.0050,.0085,u)*(1.-smoothstep(.108,.115,r.x));}vec3 pent(vec3 r,vec3 n){return r.x<-.076?vec3(-1.15,0.,0.):vec3(-.95,-.12,0.);}`,
 c:`vec3 pell(vec3 r,vec3 n,float tag,vec2 u,out float br){br=0.;if(tag>4.5)return vec3(.03);if(tag>3.5)return vec3(.13,.040,.016);float az=abs(r.z);vec3 k=mix(vec3(.31,.105,.034),vec3(.175,.058,.022),smoothstep(.055,.085,r.y)*step(r.x,.06));
  if(r.x<-.080&&r.y>.030&&az<.045)k=mix(vec3(.23,.070,.024),vec3(.125,.038,.016),smoothstep(-.12,-.26,r.x));
  else{float b=smoothstep(-.25,-.72,n.y)*smoothstep(.016,.026,r.y)*step(az,.034);b=max(b,smoothstep(.074,.068,r.y)*smoothstep(.020,.05,r.x)*smoothstep(.024,.012,az)*step(.03,r.y));k=mix(k,vec3(.80,.74,.63),b);k=mix(k,vec3(.36,.125,.040),smoothstep(.026,.012,r.y));
   if(r.x>.066){k=mix(k,vec3(.30,.10,.032),.6);k=mix(k,vec3(.78,.70,.58),smoothstep(.0725,.0685,r.y));float e=distance(vec3(r.xy,az),vec3(.0926,.0845,.0155));k=mix(k,vec3(.50,.32,.19),smoothstep(.0082,.0066,e)*.6);if(e<.0060){k=vec3(.006,.005,.004);br=1.8;}if(r.x>.1135){k=vec3(.05,.028,.022);br=.4;}}}return k;}`,cel:.0011,capes:[18,10,4]},
 gaig:{ll:`float pel(vec3 r){float u=distance(vec3(r.xy,abs(r.z)),vec3(OX,OY,OZ));return .0042*smoothstep(OR,OR*1.7,u)*(1.-.45*smoothstep(.05,.09,r.x));}vec3 pent(vec3 r,vec3 n){return vec3(-1.6,-.1,0.);}`,
 c:`vec3 pell(vec3 r,vec3 n,float tag,vec2 u,out float br){br=0.;float az=abs(r.z);if(tag>9.5)return vec3(.24,.14,.10);if(tag>7.5){float ma=step(8.5,tag),s=ma>.5?1.+u.x:u.x,v=u.y;float f=ma>.5?u.x*9.:u.x*8.,ff=fract(f);float ra=smoothstep(.10,.0,abs(ff-.5)*.25);vec3 k=vec3(.022,.021,.024);
   k=mix(k,vec3(.80,.80,.78),(1.-ma)*smoothstep(.30,.36,v)*smoothstep(.80,.72,v)*smoothstep(.25,.32,u.x));k=mix(k,vec3(.30,.31,.33),ma*step(.45,v)*smoothstep(.62,.50,ff)*.6);k=mix(k,vec3(.10,.035,.018),(1.-ma)*smoothstep(.26,.18,u.x)*step(.3,v));
   float co=smoothstep(.40,.36,v)*smoothstep(.55,.75,s)*smoothstep(1.55,1.40,s);float ba=smoothstep(.25,.45,abs(fract(v*17.)-.5)*2.);k=mix(k,mix(vec3(.012,.020,.045),mix(vec3(.10,.34,.72),vec3(.50,.68,.82),smoothstep(.5,1.,fract(v*17.))),ba),co*step(.13,v));k=mix(k,vec3(.34,.205,.150),smoothstep(.20,.14,v)+(1.-ma)*smoothstep(.34,.30,v)*smoothstep(.62,.5,s));return k*(.86+.28*smoothstep(.0,.5,abs(ff-.5)));}
  if(tag>6.5)return mix(vec3(.62,.60,.57),vec3(.018,.017,.020),smoothstep(.06,.14,u.x));if(tag>5.5){br=.35;return vec3(.030,.028,.028);}
  vec3 k=mix(vec3(.37,.255,.205),vec3(.265,.185,.150),smoothstep(-.3,.7,n.y));float wi=smoothstep(.0295,.0315,az)*step(r.x,.040)*step(-.004,r.y);wi=max(wi,step(r.x,-.060)*step(.0035,r.y)*smoothstep(.0085,.0105,az));
  k=mix(k,vec3(.78,.76,.72),smoothstep(-.070,-.082,r.x)*(1.-wi)*smoothstep(-.02,.02,r.x+.13));k=mix(k,vec3(.70,.62,.54),smoothstep(-.045,-.075,r.x)*smoothstep(-.2,-.7,n.y));
  if(wi>.01){vec3 w=vec3(.34,.205,.150);float x=r.x,y=r.y;w=mix(w,vec3(.020,.019,.022),smoothstep(-.020,-.026,x+(y-.01)*.8));w=mix(w,vec3(.78,.78,.76),smoothstep(-.036,-.039,x)*smoothstep(-.072,-.068,x)*smoothstep(.014,.011,y)*smoothstep(-.002,.001,y));w=mix(w,vec3(.10,.036,.018),smoothstep(-.040,-.046,x)*smoothstep(-.088,-.080,x)*smoothstep(.017,.020,y));
   float bl=smoothstep(-.038,-.034,x)*smoothstep(.024,.019,x)*smoothstep(.0085,.0060,y);float q=fract((x+y*.5)*330.);w=mix(w,mix(vec3(.010,.016,.040),mix(vec3(.09,.32,.72),vec3(.50,.70,.85),smoothstep(.45,.95,q)),smoothstep(.18,.38,q)),bl);k=mix(k,w,wi);}
  if(r.x>.05){vec3 h=vec3(r.x-CX,r.y-CY,az);k=mix(k,vec3(.60,.52,.45),smoothstep(.008,.016,h.y)*.7);float st=smoothstep(.4,.6,texture2D(uN,vec2(r.x*4.,r.z*55.)).b);k=mix(k,vec3(.03),st*smoothstep(.010,.018,h.y)*smoothstep(-.012,.004,h.x)*.85);k=mix(k,vec3(.72,.68,.62),smoothstep(-.012,-.017,h.y)*smoothstep(-.006,.004,h.x));
   float mo=smoothstep(.0072,.0052,length(vec2((h.x-.008+h.y*.45)*.58,h.y+.0125)))*smoothstep(.006,.011,az);k=mix(k,vec3(.012,.011,.012),mo);float e=distance(vec3(r.xy,az),vec3(OX,OY,OZ));if(e<OR*1.15){k=mix(vec3(.16,.20,.25),vec3(.006),smoothstep(OR*1.02,OR*.92,length(r.xy-vec2(OX,OY))*1.15));br=1.5;}}return k;}`,cel:.0016,capes:[7,5,3]}};
PELL.mallerenga={ll:PELL.gaig.ll,cel:.0022,capes:[6,4,2],c:`vec3 pell(vec3 r,vec3 n,float tag,vec2 u,out float br){br=0.;float az=abs(r.z);vec3 bg=vec3(.115,.165,.235),ne=vec3(.013,.014,.018);if(tag>9.5)return vec3(.13,.16,.20);
  if(tag>7.5){float ma=step(8.5,tag),v=u.y,ff=fract(u.x*(ma>.5?9.:8.));vec3 k=mix(vec3(.050,.056,.066),vec3(.20,.27,.34),smoothstep(.62,.95,abs(ff-.5)*2.));k=mix(k,bg,smoothstep(.44,.38,v));k=mix(k,vec3(.80,.82,.80),smoothstep(.36,.39,v)*smoothstep(.48,.45,v)*(1.-ma*smoothstep(.25,.45,u.x)));return k;}
  if(tag>6.5){float o=abs(tag-7.035);return mix(mix(vec3(.10,.145,.21),vec3(.045,.055,.075),u.x),vec3(.82,.83,.82),step(.033,o)*.9);}if(tag>5.5){br=.35;return vec3(.022,.022,.025);}
  vec3 gr=vec3(.150,.185,.055),ye=vec3(.74,.60,.055);vec3 k=mix(ye,gr,smoothstep(-.004,.014,r.y+n.y*.006));k=mix(k,vec3(.66,.66,.60),smoothstep(-.050,-.080,r.x)*smoothstep(.004,-.004,r.y));k=mix(k,vec3(.20,.25,.28),smoothstep(-.060,-.085,r.x)*smoothstep(.0,.008,r.y));
  float wi=smoothstep(.0285,.0305,az)*step(r.x,.040)*step(-.004,r.y);wi=max(wi,step(r.x,-.060)*step(.0035,r.y)*smoothstep(.0085,.0105,az));if(wi>.01){vec3 w=mix(bg,vec3(.045,.052,.062),smoothstep(-.018,-.028,r.x));float q=fract(r.y*260.);w=mix(w,vec3(.22,.30,.38),smoothstep(-.03,-.04,r.x)*smoothstep(.70,.9,q));w=mix(w,vec3(.82,.84,.82),smoothstep(.0040,.0022,abs(r.x+.016-(r.y-.01)*.55)));k=mix(k,w,wi);}
  // franja negra del pit, cap negre i galtes blanques
  k=mix(k,ne,smoothstep(.0100,.0065,az+.0045*smoothstep(.02,-.05,r.x))*smoothstep(-.1,-.35,n.y)*step(-.075,r.x));
  if(r.x>.030){vec3 h=vec3(r.x-CX,r.y-CY,az);float cap=smoothstep(-.036,-.028,h.x+h.y*.55);k=mix(k,mix(k,vec3(.62,.66,.30),.8),smoothstep(-.046,-.036,h.x+h.y*.6)*step(.0,h.y+.012));k=mix(k,ne,cap);float g=length(vec2((h.x-.001+h.y*.25)*.74,(h.y+.0080)*1.10));k=mix(k,vec3(.86,.87,.84),smoothstep(.0172,.0155,g)*smoothstep(.007,.012,az));float e=distance(vec3(r.xy,az),vec3(OX,OY,OZ));if(e<OR*1.1){k=vec3(.006);br=1.8;}}return k;}`};
PELL.picot={ll:PELL.gaig.ll,cel:.0019,capes:[7,5,3],c:`vec3 pell(vec3 r,vec3 n,float tag,vec2 u,out float br){br=0.;float az=abs(r.z);vec3 bl=vec3(.80,.77,.69),ne=vec3(.013,.014,.018),bu=vec3(.62,.53,.41);if(tag>9.5)return vec3(.13,.125,.12);
  if(tag>7.5){float ma=step(8.5,tag),v=u.y,f=u.x*(ma>.5?9.:8.),ff=fract(f);vec3 k=ne;k=mix(k,bl,smoothstep(.55,.66,fract(v*5.5+.2))*smoothstep(.95,.86,fract(v*5.5+.2))*step(.30,v)*smoothstep(.12,.22,abs(ff-.5)));k=mix(k,bl,(1.-ma)*smoothstep(.50,.40,u.x)*smoothstep(.10,.16,v)*smoothstep(.40,.34,v));return k;}
  if(tag>6.5){float o=abs(tag-7.035);return mix(ne,mix(bl,ne,smoothstep(.55,.62,fract(u.x*5.))*step(u.x,.9)),step(.022,o));}if(tag>5.5){br=.35;return vec3(.060,.060,.066);}
  vec3 k=mix(bu,ne,smoothstep(-.001,.009,r.y+n.y*.004));k=mix(k,vec3(.60,.020,.018),smoothstep(-.040,-.056,r.x)*smoothstep(.006,-.004,r.y));
  float wi=smoothstep(.0285,.0305,az)*step(r.x,.042)*step(-.006,r.y);wi=max(wi,step(r.x,-.050)*step(.0025,r.y)*smoothstep(.0080,.0100,az));if(wi>.01){vec3 w=ne;float q=fract((r.x+r.y*.35)*62.);w=mix(w,bl,smoothstep(.60,.70,q)*smoothstep(1.,.92,q)*smoothstep(-.028,-.036,r.x)*smoothstep(.30,.42,fract(r.y*150.)));k=mix(k,w,wi);}
  // taca blanca de l'espatlla
  k=mix(k,bl,smoothstep(1.06,.92,length(vec2((r.x+.004)/.034,(r.y-.0165-(r.x+.004)*.10)/.0078)))*smoothstep(.012,.018,az));
  if(r.x>.040){vec3 h=vec3(r.x-CX,r.y-CY,az);float ga=smoothstep(.0045,.0025,h.y+.10*h.x)*step(-.030,h.x);k=mix(k,ne,step(-.034,h.x)*smoothstep(.0,.004,h.y)*(1.-ga));k=mix(k,bl,ga*smoothstep(-.020,-.012,h.y));k=mix(k,mix(bu,bl,.4),smoothstep(-.013,-.018,h.y));
   // bigotera negra del bec al clatell, i cua de la bigotera cap al pit
   float mo=smoothstep(.0036,.0022,abs(h.y+.0125+.10*h.x))*step(-.021,h.x)*smoothstep(.006,.010,az);mo=max(mo,smoothstep(.0044,.0030,abs(h.x+.0185+h.y*.25))*smoothstep(-.034,-.028,h.y)*smoothstep(.006,.002,h.y));k=mix(k,ne,mo);
   k=mix(k,bl,smoothstep(.0085,.0065,length(vec2((h.x+.0285)*.8,h.y+.004)))*smoothstep(.011,.015,az));
   k=mix(k,vec3(.68,.022,.018),smoothstep(-.0125,-.0155,h.x)*smoothstep(-.0275,-.0245,h.x)*smoothstep(.000,.004,h.y)*smoothstep(.0205,.017,az));k=mix(k,bu,smoothstep(.0185,.0215,h.x)*smoothstep(-.004,.0,h.y));
   float e=distance(vec3(r.xy,az),vec3(OX,OY,OZ));k=mix(k,bl,smoothstep(OR*1.75,OR*1.45,e)*step(h.y,.004));if(e<OR*1.12){k=mix(vec3(.10,.022,.012),vec3(.005),smoothstep(OR*1.02,OR*.90,length(r.xy-vec2(OX,OY))*1.2));br=1.6;}}return k;}`};
PELL.guineu={ll:`float pel(vec3 r){if(r.x<-.262&&r.y>.18){float t=(-.262-r.x)/.34;return mix(.016,.036,smoothstep(0.,.35,t))*(1.-.45*smoothstep(.85,1.05,t));}float c=smoothstep(.245,.31,r.x)*step(.36,r.y),g=1.-smoothstep(.09,.21,r.y),e=smoothstep(.468,.480,r.y);float u=distance(vec3(r.xy,abs(r.z)),vec3(.3115,.4435,.0245)),p=smoothstep(.12,.22,r.x)*(1.-c)*.006;return mix(mix(.0165+p,.0055,max(c,g)),.0035,e)*smoothstep(.0075,.013,u)*(1.-smoothstep(.374,.386,r.x));}vec3 pent(vec3 r,vec3 n){return r.x<-.262&&r.y>.18?vec3(-1.1,.10,0.):r.y<.2?vec3(-.2,-.8,0.):vec3(-.95,-.22,0.);}`,cel:.0026,capes:[15,9,4],
 c:`vec3 pell(vec3 r,vec3 n,float tag,vec2 u,out float br){br=0.;if(tag>4.5)return vec3(.03);float az=abs(r.z);vec3 to=vec3(.44,.158,.040),bl=vec3(.80,.75,.66),ne=vec3(.028,.021,.018);
  if(r.x<-.262&&r.y>.18){vec3 k=mix(to*.92,vec3(.25,.085,.028),smoothstep(-.30,-.46,r.x)*.7);k=mix(k,ne*1.6,smoothstep(-.49,-.53,r.x)*.55);return mix(k,bl*1.05,smoothstep(-.535,-.562,r.x));}
  vec3 k=mix(to,vec3(.27,.092,.032),smoothstep(.35,.95,n.y)*step(r.x,.24)*.75);k=mix(k,bl,smoothstep(-.30,-.80,n.y)*smoothstep(.215,.25,r.y)*step(r.x,.20)*.85);
  float po=smoothstep(.225,.150,r.y);if(r.x<0.)po=smoothstep(.150,.085,r.y);k=mix(k,ne,po);
  // coll, pit i galtes blanques
  float pit=smoothstep(.015,-.02,r.y-(.300+(r.x-.10)*.72))*smoothstep(.105,.150,r.x)*smoothstep(.215,.25,r.y);k=mix(k,bl,pit*step(r.x,.262));
  if(r.x>.225&&r.y>.36){vec3 h=mix(to*1.03,vec3(.36,.125,.036),smoothstep(.45,.47,r.y));float ga=smoothstep(.006,-.004,r.y-(.4215-(r.x-.30)*.10))*smoothstep(.004,.012,az+smoothstep(.31,.33,r.x)*.02);ga=max(ga,smoothstep(.405,.398,r.y));h=mix(h,bl,ga);
   h=mix(h,vec3(.13,.055,.025),smoothstep(.011,.004,abs(r.y-(.4270+(r.x-.325)*-.05)))*smoothstep(.318,.328,r.x)*smoothstep(.360,.345,r.x)*.55);
   if(r.y>.470){h=mix(h,mix(ne,vec3(.60,.52,.43),smoothstep(.10,.45,n.x)),smoothstep(.478,.500,r.y+.02*step(.1,n.x)));}
   if(r.x>.3765){h=ne*.6;br=.30;}vec3 o=vec3(.3115,.4435,.0245);float e=distance(vec3(r.xy,az),o);h=mix(h,ne,smoothstep(.0125,.0092,e+abs(r.y-o.y)*.35));if(e<.0082){vec2 q=vec2(r.x-o.x-.0022,r.y-o.y);h=mix(vec3(.44,.21,.030),vec3(.006),max(smoothstep(.0021,.0013,length(q*vec2(1.1,.42))),smoothstep(.0052,.0062,length(q))));br=1.6;}k=h;}return k;}`};
PELL.salamandra={ll:`float pel(vec3 r){return 0.;}vec3 pent(vec3 r,vec3 n){return n;}`,cel:.002,capes:[1,1,1],
 c:`vec3 pell(vec3 r,vec3 n,float tag,vec2 u,out float br){br=.42;float az=abs(r.z);vec3 ne=vec3(.016,.015,.017),gr=vec3(.86,.53,.018);float q=texture2D(uN,r.xz*vec2(2.1,1.7)+.37).g,w=texture2D(uN,r.xz*vec2(5.,6.)+.11).b;
  float s=step(0.,r.z)*1.9,f=sin(r.x*195.+s+q*6.)*.5+.5;float ba=smoothstep(.0072,.0030,abs(az-(r.x<-.045?.0040:.0088)-(q-.5)*.006))*smoothstep(.20,.55,f+(w-.5)*.5)*smoothstep(-.15,.35,n.y);
  ba=max(ba,smoothstep(.0052,.0036,distance(vec3(r.x*.55,r.y,az),vec3(.051*.55,.0245,.0098))));ba=max(ba,smoothstep(.62,.72,sin(az*260.+r.x*60.+s)*.5+.5)*smoothstep(.014,.018,az)*smoothstep(.0,.4,n.y));
  vec3 k=mix(ne,gr,smoothstep(.35,.65,ba));if(tag>.5)k=ne*1.4;float e=distance(vec3(r.xy,az),vec3(.0705,.0232,.0090));if(e<.0042){k=vec3(.004);br=1.8;}return k;}`};
PELL.pitroig={ll:PELL.gaig.ll,cel:.0022,capes:[7,5,2],c:`vec3 pell(vec3 r,vec3 n,float tag,vec2 u,out float br){br=0.;float az=abs(r.z);vec3 br_=vec3(.175,.128,.072),bl=vec3(.70,.67,.60),ta=vec3(.66,.205,.034),gr=vec3(.27,.29,.30);if(tag>9.5)return vec3(.16,.085,.05);
  if(tag>7.5){float ma=step(8.5,tag),v=u.y,ff=fract(u.x*(ma>.5?9.:8.));return mix(mix(vec3(.085,.062,.040),vec3(.21,.145,.080),smoothstep(.6,.95,abs(ff-.5)*2.)),br_,smoothstep(.44,.38,v));}
  if(tag>6.5)return mix(br_*.95,vec3(.105,.072,.044),u.x);if(tag>5.5){br=.35;return vec3(.040,.030,.026);}
  vec3 k=mix(bl,br_,smoothstep(-.012,.008,r.y+n.y*.006));k=mix(k,vec3(.46,.36,.24),smoothstep(-.010,-.004,r.y)*smoothstep(.008,.0,r.y)*.6);
  float wi=smoothstep(.0315,.0335,az)*step(r.x,.040)*step(-.004,r.y);wi=max(wi,step(r.x,-.060)*step(.0035,r.y)*smoothstep(.0085,.0105,az));if(wi>.01){vec3 w=mix(br_,vec3(.090,.066,.044),smoothstep(-.018,-.030,r.x));float q=fract(r.y*230.);w=mix(w,vec3(.24,.17,.095),smoothstep(-.03,-.04,r.x)*smoothstep(.70,.9,q));k=mix(k,w,wi);}
  // cara i pit taronja, vorejats de gris
  float hx=r.x-CX,hy=r.y-CY,to=min(CY+.0165+min(hx,.0)*1.15,CY+.0165),da=mix(-.002,.030,smoothstep(-.010,-.044,r.y));float d=min((to-r.y)*.8,r.x-da);d=min(d,(r.y+.046)*1.2);if(wi<.5){k=mix(k,gr,smoothstep(-.0095,-.004,d)*.75*smoothstep(-.03,-.01,r.y));k=mix(k,ta,smoothstep(-.0018,.0018,d));}
  float e=distance(vec3(r.xy,az),vec3(OX,OY,OZ));if(e<OR*1.1){k=vec3(.006);br=1.8;}return k;}`};
// truja: serra llarga i fosca, amb crinera al llom, galtes més clares i potes i musell negrosos
PELL.senglar={ll:`float pel(vec3 r){float c=smoothstep(.44,.60,r.x),g=1.-smoothstep(.22,.40,r.y),e=smoothstep(.665,.69,r.y)*step(.43,r.x)*smoothstep(.040,.055,abs(r.z)),q=step(r.x,-.50)*smoothstep(.42,.36,r.y);float cr=smoothstep(.62,.72,r.y)*smoothstep(.09,.02,abs(r.z))*smoothstep(-.30,.0,r.x)*(1.-smoothstep(.46,.54,r.x));float u=distance(vec3(r.xy,abs(r.z)),vec3(.592,.553,.074));return(mix(mix(.030,mix(.013,.0065,g),max(c,g)),.007,e)+.034*cr+.022*q)*smoothstep(.011,.022,u)*(1.-smoothstep(.70,.785,r.x));}vec3 pent(vec3 r,vec3 n){return r.x<-.50&&r.y<.5?vec3(-.1,-1.2,0.):vec3(-1.0,-.35+.55*smoothstep(.62,.74,r.y),0.);}`,cel:.0046,capes:[15,8,4],
 c:`vec3 pell(vec3 r,vec3 n,float tag,vec2 u,out float br){br=0.;if(tag>1.5){br=.22;return vec3(.022,.019,.017);}float az=abs(r.z);vec3 fo=vec3(.052,.041,.033),cl=vec3(.225,.172,.118);
  float s=hs(floor(r/.0062)),q=texture2D(uN,vec2(r.x*.9+r.y*.4,r.y*2.6+r.z)).g;vec3 k=mix(fo,cl,clamp(smoothstep(.52,1.,s)*.62+smoothstep(.35,.75,q)*.34,0.,1.));k=mix(k,fo*.75,smoothstep(.66,.74,r.y)*smoothstep(.10,.03,az)*.8);k=mix(k,cl*.95,smoothstep(-.35,-.9,n.y)*smoothstep(.27,.36,r.y)*.35);
  k=mix(k,vec3(.026,.022,.020),smoothstep(.36,.22,r.y));k=mix(k,vec3(.030,.025,.022),step(r.x,-.50)*smoothstep(.42,.36,r.y));
  if(r.x>.44&&r.y>.33){float ga=smoothstep(.075,.040,length(vec2((r.x-.585)*.75,r.y-.470)))*smoothstep(.02,.05,az);k=mix(k,cl*1.25,ga*.55);k=mix(k,vec3(.050,.040,.034),smoothstep(.66,.76,r.x)*.85);
   if(r.y>.655&&az>.045){k=mix(k,mix(fo*.6,vec3(.20,.145,.115),smoothstep(.15,.6,n.x)),.85);}
   float e=distance(vec3(r.xy,az),vec3(.592,.553,.074));k=mix(k,cl*1.1,smoothstep(.040,.026,e)*.5);k=mix(k,vec3(.020,.016,.014),smoothstep(.021,.014,e));if(e<.0118){k=vec3(.012,.006,.004);br=1.6;}
   if(r.x>.792){br=.18;k=vec3(.072,.052,.047)*(.8+.4*q);if(n.x>.35){float f=length(vec2((az-.0155)*1.15,(r.y-.4175)*.85));k=mix(k,vec3(.008,.005,.005),smoothstep(.0105,.0075,f));}}}return k;}`};
// garrí: canyella, amb ratlles fosques i clares al llarg del cos
PELL.garri={ll:`float pel(vec3 r){float c=smoothstep(.11,.17,r.x),g=1.-smoothstep(.06,.12,r.y),e=smoothstep(.252,.262,r.y);float u=distance(vec3(r.xy,abs(r.z)),vec3(.1605,.2165,.0275));return mix(mix(.0125,.0058,max(c,g)),.0035,e)*smoothstep(.0055,.0100,u)*(1.-smoothstep(.186,.203,r.x));}vec3 pent(vec3 r,vec3 n){return vec3(-.95,-.25,0.);}`,cel:.0022,capes:[13,8,4],
 c:`vec3 pell(vec3 r,vec3 n,float tag,vec2 u,out float br){br=0.;if(tag>1.5){br=.22;return vec3(.030,.024,.020);}float az=abs(r.z);vec3 ca=vec3(.36,.215,.105),fo=vec3(.060,.034,.020),cr=vec3(.60,.46,.29);float q=texture2D(uN,vec2(r.x*3.1,r.y*2.+r.z*3.)).g;
  vec3 k=mix(ca,cr,smoothstep(-.25,-.85,n.y)*.8);float an=atan(az,max(r.y-.168-.10*max(0.,r.x),.0005)),w=an+.16*sin(r.x*38.)*smoothstep(.2,.8,an)+(q-.5)*.22;float cos_=smoothstep(.112,.080,r.x)*smoothstep(-.142,-.118,r.x)*smoothstep(.128,.150,r.y);
  float d=cos(w*11.4),fa=cos_*(1.-smoothstep(1.50,1.72,an+.4*smoothstep(-.06,-.11,r.x)));k=mix(k,fo,smoothstep(-.05,.35,d)*fa);k=mix(k,cr,smoothstep(-.45,-.85,d)*fa*.75);
  k=mix(k,vec3(.46,.29,.15),smoothstep(.115,.075,r.y)*.6);k=mix(k,fo,step(r.x,-.136)*smoothstep(.140,.125,r.y));
  if(r.x>.11&&r.y>.15){k=mix(ca*.92,cr,smoothstep(.204,.190,r.y)*.55);k=mix(k,fo*1.7,smoothstep(.232,.250,r.y)*smoothstep(.016,.006,az)*.7);if(r.y>.247)k=mix(k,mix(fo*2.,vec3(.42,.25,.18),smoothstep(.15,.6,n.x)),.8);k=mix(k,vec3(.16,.095,.055),smoothstep(.180,.198,r.x)*.8);
   float e=distance(vec3(r.xy,az),vec3(.1605,.2165,.0275));k=mix(k,fo*.8,smoothstep(.0125,.0075,e));if(e<.0063){k=vec3(.008,.005,.004);br=1.7;}
   if(r.x>.2035){br=.16;k=vec3(.075,.048,.040);if(n.x>.35){float f=length(vec2((az-.0062)*1.15,(r.y-.1838)*.85));k=mix(k,vec3(.008,.005,.005),smoothstep(.0044,.0031,f));}}}return k;}`};
// eriçó: punxes clares amb una franja fosca, cara i faldó de pèl
PELL.erico={ll:`float punxa(vec3 r){return smoothstep(.092,.080,r.x-(r.y-.060)*.45)*smoothstep(.030,.046,r.y);}float pel(vec3 r){if(uv.x>.5){float q=dot(normalize(r-vec3(0.,.062,0.)),vec3(.80,-.60,0.));return mix(.0195,.0060,smoothstep(.86,.95,q));}float u=distance(vec3(r.xy,abs(r.z)),vec3(.1106,.0555,.0164)),e=smoothstep(.0790,.0825,r.y)*smoothstep(.074,.080,r.x)*step(.016,abs(r.z));return mix(mix(mix(.0105,.0048,smoothstep(.075,.100,r.x)),.0030,smoothstep(.026,.016,r.y)),.0215,punxa(r)*(1.-e))*(1.-.75*e)*smoothstep(.0060,.0125,u)*(1.-smoothstep(.122,.134,r.x));}
 vec3 pent(vec3 r,vec3 n){return uv.x>.5?vec3(sin(r.y*95.+r.z*40.),sin(r.z*88.+1.+r.x*30.),sin(r.x*92.+2.+r.y*50.))*.75:punxa(r)>.5?vec3(-.85,.12,0.)+vec3(sin(r.z*150.),sin(r.x*140.+r.z*90.),sin(r.x*160.+1.))*.35:vec3(-.9,-.45,0.);}`,cel:.0019,capes:[22,13,6],
 c:`vec3 pell(vec3 r,vec3 n,float tag,vec2 u,out float br){br=0.;if(tag>1.5){br=.2;return vec3(.060,.045,.036);}float az=abs(r.z),s=hs(floor(r/.0046)),p,cl=0.;vec3 pe=mix(vec3(.300,.215,.135),vec3(.42,.32,.21),s);
  if(u.x>.5){cl=smoothstep(.86,.95,dot(normalize(r-vec3(0.,.062,0.)),vec3(.80,-.60,0.)));p=1.-cl;}else p=smoothstep(.092,.080,r.x-(r.y-.060)*.45)*smoothstep(.030,.046,r.y);
  float h=vH+(s-.5)*.16;vec3 q=mix(vec3(.070,.047,.031),vec3(.43,.325,.20),smoothstep(.20,.45,h));q=mix(q,vec3(.075,.050,.034),smoothstep(.55,.68,h)*smoothstep(.97,.82,h));q=mix(q,vec3(.47,.37,.24),smoothstep(.84,.97,h));q*=.82+.36*hs(floor(r/.0046)+4.);
  vec3 k=pe;if(u.x<.5&&r.x>.060){k=mix(k,vec3(.215,.155,.105),smoothstep(.088,.108,r.x)*.8);k=mix(k,vec3(.070,.050,.038),smoothstep(.020,.009,length(vec2((r.x-.119)*.7,r.y-.0515+(r.x-.119)*.4)))*.75);k=mix(k,vec3(.085,.062,.050),smoothstep(.118,.134,r.x));
   if(r.y>.0780&&az>.0155&&r.x>.0745)k=mix(vec3(.13,.092,.070),vec3(.30,.205,.165),smoothstep(.1,.6,n.x));}
  k=mix(k,vec3(.120,.086,.062),smoothstep(.024,.012,r.y)*(1.-u.x));k=mix(k,q,p*(u.x<.5&&r.y>.0785&&az>.0165&&r.x>.0765?0.:1.));
  if(u.x<.5){float e=distance(vec3(r.xy,az),vec3(.1106,.0555,.0164));k=mix(k,vec3(.055,.040,.032),smoothstep(.0100,.0060,e)*.8);if(e<.0056){k=vec3(.006,.005,.005);br=1.8;}if(r.x>.1355){k=vec3(.018,.014,.014);br=.55;}}return k;}`};
// gripau: pell seca plena de berrugues (relleu a rel), clapes fosques i ull de coure amb la nineta horitzontal
PELL.gripau={ll:PELL.salamandra.ll,cel:.002,capes:[1,1,1],rel:`{float w=ber(vR)*(vT.x>.5?.35:1.);w*=smoothstep(.0072,.0090,distance(vec3(vR.xy,abs(vR.z)),vec3(.0440,.0560,.0142)))*smoothstep(-.75,-.2,rn.y+.3);N=relleu(vP,N,dFdx(w)*.0013,dFdy(w)*.0013);}`,
 c:`float ber(vec3 r){float m=0.;for(int o=0;o<2;o++){float c=o==0?.0062:.0030;vec3 q=r/c,i=floor(q-.5);float b=0.;for(int k=0;k<8;k++){vec3 j=i+vec3(k&1,(k>>1)&1,k>>2);float a=hs(j+3.),z=o==0?mix(.26,.62,a*a):mix(.30,.56,a);b=max(b,smoothstep(z,0.,length(q-j-.5-(vec3(hs(j),hs(j+11.),hs(j+23.))-.5)*.55)));}m+=b*(o==0?1.:.42);}return m;}
 vec3 pell(vec3 r,vec3 n,float tag,vec2 u,out float br){br=.105;float az=abs(r.z),w=ber(r);vec4 a=texture2D(uN,r.xz*vec2(3.1,3.6)+r.y*2.),b=texture2D(uN,r.xz*vec2(8.,9.)+.4);vec3 ba=mix(vec3(.215,.150,.082),vec3(.345,.255,.145),smoothstep(.3,.7,b.g)),fo=vec3(.082,.055,.034);
  vec3 k=mix(ba,fo,smoothstep(.54,.66,a.g+(b.r-.5)*.35)*.75);k=mix(k,ba*1.45,smoothstep(.35,1.1,w)*.6);k*=mix(.62,1.,smoothstep(.0,.40,w));
  // ventre i gola clars i pigallats
  float ve=smoothstep(-.10,-.60,n.y)*step(tag,.5);k=mix(k,mix(vec3(.46,.38,.26),vec3(.20,.15,.10),smoothstep(.52,.66,b.b)),ve);k=mix(k,vec3(.40,.32,.21),smoothstep(.0405,.0375,r.y)*smoothstep(.036,.044,r.x)*.7);
  // glàndules de darrere l'ull i línia de la boca
  k=mix(k,vec3(.245,.150,.080),smoothstep(.0095,.0065,length(vec2((r.x-.013)*.50,(az-.0195)*1.))+abs(r.y-.0565)*.5)*.6);k=mix(k,fo*.6,smoothstep(.0011,.0004,abs(r.y-.0400+(r.x-.05)*.10))*smoothstep(.034,.040,r.x));
  if(r.x>.0600)k=mix(k,vec3(.02),smoothstep(.0014,.0007,distance(vec3(r.xy,az),vec3(.0625,.0455,.0042))));
  vec3 e=vec3(r.xy,az)-vec3(.0440,.0560,.0142);float d=length(e);if(d<.0080){vec3 f=e/d;vec3 ey=normalize(vec3(.34,.10,1.));float ob=acos(clamp(dot(f,ey),-1.,1.))+max(0.,f.y-.42)*1.6;if(ob<.86){vec2 g=vec2(dot(f,normalize(vec3(1.,0.,-.34))),f.y-.10);float pu=length(g*vec2(1.7,3.6));k=mix(vec3(.50,.20,.035)*(.55+.8*b.b),vec3(.006),smoothstep(.86,.70,pu));k=mix(k,vec3(.60,.36,.10),smoothstep(.12,.0,abs(pu-.98))*.6);k=mix(k,vec3(.02),smoothstep(.70,.84,ob));br=1.8;}else k=mix(k,fo,.45*smoothstep(1.25,.9,ob));}return k;}`};
// ala plegada de les mallerengues: w = color, la seva màscara és wi
const ALA=`float wi=smoothstep(.0285,.0305,az)*step(r.x,.040)*step(-.004,r.y);wi=max(wi,step(r.x,-.060)*step(.0035,r.y)*smoothstep(.0085,.0105,az));`;
// mallerenga petita: grisa, cap negre lluent, galtes i taca del clatell blanques, dues ratlles a l'ala
PELL.petita={ll:PELL.gaig.ll,cel:.0022,capes:[6,4,2],c:`vec3 pell(vec3 r,vec3 n,float tag,vec2 u,out float br){br=0.;float az=abs(r.z);vec3 gr=vec3(.165,.185,.205),ne=vec3(.011,.012,.016),bl=vec3(.86,.87,.85);if(tag>9.5)return vec3(.12,.14,.17);
  if(tag>7.5){float ma=step(8.5,tag),v=u.y,ff=fract(u.x*(ma>.5?9.:8.));vec3 k=mix(vec3(.060,.062,.066),vec3(.22,.23,.23),smoothstep(.62,.95,abs(ff-.5)*2.));k=mix(k,gr,smoothstep(.40,.34,v));return mix(k,bl,(smoothstep(.36,.39,v)*smoothstep(.46,.43,v)+smoothstep(.20,.23,v)*smoothstep(.28,.25,v))*(1.-ma*smoothstep(.25,.45,u.x)));}
  if(tag>6.5)return mix(vec3(.13,.145,.16),vec3(.060,.063,.070),u.x);if(tag>5.5){br=.35;return vec3(.018,.018,.021);}
  vec3 k=mix(mix(vec3(.66,.60,.50),vec3(.58,.45,.31),smoothstep(.01,-.055,r.x)),gr,smoothstep(-.004,.012,r.y+n.y*.006));k=mix(k,vec3(.20,.19,.165),smoothstep(-.060,-.085,r.x)*smoothstep(.0,.008,r.y));
  ${ALA}if(wi>.01){vec3 w=mix(gr*.9,vec3(.055,.058,.062),smoothstep(-.018,-.028,r.x));w=mix(w,vec3(.25,.25,.23),smoothstep(-.03,-.04,r.x)*smoothstep(.70,.9,fract(r.y*260.)));float p=smoothstep(.12,.30,abs(fract(r.y*170.)-.5));w=mix(w,bl,max(smoothstep(.0036,.0020,abs(r.x+.016-(r.y-.01)*.55)),smoothstep(.0030,.0016,abs(r.x-.004-(r.y-.01)*.55)))*p);k=mix(k,w,wi);}
  if(r.x>.018){vec3 h=vec3(r.x-CX,r.y-CY,az);float cap=smoothstep(-.036,-.029,h.x+h.y*.55);cap=max(cap,smoothstep(.024,.020,az)*smoothstep(-.012,-.020,h.y)*smoothstep(-.058,-.050,h.y)*step(.022,r.x)*step(wi,.5));k=mix(k,ne,cap);float g=length(vec2((h.x+.004+h.y*.34)*.70,(h.y+.0095)*.98));k=mix(k,bl,smoothstep(.0186,.0168,g)*smoothstep(.007,.012,az));
   k=mix(k,bl,smoothstep(.0092,.0076,az)*smoothstep(-.013,-.017,h.x)*smoothstep(-.026,-.021,h.y)*smoothstep(.018,.013,h.y));float e=distance(vec3(r.xy,az),vec3(OX,OY,OZ));if(e<OR*1.1){k=vec3(.006);br=1.8;}}return k;}`};
// mallerenga blava: gorra, ales i cua blaves, cara blanca amb la ratlla de l'ull i collar foscos, ventre groc
PELL.blava={ll:PELL.gaig.ll,cel:.0022,capes:[6,4,2],c:`vec3 pell(vec3 r,vec3 n,float tag,vec2 u,out float br){br=0.;float az=abs(r.z);vec3 bu=vec3(.080,.185,.38),fo=vec3(.022,.034,.085),bl=vec3(.86,.88,.87);if(tag>9.5)return vec3(.12,.17,.25);
  if(tag>7.5){float ma=step(8.5,tag),v=u.y,ff=fract(u.x*(ma>.5?9.:8.));vec3 k=mix(vec3(.050,.075,.115),vec3(.12,.28,.52),smoothstep(.55,.95,abs(ff-.5)*2.));k=mix(k,bu,smoothstep(.44,.38,v));return mix(k,bl,smoothstep(.36,.39,v)*smoothstep(.46,.43,v)*(1.-ma*smoothstep(.25,.45,u.x)));}
  if(tag>6.5)return mix(vec3(.080,.185,.37),vec3(.045,.11,.24),u.x);if(tag>5.5){br=.35;return vec3(.030,.031,.036);}
  vec3 gr=vec3(.205,.265,.105),ye=vec3(.80,.66,.065);vec3 k=mix(ye,gr,smoothstep(-.004,.014,r.y+n.y*.006));k=mix(k,vec3(.74,.74,.62),smoothstep(-.045,-.075,r.x)*smoothstep(.004,-.004,r.y));k=mix(k,vec3(.13,.23,.36),smoothstep(-.060,-.085,r.x)*smoothstep(.0,.008,r.y));
  k=mix(k,fo*1.6,smoothstep(.0042,.0020,az)*smoothstep(-.4,-.7,n.y)*smoothstep(.022,.010,r.x)*step(-.030,r.x)*.7);
  ${ALA}if(wi>.01){vec3 w=mix(bu,vec3(.042,.085,.18),smoothstep(-.018,-.030,r.x));w=mix(w,vec3(.13,.29,.50),smoothstep(-.03,-.04,r.x)*smoothstep(.62,.9,fract(r.y*260.)));w=mix(w,bl,smoothstep(.0040,.0022,abs(r.x+.016-(r.y-.01)*.55)));k=mix(k,w,wi);}
  if(r.x>.018){vec3 h=vec3(r.x-CX,r.y-CY,az);float q=h.x+h.y*.55,cap=smoothstep(-.036,-.030,q);k=mix(k,fo,cap*smoothstep(-.0300,-.0265,h.y+.25*max(0.,-h.x-.010)));
   // cara blanca dins del collar, i clatell blanquinós
   float g=length(vec2((h.x-.003+h.y*.20)*.70,(h.y+.0010)*.86));k=mix(k,bl,smoothstep(.0205,.0185,g));k=mix(k,bl,smoothstep(.0225,.026,h.x)*smoothstep(-.006,.0,h.y));
   float go=length(vec3(h.x+.006,(h.y-.034)*1.0,az*.92));k=mix(k,bl,max(smoothstep(.0350,.0325,go),smoothstep(-.016,-.012,h.x)*step(.0,h.x+.016))*smoothstep(.002,.004,h.y));k=mix(k,vec3(.060,.175,.42),smoothstep(.0290,.0268,go));
   k=mix(k,fo,smoothstep(.0036,.0021,abs(h.y-.0036-h.x*.05))*smoothstep(.004,.009,az+step(.02,h.x)*.01));
   k=mix(k,fo,smoothstep(.0075,.0055,az)*smoothstep(-.012,-.016,h.y)*smoothstep(-.031,-.026,h.y)*step(.0,h.x));
   float e=distance(vec3(r.xy,az),vec3(OX,OY,OZ));if(e<OR*1.1){k=vec3(.006);br=1.8;}}return k;}`};
// mallerenga emplomallada: bruna, cara clapada, collar i coma negres i el plomall blanc i negre
PELL.plomall={ll:`float pel(vec3 r){float u=distance(vec3(r.xy,abs(r.z)),vec3(OX,OY,OZ));return .0042*smoothstep(OR,OR*1.7,u)*(1.-.45*smoothstep(.05,.09,r.x))*(1.-.6*smoothstep(CY+.034,CY+.048,r.y));}vec3 pent(vec3 r,vec3 n){return r.y>CY+.034?vec3(-.5,1.2,0.):vec3(-1.6,-.1,0.);}`,cel:.0022,capes:[6,4,2],c:`vec3 pell(vec3 r,vec3 n,float tag,vec2 u,out float br){br=0.;float az=abs(r.z);vec3 ma_=vec3(.225,.165,.108),ne=vec3(.014,.013,.014),bl=vec3(.80,.79,.75);if(tag>9.5)return vec3(.15,.15,.14);
  if(tag>7.5){float ma=step(8.5,tag),v=u.y,ff=fract(u.x*(ma>.5?9.:8.));return mix(mix(vec3(.085,.068,.052),vec3(.25,.19,.13),smoothstep(.6,.95,abs(ff-.5)*2.)),ma_,smoothstep(.44,.38,v));}
  if(tag>6.5)return mix(ma_*.95,vec3(.110,.086,.064),u.x);if(tag>5.5){br=.35;return vec3(.022,.021,.022);}
  if(tag>4.5)return mix(ne,bl,smoothstep(.35,.0,u.y)*.35+smoothstep(.55,.95,abs(u.x-.5)*2.)*.55*smoothstep(1.,.7,u.y));
  vec3 k=mix(mix(vec3(.70,.65,.56),vec3(.60,.46,.31),smoothstep(.01,-.055,r.x)),ma_,smoothstep(-.004,.012,r.y+n.y*.006));
  ${ALA}if(wi>.01){vec3 w=mix(ma_,vec3(.095,.076,.058),smoothstep(-.018,-.030,r.x));w=mix(w,vec3(.27,.205,.14),smoothstep(-.03,-.04,r.x)*smoothstep(.70,.9,fract(r.y*230.)));k=mix(k,w,wi);}
  if(r.x>.018){vec3 h=vec3(r.x-CX,r.y-CY,az);float q=h.x+h.y*.55,cap=smoothstep(-.0345,-.0315,q),cl=texture2D(uN,vec2(r.x*5.,r.y*5.+az*4.)).b;vec3 ca=mix(bl,vec3(.42,.40,.37),smoothstep(.50,.62,cl)*.55);k=mix(k,ca,cap);
   // collar negre, unit amb el pitet
   k=mix(k,ne,smoothstep(.0034,.0020,abs(q+.0290))*smoothstep(.022,.016,h.y));k=mix(k,ne,smoothstep(.0165,.0140,az)*smoothstep(-.0135,-.0165,h.y)*smoothstep(-.052,-.046,h.y)*step(-.022,h.x));
   // coma negra: de l'ull enrere i avall, per darrere de la galta
   float x=h.x+.0130+max(0.,-h.y)*.10;k=mix(k,ne,smoothstep(.0030,.0017,abs(x+smoothstep(.004,-.012,h.y)*.003))*smoothstep(-.0175,-.0145,h.y)*smoothstep(.0085,.0060,h.y)*smoothstep(.010,.014,az));k=mix(k,ne,smoothstep(.0026,.0014,abs(h.y-.0060))*step(-.0135,h.x)*step(h.x,.011)*smoothstep(.010,.014,az));
   // front i plomall: plomes negres vorejades de blanc
   float t=smoothstep(.014,.022,h.y);float f=smoothstep(.40,.60,fract((h.x*.95+h.y*.42)*150.+cl*.7));k=mix(k,mix(ne,bl,f*.80),t);
   float e=distance(vec3(r.xy,az),vec3(OX,OY,OZ));if(e<OR*1.1){k=mix(vec3(.10,.030,.015),vec3(.005),smoothstep(OR*1.02,OR*.90,length(r.xy-vec2(OX,OY))*1.2));br=1.8;}}return k;}`};
const OC={petita:{cap:.0345,cx:.064,cy:.037,cos:1.0,bec:{l:.017,g:.62},cua:.082,ull:.0066},blava:{cap:.0335,cx:.062,cy:.037,cos:1.06,bec:{l:.014,g:.74},cua:.092,ull:.0060},plomall:{plom:1,cap:.0330,cx:.064,cy:.037,cos:1.02,bec:{l:.018,g:.68},cua:.092,ull:.0062},pitroig:{cap:.0350,cx:.060,cy:.040,cos:1.13,bec:{l:.018,g:.52},cua:.088,ull:.0070},picot:{c1:9,c2:10,cap:.0262,cx:.080,cy:.032,cos:.95,bec:{l:.036,g:.92},cua:.108,ull:.0050},gaig:{cap:.0265,cx:.082,cy:.036,cos:1,bec:{l:.027,g:.86},cua:.135,ull:.0047},mallerenga:{cap:.0330,cx:.066,cy:.036,cos:1.02,bec:{l:.019,g:.80},cua:.105,ull:.0062}};
const DEF={cabirol:{os:OSC,fes:()=>cabirol(false),r:1.3},mascle:{os:OSC,fes:()=>cabirol(true),pell:'cabirol',r:1.4},esquirol:{os:OSE,fes:esquirol,r:.35,esc:1.25},gaig:{os:OSO,fes:()=>ocell(OC.gaig),r:.35,esc:1.2},mallerenga:{os:OSO,fes:()=>ocell(OC.mallerenga),r:.2,esc:.62},petita:{os:OSO,fes:()=>ocell(OC.petita),r:.2,esc:.50},blava:{os:OSO,fes:()=>ocell(OC.blava),r:.2,esc:.54},plomall:{os:OSO,fes:()=>ocell(OC.plomall),r:.2,esc:.55},senglar:{os:OSQ,fes:senglar,r:.80,esc:1.02},garri:{os:OSR,fes:garri,r:.25,esc:1.05},erico:{os:OSI,fes:erico,r:.24,esc:1.05},gripau:{os:OSB,fes:gripau,r:.14,esc:1.15},guineu:{os:OSG,fes:guineu,r:.62,esc:1.05},salamandra:{os:OSS,fes:salamandra,r:.13,esc:1.25},pitroig:{os:OSO,fes:()=>ocell(OC.pitroig),r:.2,esc:.64},picot:{os:OSP,fes:()=>ocell(OC.picot),r:.3,esc:.90}};
const G={};
// velocitat de cada punt de l'animal a la pantalla: on és ara i on era fa uK imatges. La fa servir el desenfocament de moviment (post.js)
export const VEL={uK:{value:1},uD:{value:null},uV2:{value:new THREE.Vector2()},uNF:{value:new THREE.Vector2()}};
const VSV=`attribute float tag;attribute vec3 bI,bW;uniform mat4 uB[${NB}],uP[${NB}],uM,uMp;uniform float uObe,uK;varying vec4 vA,vB;
void main(){if(gl_InstanceID>0||tag>7.5&&tag<9.5&&uObe<.02){gl_Position=vec4(2.,2.,2.,1.);return;}ivec3 i=ivec3(bI+.5);vec4 p=vec4(position,1.);
 vec3 a=(uM*(uB[i.x]*bW.x+uB[i.y]*bW.y+uB[i.z]*bW.z)*p).xyz,b=(uMp*(uP[i.x]*bW.x+uP[i.y]*bW.y+uP[i.z]*bW.z)*p).xyz;mat4 V=projectionMatrix*viewMatrix;vA=V*vec4(a,1.);vB=V*vec4(a+(b-a)*uK,1.);gl_Position=vA;}`;
const FSV=`uniform highp sampler2D uD;uniform vec2 uV2,uNF;varying vec4 vA,vB;float z(float r){return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-(r*2.-1.)*(uNF.y-uNF.x));}
void main(){if(z(gl_FragCoord.z)>z(texture2D(uD,gl_FragCoord.xy*uV2).r)+.08)discard;gl_FragColor=vec4((vA.xy/vA.w-vB.xy/max(vB.w,1e-3))*.5,0.,1.);}`;
const subst=(s,k)=>{const q=OC[k];if(!q)return s;const f=x=>x.toFixed(5);return s.replace(/\bOX\b/g,f(q.cx+.012)).replace(/\bOY\b/g,f(q.cy+.004)).replace(/\bOZ\b/g,f(q.cap*.80)).replace(/\bOR\b/g,f(q.ull)).replace(/\bCX\b/g,f(q.cx)).replace(/\bCY\b/g,f(q.cy))};
const VS=k=>`attribute float tag;attribute vec3 bI,bW;uniform mat4 uB[${NB}],uM;uniform float uNc,uE,uObe;varying vec3 vP,vN,vR,vRn;varying float vH;varying vec3 vT;${subst(PELL[k].ll,k)}
void main(){float h=uNc>1.5?float(gl_InstanceID)/(uNc-1.):0.;vR=position;vRn=normal;vT=vec3(tag,uv);vH=h;bool alt_=tag>.5;if(alt_&&gl_InstanceID>0||tag>7.5&&tag<9.5&&uObe<.02){gl_Position=vec4(2.,2.,2.,1.);return;}
 mat4 S=uB[int(bI.x+.5)]*bW.x+uB[int(bI.y+.5)]*bW.y+uB[int(bI.z+.5)]*bW.z;S=uM*S;vec3 p=position;if(!alt_&&h>0.){float L=pel(position);vec3 d=pent(position,normal);d-=normal*min(0.,dot(d,normal));p+=(normal*h*.85+d*h*h*.8)*L;}
 vP=(S*vec4(p,1.)).xyz;vN=mat3(S)*normal;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
const FS=k=>`varying vec3 vP,vN,vR,vRn;varying float vH;varying vec3 vT;uniform float uCl,uTo;${H}${subst(PELL[k].c,k)}
void main(){float br,al=1.;vec3 rn=normalize(vRn),N=normalize(vN);if(vT.x>6.5&&vT.x<9.5){if(!gl_FrontFacing)N=-N;if(vT.x>7.5){float ma=step(8.5,vT.x),f=vT.y*(ma>.5?9.:8.),a=abs(fract(f)-.5)*2.;float e=1.-(ma>.5?.07+.24*vT.y*vT.y:.06)*pow(a,ma>.5?2.2:2.5)-(vT.z>.45&&ma>.5?0.:0.);if(vT.z>e||ma>.5&&vT.z>.80-.25*vT.y&&a>1.02-.22*vT.y)discard;}}
 vec3 c=pell(vR,rn,vT.x,vT.yz,br);
 if(vT.x<.5){float w=length(fwidth(vR)),q=uCl*exp2(ceil(log2(max(w*1.3/uCl,1.))));vec3 g=vR/q,i=floor(g),f=fract(g)-.5;float s=hs(i+7.),t=length(f+(vec3(hs(i+1.),hs(i+2.),hs(i+3.))-.5)*.35);if(vH>0.){al=(s*1.05+.12-vH)*6.*smoothstep(.95-.55*vH,.45-.35*vH,t);if(al<.08)discard;}
  float n=texture2D(uN,vR.xy/uCl*vec2(.0035,.0075)+vR.z/uCl*.005).g;if(br<.1)c*=(.66+.46*vH+.24*(s-.5))*(.88+.24*n);}
 if(br<.1&&vT.x<.5)N=normalize(N+(vec3(hs(floor(vR/uCl/2.)),hs(floor(vR/uCl/2.)+5.),hs(floor(vR/uCl/2.)+9.))-.5)*.30);
 ${PELL[k].rel||''}
 float ao=vT.x<.5?mix(.62,1.,vH)*mix(.62,1.,smoothstep(-.9,.3,N.y)):mix(.7,1.,smoothstep(-.9,.3,N.y));gl_FragColor=vec4(llum(c*uTo,N,vP,ao,br>.1?0.:vT.x>6.5?.5:.20,br,br>1.?400.:40.),clamp(al,0.,1.));}`;
export function nou(k){const d=DEF[k],p=d.pell||k,P=PELL[p];if(!G[k])G[k]=d.fes();const g=new THREE.InstancedBufferGeometry();for(const n in G[k].attributes)g.setAttribute(n,G[k].attributes[n]);g.setIndex(G[k].index);g.instanceCount=1;
 const B=Array.from({length:NB},()=>new THREE.Matrix4()),uni={uB:{value:B},uM:{value:new THREE.Matrix4()},uNc:{value:1},uCl:{value:P.cel},uTo:{value:1},uObe:{value:0},uE:{value:1}};const m=mat({vs:VS(p),fs:FS(p),uni,side:OC[k]?THREE.DoubleSide:THREE.FrontSide,a2c:true}),o=new THREE.Mesh(g,m);o.frustumCulled=false;o.matrixAutoUpdate=false;
 const Bp=B.map(()=>new THREE.Matrix4()),mv=new THREE.ShaderMaterial({uniforms:{uB:uni.uB,uM:uni.uM,uObe:uni.uObe,uP:{value:Bp},uMp:{value:new THREE.Matrix4()},...VEL},vertexShader:VSV,fragmentShader:FSV,side:THREE.DoubleSide}),vel=new THREE.Mesh(g,mv);vel.frustumCulled=false;vel.matrixAutoUpdate=false;
 const R=new Float32Array(NB*3),C=new Float32Array(NB*3),S=new Float32Array(NB).fill(1),os=d.os,Mw=Array.from({length:NB},()=>new THREE.Matrix4()),A=new THREE.Matrix4,E=new THREE.Euler;
 return{k,o,vel,u:uni,R,C,S,r:d.r,esc:d.esc||1,tri:g.index.count/3,treu(){g.dispose();m.dispose();mv.dispose();o.removeFromParent()},
  // guarda la postura i el lloc d'ara com els de la imatge anterior
  ant(){for(let i=0;i<NB;i++)Bp[i].copy(B[i]);mv.uniforms.uMp.value.copy(uni.uM.value)},
  // metres que s'ha mogut des de la imatge anterior
  corre(){const a=uni.uM.value.elements,b=mv.uniforms.uMp.value.elements;return Math.hypot(a[12]-b[12],a[13]-b[13],a[14]-b[14])},
  // aplica l'esquelet: R és la postura que es vol, C l'actual (s'hi acosta)
  ossos(kk){for(let i=0;i<NB*3;i++)C[i]+=(R[i]-C[i])*kk;for(let b=0;b<os.length;b++){const[p,x,y,z]=os[b];E.set(C[b*3],C[b*3+1],C[b*3+2],'YZX');A.makeRotationFromEuler(E);const e=A.elements,s=S[b];if(s!=1)for(let i=0;i<11;i++)e[i]*=s;e[12]=x-(e[0]*x+e[4]*y+e[8]*z);e[13]=y-(e[1]*x+e[5]*y+e[9]*z);e[14]=z-(e[2]*x+e[6]*y+e[10]*z);p<0?B[b].copy(A):B[b].multiplyMatrices(B[p],A)}},
  capes(d,px){const n=P.capes,a=d*px;let q=a<1?n[0]:a<2.4?n[1]:a<6?n[2]:1;if(TACT)q=Math.min(q,n[1]);g.instanceCount=q;uni.uNc.value=q}}}
export const prepara=function*(){for(const k in DEF){if(!G[k])G[k]=DEF[k].fes();yield k}};
