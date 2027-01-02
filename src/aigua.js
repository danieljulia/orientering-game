// Aigua dels llacs: una superfície amb ones petites que deixa veure el fons a la vora, i els esquitxos de qui hi entra.
// El reflex no és exacte (caldria dibuixar el bosc dues vegades): és el cel de debò i la panoràmica d'arbres que ja fa servir l'horitzó
import*as THREE from'three';import{mat,afegeix}from'./llum.js';import{LLACS,vora,RIERA}from'./mon.js';
const BARREJA={transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor}; // l'alfa de la imatge es respecta: hi va marcada la persona
const NG=96;
export function fesAigua(sc,cel){const uX={value:new THREE.Vector4()};
 const m=mat({uni:{uX,uCel:cel.nuvols,uFons:cel.fons},vs:'attribute vec3 aO;varying vec3 vP,vO;void main(){vP=position;vO=aO;if(aO.z<0.)vP.y+=.16*smoothstep(24.,40.,length(vP-uCam));gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}',fs:`varying vec3 vP,vO;uniform sampler2D uCel,uFons;uniform vec4 uX;
float al(vec2 p){return textureLod(uN,p*.11+vec2(uT*.010,uT*.006),0.).b*.030+textureLod(uN,p*.37+vec2(-uT*.022,uT*.017),0.).a*.0075+textureLod(uN,p*.9+vec2(uT*.03,-uT*.045),0.).g*.0016;}
// rierol: les ones corren riu avall (vO.xy: cap on i com de ràpid; vO.z negatiu). Dues fases que es relleven, perquè no s'estirin sense fi
float ar(vec2 p){if(vO.z>0.)return al(p);float a=fract(uT*.45),b=fract(a+.5);vec2 f=vO.xy*2.2;return mix(al((p-f*(a-.5))*1.9)*.8,al((p-f*(b-.5))*1.9+7.)*.8,abs(a*2.-1.));}
vec3 reflex(vec3 v){float y=max(v.y,0.),s=max(dot(v,uSun),0.);vec3 c=mix(vec3(.085,.235,.62),vec3(.30,.56,.98),exp(-y*2.6));c=mix(c,vec3(.78,.92,1.06),exp(-y*8.5)*.85);float r=acos(clamp(v.y,0.,1.))/1.5708;vec4 n=textureLod(uCel,.5+.5*normalize(v.xz+1e-5)*r,0.);c=c*n.a+n.rgb;c=mix(c,mix(vec3(.60,.65,.68),vec3(.46,.50,.53),smoothstep(0.,.5,y))*(1.-.24*uTe.y),smoothstep(0.,.75,uTe.x));
 // els arbres de la riba: es busca on toca el raig un cercle d'arbres al voltant del llac, i allà s'hi posa la panoràmica. Així surten drets
 float hz=length(v.xz)+1e-4;vec2 o=vO.z<0.?vec2(0.):vP.xz-vO.xy,di=v.xz/hz;float b0=dot(o,di),s0=-b0+sqrt(max(b0*b0-dot(o,o)+vO.z*vO.z,1.)),el=s0*v.y/hz/27.;vec2 w=o+di*s0;float a=abs(atan(w.y,w.x))*abs(vO.z)/50.,k=floor(a/.785398),e=a-(k+.5)*.785398;vec2 p=vec2(tan(e)/.414214*.5+.5,(el*.42+.13)/.42);p.x=clamp(p.x,.0007,.9993);
 vec3 b=vec3(.045,.062,.030)*(1.+textureLod(uN,vec2(a*3.,el*.6),0.).a);c=mix(c,b,smoothstep(.34,.12,el-.16*textureLod(uN,vec2(a*2.3,.3),0.).g));
 if(p.y<1.){vec4 t=min(textureLod(uFons,vec2((k+p.x)*.125,max(p.y,.004)),0.),vec4(8.));t.a=sqrt(min(t.a,1.));t.rgb=max((t.rgb-BOSC*.66*t.a)*1.7+BOSC*.10*t.a,0.);c=c*(1.-t.a)+t.rgb;}return c;}
// cercles que fan les gotes de pluja: a cada quadre del llac n'hi va caient una, cada cop en un lloc diferent
vec2 cercles(vec2 p){vec2 g=vec2(0.);for(int i=0;i<3;i++){float fi=float(i);vec2 u=p*(1.7+fi*.45)+fi*7.3,c=floor(u);float h=fract(sin(dot(c,vec2(127.1,311.7))+fi)*43758.5),t=uT*1.25+h*9.,k=floor(t),f=t-k;vec2 o=.3+.4*fract(sin(vec2(dot(c,vec2(12.9,78.2)),dot(c,vec2(39.3,11.1)))+k*3.7)*43758.5);vec2 r=u-c-o;float l=length(r)+1e-3,x=(l-f*.30)*34.;g+=r/l*sin(x)*exp(-x*x*.10)*(1.-f)*step(h,uTe.y);}return g;}
void main(){vec2 q=abs(vP.xz-uCam.xz);if(max(q.x,q.y)>118.)discard;float h=vP.y-mapa(vP.xz).x;if(h<=0.)discard;vec3 V=uCam-vP;float d=length(V);V/=d;
 // hivern: gel amb esquerdes clares i clapes de neu
 if(uEs.z>0.){vec4 a=textureLod(uN,vP.xz*.045,0.),b=texture2D(uN,vP.xz*.21),e=texture2D(uN,vP.xz*.09+.1*b.rg);float s=smoothstep(.47,.60,a.r*.65+b.g*.35),es=smoothstep(.022,.004,abs(e.b-.5))*.55+smoothstep(.012,.002,abs(texture2D(uN,vP.xz*.31+.3).a-.5))*.3;vec3 g=mix(vec3(.10,.17,.21),vec3(.24,.33,.38),b.a)+es*vec3(.42,.47,.50);gl_FragColor=vec4(llum(mix(g,NEU,s),normalize(vec3((b.r-.5)*.05,1.,(b.b-.5)*.05)),vP,1.,0.,.9*(1.-s),90.),1.);return;}
 float e=.05+d*.006,a0=ar(vP.xz),f=1./(1.+d*.055);vec2 g=vec2(ar(vP.xz+vec2(e,0.))-a0,ar(vP.xz+vec2(0.,e))-a0)/e*f*(vO.z<0.?2.6:1.3);
 // ones que fa qui hi camina
 vec2 r=vP.xz-uX.xy;float l=length(r)+.01;g+=r/l*sin(l*13.-uT*11.)*exp(-l*.9)*uX.z*.20*smoothstep(0.,.25,l);
 if(uTe.y>.01&&d<26.)g+=cercles(vP.xz)*.22*smoothstep(26.,8.,d);
 vec3 N=normalize(vec3(-g.x,1.,-g.y));float nv=max(dot(N,V),0.),F=(.025+.975*pow(1.-nv,5.))*smoothstep(0.,.05,h);vec3 R=reflect(-V,N);R.y=abs(R.y)+.01;R=normalize(R);
 float sh=ombra(vP,vec3(0.,1.,0.)),k=1.-exp(-h*2.3/max(V.y,.35));vec3 cos=vec3(.040,.052,.026)*(cel(vec3(0.,1.,0.))+uSunC*sh*.35);
 vec3 H=normalize(V+uSun);vec3 sp=uSunC*sh*pow(max(dot(N,H),0.),700.)*4.*smoothstep(0.,.05,h);
 // línia d'aigua clara, molt prima, on toca la riba
 float ri=smoothstep(.035,.0,h)*.18;if(vO.z<0.){float v=length(vO.xy);ri=max(ri,smoothstep(.45,1.15,v)*smoothstep(.50,.68,ar(vP.xz)*17.+.30*texture2D(uN,vP.xz*.8).g)*.48);}vec3 rf=aeri(reflex(R),d);cos=aeri(cos,d);gl_FragColor=vec4(cos*k*(1.-F)+rf*F+sp+ri*cel(vec3(0.,1.,0.))*.35,1.-(1.-k)*(1.-F)*(1.-ri));}`});
 Object.assign(m,BARREJA);const o=afegeix(sc,new THREE.BufferGeometry(),m);o.renderOrder=20;o.visible=false;
 // gotes: cada una sap d'on surt, amb quina velocitat i quan; la trajectòria la fa la targeta
 const A=new Float32Array(NG*4).fill(-99),B=new Float32Array(NG*4),gg=new THREE.BufferGeometry(),pa=new THREE.BufferAttribute(A,4),pb=new THREE.BufferAttribute(B,4);gg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(NG*3),3));gg.setAttribute('aA',pa);gg.setAttribute('aB',pb);
 const uH={value:800},gm=mat({uni:{uH},vs:'attribute vec4 aA,aB;uniform float uH;varying float vA;void main(){float t=uT-aA.w;vec3 p=aA.xyz+aB.xyz*t-vec3(0.,4.9*t*t,0.);vA=t<0.||t>1.||(t>.05&&p.y<aA.y-.02)?0.:.75;vec4 q=viewMatrix*vec4(p,1.);gl_Position=vA>0.?projectionMatrix*q:vec4(0.,0.,9.,1.);gl_PointSize=clamp(aB.w*uH/-q.z,1.,14.);}',fs:'varying float vA;void main(){vec2 u=gl_PointCoord*2.-1.;float a=vA*smoothstep(1.,.3,dot(u,u));vec3 c=cel(vec3(0.,1.,0.))*.75;gl_FragColor=vec4(c*a,a);}'});Object.assign(gm,BARREJA);gm.depthWrite=false;
 const pt=new THREE.Points(gg,gm);pt.frustumCulled=false;pt.renderOrder=21;sc.add(pt);let ig=0;
 return{get geo(){return o.geometry},posa(){const P=[],C=[],I=[];for(const L of LLACS()){const id=new Map(),v=(i,j)=>{const k=i*9999+j;if(!id.has(k)){id.set(k,P.length/3);P.push(L.x+i,L.niv,L.z+j);C.push(L.x,L.z,L.r+6)}return id.get(k)};for(let j=1-L.r;j<L.r-1;j++)for(let i=1-L.r;i<L.r-1;i++)if(vora(L.x+i+.5,L.z+j+.5,L)<1.2){const a=v(i,j),b=v(i+1,j),c=v(i,j+1),d=v(i+1,j+1);I.push(a,c,b,b,c,d)}}
   // rierol: una cinta que segueix el llit fins on comença l'aigua del llac
   const R=RIERA();if(R){let k=-1;const Q=R.P;for(let i=0;i<Q.length;i++){const[x,z,y,w]=Q[i],a=Q[Math.max(0,i-1)],b=Q[Math.min(Q.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,tx=(b[0]-a[0])/l,tz=(b[1]-a[1])/l;if(vora(x,z)<.7)break;const v=.35+Math.min(1.3,(a[2]-b[2])/l*7),n=P.length/3;for(const s of[-1,0,1]){P.push(x-tz*s*(w+.5),y,z+tx*s*(w+.5));C.push(tx*v,tz*v,-14)}if(k>=0)for(const e of[0,1])I.push(k+e,k+e+1,n+e,k+e+1,n+e+1,n+e);k=n}}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aO',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);o.geometry.dispose();o.geometry=g;o.visible=!!I.length;A.fill(-99);pa.needsUpdate=true},
  // força: quant remou l'aigua qui hi és (0 a 1)
  remou(x,z,f,dt){uX.value.x=x;uX.value.y=z;uX.value.z+=(f-uX.value.z)*Math.min(1,dt*4)},
  mida(h,fov){uH.value=h/(2*Math.tan(fov*Math.PI/360))},
  esquitxa(x,y,z,vx,vz,n,f,t){for(let i=0;i<n;i++){const k=ig++%NG*4,a=Math.random()*6.283,s=(.3+.9*Math.random())*f;A.set([x+Math.cos(a)*.12,y+.01,z+Math.sin(a)*.12,t],k);B.set([Math.cos(a)*s+vx*.45,(.9+1.7*Math.random())*f,Math.sin(a)*s+vz*.45,.012+.022*Math.random()],k)}pa.needsUpdate=pb.needsUpdate=true}}}
