// Una mica de vida al bosc: esquirols, un gaig i un estol de mallerengues, que fugen quan t'hi acostes. Són els del Caçador de bolets
// (animals.js és el mateix arxiu), però només aquests i amb menys capes de pèl, perquè costin poc. Cadascú veu els seus: no passen pel servidor
import*as THREE from'three';import{TACT,U,mat}from'./llum.js';import{nou}from'./animals.js';import{fesEstols}from'./estols.js';import{alt,macro,bio,cella,cami,vora,TC,clamp,lerp,sm}from'./mon.js';
const r=Math.random,R=(a,b)=>a+(b-a)*r(),PI=Math.PI,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),da=(a,b)=>{let d=(b-a)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};
const s_=Math.sin,c_=Math.cos;
const X=V(),Y=V(),Z=V(),Mx=new THREE.Matrix4(),Q=new THREE.Quaternion();
// --- postures: omplen a.m.R (tres angles per os)
const P=(a,b,x,y,z)=>{const q=a.m.R;q[b*3]=x;q[b*3+1]=y;q[b*3+2]=z},zero=a=>a.m.R.fill(0);
const POS={
 esquirol(a,t){zero(a);const q=a.post,cu=(l,k=0)=>l.forEach((z,i)=>P(a,13+i,0,k*s_(t*1.3+i*.7+a.f),z));const tic=a.tic>0?s_(a.tic*34)*.35:0;
  if(q=='salta'||q=='corre'){const p=a.pas%1,g=c_(p*2*PI),A=q=='corre'?1.15:.8;P(a,0,0,0,.22*s_(p*2*PI+.5)*A);P(a,1,0,0,-.35*g*A);P(a,2,0,0,.25*g*A);for(const b of[3,5]){P(a,b,0,0,-.95*c_(p*2*PI+.4)*A+.2);P(a,b+1,0,0,.35*Math.max(0,s_(p*2*PI))*A)}for(const b of[7,10]){P(a,b,0,0,.85*c_(p*2*PI-.2)*A-.1);P(a,b+1,0,0,-.55*c_(p*2*PI-.2)*A);P(a,b+2,0,0,.5*c_(p*2*PI-.2)*A)}cu([-.35-.18*g,-.12+.12*g,.12,.16-.1*g,.12]);return}
  if(q=='puja'){const p=a.pas%1,g=c_(p*2*PI)*(a.v>.05?1:0);P(a,0,0,0,.08*g);P(a,1,0,0,-.22*g);P(a,2,0,a.mira*.5,a.v>.05?.1:.30);for(const[b,k]of[[3,1],[5,-1]]){P(a,b,-.45*k,0,.75-.7*g);P(a,b+1,0,0,.1)}for(const[b,k]of[[7,1],[10,-1]]){P(a,b,-.40*k,0,-.25+.7*g);P(a,b+1,0,0,-.4*g);P(a,b+2,0,0,-.5)}cu([-.18+tic,-.10+tic,-.05+tic,.1,.15],.06);return}
  if(q=='seu'){const n=s_(t*17)*.05*(a.menja?1:0);P(a,0,0,0,.98);P(a,1,0,0,.12);P(a,2,0,a.mira*.6,-1.02+n);for(const[b,k]of[[3,1],[5,-1]]){P(a,b,.28*k,0,.35+n);P(a,b+1,.35*k,0,1.25+n)}for(const b of[7,10]){P(a,b,0,0,-.62);P(a,b+1,0,0,-.10);P(a,b+2,0,0,-.26)}cu([-2.45+tic*.5,-.42,.05,.62,.75],.04);return}
  // ajupit, ensumant
  const n=s_(t*9)*.04;P(a,1,0,0,-.10);P(a,2,0,a.mira*.6,-.22+n);cu([-.75+tic,-.55+tic,-.10,.45,.55],.05)},
 ocell(a,t){zero(a);const S=a.m.S,o=a.obre;S[3]=lerp(1,.35,o);for(let i=4;i<8;i++)S[i]=lerp(i%2?1:.25,1,o);a.m.u.uObe.value=o;const g=a.k=='gaig';
  if(o>.5){const k=a.plega,w=a.ala*2*PI,u=c_(w)*(g?.85:.95)*(1-k),d=c_(w-.9)*(g?.55:.6)*(1-k);const sw=.25*Math.max(0,s_(w))*(1-k)+k*1.25;P(a,4,-(u*.9+.12),sw*.8,0);P(a,6,u*.9+.12,-sw*.8,0);P(a,5,-d,sw*.9,0);P(a,7,d,-sw*.9,0);P(a,1,0,0,-a.puja*.5);P(a,2,0,0,-a.fre*.5);P(a,8,0,0,-1.25+a.fre*1.5);P(a,0,0,0,a.fre*.65);return}
  const i=a.ajup||0,b=(g?.42:.50)-i*.75;P(a,0,0,0,b);P(a,8,0,0,-b);P(a,2,0,0,(g?-.10:-.06)+(a.tic>0?s_(a.tic*22)*.16:0));P(a,1,(a.incl||0),a.mira,-b*.75+(a.crit>0?.25:0)+i*-.35);P(a,9,0,0,a.crit>0?-.30-.15*s_(t*26):0)}};
