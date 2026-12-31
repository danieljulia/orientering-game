// Música de la pantalla d'inici, feta amb codi: una polska tranquil·la en re menor, a tres temps, que es repeteix sense costures
const T=60/104,hz=m=>440*2**((m-69)/12);
// [nota, temps], vuit compassos cada part; 0 és silenci
const A=[[69,1],[74,.5],[76,.5],[77,1],[76,.5],[74,.5],[69,1],[69,1],[67,1],[72,.5],[74,.5],[76,1],[74,2],[0,1],[77,1],[79,.5],[77,.5],[74,1],[72,1],[69,.5],[72,.5],[77,1],[76,.5],[74,.5],[72,1],[76,1],[74,3]],
 B=[[81,1],[79,.5],[77,.5],[72,1],[79,1],[77,.5],[76,.5],[72,1],[77,1],[76,.5],[74,.5],[69,1],[72,2],[76,1],[74,1],[77,.5],[74,.5],[70,1],[72,1],[77,.5],[79,.5],[81,1],[79,.5],[77,.5],[76,1],[72,1],[74,3]],
 AC={Dm:[38,57,62,65],C:[36,55,60,64],Bb:[34,53,58,62],F:[41,57,60,65],Am:[33,57,60,64]},HA=['Dm','Dm','C','Dm','Bb','F','C','Dm'],HB=['F','C','Dm','Am','Bb','F','C','Dm'];
export function peca(S){const n=Math.round(32*3*T*S),L=new Float32Array(n),R=new Float32Array(n);
 const posa=(t,k,y,pan)=>{const i=(t*S+k|0)%n;L[i]+=y*(1-pan);R[i]+=y*(1+pan)};
 // corda pinçada (Karplus-Strong)
 const corda=(m,t,v,pan,dur=2.2)=>{const p=S/hz(m)-.5,N=p|0,fr=p-N,b=new Float32Array(N+1);let l=0;for(let i=0;i<=N;i++){l+=((Math.random()*2-1)-l)*.45;b[i]=l}const K=dur*S|0,d=.996;let j=0,a=0;for(let k=0;k<K;k++){const x=b[j],q=(j+1)%(N+1),y=x*fr+b[q]*(1-fr);b[j]=(y*.5+a*.5)*d;a=y;j=q;posa(t,k,y*v*Math.min(1,(K-k)/2000),pan)}};
 // flauta suau
 const flauta=(m,t,d,v)=>{const w=6.28318*hz(m)/S,K=(d*T+.12)*S|0,at=.06*S,fi=.16*S;let p=0,h=0;for(let k=0;k<K;k++){const s=k/S;p+=w*(1+.0045*Math.sin(s*31)*Math.min(1,s*2.2));h+=((Math.random()*2-1)-h)*.2;posa(t,k,v*Math.min(1,k/at,(K-k)/fi)*(Math.sin(p)+.22*Math.sin(2*p)+.07*Math.sin(3*p)+h*.05),.12)}};
 // coixí d'acords
 const coixi=(ac,t,v)=>{const K=(3*T+.5)*S|0,f=.5*S;for(const[i,m]of ac.slice(1).entries()){const w=6.28318*hz(m)/S;for(let k=0;k<K;k++)posa(t,k,v*Math.min(1,k/f,(K-k)/f)*(Math.sin(k*w)+.5*Math.sin(k*w*1.003)),(i-1)*.5)}};
 for(let c=0;c<32;c++){const s=c>>3,ac=AC[(s==2?HB:HA)[c%8]],t=c*3*T;corda(ac[0]+(ac[0]<36?12:0),t,.55,0,2.6);for(let i=0;i<6;i++)corda(ac[[1,2,3,2,3,2][i]],t+i*T/2,i==0?.3:.2+.05*Math.random(),i&1?.35:-.35,1.6);if(s)coixi(ac,t,.022)}
 for(let s=0;s<4;s++){let t=s*24*T;for(const[m,d]of s==2?B:A){if(m){if(s==0||s==3)corda(m,t,.42,.1,2.4);if(s)flauta(m,t,d,s==3?.10:.13)}t+=d*T}}
 let mx=0;for(let i=0;i<n;i++)mx=Math.max(mx,Math.abs(L[i]),Math.abs(R[i]));for(let i=0;i<n;i++){L[i]*=.8/mx;R[i]*=.8/mx}return[L,R]}
