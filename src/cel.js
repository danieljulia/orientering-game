// Cel: blau amb profunditat, cúmuls calculats en volum un sol cop en carregar, i carena de bosc llunyana
import*as THREE from'three';import{FullScreenQuad}from'three/addons/postprocessing/Pass.js';import{TACT,mat,afegeix,U}from'./llum.js';
const N=TACT?1024:1536,F=16;
// el disc de la textura és la volta del cel: centre = zenit, vora = horitzó
const NUV=`precision highp float;varying vec2 v;uniform vec3 uSun;
float h(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
const float B=1.3,T=2.7;
float dens(vec3 p,int o){float y=(p.y-B)/(T-B);if(y<0.||y>1.)return 0.;vec3 q=p*vec3(.52,.50,.52)+vec3(7.3,0.,2.9);float c=n(q)*.62+n(q*2.13+4.)*.38;float pf=smoothstep(0.,.10,y)*(1.-.62*y);float d=c-(.80-.34*pf);if(d<-.10)return 0.;float w=.17,s=1.;vec3 r=p*2.4+vec3(1.7,9.2,3.1);for(int i=0;i<5;i++){if(i>=o)break;d-=w*abs(n(r)*2.-1.)*s;r=r*2.17+vec3(3.1,1.7,5.3);w*=.56;}d+=.055;return clamp(d*7.,0.,1.)*smoothstep(0.,.07,y);}
void main(){vec2 q=v*2.-1.;float R=length(q);if(R>1.02){gl_FragColor=vec4(0.,0.,0.,1.);return;}float th=min(R,.997)*1.5708;vec3 d=vec3(q/max(R,1e-4)*sin(th),cos(th)).xzy;
 float t0=B/d.y,t1=min(T/d.y,t0+9.);float tr=1.;vec3 L=vec3(0.);float mu=dot(d,uSun);float fa=.65*(.75/pow(1.56-1.5*max(mu,0.)*.83,1.5))*.42+.55;float dt=(t1-t0)/56.,t=t0+dt*h(vec3(gl_FragCoord.xy,3.));float dist=0.,pes=0.;
 if(t0<34.)for(int i=0;i<56;i++){vec3 p=d*t;float a=dens(p,5);if(a>.002){float s=0.,l=.05;vec3 e=p;for(int k=0;k<5;k++){e+=uSun*l;s+=dens(e,k<2?4:2)*l;l*=1.75;}float y=(p.y-B)/(T-B);
   // llum directa amb dispersió múltiple aproximada, més la del cel i la que torna del terra
   float be=exp(-s*9.)*.72+exp(-s*2.4)*.28;vec3 c=vec3(3.1,2.85,2.5)*be*fa*(1.-.45*exp(-a*5.))+vec3(.42,.55,.78)*(.42+.75*y)+vec3(.20,.22,.16)*(1.-y)*.5;float x=exp(-a*dt*13.);L+=tr*(1.-x)*c;pes+=tr*(1.-x);dist+=tr*(1.-x)*t;tr*=x;if(tr<.015){tr=0.;break;}}t+=dt;}
 float D=pes>0.?dist/pes:30.;float bo=1.-exp(-D*D*.0026);L=mix(L,vec3(.80,.95,1.12)*(1.-tr),bo*.85);float fi=smoothstep(34.,17.,t0);
 // vels alts de cirrus, molt fins
 vec2 z=d.xz/(d.y+.05)*1.1;float g=n(vec3(z*vec2(.7,1.3)+n(vec3(z*1.1,1.))*2.2,4.))*.46+n(vec3(z*vec2(2.4,6.)+n(vec3(z*2.6,6.))*2.4,8.))*.30+n(vec3(z*vec2(9.,24.)+n(vec3(z*7.,9.))*2.,2.))*.24;float ci=smoothstep(.50,.80,g)*.26*smoothstep(.06,.30,d.y);
 float al=1.-(1.-(1.-tr)*fi)*(1.-ci);vec3 C=L*fi+tr*vec3(1.35,1.42,1.5)*ci;gl_FragColor=vec4(C,1.-al);}`;
