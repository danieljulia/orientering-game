// Llum compartida (uTe: núvols, pluja, terra molla, neu que cau; uEs: tardor, primavera, hivern, boira): cel de bosc, sol filtrat amb mapa d'ombres propi, i perspectiva aèria
import*as THREE from'three';
const v=(x)=>({value:x});
// TACT: mòbil o tauleta (bosc més lleuger). LIN: la targeta sap interpolar textures de 32 bits; si no, ho fa el shader
const PAR=new URLSearchParams(globalThis.location?.search||'');
export const TACT=matchMedia('(pointer:coarse)').matches;
export const LIN=(()=>{if(PAR.has('nolin'))return false;try{const g=document.createElement('canvas').getContext('webgl2'),o=!!g.getExtension('OES_texture_float_linear');g.getExtension('WEBGL_lose_context')?.loseContext();return o}catch(e){return true}})();
const OM=TACT?1024:2048;
export const U={uT:v(0),uCam:v(new THREE.Vector3()),uSun:v(new THREE.Vector3(.50,.72,.36).normalize()),uSunC:v(new THREE.Color(5.3,4.75,3.8)),uSM:v(new THREE.Matrix4()),uSh:v(null),uN:v(null),uMA:v(null),uMB:v(null),uMol:v(null),uPin:v(null),uEsc:v(null),uFul:v(null),uTr:v(new THREE.Vector4(0,0,0,0)),uTe:v(new THREE.Vector4()),uEs:v(new THREE.Vector4())};
export const GL=`uniform float uT;uniform vec3 uCam,uSun,uSunC;uniform mat4 uSM;uniform sampler2D uN,uMA,uMB,uMol,uPin,uEsc,uFul;uniform vec4 uTr,uTe,uEs;const vec3 NEU=vec3(.74,.785,.85);
${LIN?`vec4 mapA(vec2 p){return textureLod(uMA,(p*8.+.5)/512.,0.);}vec4 mapB(vec2 p){return textureLod(uMB,(p+.5)/256.,0.);}`:`vec4 bil(highp sampler2D t,vec2 q,int n){vec2 i=floor(q),f=q-i;ivec2 a=ivec2(i)&(n-1),b=(a+1)&(n-1);return mix(mix(texelFetch(t,a,0),texelFetch(t,ivec2(b.x,a.y),0),f.x),mix(texelFetch(t,ivec2(a.x,b.y),0),texelFetch(t,b,0),f.x),f.y);}vec4 mapA(vec2 p){return bil(uMA,p*8.,512);}vec4 mapB(vec2 p){return bil(uMB,p,256);}`}
vec4 mapa(vec2 p){vec2 q=abs(p-uCam.xz);float k=smoothstep(29.,25.,max(q.x,q.y));return k<=0.?mapB(p):k>=1.?mapA(p):mix(mapB(p),mapA(p),k);}
vec2 vent(vec2 p){float a=textureLod(uN,p*.006+uT*.011,0.).r,b=textureLod(uN,p*.045+uT*.05,0.).g;return vec2(a-.35,b-.5)*(.35+a);}`;
export const FS=GL+`uniform highp sampler2DShadow uSh;
const vec3 BOSC=vec3(.150,.185,.130),BOIRA=vec3(.50,.545,.59);
float ombra(vec3 P,vec3 N){vec3 q=P+N*.05+uSun*.03;vec4 s=uSM*vec4(q,1.);vec3 c=s.xyz*.5+.5;vec2 e=abs(s.xy);float m=max(e.x,e.y);
 vec2 w=(P.xz-uSun.xz/uSun.y*P.y);float far=smoothstep(.56,.70,textureLod(uN,w*.021,0.).r*.55+textureLod(uN,w*.083+.3,0.).g*.45);if(m>=1.)return far;
 float r=1./${OM}.,a=0.;a+=texture(uSh,vec3(c.xy+vec2(-.9,-.35)*r,c.z));a+=texture(uSh,vec3(c.xy+vec2(.35,-.9)*r,c.z));a+=texture(uSh,vec3(c.xy+vec2(.9,.35)*r,c.z));a+=texture(uSh,vec3(c.xy+vec2(-.35,.9)*r,c.z));a+=texture(uSh,vec3(c.xy,c.z));return mix(a*.2,far,smoothstep(.85,1.,m));}
vec3 cel(vec3 N){float y=N.y*.5+.5;vec3 c=mix(mix(vec3(.125,.135,.070),vec3(.34,.38,.44),uEs.z),vec3(.68,.74,.74),y*y*(.35+.65*y))*1.55;return mix(c,mix(vec3(.105,.115,.085),vec3(.74,.80,.84),y*y*(.35+.65*y))*(1.42-.22*uTe.y),uTe.x);}
// uTr.w: 1 en la repetició volant; des de tan amunt, l'aire ha de ser molt més clar
vec3 aeri(vec3 c,float d){d*=1.-.945*uTr.w;float k=1.-exp(-d*d*.00011*(1.+.7*uTe.y));c=mix(c,mix(mix(BOSC*1.05,BOIRA*.8,uEs.z),vec3(.205,.235,.225),uTe.x*.8*(1.-uEs.z)),k*.88);return uEs.w>0.?mix(c,BOIRA,1.-exp(-pow(d*uEs.w,1.35))):c;}
// neu posada: q és quanta n'hi cap segons com mira la cara (N.y) i una mica de soroll
float posada(float ny,float s){return uEs.z*smoothstep(.28,.62,ny+(s-.5)*.75);}
// a: color, tr: translucidesa, sp: brillantor, ao: oclusió
vec3 llum(vec3 a,vec3 N,vec3 P,float ao,float tr,float sp,float ro){vec3 V=uCam-P;float d=length(V);V/=d;if(uTe.z>0.){float m=uTe.z*smoothstep(-.5,.5,N.y);a*=1.-.34*m;sp=max(sp,.34*m);ro=mix(ro,max(ro,18.),m);}float sh=ombra(P,normalize(N+vec3(0.,.3,0.)));float nl=dot(N,uSun);vec3 c=a*(cel(N)*ao+uSunC*sh*(max(nl,0.)*.32+tr*(max(-nl,0.)*.22+pow(max(dot(-V,uSun),0.),5.)*.45)));
 if(sp>0.){float f=pow(1.-max(dot(N,V),0.),5.);vec3 H=normalize(V+uSun);vec3 R=reflect(-V,N);c+=sp*(cel(R)*ao*(.03+.32*f)*smoothstep(-.3,.6,R.y)+uSunC*sh*pow(max(dot(N,H),0.),ro)*(ro*.012)*step(0.,nl));}return aeri(c,d);}
vec3 relleu(vec3 P,vec3 N,float hx,float hy){vec3 a=dFdx(P),b=dFdy(P),r1=cross(b,N),r2=cross(N,a);float d=dot(a,r1);vec3 g=sign(d)*(hx*r1+hy*r2);return normalize(abs(d)*N-g);}`;
export const OMBRES=[];
// crea un material propi i, si cal, el seu bessó per al mapa d'ombres
export function mat({vs,fs,uni={},side=THREE.FrontSide,a2c=false,def='',ombra=null}){const u={...U,...uni};const m=new THREE.ShaderMaterial({uniforms:u,side,alphaToCoverage:a2c,vertexShader:def+GL+vs,fragmentShader:def+FS+fs});if(ombra!==null)m.userData.o=new THREE.ShaderMaterial({uniforms:{...u,uSh:v(null)},side:THREE.DoubleSide,vertexShader:'#define OMBRA\n'+def+GL+vs,fragmentShader:'#define OMBRA\n'+def+GL+ombra,colorWrite:false});return m}
export function afegeix(sc,g,m){const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.matrixAutoUpdate=false;sc.add(o);if(m.userData.o){o.layers.enable(1);OMBRES.push(o)}return o}
export class Ombra{constructor(r){this.r=r;const n=OM,t=this.t=new THREE.WebGLRenderTarget(n,n,{depthBuffer:true});t.depthTexture=new THREE.DepthTexture(n,n,THREE.UnsignedIntType);t.depthTexture.compareFunction=THREE.LessEqualCompare;t.depthTexture.minFilter=t.depthTexture.magFilter=THREE.LinearFilter;U.uSh.value=t.depthTexture;const c=this.c=new THREE.OrthographicCamera(-27,27,27,-27,1,130);c.layers.set(1);this.p=new THREE.Vector3(1e9,0,0)}
 pinta(sc,P,f){if(!f&&this.p.distanceTo(P)<1.5)return;this.p.copy(P);const c=this.c;c.position.copy(P).addScaledVector(U.uSun.value,75);c.up.set(0,1,0);c.lookAt(P);c.updateMatrixWorld();const k=54/OM,v=P.clone().applyMatrix4(c.matrixWorldInverse),o=new THREE.Vector3(0,0,0).applyMatrix4(c.matrixWorldInverse);const X=new THREE.Vector3().setFromMatrixColumn(c.matrixWorld,0),Y=new THREE.Vector3().setFromMatrixColumn(c.matrixWorld,1);c.position.addScaledVector(X,(o.x%k)).addScaledVector(Y,(o.y%k));c.updateMatrixWorld();c.matrixWorldInverse.copy(c.matrixWorld).invert();U.uSM.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);
  const vis=OMBRES.map(o=>{const m=o.material;o.material=m.userData.o;return m});const s=U.uSh.value;const r=this.r;r.setRenderTarget(this.t);r.clear();r.render(sc,c);r.setRenderTarget(null);OMBRES.forEach((o,i)=>o.material=vis[i])}}
