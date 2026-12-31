// El temps: estones de sol, cel que es tapa i, de vegades, pluja. La terra queda molla i s'eixuga a poc a poc
import*as THREE from'three';import{U,TACT,mat}from'./llum.js';import{clamp,lerp}from'./mon.js';
const R=(a,b)=>a+(b-a)*Math.random();
export const PROPER={sol:()=>['tapat',R(18,28)],tapat:()=>Math.random()<.7?['pluja',R(60,130)]:['sol',R(100,220)],pluja:()=>Math.random()<.35?['tapat',R(20,45)]:['sol',R(130,280)]};
const VENT='const vec3 CAU=vec3(1.1,-8.6,.6);';
export function fesTemps(sc){const SOL=U.uSunC.value.clone(),w=U.uTe.value;let fixat=null;
 const quads=(n,m)=>{const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);const a=new Float32Array(n*4);for(let i=0;i<a.length;i++)a[i]=Math.random();for(let i=0;i<n;i++)a[i*4+3]=i/n;g.setAttribute('aS',new THREE.InstancedBufferAttribute(a,4));g.instanceCount=n;m.transparent=true;m.depthWrite=false;m.side=THREE.DoubleSide;const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.matrixAutoUpdate=false;o.renderOrder=20;o.visible=false;sc.add(o);return o};
 // gotes: una caixa que segueix el caminant; cadascuna és un traç fi en la direcció de caiguda
 const gotes=quads(TACT?1600:5200,mat({vs:VENT+`attribute vec4 aS;varying vec2 q;varying float al;void main(){const vec3 L=vec3(20.,11.,20.);vec3 v=CAU*(.88+.24*fract(aS.w*97.3)),b=uCam-L*vec3(.5,.42,.5);vec3 p=mod(aS.xyz*L+v*uT-b,L)+b;q=position.xy;float d=length(p-uCam);
  vec3 e=normalize(v),s=normalize(cross(e,p-uCam));float am=max(.0018,d*.00085);al=smoothstep(10.,7.,d)*smoothstep(.35,1.1,d)*min(1.,.0018/am+.35);if(aS.w>uTe.y||p.y<mapa(p.xz).x+.02)al=0.;
  p+=s*position.x*am-e*position.y*(.28+.16*fract(aS.w*41.7));gl_Position=al>0.?projectionMatrix*viewMatrix*vec4(p,1.):vec4(2.,2.,2.,1.);}`,fs:`varying vec2 q;varying float al;void main(){float a=(1.-q.x*q.x)*smoothstep(0.,.25,q.y)*smoothstep(1.,.5,q.y);gl_FragColor=vec4(vec3(.74,.80,.84),a*al*.44);}`}));
 // esquitxos on toquen a terra
 const esq=quads(TACT?160:480,mat({vs:`attribute vec4 aS;varying vec2 q;varying float k,al;float h(float n){return fract(sin(n)*43758.5453);}void main(){float t=uT*(2.6+aS.z)+aS.y*7.,i=floor(t);k=fract(t);vec2 b=uCam.xz-5.5,p=mod(vec2(h(i*1.31+aS.w*311.),h(i*2.17+aS.x*157.))*11.-b,vec2(11.))+b;q=position.xy;vec3 P=vec3(p.x,mapa(p).x+.012,p.y);vec3 d=uCam-P;float l=length(d);al=aS.w<uTe.y?smoothstep(5.5,3.5,l)*(1.-k):0.;vec3 s=normalize(cross(vec3(0.,1.,0.),d));float z=.022+.016*aS.x;P+=s*q.x*z*(.4+.8*k)+vec3(0.,q.y*z*1.3,0.);gl_Position=al>0.?projectionMatrix*viewMatrix*vec4(P,1.):vec4(2.,2.,2.,1.);}`,fs:`varying vec2 q;varying float k,al;void main(){float g=0.;for(int i=0;i<5;i++){float f=float(i)-2.,h=.55+.45*fract(f*.37+.2);vec2 c=vec2(f*.36*(.25+.75*k),4.*h*k*(1.-k)*.85+.06);g+=smoothstep(.13,.03,length((q-c)*vec2(1.,1.1)));}g+=.45*smoothstep(.10,.0,abs(q.y-.05))*smoothstep(k+.05,k-.25,abs(q.x));gl_FragColor=vec4(vec3(.74,.80,.82),min(g,1.)*al*.55);}`}));
 const T={estat:'sol',seg:0,nu:0,pl:0,mu:0,
  comenca(){this.estat=fixat||'sol';this.seg=R(70,170);const n=this.estat!='sol',p=this.estat=='pluja';this.nu=n?1:0;this.pl=this.mu=p?1:0;this.posa()},
  // per triar-lo: ?temps=sol, ?temps=tapat o ?temps=pluja
  fixa(e){fixat=e in PROPER?e:null;this.comenca()},
  posa(){w.set(this.nu,this.pl,this.mu,0);U.uSunC.value.copy(SOL).multiplyScalar(lerp(1,.035,this.nu));gotes.visible=esq.visible=this.pl>.004},
  // falta: 1 si encara no té la salamandra o el gripau, que només surten amb pluja; 2 si ja no li falta res més
  // el temps d'una partida: quasi sempre fa sol; de tant en tant (P.probabilitat) hi ha una estona de pluja. s: llavor, la mateixa per a tots els d'una cursa
  tria(s,durada,P){const r=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};r();const x=r(),a=(.06+.5*r())*durada,b=a+lerp(P.minim,P.maxim,r());this.pla=fixat=='pluja'?[-99,1e9]:!fixat&&x<P.probabilitat?[a,b]:null;this.ara=null;this.avisat=false;this.nu=this.pl=this.mu=0;this.posa()},
  // t: rellotge de la partida. Es tapa una mica abans de ploure. Torna cert quan comença a ploure
  segueix(dt,t){const p=this.pla,e=p&&t>p[0]-22&&t<p[1]?t<p[0]?'tapat':'pluja':'sol';this.estat=e;this.seg=1e9;
   // si s'entra a mitja cursa, es troba el temps tal com està
   if(this.ara===null||Math.abs(t-this.ara)>8){this.nu=e=='sol'?0:1;this.pl=this.mu=e=='pluja'?1:0}this.ara=t;this.frame(dt);if(this.pl>.08&&!this.avisat)return this.avisat=true;return false},
  frame(dt,falta=0){if(falta>1&&!fixat)this.seg=this.estat=='pluja'?Math.max(this.seg,20):Math.min(this.seg,20);if(!fixat&&(this.seg-=dt)<0)[this.estat,this.seg]=falta&&this.estat=='tapat'?['pluja',R(70,130)]:PROPER[this.estat]();const n=this.estat=='sol'?0:1,p=this.estat=='pluja'?1:0;
   // no plou fins que és ben tapat, i no s'obre fins que ja quasi no plou
   const cap=(a,b,s)=>a+clamp(b-a,-s*dt,s*dt);if(n||this.pl<.25)this.nu=cap(this.nu,n,1/17);this.pl=cap(this.pl,p&&this.nu>.85?1:0,p?1/16:1/12);this.mu=cap(this.mu,this.pl>.1?1:0,this.pl>.1?this.pl/22:this.nu>.5?1/160:1/80);this.posa()}};
 T.posa();return T}
