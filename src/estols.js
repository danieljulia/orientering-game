// Estols: tudons que s'aixequen de terra quan t'hi acostes i tudons o grives que creuen el bosc volant. Són ocells molt senzills, tots en un sol dibuix,
// perquè se'n puguin veure molts de lluny i corrent; els de prop (gaig, mallerengues) són a fauna.js
import*as THREE from'three';import{TACT,mat}from'./llum.js';import{alt,macro,bio,vora,clamp}from'./mon.js';
const r=Math.random,R=(a,b)=>a+(b-a)*r(),PI=Math.PI,NM=TACT?20:40;
// un ocell de llargada 1 que mira cap a +x. iW: posició a l'ala (0 el cos, ±1 la punta)
function forma(){const p=[],w=[],I=[],A=[[.50,.004,.045],[.44,.022,.05],[.40,.058,.06],[.33,.072,.065],[.25,.080,.04],[.12,.140,0],[-.05,.150,-.005],[-.22,.095,.01],[-.34,.04,.02]],n=7;
 for(const[x,q,y]of A)for(let i=0;i<n;i++){const a=i/n*2*PI;p.push(x,y+Math.cos(a)*q,Math.sin(a)*q);w.push(0)}
 for(let j=0;j<A.length-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n;I.push(a,a+n,b,b,a+n,b+n)}
 const q=(v,k)=>{const o=p.length/3;for(const[x,y,z]of v){p.push(x,y,z);w.push(k?z/.85:0)}for(let i=2;i<v.length;i++)I.push(o,o+i-1,o+i)};
 q([[-.22,.03,-.04],[-.22,.03,.04],[-.58,.02,.10],[-.60,.02,0],[-.58,.02,-.10]]);
 for(const s of[1,-1])for(const[a,b]of[[[.06,.17,-.13],[.34,.19,-.13]],[[.34,.19,-.13],[.62,.08,-.17]],[[.62,.08,-.17],[.85,-.12,-.22]]])q([[a[1],.05,a[0]*s],[b[1],.05,b[0]*s],[b[2],.05,b[0]*s],[a[2],.05,a[0]*s]],1);
 return[new Float32Array(p),new Float32Array(w),I]}