export function fesCel(sc){const cel={value:null},fons={value:null};const o=afegeix(sc,new THREE.SphereGeometry(1,40,24),mat({side:THREE.BackSide,uni:{uCel:cel,uFons:fons},vs:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',fs:`varying vec3 d;uniform sampler2D uCel,uFons;
void main(){vec3 v=normalize(d);float y=max(v.y,0.),s=max(dot(v,uSun),0.);
 vec3 c=mix(vec3(.085,.235,.62),vec3(.30,.56,.98),exp(-y*2.6));c=mix(c,vec3(.78,.92,1.06),exp(-y*8.5)*.85);c+=vec3(1.,.93,.80)*(pow(s,6.)*.10+pow(s,48.)*.28+pow(s,420.)*.9);
 float r=acos(clamp(v.y,0.,1.))/1.5708;vec4 n=textureLod(uCel,.5+.5*normalize(v.xz+1e-5)*r,0.);c=c*n.a+n.rgb;c+=uSunC*pow(s,5200.)*7.*n.a;
 // cel tapat: un sostre baix de núvols grisos que corre a poc a poc
 if(uTe.x>0.){vec2 q=v.xz/(y+.22);float a=textureLod(uN,q*.045+uT*.0016,0.).r,b=textureLod(uN,q*.11+vec2(uT*.0031,a*.12),0.).g,e=a*.62+b*.38;vec3 g=mix(vec3(.30,.335,.37),vec3(.68,.72,.75),smoothstep(.30,.68,e));g=mix(g,vec3(.60,.65,.68),exp(-y*5.))*(1.-.24*uTe.y);c=mix(c,g,smoothstep(0.,.75,uTe.x*1.35-.6*(1.-e)*(1.-uTe.x)));}
 // bosc llunyà: una boscúria fosca al darrere i, al davant, la panoràmica d'arbres
 float a=atan(v.z,v.x);if(a<0.)a+=6.28318;float n1=textureLod(uN,vec2(a*3.8,v.y*3.),0.).a,n2=textureLod(uN,vec2(a*11.,v.y*16.),0.).a;vec3 b=mix(vec3(.080,.108,.078),vec3(.150,.190,.135),n1*.6+n2*.4);b=mix(b,vec3(.20,.232,.222),uTe.x*.6+uTe.y*.25);b=mix(b,vec3(.36,.40,.45),uEs.z*.75);c=mix(c,b,smoothstep(.02,-.02,v.y-.030-.045*n1-.018*n2));
 float k=min(floor(a/.785398),7.),e=a-(k+.5)*.785398;vec2 p=vec2(tan(e)/.414214*.5+.5,(v.y/(length(v.xz)*cos(e))+.16)/.42);p.x=clamp(p.x,.0007,.9993);if(p.y<1.){vec4 w=textureLod(uFons,vec2((k+p.x)*.125,max(p.y,.004)),0.);w=min(w,vec4(8.));w.a=sqrt(min(w.a,1.));w.rgb=max((w.rgb-BOSC*.66*w.a)*2.1+BOSC*.12*w.a,0.);w.rgb=mix(w.rgb,mix(vec3(dot(w.rgb,vec3(.3,.59,.11)))*vec3(.62,.70,.66),vec3(.20,.232,.222)*w.a,.35+.35*uTe.y),uTe.x*.85);c=c*(1.-min(w.a,1.))+w.rgb;}
 // boira: es menja l'horitzó i deixa veure el cel més amunt
 if(uEs.w>0.)c=mix(c,BOIRA,clamp(uEs.w*62.,0.,1.)*exp(-max(v.y,0.)*mix(5.5,1.6,clamp(uEs.w*40.-.3,0.,1.))));
 gl_FragColor=vec4(c,1.);}`}));o.material.depthWrite=false;o.renderOrder=9;
 // els núvols es fan per franges perquè cap targeta gràfica es quedi encallada
 o.cou=async(r,pausa,arb)=>{const t=new THREE.WebGLRenderTarget(N,N,{type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false}),q=new FullScreenQuad(new THREE.ShaderMaterial({vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:NUV,uniforms:{uSun:U.uSun},depthTest:false,depthWrite:false}));const ac=r.autoClear;r.autoClear=false;t.scissorTest=true;for(let i=0;i<F;i++){t.scissor.set(0,i*N/F,N,N/F);r.setRenderTarget(t);q.render(r);r.setRenderTarget(null);if(pausa)await pausa()}r.autoClear=ac;t.scissorTest=false;q.material.dispose();q.dispose();cel.value=t.texture;fons.value=await arb.fons(r,sc,pausa)};o.nuvols=cel;o.fons=fons;
 // la panoràmica es torna a fer quan canvia l'estació
 o.refa=async(r,arb)=>{const t=await arb.fons(r,sc);fons.value?.rt?.dispose();fons.value=t};return o}
