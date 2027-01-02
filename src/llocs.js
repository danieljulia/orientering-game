// Llocs per recordar: el pont del rierol, el mirador de fusta (s'hi puja), la cabana amb llum i l'arbre enorme caigut. On van ho decideix mon.js
import*as THREE from'three';import{mat,afegeix,U}from'./llum.js';import{Inst,MES}from'./arbres.js';import{LLOCS,MIR,PONT,CAB,GEG,enMon,rng,lerp,macro}from'./mon.js';import{estacio}from'./estacions.js';
const V=THREE.Vector3,v=(x,y,z)=>new V(x,y,z),FU=[.235,.165,.105],FC=[.33,.245,.155],FF=[.13,.088,.058],PE=[.24,.235,.22],LL=[1,.62,.25],ES=[.16,.12,.085],TE=[.115,.075,.045];
// matèria: 0 fusta, 1 llum, 2 pedra, 3 escorça, 4 teulada amb molsa, 5 terra i arrels
class Geo{constructor(ll){this.P=[];this.N=[];this.T=[];this.C=[];this.M=[];this.r=rng(ll)}
 v(p,n,a,b,c,m,ao){this.P.push(p.x,p.y,p.z);this.N.push(n.x,n.y,n.z);this.T.push(a,b);this.C.push(...c);this.M.push(m,ao)}
 cara(a,b,c,d,co,m,ao,o=this.r()*9){const n=v().subVectors(b,a).cross(v().subVectors(d,a)).normalize(),L=a.distanceTo(b),W=a.distanceTo(d);for(const[p,s,t]of[[a,0,0],[b,L,0],[c,L,W],[a,0,0],[c,L,W],[d,0,W]])this.v(p,n,s+o,t+o,co,m,ao)}
 // biga de secció w x h entre dos punts; up: cap on mira la cara ampla
 biga(a,b,w,h,co=FU,m=0,ao=1,up=v(0,1,0)){const t=v().subVectors(b,a).normalize(),s=v().crossVectors(t,up).normalize(),u=v().crossVectors(s,t),k=.86+.28*this.r(),c=co.map(x=>x*k),q=(p,i,j)=>p.clone().addScaledVector(s,i*w/2).addScaledVector(u,j*h/2),A=[q(a,-1,-1),q(a,1,-1),q(a,1,1),q(a,-1,1)],B=[q(b,-1,-1),q(b,1,-1),q(b,1,1),q(b,-1,1)];
  for(let i=0;i<4;i++){const j=(i+1)%4;this.cara(A[i],B[i],B[j],A[j],c,m,i==0?ao*.6:ao)}this.cara(A[0],A[1],A[2],A[3],c,m,ao*.8);this.cara(B[1],B[0],B[3],B[2],c,m,ao*.8)}
 // tronc rodó entre punts, amb el radi f(t); tapa: color de la fusta tallada
 tronc(Q,f,k,co,m=0,ao=1,tapa=null,bony=0){const n=Q.length-1,g=this.r()*9,c0=.88+.24*this.r(),c=co.map(x=>x*c0),S=[];let X=null,l=0;for(let i=0;i<=n;i++){const t=v().subVectors(Q[Math.min(n,i+1)],Q[Math.max(0,i-1)]).normalize();X||=Math.abs(t.y)>.9?v(1,0,0):v(0,1,0);X.addScaledVector(t,-X.dot(t)).normalize();const Y=v().crossVectors(t,X);if(i)l+=Q[i].distanceTo(Q[i-1]);const a=[];for(let j=0;j<=k;j++){const w=j/k*6.28319,N=v().addScaledVector(X,Math.cos(w)).addScaledVector(Y,Math.sin(w)),R=f(i/n)*(1+bony*(Math.sin(w*3+i*.5+g)*.5+Math.sin(w*5-i*.8+g)*.3+Math.sin(i*1.1+g)*.4));a.push([Q[i].clone().addScaledVector(N,R),N,w*f(.3),l])}S.push(a)}
  for(let i=0;i<n;i++)for(let j=0;j<k;j++)for(const[a,b]of[[i,j],[i,j+1],[i+1,j+1],[i,j],[i+1,j+1],[i+1,j]]){const q=S[a][b];this.v(q[0],q[1],q[3]+g,q[2]+g,c,m,ao)}
  if(tapa)for(const[i,s]of[[0,-1],[n,1]]){const t=v().subVectors(Q[i],Q[i?i-1:1]).normalize();for(let j=0;j<k;j++){const a=S[i][j][0],b=S[i][j+1][0];for(const p of s<0?[Q[i],b,a]:[Q[i],b,a].reverse())this.v(p,t,g,g+p.distanceTo(Q[i])*3,tapa,0,ao)}}}
 geo(){const g=new THREE.BufferGeometry(),a=(n,d,k)=>g.setAttribute(n,new THREE.Float32BufferAttribute(d,k));a('position',this.P,3);a('normal',this.N,3);a('uv',this.T,2);a('aC',this.C,3);a('aM',this.M,2);return g}}
