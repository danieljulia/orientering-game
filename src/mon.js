// El món: relleu, vegetació, arbres i erols, tot determinat per la llavor i la posició
export const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let S=1;export const llavor=()=>S;
export const h2=(i,j,s)=>{let h=Math.imul(i,374761393)^Math.imul(j,668265263)^Math.imul(s+S*131,1274126177);h=Math.imul(h^h>>>13,1103515245);h^=h>>>16;h=Math.imul(h,0x5bd1e995);return((h^h>>>15)>>>0)/4294967296};
export function noise(x,y,s=0){const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);const a=h2(i,j,s),b=h2(i+1,j,s),c=h2(i,j+1,s),d=h2(i+1,j+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
export const CC=21,TC=14; // cel·la d'erols i cel·la d'arbres, en metres
export const macro=(x,z)=>30*(noise(x/190,z/190,1)-.5)+15*(noise(x/78+3.1,z/78,2)-.5)+5*(noise(x/31,z/31+7,3)-.5)+1.3*(noise(x/11,z/11,4)-.5);
// línia central dels corriols: on camiF val 0
export const camiF=(x,z)=>{const w=2.2*(noise(x/13,z/13,8)-.5);return noise((x+w)/70,(z+w)/70,9)-.5};
export const cami=(x,z)=>{const w=2.2*(noise(x/13,z/13,8)-.5);return 1-sm(.30,1.15,Math.abs(noise((x+w)/70,(z+w)/70,9)-.5)*56)};
let erols=new Map();
// bosc de bedolls: clapes que se sobreposen als altres ambients (de 0 a 1). I bosc vell, on hi ha més arbres grossos
export const bedollar=(x,z)=>sm(.575,.63,noise(x/92+5,z/92,61)*.84+noise(x/19,z/19,62)*.16),vell=(x,z)=>sm(.60,.72,noise(x/64,z/64+3,63));
// quin arbre hi toca: no fa servir l'atzar de la cel·la, i així tota la resta queda on era
const tria2=(t,ro,esP)=>{const i=Math.round(t.x*8),j=Math.round(t.z*8),b=bedollar(t.x,t.z),q=h2(i,j,151);if(h2(i,j,150)<b*(ro>.5?.6:.92)+.02){t.a=t.j?26+(q*2|0):23+(q*3|0);if(!t.j)t.R=.125*t.s;return t}
 if(!t.j&&q<.025+.17*vell(t.x,t.z)&&!evita.some(p=>Math.hypot(p[0]-t.x,p[1]-t.z)<5)){t.a=ro>.5?22:esP?21:20;t.s=.84+.32*h2(i,j,152);t.R=(ro>.5?.50:.37)*t.s}return t};
// ambients: avetosa, pineda, roureda i clariana (la suma dels tres primers és 1; la clariana hi va a sobre)
const BI=[0,0,0,0,0];export function bio(x,z){const u=noise(x/112,z/112,50)*.8+noise(x/21,z/21,53)*.2,v=noise(x/100+9,z/100,51)*.82+noise(x/19,z/19,54)*.18,ro=sm(.535,.60,u),pi=sm(.45,.53,v)*(1-ro);BI[0]=1-ro-pi;BI[1]=pi;BI[2]=ro;BI[3]=sm(.682,.725,noise(x/52,z/52,52)*.86+noise(x/11,z/11,55)*.14);BI[4]=sm(.655,.685,noise(x/88+3,z/88,58)*.9+noise(x/15,z/15,59)*.1);if(BI[4]>BI[3])BI[3]=BI[4];return BI}
// espècies: [on surt (avetosa, pineda, roureda, clariana), bolets per erol mín, extra, amplada de l'erol, mides per edat (cm), factor de pes, arran de tronc, agrupats]
export const SP=['rossinyol','rovello','pinetell','fredolic','camagroc','cep','llenega','trompeta','carlet','apagallums','camasec','moixerno','reig','llengua','phalloides','muscaria','pixaca','oliva','mataparent','metzinos'];
const DE={rossinyol:[[12,5,12,0],4,20,1,null,.15,.25,.38],cep:[[9,4,9,0],1,2,1.5,[4.5,7.5,11,15.5],.34,.7,.25],pinetell:[[1,20,0,1],3,8,1.4,[3,5.5,8.5,11.5],.16,.35,.2],reig:[[0,0,9,2],1,3,1.4,[5,8,12,16],.12,.2,.3],trompeta:[[0,0,13,0],12,20,.7,[2.2,3.4,5,6.8],.055,.3,.85],rovello:[[1,19,0,0],3,9,1.2,[3,5.5,8,11],.18,.35,.3],fredolic:[[4,16,0,0],9,20,1,[2.2,3.6,5,6.8],.10,0,.6],apagallums:[[.5,0,1,60],1,4,2.4,[6,13,19,25],.030,0,.1],muscaria:[[10,3,1,0],2,5,1.3,[5,9,13,18],.12,.55,.35],phalloides:[[1.5,0,11,0],1,3,1.1,[4,7,10,13],.12,.8,.3],
 camagroc:[[3,10,1,0],14,24,.8,[1.5,2.6,3.8,5],.05,.1,.85],llenega:[[0,12,0,0],3,8,1.3,[2.5,4.5,7,9.5],.16,.1,.3],llengua:[[5,4,8,0],3,9,1.3,[3,5.5,8.5,12],.16,.1,.4],carlet:[[0,0,9,0],3,8,1.5,[3.5,6,9,13],.17,.1,.3],camasec:[[0,0,0,45],14,22,1.3,[1.2,2.2,3.4,4.8],.05,0,.35],moixerno:[[0,0,.5,32],4,9,1.6,[2.5,4.5,7,10],.17,0,.4],pixaca:[[5,4,6,0],1,3,1.3,[3.5,6,8.5,11],.11,.35,.2],metzinos:[[9,0,4,0],2,5,1.3,[4,6.5,9.5,13],.15,.1,.3],mataparent:[[0,0,7,.3],1,2,1.4,[6,10,15,21],.30,.1,0],oliva:[[0,0,8,0],5,8,.7,[3,5.5,8.5,11],.09,.95,.9]};
export const MIDES=k=>DE[k][4]||[3,5,8,11];const FILERA={fredolic:1,muscaria:1,apagallums:1,carlet:1,camasec:1,moixerno:1};
export const SOL={cep:1,reig:1,phalloides:1,apagallums:1,pixaca:1,mataparent:1};export const TOX={muscaria:1,phalloides:1,mataparent:1,oliva:1,pixaca:1,metzinos:1};
// probabilitat d'erol i part d'erols tòxics
const NV={p:.70,tox:.22};
const llocW=k=>{const w=DE[k][0],c=BI[3];return(w[0]*BI[0]+w[1]*BI[1]+w[2]*BI[2])*(1-c)+w[3]*c};
function tria(i,j,x,z){bio(x,z);let u=h2(i,j,47),t=u<NV.tox;u=t?u/NV.tox:(u-NV.tox)/(1-NV.tox);if(t&&Object.keys(TOX).reduce((a,k)=>a+llocW(k),0)<1.2)t=false;const L=SP.filter(k=>!!TOX[k]==t);let W=L.reduce((a,k)=>a+llocW(k),0)*u;for(const k of L){W-=llocW(k);if(W<0)return k}return L[0]}
// a l'hivern la neu arrodoneix el terra, els llacs són gelats (s'hi camina per sobre) i camp() torna la neu en lloc de la molsa
let HIV=false;export function setHivern(v){HIV=v}
let evita=[];// punts on no hi pot anar cap bloc: les fites i la sortida
export function setLlavor(s,ll=[],ev=[]){S=s;evita=ev;llacs=ll.map(fesLlac);erols=new Map();arb=new Map();trets=new Map();LL=RIU=null}
// centre i radi de l'erol d'una cel·la (sense els bolets)
export function erolC(i,j){const k=i+','+j;let e=erols.get(k);if(e!==undefined)return e;const p=h2(i,j,40);if(p>NV.p)e=null;else{const x=(i+.18+.64*h2(i,j,41))*CC,z=(j+.18+.64*h2(i,j,42))*CC;const sp=tria(i,j,x,z),D=DE[sp],tr=h2(i,j,48)<D[6];e=cami(x,z)>.4||h2(i,j,60)<.62*BI[3]?null:{i,j,x,z,sp,n:p<.10?1+(h2(i,j,43)*3|0):D[1]+(h2(i,j,43)**1.4*(D[2]+1)|0),R:(.45+1.5*h2(i,j,44))*D[3],tr,b0:BI[2]>.5?2:BI[1]>.5?1:0,p:h2(i,j,45)*6.283}}erols.set(k,e);if(erols.size>9000)erols.delete(erols.keys().next().value);return e}
// --- llacs: un clot ple d'aigua fins a un nivell. Cada llac és [x, z, nivell] (els tria eines/llacs.mjs). Aquí es busca la vora, que és
// una corba de nivell, i es desa a quina distància en queda cada punt (negativa a dins), en una graella de mig metre
const LP=.5,LM=60,PV=7,LN=LM*2/LP+1;let llacs=[];export const LLACS=()=>llacs;
function fesLlac([cx,cz,niv]){const n=LN,H=new Float32Array(n*n),dins=new Uint8Array(n*n),d=new Float32Array(n*n),V=[],c=(n*n-1)/2,X=i=>i*LP-LM;for(let j=0;j<n;j++)for(let i=0;i<n;i++)H[j*n+i]=macro(cx+X(i),cz+X(j))-niv;
 const Q=[c];dins[c]=1;while(Q.length){const k=Q.pop(),i=k%n,j=k/n|0;if(i<1||j<1||i>n-2||j>n-2)continue;for(const q of[k-1,k+1,k-n,k+n]){if(dins[q])continue;if(H[q]<0){dins[q]=1;Q.push(q)}else{const t=H[k]/(H[k]-H[q]);V.push([X(i)+(X(q%n)-X(i))*t,X(j)+(X(q/n|0)-X(j))*t])}}}
 // la distància només cal a prop de la riba: més enllà de PV metres ja no canvia res
 d.fill(PV*PV);const w=PV/LP;let r=0;for(const[a,b]of V){r=Math.max(r,Math.abs(a),Math.abs(b));const u=(a+LM)/LP,v=(b+LM)/LP;for(let j=Math.max(0,Math.ceil(v-w));j<=Math.min(n-1,v+w);j++)for(let i=Math.max(0,Math.ceil(u-w));i<=Math.min(n-1,u+w);i++){const q=((i-u)**2+(j-v)**2)*LP*LP,k=j*n+i;if(q<d[k])d[k]=q}}
 for(let k=0;k<n*n;k++)d[k]=Math.sqrt(d[k])*(dins[k]?-1:1);return{x:cx,z:cz,niv,d,r:Math.min(LM-1,Math.ceil(r+PV)),area:dins.reduce((a,b)=>a+b,0)*LP*LP}}
export const llacA=(x,z)=>llacs.find(l=>Math.abs(x-l.x)<l.r&&Math.abs(z-l.z)<l.r);
export function vora(x,z,l=llacA(x,z)){if(!l)return 99;const u=(x-l.x+LM)/LP,v=(z-l.z+LM)/LP,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=j*LN+i,d=l.d;return(d[k]*(1-a)+d[k+1]*a)*(1-b)+(d[k+LN]*(1-a)+d[k+LN+1]*a)*b}
// quanta aigua hi ha en un punt, en metres
export function fondaria(x,z){if(HIV)return 0;const l=llacA(x,z);if(l&&vora(x,z,l)<0)return Math.max(0,l.niv-alt(x,z));if(riuA(x,z)>=0||alPont(x,z))return 0;const n=RN;return Math.max(0,n-camp(x,z)[0])}
const O=[0,0,0,0];
// alçada, molsa, nabiueres, herba
export function camp(x,z,fi=true){const c=cami(x,z),va=vora(x,z),pla=va<3?.15+.85*sm(.1,2.6,va):1;let m=0;const reg=noise(x/27,z/27,5),i0=Math.floor(x/1.9),j0=Math.floor(z/1.9);
 for(let j=j0-1;j<=j0+1;j++)for(let i=i0-1;i<=i0+1;i++){const p=h2(i,j,10);if(p>.22+.62*reg)continue;const R=.50+1.05*h2(i,j,11)**1.6,dx=x-(i+h2(i,j,12))*1.9,dz=z-(j+h2(i,j,13))*1.9,q=(dx*dx+dz*dz)/(R*R);if(q<1){const b=(.16+.36*h2(i,j,14))*R*(1-q)*(1-q*.55);m=b>m?b+m*.25:m+b*.25}}
 const[,bp,br,bc,bh]=bio(x,z),be=bedollar(x,z);m*=(1-.75*bc)*(1-.6*br);const mo=m*(1-.9*c);let h=macro(x,z)+mo*pla;if(fi){const i1=Math.floor(x/.55),j1=Math.floor(z/.55);let q0=0;for(let j=j1-1;j<=j1+1;j++)for(let i=i1-1;i<=i1+1;i++){const R=.24+.30*h2(i,j,15),dx=x-(i+h2(i,j,16))*.55,dz=z-(j+h2(i,j,17))*.55,q=(dx*dx+dz*dz)/(R*R);if(q<1){const b=(.05+.11*h2(i,j,18))*(1-q)*(1-q);q0=b>q0?b:q0}}h+=q0*(HIV?.35:1)*(1-.85*c)*pla}
 h-=.10*c;const n1=noise(x/8.5,z/8.5,6),n2=noise(x/2.1,z/2.1,7);
 const mol=sm(.24,.50,n1*.75+n2*.30+m*.9)*(1-c)*(1-.80*br)*(1-.8*bc)*(1-.30*bp);let b=sm(.47,.64,noise(x/15,z/15,20)*.62+noise(x/4.3,z/4.3,21)*.42)*(1-c)*(1-sm(.10,.30,m)*.85)*(1-.92*br)*(1-bc);let g=sm(.60,.74,noise(x/12,z/12,22)*.7+noise(x/2.6,z/2.6,23)*.33)*(1-c*.7);g=Math.max(g*(1-.8*br),bc*(.70+.30*n2)*(1-c*.8))+bh*.6*(1-c);g=Math.max(g,be*(.26+.45*n2)*(1-c*.9)*(1-.6*m));
 const e=erolC(Math.floor(x/CC),Math.floor(z/CC));if(e){const k=sm(e.R*1.25+.5,e.R*1.25+2.0,Math.hypot(x-e.x,z-e.z)),u=x/CC-Math.floor(x/CC),v=z/CC-Math.floor(z/CC),vo=Math.min(u,1-u,v,1-v)*CC,q=Math.max(k,sm(1.6,.1,vo)),t=.15+.5*bc;b*=q;g*=t+(1-t)*q}
 if(va<0)h-=.07*sm(0,.5,-va)+.95*sm(.3,5.5,-va);O[0]=h;O[1]=mol;O[2]=b;const fu=br*(1-bc);O[3]=fu>.03&&g<.45?-fu*(1-g):g;
 // a la vora: fang (molsa negativa), sense nabius, i clapes de joncs que surten de l'aigua
 if(va<3){const s=sm(-.1,1.5,va);O[1]=mol*s-(1-s);O[2]*=sm(.2,1.8,va);const j=1.07*sm(.50,.62,noise(x/6,z/6,90))*sm(-1.4,-.6,va)*sm(2.4,.8,va);O[3]=Math.max(O[3]*sm(-.2,.9,va)-.2*(1-s),j>.2?j:-1)}
 // rierol: llit, ribes i una mica de fang. Si el terreny del costat és més baix que l'aigua, la riba puja just per aguantar-la
 const re=riuA(x,z);if(re<3){const L=RN;if(re<0)O[0]=L-.36*sm(0,.7,-re);else{const f=L+.02+re*.55;O[0]=Math.max(h>f?f+(h-f)*sm(.8,3,re):h,L+.07*sm(0,.2,re)-2.5*sm(.35,1.8,re))}const s=sm(-.05,.8,re);O[1]=O[1]*s-.7*(1-s);O[2]*=sm(.2,1.5,re);O[3]=re<0?-.3:Math.max(O[3]*sm(0,1,re),.55*sm(.05,.35,re)*sm(1.9,.7,re)*n2)}
 if(HIV){O[1]=1-c;O[2]*=.6;if(re<0)O[0]=RN-.04;if(va<0)O[0]=Math.max(O[0],llacA(x,z).niv-.04)}
 return O}
// on es toca de peus: a l'hivern, al damunt del gel
export const alt=(x,z)=>{const h=camp(x,z)[0];return Math.max(pont(x,z),HIV&&(vora(x,z)<0||riuA(x,z)<0)?h+.04:h)};
// --- referències del terreny: roques grosses, barraques de pedra seca i murs, també fets només de la llavor
let trets=new Map();const deT=(k,f)=>{let v=trets.get(k);if(v===undefined){v=f();trets.set(k,v)}return v};
export const CR=62,CB=190,CM=135,CG=46;
export const roca=(i,j)=>deT('r'+i+','+j,()=>{if(h2(i,j,70)>.52)return null;const x=(i+.12+.76*h2(i,j,71))*CR,z=(j+.12+.76*h2(i,j,72))*CR;if(cami(x,z)>.01)return null;return{x,z,s:2.1+1.3*h2(i,j,73),rot:h2(i,j,74)*6.283,a:h2(i,j,75)*3|0}});
export const barraca=(i,j)=>deT('b'+i+','+j,()=>{if(h2(i,j,80)>.85)return null;for(let k=0;k<12;k++){const x=(i+.15+.7*h2(i,j,81+k*2))*CB,z=(j+.15+.7*h2(i,j,82+k*2))*CB;if(cami(x,z)>.01||Math.hypot(macro(x+3,z)-macro(x-3,z),macro(x,z+3)-macro(x,z-3))>1.3||roques(x,z,7).length)continue;return{x,z,rot:h2(i,j,79)*6.283}}return null});
// un mur és una filera de punts cada metre: [x, z, angle]
export const mur=(i,j)=>deT('m'+i+','+j,()=>{if(h2(i,j,110)>.62)return null;let x=(i+.3+.4*h2(i,j,111))*CM,z=(j+.3+.4*h2(i,j,112))*CM,a=h2(i,j,113)*6.283,g=(h2(i,j,114)-.5)*.03;const n=34+h2(i,j,115)*50|0,P=[];x-=Math.cos(a)*n/2;z-=Math.sin(a)*n/2;for(let k=0;k<n;k++){a+=g+(h2(i*97+k,j,116)-.5)*.07;x+=Math.cos(a);z+=Math.sin(a);if(cami(x,z)>.02||roques(x,z,4).length)continue;P.push([x,z,a])}return P.length>20?P:null});
const prop=(f,c,x,z,m)=>{const L=[];for(let j=Math.floor((z-m)/c);j<=Math.floor((z+m)/c);j++)for(let i=Math.floor((x-m)/c);i<=Math.floor((x+m)/c);i++){const t=f(i,j);t&&L.push(t)}return L};
export const roques=(x,z,m)=>prop(roca,CR,x,z,m).filter(t=>Math.hypot(t.x-x,t.z-z)<m),barraques=(x,z,m)=>prop(barraca,CB,x,z,m).filter(t=>Math.hypot(t.x-x,t.z-z)<m),murs=(x,z,m)=>prop(mur,CM,x,z,m+45);
export function distMur(x,z){let d=1e9;for(const P of murs(x,z,4))for(const[a,b]of P){const q=Math.hypot(a-x,b-z);if(q<d)d=q}return d}
// blocs erràtics: roques molt grosses i deformades, plenes de molsa, com les que va deixar el gel als boscos de Suècia. Una de grossa i,
// sovint, unes quantes de més petites al voltant. s: mig ample en metres; a: quina de les formes
export const grup=(i,j)=>deT('g'+i+','+j,()=>{if(h2(i,j,130)>.46)return null;const x=(i+.14+.72*h2(i,j,131))*CG,z=(j+.14+.72*h2(i,j,132))*CG,s=1.9+2.5*h2(i,j,133)**1.5,L=[];if(bio(x,z)[3]>.5&&h2(i,j,134)<.6)return null;
 const cap=(x,z,s)=>{const R=s*1.45;if(vora(x,z)<R+.8||evita.some(p=>Math.hypot(p[0]-x,p[1]-z)<R+3.5)||distMur(x,z)<R+1||roques(x,z,R+5).length||barraques(x,z,R+5).length)return false;for(let k=0;k<10;k++)if(cami(x+Math.cos(k*.628)*(R+.5),z+Math.sin(k*.628)*(R+.5))>.02)return false;return cami(x,z)<.01};
 for(let k=0,n=1+(h2(i,j,135)*5.5|0);k<n;k++){const q=k?s*(.28+.34*h2(i*31+k,j,136)):s,w=k*2.4+h2(i,j,137)*6.283,d=k?s*1.35+q*1.3+2.6*h2(i*31+k,j,138):0,a=x+Math.cos(w)*d,b=z+Math.sin(w)*d;if(!cap(a,b,q)){if(!k)return null;continue}
  if(L.some(t=>Math.hypot(t.x-a,t.z-b)<(t.s+q)*1.05))continue;let y=1e9;for(let e=0;e<6;e++)y=Math.min(y,macro(a+Math.cos(e*1.047)*q*.8,b+Math.sin(e*1.047)*q*.8));L.push({x:a,z:b,s:q,y:Math.min(y+.12,macro(a,b))-q*.16,rot:h2(i*31+k,j,139)*6.283,a:h2(i*31+k,j,140)*4|0,to:.85+.3*h2(i*31+k,j,141)})}return L});
export const blocs=(x,z,m)=>prop(grup,CG,x,z,m+14).flat().filter(t=>Math.hypot(t.x-x,t.z-z)<m+t.s);
// --- llocs per recordar: un rierol amb un pont, una cabana, un mirador i un arbre enorme caigut. N'hi ha com a molt un de cada a cada mapa, i surten
// de la llavor. No fan servir l'atzar de les cel·les d'arbres: el bosc queda igual que era, i només s'hi treu el que hi faria nosa
let LL=null,RIU=null;const LM0=320,AMR=.9;export const LLOCS=()=>{if(!LL){LL=[];RIU=null;if(evita.length)fesLlocs()}return LL},RIERA=()=>(LLOCS(),RIU);
export const MIR={h:5,m:1.5,esc:6.2},PONT={l:2.6,a:.95},CAB={x:2.5,z:2},GEG={l:21,r:.85};
// angle i distància del corriol més proper (fins a 36 m)
const aCami=(x,z)=>{const s=Math.sign(camiF(x,z));for(let r=3;r<=36;r+=3)for(let k=0;k<20;k++){const a=k*.31416;if(Math.sign(camiF(x+Math.cos(a)*r,z+Math.sin(a)*r))!=s)return[r,a]}return[99,0]};
const pend=(x,z,d)=>Math.hypot(macro(x+d,z)-macro(x-d,z),macro(x,z+d)-macro(x,z-d))/(2*d);
// R: radi que ocupa. lluny: metres fins a la fita més propera
const net=(x,z,R,lluny=16)=>{if(vora(x,z)<Math.min(6.5,R+1)||evita.some(p=>Math.hypot(p[0]-x,p[1]-z)<R+lluny)||RIU&&riuA(x,z)<R+1||roques(x,z,R+4.5).length||barraques(x,z,R+6).length||blocs(x,z,R+2).length||distMur(x,z)<Math.min(4,R+1))return false;for(let r=0;r<=R;r+=1.2)for(let k=0;k<12;k++)if(cami(x+Math.cos(k*.5236)*r,z+Math.sin(k*.5236)*r)>.02)return false;return true};
function fesLlocs(){RIU=fesRiu();const tria=(s,n,f)=>{const C=[];for(let k=0;k<n;k++){const x=(h2(k,s,200)*2-1)*(LM0-34),z=(h2(k,s,201)*2-1)*(LM0-34),v=f(x,z,k);if(v)C.push([v.v,x,z,v])}C.sort((a,b)=>b[0]-a[0]);return C},lluny=(x,z,d)=>!LL.some(o=>Math.hypot(o.x-x,o.z-z)<d);
 if(RIU&&RIU.pont)LL.push(RIU.pont);
 // mirador: en un lloc alt, a la vora d'un corriol
 for(const[,x,z,v]of tria(1,420,(x,z)=>{const p=pend(x,z,3);if(p>.22)return;let m=0;for(let k=0;k<8;k++)m+=macro(x+45*Math.cos(k*.785),z+45*Math.sin(k*.785))/8;return{v:macro(x,z)-m-p*6}})){const[d,a]=aCami(x,z);if(d<9||d>34||!net(x,z,4)||!net(x+Math.cos(a)*6,z+Math.sin(a)*6,1.5))continue;LL.push({tipus:'mirador',x,z,rot:a,y:macro(x,z)-.1});break}
 // cabana: en un pla, amb la porta cap al corriol
 for(const[,x,z]of tria(2,420,(x,z)=>{const p=pend(x,z,3);return p<.15&&{v:-p*5+h2(x|0,z|0,202)}})){const[d,a]=aCami(x,z);if(d<9||d>27||!lluny(x,z,130)||!net(x,z,4.5))continue;LL.push({tipus:'cabana',x,z,rot:a-Math.PI/2,y:macro(x,z)});break}
 // l'arbre: cal un tros de terreny sense gaires bonys tot al llarg
 for(const[,x,z,v]of tria(3,520,(x,z,k)=>{const a=h2(k,3,203)*6.283,c=Math.cos(a),s=Math.sin(a),L=GEG.l/2,y0=macro(x-c*L,z-s*L),y1=macro(x+c*L,z+s*L);if(Math.abs(y1-y0)>4)return;let e=0;for(let u=-1;u<=1;u+=.25)e=Math.max(e,Math.abs(macro(x+c*L*u,z+s*L*u)-(y0+(y1-y0)*(u+1)/2)));return e<.55&&{v:-e+h2(k,3,204)*.6,a,p:(y1-y0)/GEG.l,y:(y0+y1)/2}})){const[d]=aCami(x,z);if(d<6||d>27||!lluny(x,z,110))continue;let be=true;for(let u=-1;u<=1&&be;u+=.2)be=net(x+Math.cos(v.a)*GEG.l/2*u,z+Math.sin(v.a)*GEG.l/2*u,u<-.9?2.6:1.6,12)&&bio(x,z)[3]<.4;if(!be)continue;LL.push({tipus:'arbre',x,z,rot:v.a,p:v.p,y:v.y});break}}
// Rierol: baixa fins a un llac. Es busca, des del llac cap amunt, per on costa menys de fer baixar l'aigua (Dijkstra), i es tria el naixement que fa
// el recorregut més llarg sense haver de cavar gaire i que travessa un corriol: allà hi va el pont
function fesRiu(){const P=4,n=87,m=n>>1;let mi=null;for(const l of llacs){const N=n*n,X=k=>l.x+(k%n-m)*P,Z=k=>l.z+((k/n|0)-m)*P,H=new Float32Array(N),F=new Int8Array(N),C=new Float32Array(N),T=new Uint8Array(N);
  for(let k=0;k<N;k++){const x=X(k),z=Z(k);H[k]=macro(x,z);F[k]=camiF(x,z)>0?1:-1;C[k]=cami(x,z);if(Math.abs(x)>LM0-8||Math.abs(z)>LM0-8||evita.some(p=>Math.hypot(p[0]-x,p[1]-z)<9)||llacs.some(o=>o!==l&&vora(x,z,Math.abs(x-o.x)<o.r&&Math.abs(z-o.z)<o.r?o:null)<4))T[k]=1}
  const tapa=(x,z,r)=>{for(let j=Math.floor((z-l.z-r)/P);j<=(z-l.z+r)/P+1;j++)for(let i=Math.floor((x-l.x-r)/P);i<=(x-l.x+r)/P+1;i++){if(i<-m||j<-m||i>m||j>m)continue;const k=(j+m)*n+i+m;if(Math.hypot(X(k)-x,Z(k)-z)<r)T[k]=1}},R=m*P*1.45;
  for(const t of roques(l.x,l.z,R))tapa(t.x,t.z,t.s*1.2+3);for(const t of blocs(l.x,l.z,R))tapa(t.x,t.z,t.s*1.3+3);for(const t of barraques(l.x,l.z,R))tapa(t.x,t.z,6.5);for(const W of murs(l.x,l.z,R))for(const[a,b]of W)tapa(a,b,3.6);
  const D=new Float32Array(N).fill(1e9),S=new Int32Array(N).fill(-1),fet=new Uint8Array(N),Q=[];for(let k=0;k<N;k++)if(!T[k]&&Math.abs(X(k)-l.x)<l.r&&Math.abs(Z(k)-l.z)<l.r&&vora(X(k),Z(k),l)<-1){D[k]=0;Q.push([0,k])}
  // cua amb prioritat, en un munt
  const puja=e=>{let i=Q.length;Q.push(e);while(i){const p=i-1>>1;if(Q[p][0]<=e[0])break;Q[i]=Q[p];i=p}Q[i]=e},treu=()=>{const a=Q[0],u=Q.pop(),L=Q.length;if(L){let i=0;for(;;){let c=2*i+1;if(c>=L)break;if(c+1<L&&Q[c+1][0]<Q[c][0])c++;if(Q[c][0]>=u[0])break;Q[i]=Q[c];i=c}Q[i]=u}return a};
  while(Q.length){const[d,k]=treu();if(fet[k])continue;fet[k]=1;const i=k%n,j=k/n|0;if(i<1||j<1||i>n-2||j>n-2)continue;for(const[q,w]of[[1,1],[-1,1],[n,1],[-n,1],[n+1,1.41],[n-1,1.41],[1-n,1.41],[-n-1,1.41]]){const o=k+q;if(T[o]||fet[o])continue;const e=d+P*w*(1+5*C[o])+30*Math.max(0,H[k]-H[o]);if(e<D[o]){D[o]=e;S[o]=k;puja([e,o])}}}
  for(let k=0;k<N;k++){if(D[k]>=1e9||H[k]-l.niv<2.5||C[k]>0)continue;const V=[k];for(let q=k;S[q]>=0;)V.push(q=S[q]);if(V.length<15||V.length>52)continue;let mn=1e9,cava=0,cr=0;for(let i=0;i<V.length;i++){const h=H[V[i]];mn=Math.min(mn,h);cava=Math.max(cava,h-mn);if(i&&F[V[i]]!=F[V[i-1]])cr++}if(cava>1.1)continue;const v=Math.min(V.length,42)/42+(cr==1?1.2:cr==2?.8:0)-cava*.5;if(!mi||v>mi.v)mi={v,l,V:V.map(q=>[X(q),Z(q)])}}}
 if(!mi)return null;let V=mi.V;const{l}=mi;for(let q=0;q<3;q++){const W=[V[0]];for(let i=0;i<V.length-1;i++){const[a,b]=V[i],[c,d]=V[i+1];W.push([a*.75+c*.25,b*.75+d*.25],[a*.25+c*.75,b*.25+d*.75])}W.push(V[V.length-1]);V=W}
 V=V.map(([x,z])=>[x+3*(noise(x/9,z/9,205)-.5),z+3*(noise(x/9,z/9,206)-.5)]);
 // un punt cada metre: [x, z, nivell de l'aigua, mitja amplada]. El nivell no puja mai
 const E=[];let r=0;for(let i=1;i<V.length;i++){const[a,b]=V[i-1],[c,d]=V[i],L=Math.hypot(c-a,d-b);while(r<L){E.push([a+(c-a)*r/L,b+(d-b)*r/L]);r++}r-=L}
 let fi=E.findIndex(p=>vora(p[0],p[1],Math.abs(p[0]-l.x)<l.r&&Math.abs(p[1]-l.z)<l.r?l:null)<-.6);if(fi>0)E.length=fi+1;let y=1e9;const Y=E.map(([x,z])=>y=Math.min(y,macro(x,z)-.24)),A=E.map((p,i)=>{let s=0,c=0;for(let k=-4;k<=4;k++){s+=Y[clamp(i+k,0,Y.length-1)];c++}return[p[0],p[1],Math.max(s/c,l.niv),AMR*sm(-3,16,i)]});A[A.length-1][2]=l.niv;
 let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const[x,z]of A){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}x0-=6;z0-=6;const p=.5,nx=Math.ceil((x1+6-x0)/p)+1,nz=Math.ceil((z1+6-z0)/p)+1,d=new Float32Array(nx*nz).fill(9),h=new Float32Array(nx*nz);
 for(let s=0;s<A.length-1;s++){const[ax,az,ay,aw]=A[s],[bx,bz,by,bw]=A[s+1],ex=bx-ax,ez=bz-az,q=ex*ex+ez*ez||1;for(let j=Math.max(0,(Math.min(az,bz)-5-z0)/p|0);j<=Math.min(nz-1,(Math.max(az,bz)+5-z0)/p);j++)for(let i=Math.max(0,(Math.min(ax,bx)-5-x0)/p|0);i<=Math.min(nx-1,(Math.max(ax,bx)+5-x0)/p);i++){const X=x0+i*p,Z=z0+j*p,t=clamp(((X-ax)*ex+(Z-az)*ez)/q),e=Math.hypot(X-ax-ex*t,Z-az-ez*t)-aw-(bw-aw)*t,k=j*nx+i;if(e<d[k]){d[k]=e;h[k]=ay+(by-ay)*t}}}
 const Ri={P:A,l,x0,z0,nx,nz,p,d,h,pont:null};
 // pont: on el travessa el corriol. Segueix el corriol, si no hi va massa de gairell
 for(let i=12;i<A.length-6;i++){if(Math.sign(camiF(A[i][0],A[i][1]))==Math.sign(camiF(A[i-1][0],A[i-1][1])))continue;const[x,z,L]=A[i],tx=A[i+3][0]-A[i-3][0],tz=A[i+3][1]-A[i-3][1],tl=Math.hypot(tx,tz),gx=camiF(x+.5,z)-camiF(x-.5,z),gz=camiF(x,z+.5)-camiF(x,z-.5),gl=Math.hypot(gx,gz)||1;let ux=-gz/gl,uz=gx/gl;if(Math.abs(ux*tz-uz*tx)/tl<.72){ux=-tz/tl;uz=tx/tl}const ya=Math.max(macro(x-ux*PONT.l,z-uz*PONT.l)-.06,L+.36),yb=Math.max(macro(x+ux*PONT.l,z+uz*PONT.l)-.06,L+.36);Ri.pont={tipus:'pont',x,z,rot:Math.atan2(uz,ux),y:(ya+yb)/2,p:(yb-ya)/(2*PONT.l)};break}
 return Ri}