export function fesEstols(sc,aprop){const L=[],g=new THREE.InstancedBufferGeometry(),[p,w,I]=forma(),at=(n)=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(NM*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,a);return a};
 g.setIndex(I);g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('iW',new THREE.BufferAttribute(w,1));const aP=at('iP'),aQ=at('iQ');
 const m=mat({side:THREE.DoubleSide,vs:`attribute float iW;attribute vec4 iP,iQ;varying vec3 vP,vL;varying float vW,vK;void main(){vec3 p=position;float o=iQ.z,s=abs(iW),l=iP.w>.32?0.:1.;
  if(s>0.){float a=sin(iQ.y)*.95+.12,b=a+sin(iQ.y-1.)*.55*s;vec3 v=vec3(p.x,p.y+sin(b)*s*.85,sign(iW)*(.05+cos(b)*s*.80)),f=vec3(.12-s*.50+p.x*.25,.085-p.x*.12,sign(iW)*(.115-.09*s));p=mix(f,v,o);}
  vL=position;vW=iW;vK=l;p*=iP.w;float c=cos(iQ.x),d=sin(iQ.x);p=vec3(c*p.x-d*p.y,d*p.x+c*p.y,p.z);c=cos(iQ.w);d=sin(iQ.w);vP=vec3(c*p.x+d*p.z,p.y,-d*p.x+c*p.z)+iP.xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
  fs:`varying vec3 vP,vL;varying float vW,vK;void main(){vec3 N=normalize(cross(dFdx(vP),dFdy(vP)));if(dot(N,uCam-vP)<0.)N=-N;float s=abs(vW);
  vec3 t=mix(vec3(.30,.35,.42),vec3(.42,.30,.30),smoothstep(.02,-.09,vL.y)*step(s,0.));t=mix(t,vec3(.85),step(s,0.)*step(.21,vL.x)*step(vL.x,.29)*step(-.03,vL.y));t=mix(t,vec3(1.),smoothstep(.36,.40,s)*smoothstep(.54,.50,s)*step(-.03,vL.x));t=mix(t,vec3(.045),max(smoothstep(.68,.78,s),step(vL.x,-.50)*step(s,0.)));
  vec3 q=mix(vec3(.24,.17,.09),vec3(.75,.64,.42),smoothstep(.03,-.04,vL.y)*step(s,0.));q=mix(q,vec3(.13,.09,.05),smoothstep(.55,.9,s));gl_FragColor=vec4(llum(mix(t,q,vK),N,vP,.9,.25,0.,8.),1.);}`});
 const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.visible=false;sc.add(o);let eA=R(3,7),eP=R(5,11);
 // quants troncs toca una línia recta: es tria el rumb més net
 const nets=(x,z,a,l)=>{const c=Math.cos(a),s=-Math.sin(a);let n=0;for(let d=4;d<l;d+=7)for(const[,t]of aprop(x+c*d,z+s*d,4)){const u=(t.x-x)*c+(t.z-z)*s;if(!t.j&&Math.abs((t.x-x)*-s+(t.z-z)*c)<t.R+.5&&u>1)n++}return n};
 const net=(x,z,a,am,l)=>{let b=a,m=1e9;for(let i=0;i<7&&m;i++){const q=a+R(-am,am),n=nets(x,z,q,l);if(n<m){m=n;b=q}}return b};
 // tudons a terra, al davant de qui corre
 function aTerra(e,yaw){for(let n=0;n<10;n++){const a=yaw+R(-.28,.28),d=R(22,32),x=e.x+Math.cos(a)*d,z=e.z-Math.sin(a)*d;if(vora(x,z)<3||bio(x,z)[3]>.45)continue;const k=TACT?3:R(4,8)|0;for(let i=0;i<k;i++){const X=x+R(-2.2,2.2),Z=z+R(-2.2,2.2);if(aprop(X,Z,.8)[0])continue;L.push({x:X,z:Z,y:alt(X,Z)+.052,yaw:r()*6.28,cap:0,o:0,f:r()*6,s:R(.44,.50),st:0,t:R(.5,3),q:R(0,.45),v:0,vy:0})}return true}}
 // un estol que creua el pas, calculades perquè hi siguin quan hi arribi
 function creuen(e,yaw,v){const D=R(6,11)+v*3.9,cx=e.x+Math.cos(yaw)*D,cz=e.z-Math.sin(yaw)*D,b=yaw+(r()<.5?1:-1)*R(1.1,1.75),h=R(1.9,3.4),tu=r()<.6,x=cx-Math.cos(b)*38,z=cz+Math.sin(b)*38,k=TACT?6:R(8,15)|0;for(let i=0;i<k&&L.length<NM;i++){const X=x+R(-4,4),Z=z+R(-4,4);L.push({x:X,z:Z,y:macro(X,Z)+h,h:h+R(-.5,.8),yaw:b,cap:0,o:1,f:r()*6,s:tu?R(.44,.50):R(.27,.31),st:2,t:8.5,v:R(9.3,10.2),vy:0,k:r()*9})}return true}
 return{L,neteja(){L.length=0;o.visible=false},
  frame(dt,e,cfx,cfz,so){const v=Math.hypot(e.vx,e.vz),yaw=v>1?Math.atan2(-e.vz,e.vx):Math.atan2(-cfz,cfx);
   if((eA-=dt*(v>1?1:.3))<0){eA=L.filter(a=>a.st==0).length<9&&L.length<NM-8&&aTerra(e,yaw)?R(5,9):1}
   if((eP-=dt)<0){eP=L.length<NM-6&&creuen(e,yaw,v)?R(6,12):2}
   let n=0,sona=null;for(let i=L.length-1;i>=0;i--){const a=L[i],dx=a.x-e.x,dz=a.z-e.z,d=Math.hypot(dx,dz);
    if(d>75||!a.st&&d>30&&(a.x-e.x)*cfx+(a.z-e.z)*cfz<0||a.st&&(a.t-=dt)<0){L.splice(i,1);continue}
    if(a.st==0){a.t-=dt;if(a.t<0){a.t=R(.5,2.5);a.yaw+=R(-.7,.7);a.pica=r()<.65}a.cap+=((a.pica?-.42-.12*Math.sin(a.t*14):.12)-a.cap)*Math.min(1,dt*9);
     if(d<(v>3.2?10.5:6.5))a.q-=dt,a.q<0&&(a.st=1,a.t=6,a.yaw=net(a.x,a.z,Math.atan2(-dz,dx)+R(-.35,.35),.7,24),a.vy=R(2.2,3.2),a.v=2.5,sona=a);else if(L.some(b=>b.st==1&&b.t>5.4&&Math.hypot(b.x-a.x,b.z-a.z)<6))a.q-=dt*2,a.q<0&&(a.q=-1,a.st=1,a.t=6,a.yaw=net(a.x,a.z,Math.atan2(-dz,dx),.9,24),a.vy=R(2.2,3.2),a.v=2.5)}
    else{a.o=Math.min(1,a.o+dt*7);if(a.st==1){a.v+=(11-a.v)*Math.min(1,dt*1.3);a.vy+=((a.t<4.6?.3:1.7)-a.vy)*Math.min(1,dt*1.2);a.y+=a.vy*dt;a.cap=clamp(a.vy/(a.v+1),-.3,.8);a.f+=dt*(a.t>4?46:34)}
     else{const y=macro(a.x,a.z)+a.h+.5*Math.sin(a.t*2+a.k),b=(Math.sin(a.t*5+a.k)>.55?.35:1);a.vy=(y-a.y)*1.6;a.y+=a.vy*dt;a.cap=a.vy/a.v*.7;a.f+=dt*40*b}
     a.x+=Math.cos(a.yaw)*a.v*dt;a.z-=Math.sin(a.yaw)*a.v*dt}
    if(n<NM){const P=aP.array,Q=aQ.array,j=n++*4;P[j]=a.x;P[j+1]=a.y;P[j+2]=a.z;P[j+3]=a.s;Q[j]=a.cap;Q[j+1]=a.f;Q[j+2]=a.o;Q[j+3]=a.yaw}}
   if(sona&&so){so.animal('frec',sona.x,sona.y,sona.z);so.animal('pinsa',sona.x,sona.y+1,sona.z)}
   g.instanceCount=n;o.visible=n>0;aP.needsUpdate=aQ.needsUpdate=true}}}