// els eixos de cada model són els de mon.js: x és el corriol (pont), l'escala (mirador) o el tronc (arbre); z, la porta (cabana)
function fesPont(){const g=new Geo(3),L=PONT.l,A=PONT.a;for(const z of[-.6,.6])g.tronc([v(-L-.3,-.19,z),v(L+.3,-.19,z)],()=>.12,8,FF,0,.6,FC);const n=23;for(let i=0;i<n;i++){const x=-L+(i+.5)*2*L/n,d=(g.r()-.5)*.06;g.biga(v(x,-.03+d*.12,-A-.04+d),v(x,-.03-d*.12,A+.04+d),2*L/n-.022,.06,FC,0,1)}
 for(const s of[-1,1]){for(const x of[-L+.15,-L/3,L/3,L-.15])g.tronc([v(x,-.35,s*(A-.02)),v(x,.98,s*(A-.02))],()=>.05,7,FU,0,1,FC);g.tronc([v(-L-.1,.95,s*(A-.02)),v(0,.97,s*(A-.02)),v(L+.1,.95,s*(A-.02))],()=>.048,7,FC,0,1,FC);g.tronc([v(-L,.5,s*(A-.02)),v(L,.5,s*(A-.02))],()=>.035,6,FU,0,1,FC)}return g.geo()}