export function texSoroll(){const n=256,d=new Uint8Array(n*n*4),h=(i,j,s)=>{let h=Math.imul(i,374761393)^Math.imul(j,668265263)^Math.imul(s,1274126177);h=Math.imul(h^h>>>13,1103515245);h^=h>>>16;return(h>>>0)/4294967296},f=(x,y,s,p)=>{const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),w=b*b*(3-2*b),q=(m,o)=>h((m%p+p)%p,(o%p+p)%p,s);return(q(i,j)*(1-u)+q(i+1,j)*u)*(1-w)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*w};
 for(let k=0;k<4;k++){let lo=9,hi=-9;const a=new Float32Array(n*n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){let s=0,w=.5,p=[4,8,16,32][k];for(let o=0;o<5&&p<=256;o++){s+=w*f(x/n*p,y/n*p,k*9+o,p);w*=.5;p*=2}a[y*n+x]=s;lo=Math.min(lo,s);hi=Math.max(hi,s)}for(let i=0;i<n*n;i++)d[i*4+k]=255*(a[i]-lo)/(hi-lo)}
 const t=new THREE.DataTexture(d,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;U.uN.value=t}
// textura dibuixada amb canvas; omple el color dels píxels transparents perquè les vores no s'enfosqueixin
export function tex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});f(x);const d=x.getImageData(0,0,w,h).data;let s=[0,0,0],n=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>200){s[0]+=d[i];s[1]+=d[i+1];s[2]+=d[i+2];n++}for(let i=0;i<d.length;i+=4)if(d[i+3]<40)for(let k=0;k<3;k++)d[i+k]=s[k]/n;const o=new Uint8Array(d.length);for(let y=0;y<h;y++)o.set(d.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);const t=new THREE.DataTexture(o,w,h);t.colorSpace=THREE.SRGBColorSpace;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return{value:t}}
export const ALFA=(m,n)=>`
#ifndef ACO
#define ACO .10
#endif
float alfa(sampler2D t,vec2 u){float a=texture2D(t,u).a;vec2 s=u*vec2(${m}.,${n}.);float l=max(0.,.5*log2(max(dot(dFdx(s),dFdx(s)),dot(dFdy(s),dFdy(s)))));a*=1.+min(l,4.)*ACO;return a;}
#define TALLA(a) a=(a-.45)/max(fwidth(a),.0001)+.5;if(a<.04)discard;
`;
export async function foto(b64,srgb=true){const i=new Image();await new Promise((f,x)=>{i.onload=f;i.onerror=x;i.src='data:image/jpeg;base64,'+b64});const t=new THREE.Texture(i);t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;t.needsUpdate=true;return t}