// distància a la vora del rierol (negativa a dins) i, a RN, el nivell de l'aigua
let RN=0;export const nivRiu=()=>RN;export function riuA(x,z){if(!LL)LLOCS();const r=RIU;if(!r)return 9;const u=(x-r.x0)/r.p,v=(z-r.z0)/r.p;if(u<0||v<0||u>=r.nx-1||v>=r.nz-1)return 9;const i=u|0,j=v|0,k=j*r.nx+i,d=r.d,h=r.h,a=u-i,b=v-j,A=d[k],B=d[k+1],C=d[k+r.nx],D=d[k+r.nx+1];if(A>4||B>4||C>4||D>4)return 9;RN=(h[k]*(1-a)+h[k+1]*a)*(1-b)+(h[k+r.nx]*(1-a)+h[k+r.nx+1]*a)*b;return(A*(1-a)+B*a)*(1-b)+(C*(1-a)+D*a)*b}
const dins=(o,x,z)=>{const c=Math.cos(o.rot),s=Math.sin(o.rot),X=x-o.x,Z=z-o.z;return[c*X+s*Z,c*Z-s*X]};export const local=dins,enMon=(o,u,v)=>{const c=Math.cos(o.rot),s=Math.sin(o.rot);return[o.x+c*u-s*v,o.z+s*u+c*v]};
// el terra de fusta del pont
const pont=(x,z)=>{const o=RIERA()?.pont;if(!o||Math.abs(x-o.x)>3||Math.abs(z-o.z)>3)return-1e9;const[u,v]=dins(o,x,z);return Math.abs(u)<PONT.l&&Math.abs(v)<PONT.a?o.y+o.p*u:-1e9};export const alPont=(x,z)=>pont(x,z)>-1e8;
// mirador: a quina alçada hi ha fusta sota els peus (y: on són ara), o null. Torna també els límits de la barana
export function mirador(x,z,y){const o=LLOCS().find(o=>o.tipus=='mirador');if(!o||Math.abs(x-o.x)>9||Math.abs(z-o.z)>9)return null;const[u,v]=dins(o,x,z),m=MIR.m;if(Math.abs(u)<=m+.05&&Math.abs(v)<=m+.05)return y>o.y+MIR.h-.7?{o,u,v,y:o.y+MIR.h,dalt:true}:null;const t=(u-m)/MIR.esc;if(t>0&&t<1&&Math.abs(v)<.62){const h=o.y+MIR.h*(1-t);if(y>h-.7)return{o,u,v,y:h,dalt:false}}return null}
// per esquivar-los (rivals virtuals): rodones [x, z, radi]
export const rodones=o=>o.tipus=='cabana'?[[o.x,o.z,3.5]]:o.tipus=='mirador'?[[o.x,o.z,2.4],...[2.3,3.6,4.9,6.2].map(u=>[...enMon(o,u,0),1])]:o.tipus=='arbre'?Array.from({length:17},(_,i)=>[...enMon(o,-GEG.l/2-.3+i*1.15,0),i<2?2:1.25]):[];
// què treu d'una cel·la: diu si un punt, amb el marge d, toca algun dels llocs
const tocaLloc=(x,z,d)=>{if(riuA(x,z)<d*.6+.25)return true;for(const o of LLOCS()){if(Math.abs(x-o.x)>18||Math.abs(z-o.z)>18)continue;const[u,v]=dins(o,x,z);if(o.tipus=='pont'){if(Math.abs(u)<4&&Math.abs(v)<1.6+d)return true}else if(o.tipus=='cabana'){if(Math.abs(u)<CAB.x+1.2+d&&v>-CAB.z-1.2-d&&v<CAB.z+3+d)return true}else if(o.tipus=='mirador'){if(Math.hypot(u,v)<2.8+d||u>0&&u<MIR.m+MIR.esc+1.5&&Math.abs(v)<1.3+d)return true}else if(u>-GEG.l/2-1.6-d&&u<GEG.l/2+d&&Math.abs(v)<(u<-GEG.l/2+1.5?2.4:1.3)+d)return true}return false};
// arbres, roques, troncs i falgueres d'una cel·la
let arb=new Map();
export function cella(i,j){const k=i+','+j;let t=arb.get(k);if(t)return t;const r=rng(i*7349+j*9151+S*77),A=[],Q=[],F=[],T=[];const xx=i*TC,zz=j*TC,mx=xx+TC/2,mz=zz+TC/2,LR=roques(mx,mz,18),LB=barraques(mx,mz,18),LG=blocs(mx,mz,18),LM=murs(mx,mz,14).flat().filter(p=>Math.hypot(p[0]-mx,p[1]-mz)<16),lliure=(x,z,d)=>vora(x,z)>d*.5+.2&&!LR.some(t=>Math.hypot(t.x-x,t.z-z)<t.s*1.25+d)&&!LB.some(t=>Math.hypot(t.x-x,t.z-z)<3.2+d)&&!LG.some(t=>Math.hypot(t.x-x,t.z-z)<t.s*1.3+d*.8)&&!LM.some(p=>Math.hypot(p[0]-x,p[1]-z)<.5+d);const lluny=(x,z,d)=>{if(!lliure(x,z,d))return false;const e=erolC(Math.floor(x/CC),Math.floor(z/CC));return!e||Math.hypot(x-e.x,z-e.z)>d+(e.tr?.9:0)};
 const B0=bio(xx+TC/2,zz+TC/2),RO=B0[2],CL=B0[3],N=4;for(let a=0;a<N;a++)for(let b=0;b<N;b++){const x=xx+(a+.12+.76*r())*TC/N,z=zz+(b+.12+.76*r())*TC/N,p=r(),u=r(),v=r(),w=r(),q=r(),l=r();const B=bio(x,z),ro=B[2],cl=B[3];if(cl>.35||p>(.40+.42*noise(x/24,z/24,31))*(1-.42*ro)||cami(x,z)>.10||!lluny(x,z,.7))continue;const esR=u<ro,esP=!esR&&u<ro+B[1]*.95+.02;const jove=v<(cl>.05?.45:.13);const s=jove?.75+.6*w:.74+.46*w;
   A.push(tria2({x,z,y:macroy(x,z),s,rot:q*6.283,to:.78+.44*l,lx:(u-.5)*.05,lz:(w-.5)*.05,a:jove?(esR?(l<.55?18+(q*2|0):13+(q*3|0)):l<.22?9:esP?16+(q*2|0):7+(q*2|0)):esR?10+(q*3|0):esP?4+(q*3|0):(q*4|0),R:jove?.05:(esR?.30:.17)*s,j:jove},esR?1:0,esP))}
 // sotabosc de la roureda: arbres joves i prims amb fulles a totes les alçades
 if(RO>.4&&CL<.35)for(let n=0;n<8;n++){const x=xx+r()*TC,z=zz+r()*TC,w=r(),q=r(),l=r();if(cami(x,z)>.10||!lluny(x,z,.6))continue;A.push(tria2({x,z,y:macroy(x,z),s:.62+.6*w,rot:q*6.283,to:.85+.35*l,lx:(q-.5)*.10,lz:(l-.5)*.10,a:13+(l*3|0),R:.05,j:2},1))}
 // el bosc de bedolls és més clar: s'hi treu bona part del sotabosc
 {let n=0;for(const t of A)if(!(t.j==2&&bedollar(t.x,t.z)>.3&&h2(Math.round(t.x*8),Math.round(t.z*8),153)<.7))A[n++]=t;A.length=n}
 // l'arbre que fa ombra a cada erol arran de tronc
 for(let ej=Math.floor(zz/CC);ej<=Math.floor((zz+TC-.01)/CC);ej++)for(let ei=Math.floor(xx/CC);ei<=Math.floor((xx+TC-.01)/CC);ei++){const e=erolC(ei,ej);if(!e||!e.tr||e.x<xx||e.x>=xx+TC||e.z<zz||e.z>=zz+TC||!lliure(e.x,e.z,.6))continue;const q=h2(ei,ej,49),s=.92+.3*h2(ei,ej,56);A.push(tria2({x:e.x,z:e.z,y:macroy(e.x,e.z),s,rot:q*6.283,to:1,lx:0,lz:0,a:e.b0==2?10+(q*3|0):e.b0==1?4+(q*3|0):(q*4|0),R:(e.b0==2?.30:.17)*s},e.b0==2?1:0,e.b0==1))}
 for(let n=0,m=r()*2.6|0;n<m;n++){const x=xx+r()*TC,z=zz+r()*TC,s=.35+.95*r()**2;if(cami(x,z)>.1||!lluny(x,z,1.5+s))continue;Q.push({x,z,y:alt(x,z)-s*.22,s,rot:r()*6.28,to:.8+.4*r(),a:r()*3|0,R:s*.80,p:.7+.45*r()})}
 // fusta morta: troncs caiguts (m 0-5), branques seques (6-7) i, de tant en tant, una soca o un tronc partit (8-9)
 for(let n=0,N0=CL<.4?2:1,N1=CL<.5?(RO>.5?4:2):0;n<N0+N1;n++){const gros=n<N0;if(r()>(gros?n?.30:.46+.2*RO:.6))continue;const x=xx+r()*TC,z=zz+r()*TC,a=r()*6.28,m=gros?r()*6|0:6+(r()*2|0),L=gros?[6,5,4,7,4.5,6][m]*(.65+.75*r()):1.3+r()*2.4,dx=Math.cos(a)*L/2,dz=Math.sin(a)*L/2;if(cami(x,z)<.1&&cami(x+dx,z+dz)<.15&&cami(x-dx,z-dz)<.15&&lluny(x,z,3)&&lluny(x+dx,z+dz,2.5)&&lluny(x-dx,z-dz,2.5)){const y0=macroy(x-dx,z-dz),y1=macroy(x+dx,z+dz);T.push({x,z,y:(y0+y1)/2+(gros?.10+L*.012:.10),L,a,inc:Math.atan2(y1-y0,L),r:gros?.15:.03,m,to:.8+.4*r()})}}
 if(CL<.4&&r()<.20){const x=xx+r()*TC,z=zz+r()*TC,dret=r()<.45;if(cami(x,z)<.05&&lluny(x,z,1.6))T.push({x,z,y:macroy(x,z)+.04,L:dret?1.8+2.2*r():.38+.35*r(),a:r()*6.28,inc:(r()-.5)*(dret?.22:.1),r:.2,m:dret?9:8,to:.8+.4*r()})}
 for(let n=0;n<7;n++){const x=xx+r()*TC,z=zz+r()*TC,s=.55+.6*r();const B=bio(x,z);if(noise(x/19,z/19,33)<.52-.05*B[2]||B[3]>.4||B[1]>.6||cami(x,z)>.2||!lluny(x,z,2.6))continue;F.push({x,z,y:alt(x,z)-.02,s,rot:r()*6.28,to:.75+.5*r()})}
 for(const t of LR)if(t.x>=xx&&t.x<xx+TC&&t.z>=zz&&t.z<zz+TC)Q.push({x:t.x,z:t.z,y:alt(t.x,t.z)-t.s*.20,s:t.s,rot:t.rot,to:1.05,a:t.a,R:t.s*.92,p:1});
 const queda=(L,d)=>{let n=0;for(const t of L)if(!d(t))L[n++]=t;L.length=n};if(LLOCS().length||RIU){queda(A,t=>tocaLloc(t.x,t.z,t.R+.25));queda(Q,t=>tocaLloc(t.x,t.z,t.s));queda(F,t=>tocaLloc(t.x,t.z,.4));queda(T,t=>{const a=t.m<8?t.L/2:0,c=Math.cos(t.a)*a,s=Math.sin(t.a)*a;for(let u=-1;u<=1;u+=.25)if(tocaLloc(t.x+c*u,t.z+s*u,.3))return true;return false})}
 t={A,Q,F,T};arb.set(k,t);if(arb.size>2600)arb.delete(arb.keys().next().value);return t}