function fesMirador(){const g=new Geo(5),{h,m,esc}=MIR,p=m-.06,T=h+2.35;for(const x of[-p,p])for(const z of[-p,p])g.tronc([v(x*1.0,-.9,z),v(x,T,z)],()=>.105,9,FU,0,1,FC);
 for(const y of[h-.2,h*.5])for(const s of[-1,1]){g.tronc([v(-p-.2,y,s*p),v(p+.2,y,s*p)],()=>.085,8,FU,0,.8,FC);g.tronc([v(s*p,y-.15,-p-.2),v(s*p,y-.15,p+.2)],()=>.085,8,FU,0,.8,FC)}
 for(const s of[-1,1])for(const[a,b]of[[.25,h*.5-.1],[h*.5+.1,h-.3]])for(const e of[-1,1]){g.biga(v(-p*e,a,s*p+.05*e),v(p*e,b,s*p+.05*e),.045,.11,FU,0,.9,v(0,0,1));if(s<0)g.biga(v(s*p+.05*e,a,-p*e),v(s*p+.05*e,b,p*e),.045,.11,FU,0,.9,v(1,0,0))}
 const n=14;for(let i=0;i<n;i++){const z=-m+(i+.5)*2*m/n;g.biga(v(-m-.08,h-.035,z),v(m+.08,h-.035,z),2*m/n-.018,.07,FC,0,1)}
 // barana, oberta on arriba l'escala
 for(const y of[h+.42,h+.72,h+1.05]){const w=y>h+1?.12:.09,o=y>h+1?.05:.035;g.biga(v(-p,y,-p),v(p,y,-p),w,o,FC,0,1,y>h+1?v(0,1,0):v(0,0,1));g.biga(v(-p,y,p),v(p,y,p),w,o,FC,0,1,y>h+1?v(0,1,0):v(0,0,1));g.biga(v(-p,y,-p),v(-p,y,p),w,o,FC,0,1,y>h+1?v(0,1,0):v(1,0,0));for(const s of[-1,1])g.biga(v(p,y,s*p),v(p,y,s*.62),w,o,FC,0,1,y>h+1?v(0,1,0):v(1,0,0))}
 for(const s of[-1,1])g.biga(v(p,h-.1,s*.62),v(p,h+1.07,s*.62),.08,.08,FU);
 // escala
 const E=(t,y=0)=>v(m+esc*t,h*(1-t)+y,0);for(const s of[-1,1]){const z=s*.58,a=E(0,-.16),b=E(1.02,-.16);a.z=b.z=z;g.biga(a,b,.06,.24,FU,0,1);for(const t of[.02,.34,.67,.97]){const q=E(t);g.biga(v(q.x,q.y-.2,z+s*.05),v(q.x,q.y+.98,z+s*.05),.07,.07,FU,0,1,v(1,0,0))}for(const y of[.5,.95]){const c=E(0,y),d=E(1,y);c.z=d.z=z+s*.05;g.biga(c,d,.05,.09,FC,0,1)}}
 for(let i=1;i<20;i++){const q=E(i/20);g.biga(v(q.x+.04,q.y-.03,-.57),v(q.x+.04,q.y-.03,.57),.30,.05,FC,0,1)}for(const t of[.45]){const q=E(t);for(const s of[-1,1])g.tronc([v(q.x,-.9,s*.5),v(q.x,q.y-.1,s*.5)],()=>.08,8,FU)}
 // teulada de quatre vessants
 const a=m+.5,y0=T-.12,c=v(0,T+1.0,0),Q=[v(-a,y0,-a),v(a,y0,-a),v(a,y0,a),v(-a,y0,a)];for(let i=0;i<4;i++){const A=Q[i],B=Q[(i+1)%4];for(let k=0;k<7;k++){const t0=k/7,t1=(k+1)/7+.03,e=v(0,.05*(1-k%2*.2),0),P=(p,t)=>p.clone().lerp(c,Math.min(1,t));const q0=P(A,t0).add(e),q1=P(B,t0).add(e),q2=P(B,t1),q3=P(A,t1);g.cara(q1,q0,q3,q2,FU.map(x=>x*(.8+.35*g.r())),4,1);g.cara(P(A,t0),q0,q1,P(B,t0),FF,0,.9)}g.cara(A,B,c,c,FF,0,.45)}return g.geo()}
