// Petjades a la neu. Es guarden totes les de la partida i només s'envien a la targeta les que hi ha a prop.
// Si es veu la persona, la marca surt on el peu de debò toca a terra; si no (primera persona, o algú que és lluny), es calcula pel tros fet
import*as THREE from'three';import{TACT,mat}from'./llum.js';import{alt,vora}from'./mon.js';import{estacio}from'./estacions.js';
const MAX=TACT?6000:16000,NM=TACT?900:2600,LLUNY=TACT?26:40,v=new THREE.Vector3(),w=new THREE.Vector3();
export function fesPetjades(sc,tem,{gambada,tapa}){
 // cada marca: x, z, cap on mira, costat (-1 esquerra, 1 dreta), neu caiguda quan es va fer, sobre el gel, força
 const H=new Float32Array(MAX*7);let n=0,cob=0,cx=1e9,cz=1e9,na=0;
 const g=new THREE.PlaneGeometry(.30,.50,2,4).rotateX(-Math.PI/2),G=new THREE.InstancedBufferGeometry();G.index=g.index;G.setAttribute('position',g.attributes.position);
 const A=new THREE.InstancedBufferAttribute(new Float32Array(NM*4),4),B=new THREE.InstancedBufferAttribute(new Float32Array(NM*3),3);A.setUsage(THREE.DynamicDrawUsage);B.setUsage(THREE.DynamicDrawUsage);G.setAttribute('aP',A);G.setAttribute('aQ',B);G.instanceCount=0;
 const uCob={value:0},m=mat({uni:{uCob},vs:`attribute vec4 aP;attribute vec3 aQ;uniform float uCob;varying vec3 vP;varying vec2 vU,vD;varying vec3 vQ;varying float vA;void main(){float c=cos(aP.z),s=sin(aP.z);vec2 o=vec2(position.x*c+position.z*s,-position.x*s+position.z*c)+aP.xy;float d=length(o-uCam.xz);vA=(1.-smoothstep(${(LLUNY*.7).toFixed(1)},${LLUNY.toFixed(1)},d))*(1.-smoothstep(0.,${tapa.toFixed(1)},uCob-aQ.x))*aQ.z;
  vU=vec2(position.x*aP.w,-position.z)*.88;vD=vec2(c,s);vQ=vec3(aQ.y,mapa(o).y,aP.w);vP=vec3(o.x,mapa(o).x+aQ.y*.04+.006+d*.0012,o.y);gl_Position=vA>.01?projectionMatrix*viewMatrix*vec4(vP,1.):vec4(2.,2.,2.,1.);}`,
  // fons(p): 1 al fons de la petjada, 0 a la neu sencera. La neu és pols: no guarda el dibuix de la sola, les vores s'esllavissen i en queda un clot tou amb una mica de neu escampada al voltant
  fs:`varying vec3 vP;varying vec2 vU,vD;varying vec3 vQ;varying float vA;
  float sola(vec2 p){p.x-=.012*sin((p.y+.14)*11.);float t=clamp((p.y+.14)/.28,0.,1.),a=mix(.036,.050,smoothstep(.30,.75,t))-.009*smoothstep(.22,.38,t)*smoothstep(.62,.45,t);vec2 q=vec2(p.x,p.y-clamp(p.y,-.14+.034,.14-.046));return length(vec2(q.x*(.044/a),q.y))-.044;}
  float alt_(vec2 p,float r){float d=sola(p)+r;return -smoothstep(.016,-.028,d)+.20*smoothstep(-.004,.016,d)*smoothstep(.050,.016,d);}
  void main(){float d0=length(uCam-vP),fi=smoothstep(14.,5.,d0);vec4 n=texture2D(uN,vP.xz*2.3);vec4 n2=texture2D(uN,vP.xz*7.);float r=(n.g-.5)*.030+(n2.b-.5)*.016,e=.007;float h=alt_(vU,r),hx=alt_(vU+vec2(e,0.),r)-h,hy=alt_(vU+vec2(0.,e),r)-h;
   vec3 L=normalize(vec3(-hx/e*.026*vQ.z,1.,hy/e*.026));L=normalize(L+vec3(n2.r-.5,0.,n2.a-.5)*.22*fi);vec3 N=vec3(L.x*vD.x+L.z*vD.y,L.y,-L.x*vD.y+L.z*vD.x);float fo=clamp(-h,0.,1.),vo=clamp(h*3.,0.,1.);
   float al=max(smoothstep(.0,.40,fo),vo*.6*fi)*vA;
   // als corriols, on la neu ja és trepitjada, i al gel net es marquen menys
   al*=mix(.40,1.,smoothstep(.30,.72,vQ.y));if(vQ.x>.5){vec4 a=textureLod(uN,vP.xz*.045,0.),b=texture2D(uN,vP.xz*.21);al*=.75*smoothstep(.47,.60,a.r*.65+b.g*.35);}
   vec3 c=mix(NEU,NEU*vec3(.55,.63,.75),fo);gl_FragColor=vec4(llum(c,N,vP,mix(1.,.70,fo),0.,0.,1.),al);}`});
 m.transparent=true;m.depthWrite=false;m.side=THREE.DoubleSide;m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-4;const o=new THREE.Mesh(G,m);o.frustumCulled=false;o.matrixAutoUpdate=false;o.renderOrder=6;o.visible=false;sc.add(o);
 const envia=(i,k)=>{const j=i*7;A.setXYZW(k,H[j],H[j+1],H[j+2],H[j+3]);B.setXYZ(k,H[j+4],H[j+5],H[j+6])};
 // les de prop, de la més nova a la més vella
 const refa=()=>{na=0;for(let q=n-1;q>=Math.max(0,n-MAX)&&na<NM*.8;q--){const i=q%MAX,j=i*7;if(cob-H[j+4]<tapa&&Math.abs(H[j]-cx)<LLUNY+7&&Math.abs(H[j+1]-cz)<LLUNY+7)envia(i,na++)}G.instanceCount=na;A.clearUpdateRanges();B.clearUpdateRanges();A.needsUpdate=B.needsUpdate=true};
 const marca=(x,z,yaw,c,f=1)=>{const i=n++%MAX;H.set([x,z,yaw,c,cob,vora(x,z)<0?1:0,f],i*7);if(Math.abs(x-cx)<LLUNY+7&&Math.abs(z-cz)<LLUNY+7){if(na>=NM)return refa();envia(i,na);A.addUpdateRange(na*4,4);B.addUpdateRange(na*3,3);A.needsUpdate=B.needsUpdate=true;G.instanceCount=++na}};
 return{o,get n(){return n},get prop(){return na},H,neteja(){n=na=0;cob=0;cx=1e9;G.instanceCount=0;o.visible=estacio.id=='hivern'},
  frame(dt,x,z){if(!o.visible)return;if(tem.neva)cob+=dt*tem.pl;uCob.value=cob;if(Math.hypot(x-cx,z-cz)>6){cx=x;cz=z;refa()}},
  // el rastre d'un corredor
  corredor(){let px=null,pz=0,fet=0,cos=-1,sup=-1,ple=null,ux=null,uz=0,us=-1;const ult=[[1e9,0],[1e9,0]];
   const posa=()=>{const q=ple,u=ult[sup];ple=null;if(q.v>1e7||Math.hypot(q.x-u[0],q.z-u[1])<.2)return;u[0]=q.x;u[1]=q.z;cos=sup?1:-1;marca(q.x-Math.sin(q.a)*.03,q.z-Math.cos(q.a)*.03,q.a,cos)};return{
   // yaw: cap on va; p: la persona, si es veu i s'ha mogut en aquest fotograma
   pas(dt,x,z,yaw,vel,aire,p){if(!o.visible)return;const l=px===null?0:Math.hypot(x-px,z-pz);if(px===null||l>12){px=x;pz=z;fet=0;return}px=x;pz=z;
    // cada cop que el pes passa d'un peu a l'altre surt una marca, al punt on el peu que aguanta es mou menys
    if(p){fet=0;if(aire){ple=null;sup=-1;return}const L=p.baix('l'),R=p.baix('r'),nou=sup<0?(L<R?0:1):sup?(L<R-.012?0:1):(R<L-.012?1:0);if(nou!==sup){if(ple)posa();sup=nou;ple={v:1e9}}
     if(ple){const n=sup?'r':'l';p.b['foot_'+n].getWorldPosition(v);p.b['ball_'+n].getWorldPosition(w);const mx=(v.x+w.x)/2,mz=(v.z+w.z)/2,ve=ux===null||us!==sup?1e8:Math.hypot(mx-ux,mz-uz)/Math.max(dt,.001);ux=mx;uz=mz;us=sup;if(ve<ple.v){ple.v=ve;ple.x=mx;ple.z=mz;ple.a=Math.atan2(-(w.x-v.x),-(w.z-v.z))}if(ple.v<1e7&&(ve>ple.v*1.15+.1||ple.v<vel*.15))posa()}return}
    ple=null;sup=-1;ux=null;
if(aire)return;fet+=l;const cor=vel>3.2,t=cor?Math.max(1.2,Math.min(gambada,vel*.26)):.72;if(fet>t){fet=0;cos=-cos;const c=cos*(cor?.06:.10);marca(x+Math.cos(yaw)*c,z-Math.sin(yaw)*c,yaw-cos*.07,cos)}}}}}}