const macroy=(x,z)=>macro(x,z)-.10;
export const EDAT=['Botó','Jove','Adult','Vell'];
// bolets d'un erol: grups, algunes parelles, mides i edats barrejades
export function bolets(e){if(e.b)return e.b;const r=rng(e.i*4337+e.j*8821+S*19),L=[],D=DE[e.sp],si=SP.indexOf(e.sp),M=D[4],sp0=e.sp,rot=FILERA[sp0]&&e.n>4&&h2(e.i,e.j,57)<.45;const no=()=>{let s=0;for(let i=0;i<4;i++)s+=r();return(s-2)};for(let t=0;t<e.n*8&&L.length<e.n;t++){const u=r(),ed=u<.25?0:u<.60?1:u<.90?2:3,d=M?M[ed]*(.80+.42*r()):[1.5+1.5*r(),3+2*r(),5+4*r()**1.2,9+3*r()][ed]*(e.n<4?1.1:1);let x,z;if(L.length&&r()<D[7]){const o=L[r()*L.length|0],a=r()*6.283,q=(o.d+d)*.0044+r()*.03;x=o.x+Math.cos(a)*q;z=o.z+Math.sin(a)*q}else if(e.tr){const a=r()*6.283,q=(e.b0==2?.52:.36)+(sp0=='trompeta'||sp0=='oliva'?.5:1.5)*r()*r()+.12*r()+d*.005;x=e.x+Math.cos(a)*q;z=e.z+Math.sin(a)*q}else if(rot){const a=e.p+L.length/e.n*6.283*(.75+.5*e.R%.5)+(r()-.5)*.35,q=e.R*1.15+(r()-.5)*.22;x=e.x+Math.cos(a)*q;z=e.z+Math.sin(a)*q}else{const v=no()*1.1,w=no()*.42;x=e.x+(Math.cos(e.p)*v-Math.sin(e.p)*w)*e.R;z=e.z+(Math.sin(e.p)*v+Math.cos(e.p)*w)*e.R}
  if(L.some(o=>Math.hypot(o.x-x,o.z-z)<(o.d+d)*(si?.0047:.0040)))continue;const y=alt(x,z),gx=(alt(x+.12,z)-alt(x-.12,z))/.24,gz=(alt(x,z+.12)-alt(x,z-.12))/.24;L.push({id:e.i+','+e.j+','+L.length,x,y:y+.004-(si?Math.min(d,8)*.0006:d*.0011),z,d,ed,sp:e.sp,v:si*24+ed*VAR+(r()*(si?3:VAR)|0),rot:r()*6.283,lx:clamp(-gx*.35,-.4,.4)+(r()-.5)*.35,lz:clamp(-gz*.35,-.4,.4)+(r()-.5)*.35,to:r(),g:Math.max(1,Math.round(D[5]*d**2.6*(.9+.2*r())))})}
 return e.b=L}
export const VAR=6;