export const LLUMS=[[CAB.x*.34,1.25,CAB.z+.02],[-CAB.x+.0,1.25,0],[CAB.x,1.25,0],[-1.72,1.72,CAB.z+.2]];
function fesCabana(){const g=new Geo(7),X=CAB.x-.12,Z=CAB.z-.12,n=9,d=.235,y0=.22,top=y0+n*d;
 // fonament de pedra
 for(let i=0;i<30;i++){const t=i/30*4,k=t|0,f=(t-k)*2-1,[x,z]=k==0?[f*X,-Z]:k==1?[X,f*Z]:k==2?[-f*X,Z]:[-X,-f*Z],r=g.r,w=.30+.1*r();for(const y of[-.62,-.28,.02])g.biga(v(x-w*(k%2?0:1)*.8,y,z-w*(k%2?1:0)*.8),v(x+w*(k%2?0:1)*.8,y+.03*r(),z+w*(k%2?1:0)*.8),.34+.1*r(),.32+.04*r(),PE,2,.8)}
 // parets de troncs creuats a les cantonades. Forats: porta i finestres
 const fila=(a,b,y,ei,F)=>{let s=a;for(const[f0,f1]of[...F,[b,b]]){if(f0-s>.05){const P=q=>ei=='x'?v(q,y,0):v(0,y,q),A=P(s),B=P(f0);A[ei=='x'?'z':'x']=B[ei=='x'?'z':'x']=fila.o;g.tronc([A,B],()=>.128,9,FU,0,.95,FC)}s=f1}};
 for(let k=0;k<n;k++){const y=y0+(k+.5)*d,fi=k>=3&&k<=6;fila.o=Z;fila(-X-.25,X+.25,y,'x',[...(k<8?[[-1.45,-.6]]:[]),...(fi?[[.4,1.3]]:[])]);fila.o=-Z;fila(-X-.25,X+.25,y,'x',[]);const y2=y-d/2;for(const s of[-1,1]){fila.o=s*X;fila(-Z-.25,Z+.25,y2,'z',fi?[[-.45,.45]]:[])}}
 // porta, i finestres il·luminades
 for(let i=0;i<5;i++)g.biga(v(-1.44+.085+i*.168,y0,Z+.03),v(-1.44+.085+i*.168,y0+8*d,Z+.03),.16,.05,ES,0,.9,v(0,0,1));g.biga(v(-1.4,y0+.4,Z+.07),v(-.65,y0+.4,Z+.07),.03,.12,FF);g.biga(v(-1.4,y0+1.5,Z+.07),v(-.65,y0+1.5,Z+.07),.03,.12,FF);for(const x of[-1.49,-.56])g.biga(v(x,y0-.05,Z+.08),v(x,y0+8*d+.05,Z+.08),.11,.10,FC,0,1,v(0,0,1));g.biga(v(-1.6,y0+8*d+.06,Z+.08),v(-.45,y0+8*d+.06,Z+.08),.12,.12,FC);
 const fin=(c,t)=>{const u=v(0,1,0),nn=v().crossVectors(t,u),w=.46,a=3*d/2+.17,y=y0+5*d,q=(i,j,e=0)=>c.clone().addScaledVector(t,i*w).addScaledVector(u,y+j*a-c.y).addScaledVector(nn,e);g.cara(q(-1,-1),q(1,-1),q(1,1),q(-1,1),LL,1,1);for(const[i,j,k,l]of[[-1,-1,1,-1],[-1,1,1,1],[-1,-1,-1,1],[1,-1,1,1]])g.biga(q(i*1.05,j*1.05,.06),q(k*1.05,l*1.05,.06),.09,.09,FC,0,1,nn);g.biga(q(0,-1,.03),q(0,1,.03),.035,.035,FF,0,1,nn);g.biga(q(-1,0,.03),q(1,0,.03),.035,.035,FF,0,1,nn)};
 fin(v(.85,0,Z),v(1,0,0));fin(v(X,0,0),v(0,0,-1));fin(v(-X,0,0),v(0,0,1));
 // façanes de dalt i teulada de dos vessants amb molsa
 const H=1.25,ZO=Z+.62,XO=X+.62,cim=top+H;for(const s of[-1,1]){for(let i=0;i<14;i++){const z=-Z+(i+.5)*2*Z/14,hh=H*(1-Math.abs(z)/(Z+.12));if(hh>.05)g.biga(v(s*X,top-.1,z),v(s*X,top+hh-.03,z),2*Z/14-.01,.05,FU,0,.85,v(1,0,0))}
  const sl=H/(Z+.12),P=(x,t)=>v(x,cim-.02-t*ZO*sl,s*t*ZO),nn=v(0,1,s*sl).normalize();for(let k=0;k<8;k++){const t0=k/8,t1=(k+1)/8+.02,e=nn.clone().multiplyScalar(.13),f=nn.clone().multiplyScalar(.09),a=P(-XO,t0).add(f),b=P(XO,t0).add(f),c=P(XO,t1).add(e),q=P(-XO,t1).add(e);s>0?g.cara(q,c,b,a,FU,4,1):g.cara(c,q,a,b,FU,4,1);const c0=P(XO,t1),q0=P(-XO,t1);s>0?g.cara(q0,c0,c,q,FF,0,.8):g.cara(c0,q0,q,c,FF,0,.8)}
  const a=P(-XO,0),b=P(XO,0),c=P(XO,1),q=P(-XO,1);s>0?g.cara(a,b,c,q,FF,0,.4):g.cara(b,a,q,c,FF,0,.4);for(const x of[-XO,XO])g.biga(P(x,0).add(v(0,.03,0)),P(x,1).add(v(0,.03,0)),.05,.24,FC,0,1)}
 g.tronc([v(-XO-.03,cim+.09,0),v(XO+.03,cim+.09,0)],()=>.10,8,FU,0,1,FC);
 // xemeneia, esglaó, banc, fanal i llenya
 for(let y=top+.1;y<cim+.85;y+=.17)for(let k=0;k<4;k++){const a=k*1.5708,c=Math.cos(a)*.17,s=Math.sin(a)*.17;g.biga(v(1.35+c-s*1.1,y,-.75+s+c*1.1),v(1.35+c+s*1.1,y+.02*g.r(),-.75+s-c*1.1),.20,.165,PE,2,.95)}
 g.biga(v(-1.7,-.02,Z+.55),v(-.3,-.02,Z+.55),.62,.24,PE,2,1);g.biga(v(.25,.45,Z+.45),v(1.75,.45,Z+.45),.34,.06,FC);for(const x of[.45,1.55])g.biga(v(x,-.4,Z+.45),v(x,.43,Z+.45),.28,.08,FU,0,.9,v(1,0,0));
 const[lx,ly,lz]=LLUMS[3];g.biga(v(lx,ly+.2,Z+.08),v(lx,ly+.2,lz+.03),.03,.03,FF);g.biga(v(lx,ly-.1,lz),v(lx,ly+.09,lz),.11,.11,LL,1,1,v(0,0,1));g.biga(v(lx,ly+.09,lz),v(lx,ly+.13,lz),.16,.16,FF,0,1,v(0,0,1));g.biga(v(lx,ly-.13,lz),v(lx,ly-.1,lz),.14,.14,FF,0,1,v(0,0,1));
 for(let j=0;j<6;j++)for(let i=0;i<11-j%2;i++){const z=-1.35+i*.17+(j%2)*.085+.0,y=.02+j*.15;if(z>-.6&&y>.75)continue;g.tronc([v(-X-.55-.03*g.r(),y,z),v(-X-.17,y,z)],()=>.078,6,ES,3,.85,FC)}return g.geo()}
