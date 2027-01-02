// Prova: persones al bosc. Els models (persones/*.glb) surten de l'editor CharacterCreator (models CC0); aquí només es
// mostren, amb la llum del joc. Es carreguen a part i només si es demanen
import*as THREE from'three';import{GLTFLoader}from'three/addons/loaders/GLTFLoader.js';import{clone}from'three/addons/utils/SkeletonUtils.js';
import{mat,OMBRES}from'./llum.js';import SVG from'./logo.svg';
// ca: dalt de tot dels cabells. La cua o la trena se separa de l'esquena perquè no travessi la caputxa
const VS=`
#include <skinning_pars_vertex>
varying vec3 vP,vN;varying vec2 vT;varying vec4 vL;uniform float ca;void main(){vL=vec4(position,normal.z);
#include <skinbase_vertex>
mat4 B=bindMatrixInverse*(boneMatX*skinWeight.x+boneMatY*skinWeight.y+boneMatZ*skinWeight.z+boneMatW*skinWeight.w)*bindMatrix;vec3 o=position;if(ca>0.&&o.z<0.)o.z-=.07*smoothstep(ca-.24,ca-.38,o.y);vec4 q=modelMatrix*B*vec4(o,1.);vP=q.xyz;vN=mat3(modelMatrix)*mat3(B)*normal;vT=uv;gl_Position=projectionMatrix*viewMatrix*q;}`;
// l'alfa negativa diu al desenfocament (post.js) que això és una persona
const FS=`uniform sampler2D tC,tN;uniform vec3 col;uniform vec4 pr;uniform float tall,lo,pell;varying vec3 vP,vN;varying vec2 vT;varying vec4 vL;
// logo del joc (logo.svg): petit al pit i gros a l'esquena. lo: alçada del coll de la dessuadora
uniform sampler2D tL;vec3 logo(vec3 c,vec2 p,float m){vec4 l=texture2D(tL,p/m*.5+.5);return max(abs(p.x),abs(p.y))<m?mix(c,l.rgb,l.a):c;}
void main(){vec4 t=texture2D(tC,vT);if(tall>0.){t.a=(t.a-tall)/max(fwidth(t.a),.0001)+.5;if(t.a<.04)discard;}else t.a=1.;vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;
 if(pr.w>0.){vec3 n=texture2D(tN,vT).xyz*2.-1.;vec3 a=dFdx(vP),b=dFdy(vP);vec2 u=dFdx(vT),w=dFdy(vT);vec3 p=cross(b,N),q=cross(N,a),T=p*u.x+q*w.x,B=p*u.y+q*w.y;float m=max(dot(T,T),dot(B,B));if(m>0.)N=normalize(N*n.z+(T*n.x+B*n.y)*pr.w*inversesqrt(m));}
 vec3 K=t.rgb*col;if(pell*uEs.z>0.){float q=abs(vL.x);if(vL.y<.75&&q<.3||q>.372)K=vec3(.022,.024,.032);}if(lo>0.){if(vL.w<-.25)K=logo(K,vec2(-vL.x,vL.y-lo+.435),.09);else if(vL.w>.25)K=logo(K,vec2(vL.x-.088,vL.y-lo+.235),.046);}
 gl_FragColor=vec4(llum(K,N,vP,.92,pr.x,pr.y,pr.z),tall>0.?t.a:-8.);}`;