const MA={mallerenga:{hab:b=>Math.max(b[2],.50*b[1],.36*b[0])*(1-sm(.45,.9,b[3])),arb:'APR',h:[1,3.3],terra:.6,penja:.05,n:[2,4]}};
const menaArb=t=>t.a<4||t.a==20||t.a==7||t.a==8?'A':t.a<7||t.a==21||t.a==16||t.a==17?'P':t.a==9?'':'R';
export function fesFauna(sc,arb){let so=null;const L=[],F=arb.forma,N={esquirol:TACT?2:3,gaig:TACT?1:2,mallerenga:MA.mallerenga.n[TACT?0:1]},espera={esquirol:0,gaig:0,mallerenga:0};let ex=1e9,ez=0,per=1,cfx=0,cfz=-1;const calma=0;
 // ombra suau a terra, desplaçada segons el sol
 const og=new THREE.PlaneGeometry(2,2,8,8).rotateX(-PI/2),NO=10,oA=new THREE.InstancedBufferAttribute(new Float32Array(NO*4),4),oB=new THREE.InstancedBufferAttribute(new Float32Array(NO*2),2);oA.setUsage(THREE.DynamicDrawUsage);const oi=new THREE.InstancedBufferGeometry();oi.index=og.index;oi.setAttribute('position',og.attributes.position);oi.setAttribute('iA',oA);oi.setAttribute('iB',oB);
 const om=mat({vs:`attribute vec4 iA;attribute vec2 iB;varying vec2 v;varying float k;varying vec3 vP;void main(){v=position.xz;k=iB.y;vec2 q=position.xz*vec2(iA.w,iB.x);float c=cos(iA.z),s=sin(iA.z);vec2 w=vec2(c*q.x-s*q.y,s*q.x+c*q.y)+iA.xy;vP=vec3(w.x,mapa(w).x+.035,w.y);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);gl_Position.z-=.0006*gl_Position.w;}`,fs:`varying vec2 v;varying float k;varying vec3 vP;void main(){float a=smoothstep(1.,.15,length(v))*k*exp(-dot(vP-uCam,vP-uCam)*.0006);gl_FragColor=vec4(vec3(1.-a),1.);}`});om.transparent=true;om.depthWrite=false;om.blending=THREE.MultiplyBlending;om.premultipliedAlpha=true;const omO=new THREE.Mesh(oi,om);omO.frustumCulled=false;sc.add(omO);
 // --- arbres: punts del tronc i de les branques, en coordenades del món
 const aprop=(x,z,d,f)=>{const o=[];for(let j=Math.floor((z-d)/TC);j<=Math.floor((z+d)/TC);j++)for(let i=Math.floor((x-d)/TC);i<=Math.floor((x+d)/TC);i++)for(const t of cella(i,j).A){const e=Math.hypot(t.x-x,t.z-z);if(e<d&&(!f||f(t)))o.push([e,t])}return o.sort((a,b)=>a[0]-b[0])};
 const est=fesEstols(sc,aprop);
 const mon=(t,p,o)=>{const x=p[0]*t.s,y=p[1]*t.s,z=p[2]*t.s,c=c_(t.rot),s=s_(t.rot);return o.set(t.x+c*x-s*z+t.lx*y,t.y+y,t.z+s*x+c*z+t.lz*y)};
 const tronc=(t,h,an,o)=>{const g=F[t.a],u=Math.pow(clamp((h/t.s+.35)/g.H,0,1),1/1.35),c=g.eix(u),l=an-t.rot,q=g.ra(u,l);return mon(t,[c[0]+c_(l)*q,h/t.s,c[2]+s_(l)*q],o)};
 const gros=t=>!t.j&&t.s>.6;
 function branca(t,a,b){const L=F[t.a].br,o=[V(),V()];for(let n=0;n<14;n++){const q=L[r()*L.length|0],y=t.y+q[0][1]*t.s,dx=Math.hypot(q[1][0]-q[0][0],q[1][2]-q[0][2]),dy=Math.abs(q[1][1]-q[0][1]);if(y<t.y+a||y>t.y+b||dx*t.s<.07||dy>dx*.9)continue;const u=R(.18,.55);mon(t,q[0],o[0]);mon(t,q[1],o[1]);const p=o[0].clone().lerp(o[1],u);p.y+=lerp(q[2],q[3],u)*t.s*.9;return{p,g:lerp(q[2],q[3],u)*t.s*2,yaw:Math.atan2(-(o[1].z-o[0].z),o[1].x-o[0].x)+PI/2*(r()<.5?1:-1),t}}return null}
 const forav=(x,z,d)=>{const a=x-ex,b=z-ez,l=Math.hypot(a,b)||1;return l>d||(a*cfx+b*cfz)/l<.45};
 // on neixen: més sovint cap on mira el caminant, però prou lluny perquè no es vegi
 const rumb=ini=>ini||r()<.3?r()*6.283:Math.atan2(cfz,cfx)+R(-.95,.95);
 // un punt davant del caminant, a q metres: hi passen els animals que tenen curiositat
 const davant=(q,am=.7)=>{const a=Math.atan2(cfz,cfx)+R(-am,am);return[ex+c_(a)*q,ez+s_(a)*q]};
 // els models es reaprofiten: així no cal tornar-los a preparar a mitja passejada
 const reserva={},model=k=>{const m=(reserva[k]||[]).pop();if(!m){const n=nou(k);return n}m.C.fill(0);m.S.fill(1);return m};
 const crea=(k,o)=>{const m=model(k),a={k,m,p:V(),q:new THREE.Quaternion(),v:0,pas:r(),f:r()*9,mira:0,miraT:0,t:0,tic:0,crit:0,post:'',nou:true,...o};sc.add(m.o);L.push(a);return a};
 const treu=a=>{a.m.o.removeFromParent();(reserva[a.m.k]||=[]).push(a.m);L.splice(L.indexOf(a),1)};
 // orientació: endavant (dx,dy,dz) i amunt
 const orienta=(a,dx,dy,dz,ux,uy,uz,k)=>{X.set(dx,dy,dz).normalize();Y.set(ux,uy,uz);Y.addScaledVector(X,-Y.dot(X)).normalize();Z.crossVectors(X,Y);Mx.makeBasis(X,Y,Z);Q.setFromRotationMatrix(Mx);a.nou?a.q.copy(Q):a.q.slerp(Q,k)};
 const aTerra=(a,dt,b,k=10)=>{const c=c_(a.yaw),s=-s_(a.yaw),e=(macro(a.p.x+c*b,a.p.z+s*b)-macro(a.p.x-c*b,a.p.z-s*b))/(2*b);orienta(a,c,e*.85,s,0,1,0,Math.min(1,dt*k))};
 // distància a què s'espanten: corrent, caminant, ajupit i ajupit sense moure's (calma)
 const espant=(a,b,c,d)=>per>1.3?a:per<.8?lerp(c,d,calma):b;
 const dir=(dx,dz)=>Math.atan2(-dz,dx);
 const mirar=(a,dt,cap)=>{if(cap!==undefined)a.miraT=clamp(cap,-1.7,1.7);else if(r()<dt*.5)a.miraT=r()<.4?0:R(-1,1);a.mira+=(a.miraT-a.mira)*Math.min(1,dt*14)};
 const capA=a=>da(a.yaw,dir(ex-a.p.x,ez-a.p.z)),dj=a=>Math.hypot(a.p.x-ex,a.p.z-ez);
 const crida=(a,k)=>{if(so){const d=so.animal(k,a.p.x,a.p.y+.3,a.p.z);a.crit=d||0}};
 // --- esquirol
 const E={
  neix(ini){for(let n=0;n<24;n++){const an=rumb(ini),d=ini?R(7,18):R(13,26),x=ex+c_(an)*d,z=ez+s_(an)*d;if(!ini&&!forav(x,z,17)||bio(x,z)[3]>.4||vora(x,z)<2)continue;const t=aprop(x,z,7,gros)[0];if(!t)continue;const a=crea('esquirol',{casa:t[1],yaw:r()*6.283,h:0,an:0});if(r()<.35){a.st='tronc';a.h=R(.8,2.2);a.an=r()*6.283;a.am=-1;a.t=R(2,6)}else{a.st='terra';const q=t[1],b=r()*6.283,e=q.R+R(.8,3);a.p.set(q.x+c_(b)*e,0,q.z+s_(b)*e);a.y0=a.p.y=alt(a.p.x,a.p.z);a.post='seu';a.menja=1;a.t=R(2,6)}return a}},
  frame(a,dt){const d=dj(a),por=espant(9.5,4.6,2.8,1);a.tic-=dt;
   if(a.st=='terra'||a.st=='fuig'){if(d<por&&a.st=='terra'){const T=aprop(a.p.x,a.p.z,14,gros);let b=null,m=1e9;for(const[e,t]of T){const al=(t.x-a.p.x)*(ex-a.p.x)+(t.z-a.p.z)*(ez-a.p.z),q=e+(al>0?6*al/(e*d+.01):0);if(q<m){m=q;b=t}}if(b){a.casa=b;a.st='fuig';a.salt=null;so&&so.animal('frec',a.p.x,a.p.y,a.p.z)}}
    if(a.salt){// un salt: parabòlic, d'un punt a l'altre
     const s=a.salt;s.u+=dt/s.d;const u=Math.min(1,s.u);a.pas=u*.999;a.v=s.l/s.d;a.p.x=lerp(s.x0,s.x1,u);a.p.z=lerp(s.z0,s.z1,u);a.p.y=lerp(s.y0,s.y1,u)+4*u*(1-u)*s.h+.012;if(s.u>=1){a.salt=null;a.v=0;a.t=a.st=='fuig'?0:r()<.45?0:R(.15,1.1)}}
    else if(a.st=='fuig'){const t=a.casa,dx=t.x-a.p.x,dz=t.z-a.p.z,e=Math.hypot(dx,dz)-t.R*1.25-.10;if(e<.14){a.st='tronc';a.h=.12;a.an=Math.atan2(a.p.z-t.z,a.p.x-t.x);a.am=1;a.corre=R(2,3.4);a.t=0;return}const l=Math.min(e,.75);E.salta(a,dx/(e+t.R),dz/(e+t.R),l,l/4.6,.09);a.post='corre'}
    else if((a.t-=dt)<0){if(a.post=='seu'||r()<.75){let t=a.casa,far=Math.hypot(a.p.x-t.x,a.p.z-t.z)>5;const cap=calma>.15&&r()<.35+.5*calma&&d>1.7;if(far&&calma>.15){const q=aprop(a.p.x,a.p.z,9,gros)[0];if(q){a.casa=t=q[1];far=q[0]>5}}if(a.post=='seu'||!a.obj||r()<.2)a.obj=far?dir(t.x-a.p.x,t.z-a.p.z)+R(-.5,.5):a.yaw+R(-1.1,1.1);if(cap)a.obj=dir(ex-a.p.x,ez-a.p.z)+R(-.45,.45);let o=a.obj;for(const[e,q]of aprop(a.p.x,a.p.z,1.2))if(e<q.R+.5)o=dir(a.p.x-q.x,a.p.z-q.z)+R(-.6,.6);a.obj=o;if(!cap&&d>9&&r()<.4){const q=davant(6,.3);a.obj=o=dir(q[0]-a.p.x,q[1]-a.p.z)+R(-.4,.4)}const l=R(.18,.34)*(d>9?1.7:1);E.salta(a,c_(o),-s_(o),l,l/1.35,.055);a.post='salta'}else{a.post=r()<.6?'seu':'ensuma';a.menja=r()<.75;a.t=a.post=='seu'?R(3,8):R(.8,2);if(r()<.3)a.tic=.6}}
    else if(a.post=='salta'||a.post=='corre')a.post='ensuma';
    mirar(a,dt,a.post=='seu'&&d<por*1.6?capA(a):undefined);aTerra(a,dt,.12,16);if(a.st=='terra'&&!a.salt)a.p.y=alt(a.p.x,a.p.z)+.008}
   else{const t=a.casa,op=Math.atan2(t.z-ez,t.x-ex);a.post='puja';a.t-=dt;const prop=d<por*1.25;let v=0;
    if(a.corre>0){v=2.6;a.corre-=v*dt;if(a.corre<=0){a.t=R(1.5,4);a.tic=.7;if(r()<.6)crida(a,'esquirol')}}
    else if(prop&&a.t<0){a.am=1;a.corre=R(1.2,2.8)}
    else if(!prop&&a.t<0){if(r()<.35*(1-calma)&&a.h>1){a.t=R(2,5);if(r()<.5)a.tic=.6}else{a.am=a.h>1?-1:a.am;a.baixa=R(.4,1.4);a.t=R(.6,2)+a.baixa/1.1}}
    if(!(a.corre>0)&&a.baixa>0&&!prop){v=1.1*(s_(a.f+=dt*9)>-.3?1:0);a.baixa-=1.1*dt}
    a.v=v;a.h+=v*a.am*dt;a.pas+=v*dt/.26;if(prop){const e=da(a.an,op+.5*s_(a.f*3));a.an+=clamp(e,-1,1)*Math.min(1,dt*2.2);if(Math.abs(e)>.25){a.pas+=dt*2;a.v=.3}}
    if(a.am<0&&a.h<.12){a.st='terra';a.post='ensuma';a.salt=null;a.yaw=dir(c_(a.an),s_(a.an));a.p.x=t.x+c_(a.an)*(t.R*1.4+.16);a.p.z=t.z+s_(a.an)*(t.R*1.4+.16);a.p.y=alt(a.p.x,a.p.z);a.t=.4;a.obj=a.yaw;return}
    if(a.h>11*t.s){a.mort=1;return}
    tronc(t,a.h,a.an,a.p);const n=[c_(a.an),s_(a.an)],tw=prop&&!(a.corre>0)?clamp(da(a.an,op),-.6,.6):0;a.p.x+=n[0]*.006;a.p.z+=n[1]*.006;orienta(a,-n[1]*tw+t.lx,a.am,n[0]*tw+t.lz,n[0],0,n[1],Math.min(1,dt*9));mirar(a,dt)}},
  salta(a,x,z,l,d,h){if(vora(a.p.x+x*l,a.p.z+z*l)<.4){x=-x;z=-z;a.obj=dir(x,z)}a.yaw=dir(x,z);const x1=a.p.x+x*l,z1=a.p.z+z*l;a.salt={u:0,d,l,h,x0:a.p.x,z0:a.p.z,y0:alt(a.p.x,a.p.z),x1,z1,y1:alt(x1,z1)}}};
 // --- ocells
 const vola=(a,p,yaw,t,penja)=>{const A=a.p.clone(),B=p.clone(),d=A.distanceTo(B),g=a.k=='gaig';const n=V(-(B.z-A.z),0,B.x-A.x).normalize().multiplyScalar(R(-.18,.18)*d);a.vol={u:0,A,B,C:A.clone().lerp(B,.33).add(n).add(V(0,g?.06*d-.2:.10*d,0)),D:A.clone().lerp(B,.70).add(n.multiplyScalar(.6)).add(V(0,g?-.07*d:.02*d,0)),d:Math.max(.35,d/(g?7.5:d<4?3.6:6)),yaw,l:d,penja};a.st='vola';a.arbre=t;a.ala=0};
 const lliure=(A,B)=>{const dx=B.x-A.x,dz=B.z-A.z,l=Math.hypot(dx,dz);{const u=clamp(((ex-A.x)*dx+(ez-A.z)*dz)/(l*l||1)),m=Math.hypot(A.x+dx*u-ex,A.z+dz*u-ez);if(m<1.1&&Math.hypot(A.x-ex,A.z-ez)>1.1)return false}if(l<1)return true;let n=0;for(const[,t]of aprop((A.x+B.x)/2,(A.z+B.z)/2,l/2+1)){if(t.j)continue;const u=((t.x-A.x)*dx+(t.z-A.z)*dz)/(l*l);if(u<.04||u>.96)continue;if(Math.abs((t.x-A.x)*dz-(t.z-A.z)*dx)/l<t.R+.25)n++}return n==0};
 const PEU={gaig:.059*1.2,mallerenga:.061*.62};
 // com li agrada un lloc a cada mallerenga; la petita, a més, vol bosc espès al voltant
 const gust=(k,x,z)=>{const m=MA[k];let q=m.hab(bio(x,z));if(m.endins&&q>.1){for(const[a,b]of[[11,0],[-11,0],[0,11],[0,-11]])q=Math.min(q,1-sm(.1,.5,bio(x+a,z+b)[3]));q*=1-.8*cami(x,z)}return q};
 const posa=(a,b)=>{const m=MA[a.k];b.penja=m&&b.g<.09&&r()<m.penja;b.p.y+=b.penja?-b.g-PEU[a.k]:PEU[a.k];return b};
 function lloc(a,x,z,d0,d1,h0,h1,fug){for(let n=0;n<16;n++){const an=fug!==undefined?fug+R(-.9,.9):r()*6.283,d=R(d0,d1),T=aprop(x+c_(an)*d,z+s_(an)*d,3.5,t=>F[t.a].br.length>4&&(MA[a.k]?MA[a.k].arb.includes(menaArb(t)):!t.j));if(!T.length)continue;const b=branca(T[r()*Math.min(3,T.length)|0][1],h0,h1);if(!b)continue;const pd=Math.hypot(b.p.x-ex,b.p.z-ez);if(pd<(a.k=='gaig'?2.4:1.2)||(n<11||pd<9)&&!lliure(a.p,b.p)||fug!==undefined&&Math.hypot(b.p.x-ex,b.p.z-ez)<6)continue;return posa(a,b)}}
 const O={g:{},
  neix(k,ini){const g=k=='gaig',G=MA[k],u=g?0:R(.33,.95);let n=g?1:N[k];for(let q=0;q<20;q++){const an=rumb(ini),d=ini?g?R(9,18):R(6,11):g?R(18,30):R(13,22),x=ex+c_(an)*d,z=ez+s_(an)*d;if(!ini&&!forav(x,z,g?20:14)||G&&gust(k,x,z)<u)continue;if(G)n=Math.max(2,Math.round(N[k]*gust(k,x,z)));const o={k,p:V(x,0,z)},H=g?[1.5,3.4]:[G.h[0],G.h[1]-.7],F0=[];for(let i=0;i<n;i++){const b=lloc(o,x,z,0,4,...H);if(b)F0.push(b)}if(F0.length<Math.max(1,n-2))continue;for(const b of F0){const a=crea(k,{st:'posat',obre:0,plega:0,ala:0,fre:0,puja:0,arbre:b.t,yaw:b.yaw,t:R(1,g?14:4),penja:b.penja,cx:x,cz:z,m2:0});a.p.copy(b.p)}if(G)O.g[k]={cx:x,cz:z,ct:R(3,8)};return 1}},
  frame(a,dt){const g=a.k=='gaig',d=Math.hypot(a.p.x-ex,a.p.z-ez,(a.p.y-alt(a.p.x,a.p.z)-1.5)*.7),por=g?espant(12,6.2,3.8,2):espant(4.2,2.2,1.5,.7);a.tic-=dt;a.crit-=dt;a.t-=dt;
   if(a.st=='vola'){const f=a.vol;f.u=Math.min(1,f.u+dt/f.d);const u=f.u,w=1-u,e=.001,bz=(u,o)=>{const w=1-u;return o.set(0,0,0).addScaledVector(f.A,w*w*w).addScaledVector(f.C,3*w*w*u).addScaledVector(f.D,3*w*u*u).addScaledVector(f.B,u*u*u)};bz(u,a.p);{const q=Math.hypot(a.p.x-ex,a.p.z-ez);if(q<1.1){const k=1.1/(q||.01);a.p.x=ex+(a.p.x-ex)*k;a.p.z=ez+(a.p.z-ez)*k}}const n=V(),m=V();bz(Math.min(1,u+.02),n);bz(Math.max(0,u-.02),m);n.sub(m).normalize();
    a.obre=Math.min(1,a.obre+dt*9);if(u>.965)a.obre=Math.max(0,1-(u-.965)*20);a.fre=sm(.80,.97,u);a.puja=n.y;const B=!g&&f.l>5&&(u*f.l*.9%1)>.55&&u<.75;a.plega+=((B?1:0)-a.plega)*Math.min(1,dt*22);if(!g&&B)a.p.y-=.05;a.ala+=dt*(g?a.fre>.3||u<.15?6.5:4.6:13);
    if(n.lengthSq()>.1){const ya=dir(n.x,n.z);a.yaw=u>.93?a.yaw+da(a.yaw,f.yaw)*Math.min(1,dt*12):ya;orienta(a,c_(a.yaw),clamp(n.y,-.7,.7)*(1-a.fre),-s_(a.yaw),0,1,0,Math.min(1,dt*10))}
    if(u>=1){a.st=f.terra?'terra':'posat';a.penja=f.penja;a.obre=0;a.fre=0;a.yaw=f.yaw;a.p.copy(f.B);a.t=g?R(6,14):R(.7,3.6);a.tic=.5}return}
   a.obre=0;mirar(a,dt*(g?1:2));orienta(a,c_(a.yaw),0,-s_(a.yaw),0,a.penja&&a.st!='terra'?-1:1,0,Math.min(1,dt*12));if(r()<dt*.12)a.tic=.5;a.incl=a.incl||0;if(r()<dt*.6)a.incl=R(-.25,.25);
   if(g){if(d<por){const b=lloc(a,a.p.x,a.p.z,14,34,2.5,7,Math.atan2(a.p.z-ez,a.p.x-ex));if(b){crida(a,'gaig');vola(a,b.p,b.yaw,b.t);return}}
    if(a.st=='terra'){a.ajup+=(((a.f+U.uT.value*.55)%1<.35?1:0)-a.ajup)*Math.min(1,dt*9);if(a.t<0){a.ajup=0;const b=lloc(a,a.p.x,a.p.z,3,16,1.8,5);if(b)vola(a,b.p,b.yaw,b.t);else a.t=3}return}a.ajup=0;
    if(a.t<0){const B=bio(a.p.x,a.p.z);if(r()<.6+.2*B[2]&&d>por*1.2){const an=r()*6.283,ve=calma>.2&&r()<.75,q=ve?R(2.8,5):R(3,9),dv=!ve&&r()<.7&&davant(R(7.5,11),.45),x=dv?dv[0]:(ve?ex:a.p.x)+c_(an)*q,z=dv?dv[1]:(ve?ez:a.p.z)+s_(an)*q;if(Math.hypot(x-ex,z-ez)>por*1.25&&bio(x,z)[3]<.35&&vora(x,z)>.6&&!aprop(x,z,.8)[0]){const p=V(x,alt(x,z)+PEU.gaig,z);if(lliure(a.p,p)){vola(a,p,r()*6.283,null);a.vol.terra=1;return}}}const b=calma>.2&&r()<.7&&lloc(a,ex,ez,3,8,1.5,3.4)||r()<.65&&lloc(a,...davant(R(7,11),.45),0,4,1.5,3.4)||lloc(a,a.p.x,a.p.z,5,16,1.6,4);if(b){if(r()<.3)crida(a,'gaig');vola(a,b.p,b.yaw,b.t)}else a.t=4}}
   else{a.ajup=a.st=='terra'?(a.ajup||0)+(((a.f+U.uT.value*.9)%1<.4?1:0)-(a.ajup||0))*Math.min(1,dt*12):0;const mou=d<por;if(mou||a.t<0){const G=MA[a.k],gr=O.g[a.k],f=mou?Math.atan2(a.p.z-ez,a.p.x-ex):undefined,lluny=Math.hypot(a.p.x-gr.cx,a.p.z-gr.cz)>5;let b=null;
     if(!mou&&r()<G.terra){const an=r()*6.283,q=R(.3,2.2),x=gr.cx+c_(an)*q,z=gr.cz+s_(an)*q,p=V(x,0,z);if(Math.hypot(x-ex,z-ez)>por*1.2&&bio(x,z)[3]<.35&&vora(x,z)>.6&&!aprop(x,z,.7)[0]&&lliure(a.p,p)){p.y=alt(x,z)+PEU[a.k];vola(a,p,r()*6.283,null);a.vol.terra=1;return}}if(!mou&&!lluny&&r()<.6&&a.arbre){b=branca(a.arbre,...G.h);if(b&&(!lliure(a.p,b.p)||b.p.distanceTo(a.p)>2.2||Math.hypot(b.p.x-ex,b.p.z-ez)<por))b=null;else if(b)posa(a,b)}if(!b)b=lluny&&!mou?lloc(a,gr.cx,gr.cz,0,3.5,...G.h):lloc(a,a.p.x,a.p.z,mou?4:0,mou?10:3.5,...G.h,f);if(b){vola(a,b.p,b.yaw,b.t,b.penja);if(mou&&gust(a.k,b.p.x,b.p.z)>.3){gr.cx=b.p.x;gr.cz=b.p.z}}else a.t=1.5}}},
  estol(k,dt){const G=O.g[k];if(!G||(G.ct-=dt)>0)return;G.ct=R(5,10)*(1-.3*calma);const A=L.filter(a=>a.k==k);if(!A.length)return;if(r()<.6)crida(A[r()*A.length|0],k);for(let n=0;n<14;n++){const an=r()*6.283,ve=calma>.15&&r()<.8,q=ve?R(1.5,7):R(6,12),dv=!ve&&r()<.9&&davant(R(3.5,6),.4),x=dv?dv[0]:(ve?ex:G.cx)+c_(an)*q,z=dv?dv[1]:(ve?ez:G.cz)+s_(an)*q,d=Math.hypot(x-ex,z-ez);if(!ve&&d<5||d>30||gust(k,x,z)<.33||!lloc({k,p:V(x,0,z)},x,z,0,2.5,...MA[k].h))continue;G.cx=x;G.cz=z;break}}};
 const NEIX={esquirol:E.neix,gaig:i=>O.neix('gaig',i),mallerenga:i=>O.neix('mallerenga',i)},LL={esquirol:34,gaig:44,mallerenga:34},TE={esquirol:[3,9],gaig:[8,20],mallerenga:[6,15]},f3=V(),neteja=()=>{while(L.length)treu(L[0]);ex=1e9;est.neteja()};
 return{L,est,neteja,set so(s){so=s},
  // viu: fals si l'ordinador va just; aleshores no n'hi ha cap
  frame(dt,e,cam,viu){omO.visible=false;if(!viu){if(L.length||est.L.length)neteja();return}const salt=Math.hypot(e.x-ex,e.z-ez)>30;ex=e.x;ez=e.z;per=Math.hypot(e.vx,e.vz)>3.2?1.6:1;cam.getWorldDirection(f3);const l=Math.hypot(f3.x,f3.z)||1;cfx=f3.x/l;cfz=f3.z/l;
   // lloc nou: es comença amb uns quants animals ja posats
   if(salt){est.neteja();while(L.length)treu(L[0]);for(const k in NEIX){for(let i=0;i<(MA[k]?1:N[k]);i++)NEIX[k](true);espera[k]=R(1,4)}}
   for(const k in NEIX)if(L.reduce((s,a)=>s+(a.k==k),0)<(MA[k]?1:N[k])&&(espera[k]-=dt*(per>1.3?3:1))<0){NEIX[k](false);espera[k]=R(...TE[k])}
   est.frame(dt,e,cfx,cfz,so);O.estol('mallerenga',dt);const T=U.uT.value,px=1/Math.tan(cam.fov*PI/360);let no=0;const OA=oA.array,OB=oB.array,sx=U.uSun.value.x/U.uSun.value.y,sz=U.uSun.value.z/U.uSun.value.y;
   for(let i=L.length-1;i>=0;i--){const a=L[i],k=a.k,d=dj(a);if(d>LL[k]||a.mort){treu(a);continue}(k=='esquirol'?E:O).frame(a,dt);
    const dx=a.p.x-cam.position.x,dy=a.p.y-cam.position.y,dz=a.p.z-cam.position.z,b=dx*f3.x+dy*f3.y+dz*f3.z,D=Math.hypot(dx,dy,dz),vis=b>-a.m.r&&b>D*.25-a.m.r*1.5;a.m.o.visible=vis;if(!vis&&!a.nou)continue;
    (POS[k]||POS.ocell)(a,T);a.m.ossos(a.nou?1:Math.min(1,dt*(k=='esquirol'?a.v>.3?45:9:a.st=='vola'?60:16)));a.nou=false;if(!vis)continue;
    Mx.compose(a.p,a.q,X.setScalar(a.m.esc));a.m.u.uM.value.copy(Mx);a.m.capes(D/(k=='esquirol'?3.6:2.6),1/px);
    const h=Math.max(0,a.p.y-alt(a.p.x,a.p.z));if(no<NO&&h<.5&&d<30){const j=no*4;OA[j]=a.p.x-sx*.02;OA[j+1]=a.p.z-sz*.02;OA[j+2]=-a.yaw;OA[j+3]=k=='esquirol'?.15:.09;OB[no*2]=k=='esquirol'?.096:.056;OB[no*2+1]=.55*(1-h/.5);no++}}
   oi.instanceCount=no;omO.visible=no>0;oA.needsUpdate=oB.needsUpdate=true}}}