function fesGegant(){const g=new Geo(11),r=g.r,L=GEG.l,R=GEG.r,eix=t=>v(-L/2+t*L,lerp(R*.80,.42,t)+.10*Math.sin(t*7),.22*Math.sin(t*5)),f=t=>R*(1+.32*Math.exp(-t*18))*(1-.62*t);const Q=[];for(let i=0;i<=34;i++)Q.push(eix(i/34));g.tronc(Q,f,18,ES,3,1,FC,.07);
 // soca arrencada: la terra que ha quedat enganxada i les arrels a l'aire
 const c=v(-L/2-.15,R*.95,0),n=22,S=[];for(let k=0;k<=5;k++){const a=[];for(let j=0;j<=n;j++){const w=(j%n)/n*6.28319,q=k/5,rr=(1.75+.30*Math.sin(w*3+1)+.22*Math.sin(w*7))*(k<5?q:.97),x=k==5?.35:-.34*(1-q*q)-.10*Math.sin(w*5+k*2);a.push(v(c.x+x,Math.max(-.5,c.y+Math.sin(w)*rr),c.z+Math.cos(w)*rr))}S.push(a)}const tr=(a,b,c)=>{const N=v().subVectors(b,a).cross(v().subVectors(c,a)).normalize();for(const p of[a,b,c])g.v(p,N,p.z,p.y,TE,5,.9)};for(let k=0;k<5;k++)for(let j=0;j<n;j++){tr(S[k][j],S[k+1][j],S[k+1][j+1]);tr(S[k][j],S[k+1][j+1],S[k][j+1])}for(let j=0;j<n;j++)tr(S[5][j+1],S[5][j],v(c.x+.55,c.y,0));
 for(let i=0;i<30;i++){const w=i/30*6.28319+.3*r(),l=.7+1.1*r(),b0=.3+1.1*r(),P=[];if(Math.sin(w)<-.55)continue;let p=v(c.x-.25,c.y+Math.sin(w)*b0,Math.cos(w)*b0),d=v(-.25-.6*r(),Math.sin(w),Math.cos(w)).normalize();for(let k=0;k<=6;k++){P.push(p.clone());p.addScaledVector(d,l/6+.12);d.add(v((r()-.5)*.5,(r()-.5)*.6-.06,(r()-.5)*.6)).normalize()}const g0=.05+.09*r();g.tronc(P,t=>g0*(1-.85*t),6,ES.map(x=>x*1.15),5)}
 // branques trencades
 for(let i=0;i<17;i++){const t=.34+.64*i/17+.02*r(),a=(r()*2-1)*1.9,o=eix(t),q=f(t)*.7,l=.35+1.9*r()*r()+(t>.8?1:0),d=v(.45,Math.cos(a),Math.sin(a)).normalize(),P=[];let p=o.clone().addScaledVector(d,q);for(let k=0;k<=4;k++){P.push(p.clone());p.addScaledVector(d,l/4);d.add(v((r()-.5)*.25,(r()-.5)*.25,(r()-.5)*.25)).normalize()}const g0=.05+.06*r();g.tronc(P,t=>g0*(1-.6*t),7,ES,3,1,FC)}
 // bolets de soca al costat
 for(let i=0;i<9;i++){const t=.16+.5*r(),s=r()<.5?-1:1,o=eix(t),y=.15+.5*r(),q=f(t),z=.13+.12*r(),w=Math.sqrt(1-y*y)*q*.98,m=v(o.x,o.y+y*q,o.z+s*w);for(let j=0;j<8;j++){const a=j/8*3.1416,b=(j+1)/8*3.1416,A=v(m.x+Math.cos(a)*z,m.y,m.z+s*Math.sin(a)*z),B=v(m.x+Math.cos(b)*z,m.y,m.z+s*Math.sin(b)*z),T=v(m.x,m.y+.07,m.z),K=v(m.x,m.y-.08,m.z);const[p,q]=s>0?[A,B]:[B,A];for(const[x,N,co]of[[[T,q,p],v(0,1,0),[.42,.25,.11]],[[K,p,q],v(0,-1,0),[.55,.48,.36]]])for(const e of x)g.v(e,N,0,0,co,6,1)}}return g.geo()}