const LOGO=new THREE.Texture(new Image(256,256));LOGO.colorSpace=THREE.SRGBColorSpace;LOGO.anisotropy=8;LOGO.image.onload=()=>LOGO.needsUpdate=true;LOGO.image.src='data:image/svg+xml,'+encodeURIComponent(SVG);
// translucidesa, brillantor i duresa de cada mena de material
const PROP=n=>/Skin/.test(n)?[.35,.22,14]:/Eye$|Iris/.test(n)?[0,.6,90]:/Hair/.test(n)?[.4,.035,10]:/shoes/.test(n)?[0,.3,18]:[.12,.05,8];
// color: el de la samarreta, si en porta un de propi
const fets=new Map();
function vesteix(m,color,coll){const roba=/hoodie/.test(m.name);if(!roba)color=null;const cl=m.uuid+(color||'');let q=fets.get(cl);if(!q){const tall=m.alphaTest||0;q=mat({vs:VS,fs:FS,side:THREE.DoubleSide,a2c:tall>0,ombra:'void main(){}',uni:{tC:{value:m.map},tN:{value:m.normalMap},col:{value:color?new THREE.Color(color):m.color},tall:{value:tall},lo:{value:roba?coll:0},pell:{value:/Skin/.test(m.name)?1:0},ca:{value:/Hair/.test(m.name)?coll:0},tL:{value:LOGO},pr:{value:new THREE.Vector4(...PROP(m.name),m.normalMap?m.normalScale.x:0)}}});if(m.map)m.map.anisotropy=8;fets.set(cl,q)}return q}
// moviments gravats d'una persona (persones/<model>.json, fets amb eines/moviments.mjs). De l'editor només queda el de quiet
function clips(J){return Object.entries(J).map(([n,c])=>{const N=c.p.length/3,t=Float32Array.from({length:N},(_,i)=>i/(N-1)*c.d);return new THREE.AnimationClip(n,c.d,[...Object.entries(c.q).map(([b,q])=>new THREE.QuaternionKeyframeTrack(b+'.quaternion',t,q)),new THREE.VectorKeyframeTrack('pelvis.position',t,c.p)])})}
// color de la dessuadora quan es juga sol
const PROPI={corredor:'#1f6fd6',corredora:'#17b8b0',corredor2:'#f2c414',corredora2:'#d8232a'};
const models=new Map();export const model=n=>{if(!models.has(n))models.set(n,Promise.all([new GLTFLoader().loadAsync(`persones/${n}.glb`),fetch(`persones/${n}.json`).then(r=>{if(!r.ok)throw Error(r.status);return r.json()})]).then(([g,m])=>({nom:n,scene:g.scene,m,animations:[...g.animations.filter(a=>a.name=='idle'),...clips(m)]})));return models.get(n)};
const VOL=.78,{clamp,smoothstep:sm}=THREE.MathUtils,V=THREE.Vector3,QT=THREE.Quaternion;
const EX=new V(1,0,0),EY=new V(0,1,0),EZ=new V(0,0,1),v0=new V(),v1=new V(),q0=new QT(),q1=new QT(),e0=new THREE.Euler();
const gira=a=>Math.atan2(Math.sin(a),Math.cos(a));
const OSSOS=['pelvis','spine_01','spine_02','spine_03','neck_01','head',...['clavicle','upperarm','lowerarm','hand','thigh','calf','foot','ball'].flatMap(n=>[n+'_l',n+'_r'])];
const az=()=>Math.random()*2-1; // atzar entre -1 i 1
// atzar: quant canvia cada passa. mirades: cada quant gira el cap (0: mai)
export const ESTIL={atzar:1,mirades:1};
export class Persona{
 constructor(sc,g,color){const o=this.o=clone(g.scene),treu=[];o.rotation.order='YXZ';o.traverse(m=>{if(!m.isMesh)return;if(m.material.transparent)return treu.push(m);m.geometry.boundingBox||m.geometry.computeBoundingBox();m.material=vesteix(m.material,color||PROPI[g.nom],m.geometry.boundingBox.max.y);m.frustumCulled=false;m.layers.enable(1);OMBRES.push(m)});for(const m of treu)m.removeFromParent();
  this.b={};for(const n of OSSOS)this.b[n]=o.getObjectByName(n);this.dits=this.fesDits();this.base=[...new Set([...Object.values(this.b),...this.dits.map(d=>d[0])])].filter(Boolean).map(b=>[b,b.quaternion.clone(),new QT(),b.quaternion.clone()]);sc.add(o);
  this.mx=new THREE.AnimationMixer(o);this.a={};this.m=g.m;for(const c of g.animations){const a=this.a[c.name]=this.mx.clipAction(c);a.play();a.setEffectiveWeight(c.name=='idle'?1:0)}
  // w velocitat suau, ai a l'aire, gi i em inclinació en girar i en accelerar, aj ajupit en caure, cy/cp cap, t rellotge
  Object.assign(this,{ph:Math.random(),qs:0,cs:0,js:0,ts:9,tp:9,rv:0,sw:0,en:1,w:0,ai:0,gi:0,em:0,aj:0,cy:0,cp:0,fa:0,t:Math.random()*99,yaw:null,va:0,abans:false,pas:0,rit:1,gt:2+Math.random()*4,gd:0,gy:0,gp:0,g1:0,g2:0,p1:0,p2:0});
  // cada persona té el seu aire: un braç que es mou més que l'altre, el cos una mica tort... I n, que es torna a sortejar a cada passa
  this.seu=Array.from({length:10},()=>az()*.45);this.nv=this.seu.slice();this.n=this.seu.slice();this.mx.update(Math.random()*4)}
 // mans: es calcula un cop a partir de la mà en repòs, i serveix per a qualsevol model. Primer s'ajunten els dits (el model els porta
 // oberts com un ventall) i després es dobleguen; el polze va cap a l'índex. Cada element: [os, eix, angle fix, angle en tancar]
 fesDits(){const o=this.o,L=[];o.updateMatrixWorld(true);for(const c of['l','r']){const w=n=>o.getObjectByName(`${n}_${c}`)?.getWorldPosition(new V()),i=w('index_01'),p=w('pinky_01');if(!i||!p)continue;
  const ax=p.clone().sub(i).normalize(),dir=n=>w(n+'_02').sub(w(n+'_01')).normalize(),mig=dir('middle'),nor=mig.clone().cross(ax).normalize(),s=mig.clone().cross(w('middle_03').sub(w('middle_02'))).dot(ax)<0?-1:1;
  const posa=(n,eix,fix,tanca)=>{const b=o.getObjectByName(`${n}_${c}`);if(b)L.push([b,eix.clone().applyQuaternion(b.parent.getWorldQuaternion(new QT()).invert()),fix,tanca])};
  for(const[f,g]of[['index',.85],['middle',1],['ring',1.08],['pinky',1.15]]){const d=dir(f),a=Math.atan2(d.clone().cross(mig).dot(nor),d.dot(mig));posa(f+'_01',nor,a*.85,0);for(const[k,h]of[['01',.8],['02',1.1],['03',.7]])posa(`${f}_${k}`,ax,0,s*g*h)}
  const t=w('thumb_01'),et=w('thumb_03').sub(t).cross(w('index_02').sub(t)).normalize();for(const[k,a,h]of[['01',.25,.15],['02',.1,.35],['03',.1,.4]])posa('thumb_'+k,et,a,h);
}return L}
 // gira un os al voltant d'un eix del cos (X: esquerra, Y: amunt, Z: endavant), sigui quina sigui la postura que ja té
 os(n,eix,a){if(Math.abs(a)<1e-4)return;const b=this.b[n];b.parent.getWorldQuaternion(q0);v0.copy(eix).applyQuaternion(this.o.quaternion).applyQuaternion(q0.invert());b.quaternion.premultiply(q1.setFromAxisAngle(v0,a))}
 // angle endavant (+) o enrere (−) d'un segment, vist de costat
 treu(){const o=this.o;o.removeFromParent();this.mx.stopAllAction();o.traverse(m=>{if(!m.isMesh)return;const i=OMBRES.indexOf(m);if(i>=0)OMBRES.splice(i,1);m.skeleton?.dispose()})}
 cap(a,b){this.b[a].getWorldPosition(v0);this.b[b].getWorldPosition(v1).sub(v0).applyQuaternion(q0.copy(this.o.quaternion).invert());return Math.atan2(v1.z,-v1.y)}
 baix(n){return Math.min(this.b['foot_'+n].getWorldPosition(v0).y-.07,this.b['ball_'+n].getWorldPosition(v1).y)}
 // v: metres per segon. gambada: metres per passa corrent de ple (la mateixa que marca les passes del jugador). aire: mentre salta.
 // mira: [angle, inclinació] cap on mira. cansat: 0 a 1
 mou(dt,x,y,z,yaw,v,{gambada=2.9,aire=false,mira=null,cansat=0}={}){const o=this.o,A=this.a,k=t=>1-Math.exp(-dt*t);this.t+=dt;const t=this.t,on=(f,s)=>Math.sin(t*f+s)*.6+Math.sin(t*f*1.73+s*2.1)*.4;
  const gy=this.yaw===null?0:gira(yaw-this.yaw)/Math.max(dt,.001);this.yaw=yaw;const ac=(v-this.va)/Math.max(dt,.001);this.va+=(v-this.va)*k(6);this.w+=(v-this.w)*k(8);
  const s=this.w;this.qs+=(sm(s,.05,1.4)-this.qs)*k(9);this.cs+=(sm(s,2.7,3.6)-this.cs)*k(9);this.js+=(sm(s,3.6,6)-this.js)*k(9);const q=this.qs,c=this.cs,j=this.js,r=sm(s,3.4,9),wf=sm(s,1.2,2.4)*(1-c),qu=1-q;
  // --- base: les animacions del model, barrejades segons la velocitat
  this.ai+=((aire?1:0)-this.ai)*k(aire?9:12);const M=this.m;let tall=false;
  // salt: el tros a l'aire dura el que dura el salt del joc, i després ve la caiguda. Corrent, només es barreja amb la gambada suspesa
  if(aire&&!this.abans){tall=true;this.ts=M.salt.aire[0]}else if(aire)this.ts=Math.min(M.salt.aire[1],this.ts+dt*(M.salt.aire[1]-M.salt.aire[0])/VOL);else this.ts=this.abans?M.salt.aire[1]:Math.min(M.salt.d,this.ts+dt);
  const sq=aire?1-.6*c:(1-q)*sm(M.salt.d-this.ts,0,.5);this.sw+=(sq-this.sw)*k(aire?14:9);const sa=this.sw,e=1-sa;
  // parada: si venia corrent i es para, fa les passes de frenar que feia la persona gravada
  this.rv=Math.max(s,this.rv-dt*9);if(v>.9)this.tp=9;else if(v<.6&&this.rv>4.5&&this.tp>M.para.d){this.tp=0;this.rv=0;tall=true}this.tp+=dt;const pa=this.tp<M.para.d?sm(M.para.d-this.tp,0,.45):0;
  A.idle.setEffectiveWeight(qu*(1-pa)*e);A.para.setEffectiveWeight(qu*pa*e);A.walk.setEffectiveWeight(q*(1-c)*e);A.jog.setEffectiveWeight(q*c*(1-j)*e);A.run.setEffectiveWeight(q*c*j*e);A.salt.setEffectiveWeight(sa);
  // caminar, trotar i córrer van sempre a la mateixa passa (tots comencen amb la cama esquerra davant); si no, en barrejar-se les cames salten.
  // Cap passa no és igual que l'altra; a l'aire, corrent, la gambada queda gairebé suspesa
  const rw=Math.max(.6,s/M.walk.v/(1+.22*wf))/M.walk.d,rj=s/M.jog.v/M.jog.d,rr=Math.min(s/M.run.v/M.run.d,Math.max(1.2/M.run.d,s/gambada/2)),rc=Math.min(rj,1.25/M.jog.d);
  this.ph=(this.ph+dt*(rw+(rc+(rr-rc)*j-rw)*c)*this.rit*(1-.75*this.ai*c))%1;for(const n of['walk','jog','run']){A[n].timeScale=0;A[n].time=this.ph*M[n].d}A.salt.timeScale=A.para.timeScale=0;A.salt.time=Math.min(this.ts,M.salt.d-.001);A.para.time=Math.min(this.tp,M.para.d-.001);A.idle.timeScale=1+.8*cansat;
  // --- cos sencer: s'aboca en accelerar, frena enrere i s'inclina cap a dins en girar
  this.gi+=(clamp(gy*s*.035,-.3,.3)-this.gi)*k(5);this.em+=(clamp(ac*.012,-.13,.12)-this.em)*k(6);o.position.set(x,y,z);o.rotation.set(.10*r+this.em,yaw+Math.PI,-this.gi);
  // el mesclador no torna a escriure els ossos que l'animació no mou: cal desfer els girs del fotograma anterior o s'acumularien
  for(const[b,g]of this.base)b.quaternion.copy(g);this.mx.update(dt);this.en*=Math.exp(-dt*11);
  // en saltar d'un moviment a un altre, la diferència es va perdent de mica en mica (en) i no es nota el tall
  if(tall)this.en=1;for(const B of this.base){const[b,g,x,d]=B;g.copy(b.quaternion);if(tall)x.copy(d).multiply(q0.copy(g).invert());if(this.en>.003)b.quaternion.premultiply(q0.identity().slerp(x,this.en));d.copy(b.quaternion)}o.updateMatrixWorld(true);
  // --- capa de moviment per sobre
  const hl=this.cap('thigh_l','calf_l'),hr=this.cap('thigh_r','calf_r'),al=this.cap('upperarm_l','lowerarm_l'),ar=this.cap('upperarm_r','lowerarm_r'),bl=this.baix('l'),br=this.baix('r'),b0=Math.min(bl,br);
  const f=clamp((hl-hr)*1.05,-1,1)*q,su=clamp((br-bl)*5,-1,1)*q; // f: cama esquerra davant (+1). su: recolzat en l'esquerra (+1)
  // malucs i espatlles giren al contrari, i el maluc cau pel costat de la cama que vola
  const pg=-f*.05*r,es=f*(.02+.10*r);this.os('pelvis',EY,pg);this.os('pelvis',EZ,su*.025*r+.02*qu*on(.45,1));
  this.os('spine_01',EY,(es-pg)*.35);this.os('spine_02',EY,(es-pg)*.35);this.os('spine_03',EY,(es-pg)*.3);this.os('spine_01',EZ,-su*.02*r);
  // cap passa no és igual que l'altra: a mitja gambada se sorteja com serà la següent, i s'hi arriba de mica en mica
  // n: 0 i 1 cames, 2 i 3 braços, 4 tors girat, 5 tors de costat, 6 tors endavant, 7 obertura dels colzes, 8 ritme, 9 maluc
  const pn=q>.3?Math.floor(this.ph*2):Math.floor(t/2.6);if(pn!==this.pas){this.pas=pn;for(let i=0;i<10;i++)this.nv[i]=clamp(this.seu[i]+az()*.8+(Math.random()<.12?az()*.7:0),-1.4,1.4)}
  const N=this.n,Z=ESTIL.atzar,kn=k(q>.3?6:1.6);for(let i=0;i<10;i++)N[i]+=(this.nv[i]-N[i])*kn;this.rit=1+.06*Z*N[8];
  this.os('pelvis',EZ,.022*Z*N[9]);this.os('spine_01',EZ,(.03*N[5]-.022*N[9])*Z);this.os('spine_02',EY,(.05+.03*r)*Z*N[4]);this.os('spine_02',EX,.03*Z*N[6]);
  // cansament i respiració
  this.fa+=(cansat-this.fa)*k(1.5);const fa=this.fa,re=Math.sin(t*(1.6+4.4*fa))*(.012+.045*fa);this.os('spine_01',EX,.05*r+.30*fa*(1-.6*q)+this.aj*.35);this.os('spine_02',EX,.03*r+.14*fa-re);this.os('spine_03',EX,-re*.6);for(const[n,m]of[['l',1],['r',-1]])this.os('clavicle_'+n,EZ,m*(re*.9+.02*r));
  // cames: a més velocitat, el genoll puja més i la cama empeny més enrere
  for(const[n,h,i]of[['l',hl,0],['r',hr,2]]){const m=h-.12,g=((m>0?.62:.22)*r+.22*wf)*(1+.09*on(2.1,i))+.09*q*Z*N[i>>1],D=m*g;this.os('thigh_'+n,EX,-D-this.aj*.75);this.os('calf_'+n,EX,(m>0?D*.62:-D*.3)+this.aj*1.45);this.os('foot_'+n,EX,(m>0?D*.3:-D*.35)-this.aj*.7)}
  // braços: es balancegen més, el colze s'obre enrere i es tanca endavant, i van una mica cap al mig
  for(const[n,a,m,i]of[['l',al,1,4],['r',ar,-1,6]]){const u=a+.05+.38*c,g=(.12*(1-c)*q+.38*r)*(1+.12*on(1.7,i))+.26*q*Z*N[i>>1],D=u*g;this.os('upperarm_'+n,EX,-D);this.os('upperarm_'+n,EZ,m*(.02*on(.8,i)+.035*Z*(.6+N[7])));this.os('lowerarm_'+n,EX,-clamp(u,-.6,.7)*.12*r-.09*Z*N[i>>1]);}
  // el cap compensa el balanceig i mira cap on mira el jugador
  let my=0,mp=0;if(mira){my=gira(mira[0]-yaw);my=Math.abs(my)>2.3?0:clamp(my,-1.05,1.05);mp=clamp(-mira[1],-.5,.6)}else{my=.22*qu*on(.37,3);mp=.05*on(.5,5)}this.cy+=(my-this.cy)*k(6);this.cp+=(mp-this.cp)*k(6);
  // mirades: de tant en tant gira el cap a un costat, a l'altre, a terra o amunt, s'hi queda una mica i torna. Corrent són més curtes i menys obertes
  if((this.gt-=dt)<0){if(this.gd){this.gd=0;this.gt=(1.2+Math.random()*(2.5+3.5*c)+(Math.random()<.2?3:0))/Math.max(.05,ESTIL.mirades)}
   else if(ESTIL.mirades>0){const d=Math.random(),cs=(Math.random()<.5+.22*Math.sign(this.gy)?-1:1),am=1-.4*r;this.gd=1;if(d<.72){this.gy=cs*(.35+.55*Math.random())*am;this.gp=-.05+.2*Math.random()}else if(d<.9){this.gy=cs*.2*Math.random();this.gp=.25+.15*Math.random()}else{this.gy=cs*.35*Math.random();this.gp=-.2-.15*Math.random()}this.gt=(.5+Math.random()*1.3)*(1+.8*qu)}}
  // girant de pressa, mira cap on va; en dos temps, perquè el cap arrenqui i s'aturi amb suavitat
  const ga=this.gd*(1-sm(Math.abs(gy),1,2.5))*(1-this.ai),kg=k(9);this.g1+=(this.gy*ga-this.g1)*kg;this.g2+=(this.g1-this.g2)*kg;this.p1+=(this.gp*ga-this.p1)*kg;this.p2+=(this.p1-this.p2)*kg;
  const ty=clamp(this.cy+this.g2,-1.15,1.15)-this.cy;this.os('spine_03',EY,ty*.15);
  const in_=o.rotation.x+.08*r+(.34-.17*q)*fa;for(const[n,g]of[['neck_01',.45],['head',.55]]){this.os(n,EY,(this.cy+ty*.85-es*.95)*g);this.os(n,EX,(this.cp*.8+this.p2-in_*.8)*g);this.os(n,EZ,(this.gi*.7+su*.03+.04*Z*N[5]-.12*ty)*g)}
  const ta=.34+.12*q+.5*c+.08*on(.6,8);for(const[b,ax,f,g]of this.dits)b.quaternion.premultiply(q1.setFromAxisAngle(ax,f+g*ta));
  // en caure, els genolls cedeixen
  if(this.abans&&!aire)this.vj=1.2+3*r;this.abans=aire;this.vj=(this.vj||0)+(-190*this.aj-19*(this.vj||0))*dt;this.aj=clamp(this.aj+this.vj*dt,-.08,.5);
  // els peus continuen a l'alçada que marcava l'animació, i el pes va cap a la cama de suport
  o.updateMatrixWorld(true);o.position.y+=Math.max(b0,y)-Math.min(this.baix('l'),this.baix('r'));const l=su*.008*r;o.position.x+=Math.cos(o.rotation.y)*l;o.position.z-=Math.sin(o.rotation.y)*l}
}