export function fesLlocs(sc){const uLl={value:LLUMS.map(a=>new THREE.Vector4(...a,a===LLUMS[3]?.5:1))};
 const fes=ca=>mat({side:THREE.DoubleSide,uni:{uLl},vs:`attribute vec4 iA,iB;attribute vec3 aC;attribute vec2 aM;varying vec3 vP,vN,vC,vO;varying vec2 vU,vM;void main(){float c=cos(iB.x),s=sin(iB.x);mat2 G=mat2(c,s,-s,c);vec3 p=position,N=normal;vO=p;p.xz=G*p.xz;N.xz=G*N.xz;p.y+=dot(p.xz,iB.zw);vP=p+iA.xyz;vN=N;vC=aC;vM=aM;vU=uv;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
 fs:`varying vec3 vP,vN,vC,vO;varying vec2 vU,vM;uniform vec4 uLl[4];void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;float d=length(uCam-vP),k=vM.x,f=smoothstep(26.,4.,d);vec3 c=vC;
 if(k>.5&&k<1.5){float q=texture2D(uN,vU*.35+vec2(0.,uT*.03)).g;gl_FragColor=vec4(aeri(c*(2.1+1.1*q),d*.5),1.);return;}
 vec4 n=texture2D(uN,vP.xz*.9+vP.y*.7),g;float h,mo=0.,ao=vM.y;
 if(k<.5||(k>3.5&&k<4.5)){g=texture2D(uN,vec2(vU.x*.22,vU.y*2.7));vec4 e=texture2D(uN,vec2(vU.x*.9,vU.y*9.));h=g.g*.6+e.a*.4;c*=.55+.95*h;c=mix(c,vec3(dot(c,vec3(.33)))*vec3(1.08,1.05,1.),.30*n.b);c*=1.-.35*smoothstep(.62,.8,e.b);}
 else if(k<2.5){g=texture2D(uN,vU*1.1);h=g.g*.6+g.a*.4;c*=.5+1.*h;c=mix(c,vec3(.42,.45,.36),smoothstep(.62,.74,n.g)*.5);}
 else if(k<3.5){vec3 t=texture2D(uEsc,vec2(vU.y*.55,vU.x*.35)).rgb;h=dot(t,vec3(.33));c=t*vec3(.80,.72,.62);}
 else if(k<5.5){g=texture2D(uN,vU*.9+vO.x*.3);h=g.g;c*=.45+1.2*h;}
 else{h=0.;c*=.7+.5*n.g;}
 // molsa: molta a la teulada i al damunt de l'arbre caigut; als peus de la resta, una mica
 if(k>2.5&&k<5.5){vec3 t3=texture2D(uMol,vP.xz/1.1).rgb*mix(vec3(.62,.78,.60),vec3(.92,.9,.72),texture2D(uN,vP.xz*.21).b);float a=k<3.5?smoothstep(.10,.55,N.y+(n.g-.5)*1.1):k<4.5?smoothstep(.36,.60,texture2D(uN,vP.xz*.33).r+(n.g-.5)*.4):smoothstep(.45,.8,N.y+(n.g-.5));mo=a*.95;c=mix(c,t3,mo);h=mix(h,dot(t3,vec3(.5))*1.8,mo);}
 if(uEs.z>0.){float ne=posada(N.y,n.b);if(k>3.5&&k<4.5)ne=1.;c=mix(c,NEU,ne);h*=1.-ne;mo*=1.-ne;}
 N=relleu(vP,N,dFdx(h)*.012*f,dFdy(h)*.012*f);vec3 L=llum(c,N,vP,ao,.10*mo,.04,8.);
 ${ca?`for(int i=0;i<4;i++){vec3 q=uLl[i].xyz-vO;if(i==0)q.x-=clamp(q.x,-.4,.4);float l=dot(q,q);L+=aeri(c*vec3(1.5,.82,.30)*uLl[i].w*.55/(.18+l*3.),d);}`:''}gl_FragColor=vec4(L,1.);}`,ombra:'void main(){}'});
 const m=fes(false),I={pont:new Inst(sc,[fesPont()],[m],1),mirador:new Inst(sc,[fesMirador()],[m],1),cabana:new Inst(sc,[fesCabana()],[fes(true)],1),arbre:new Inst(sc,[fesGegant()],[m],1)};
 // fum de la xemeneia: bafarades que pugen, s'eixamplen i es desfan
 const NF=22,G=new THREE.BufferGeometry(),uO={value:new THREE.Vector4()},uH={value:800};G.setAttribute('position',new THREE.Float32BufferAttribute(Array.from({length:NF*3},(_,i)=>i%3?0:(i/3)/NF),3));
 const mf=mat({uni:{uO,uH},vs:`uniform vec4 uO;uniform float uH;varying float vA,vR,vD;void main(){float k=position.x,t=fract(uT*.055+k),s=sin(k*91.),c=cos(k*57.);vec2 w=vent(uO.xz)*1.6+vec2(.5,.28);vec3 p=uO.xyz+vec3(w.x*t*t*5.+s*.35*t,t*9.5,w.y*t*t*5.+c*.35*t);vec4 q=viewMatrix*vec4(p,1.);vD=-q.z;vR=k*40.;vA=smoothstep(0.,.07,t)*pow(1.-t,1.6)*.30;gl_Position=uO.w>0.?projectionMatrix*q:vec4(0.,0.,9.,1.);gl_PointSize=clamp((.35+2.2*t)*uH/vD,1.,420.);}`,fs:`varying float vA,vR,vD;void main(){vec2 u=gl_PointCoord*2.-1.;float r=dot(u,u),n=texture2D(uN,gl_PointCoord*.35+vR).g;float a=vA*smoothstep(1.,.0,r+(n-.5)*.9)*smoothstep(1.,.75,r);vec3 c=aeri(cel(vec3(0.,1.,0.))*.50,vD);gl_FragColor=vec4(c,a);}`});
 mf.transparent=true;mf.depthWrite=false;mf.blending=THREE.CustomBlending;mf.blendSrc=THREE.SrcAlphaFactor;mf.blendDst=THREE.OneMinusSrcAlphaFactor;mf.blendSrcAlpha=THREE.ZeroFactor;mf.blendDstAlpha=THREE.OneFactor;const fum=new THREE.Points(G,mf);fum.frustumCulled=false;fum.renderOrder=22;sc.add(fum);
 const boca=o=>{const[x,z]=enMon(o,1.35,-.75);return[x,o.y+.22+9*.235+1.25+.95,z]};
 // col·loca els que es veuen i dona les rodones per topar-hi: [x, z, radi, matèria, nom, -, alçada de dalt]
 MES.push((x,z,so,ca)=>{for(const k in I)I[k].buida();uO.value.w=0;for(const o of LLOCS()){const d=Math.hypot(o.x-x,o.z-z);if(d>125)continue;const p=o.p||0;I[o.tipus].posa(o.x,o.y,o.z,1,o.rot,1,p*Math.cos(o.rot),p*Math.sin(o.rot));if(o.tipus=='cabana')uO.value.set(...boca(o),1);if(d>22)continue;
   const R=(u,v,r,m,y)=>{const[a,b]=enMon(o,u,v);if(Math.hypot(a-x,b-z)<11)so.push([a,b,r,m,o.tipus,undefined,y])};
   if(o.tipus=='cabana'){const X=CAB.x-.3,Z=CAB.z-.3;for(let u=-X;u<=X+.01;u+=X/6)for(const s of[-1,1])R(u,s*Z,.62,'tronc');for(let w=-Z;w<=Z;w+=Z/5)for(const s of[-1,1])R(s*X,w,.62,'tronc');R(-CAB.x-.25,-.5,.55,'tronc');R(-CAB.x-.25,-1.1,.55,'tronc');for(const u of[.5,1,1.5])R(u,CAB.z+.3,.42,'prim')}
   else if(o.tipus=='mirador'){const m=MIR.m-.06;for(const a of[-m,m])for(const b of[-m,m])R(a,b,.36,'prim');for(let t=.03;t<.86;t+=.07)for(const s of[-.3,.3])R(MIR.m+MIR.esc*t,s,.52,'prim',o.y+MIR.h*(1-t))}
   else if(o.tipus=='pont'){for(let u=-PONT.l;u<=PONT.l+.01;u+=PONT.l/6)for(const s of[-1,1])R(u,s*(PONT.a+.06),.33,'prim')}
   else{for(let t=.0;t<.86;t+=.022)R(-GEG.l/2+t*GEG.l,.22*Math.sin(t*5),GEG.r*(1+.32*Math.exp(-t*18))*(1-.62*t)+.22,'tronc');for(const s of[-1.3,-.7,0,.7,1.3])R(-GEG.l/2-.3,s,.72,'tronc')}}
  for(const k in I)I[k].fi()});
 return{I,mida(h,fov){uH.value=h/(2*Math.tan(fov*Math.PI/360))}}}
