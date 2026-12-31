// Sons de topar amb un arbre, una roca o un altre corredor, fets amb codi: el cop i la queixa. Funcions pures: tornen les mostres d'un so
const soroll=()=>Math.random()*2-1,PI2=6.283185;
const pic=(d,v=1)=>{let m=0;for(const x of d)m=Math.max(m,Math.abs(x));for(let i=0;i<d.length;i++)d[i]*=v/(m||1);return d};
// cop: el cos, sord i greu, i la fusta que ressona (la roca és més seca i no ressona)
export function cop(S,mat){const n=S*.4|0,d=new Float32Array(n),fusta=mat=='tronc',cos=mat=='cos',a=.92+.16*Math.random();let p=0,l=0;
 for(let i=0;i<n;i++){const t=i/S,at=Math.min(1,t/.002);p+=PI2*(62+85*Math.exp(-t*38))*a/S;l+=(soroll()-l)*(.05+.35*Math.exp(-t*90));
  let y=Math.sin(p)*Math.exp(-t*17)+l*1.5*Math.exp(-t*34);if(fusta)for(const[f,v,q]of[[212,.8,24],[371,.75,34],[598,.5,48],[905,.3,70]])y+=v*Math.sin(PI2*f*a*t)*Math.exp(-t*q);else if(!cos)y+=l*1.4*Math.exp(-t*70);d[i]=y*at}
 return pic(d)}
// queixa: una veu feta amb formants. Cada paraula és una llista de moments [segon, F1, F2, F3, veu, aire, to]
const PARAULES={
 ai:[[0,720,1250,2500,0,.3,1.15],[.03,760,1300,2500,1,.08,1.4],[.15,760,1350,2500,1,.05,1.5],[.27,400,2050,2750,.75,.05,1.2],[.36,320,2200,2850,.35,.06,.95],[.44,320,2200,2850,0,0,.85]],
 au:[[0,720,1250,2500,0,.3,1.15],[.03,770,1280,2500,1,.08,1.45],[.16,740,1220,2450,1,.05,1.4],[.28,460,900,2350,.7,.05,1.1],[.38,370,780,2300,.3,.06,.9],[.45,360,760,2300,0,0,.8]],
 ui:[[0,340,800,2300,0,.2,1.2],[.03,340,800,2300,1,.06,1.45],[.10,340,900,2350,1,.05,1.55],[.20,310,2100,2850,.85,.05,1.35],[.31,300,2250,2950,.35,.05,1.05],[.38,300,2250,2950,0,0,.95]],
 uf:[[0,420,900,2350,0,.35,1],[.025,430,900,2350,1,.2,1.15],[.10,400,860,2350,.8,.3,1],[.15,380,900,2350,0,.8,.85],[.24,400,1100,2400,0,.6,.8],[.38,400,1100,2400,0,0,.8]],
 mh:[[0,280,1050,2200,0,.08,1],[.03,280,1050,2200,1,.05,1.1],[.10,270,1000,2200,.8,.04,.95],[.20,260,1000,2200,0,0,.8]],
 // molt curtes: l'aire que surt de cop
 buf:[[0,180,650,2200,.25,0,1],[.02,210,700,2200,.6,0,1.05],[.035,400,850,2300,1,.2,1.15],[.09,370,850,2300,.6,.5,.95],[.12,370,880,2350,0,.9,.85],[.18,390,1000,2400,0,.4,.8],[.24,390,1000,2400,0,0,.8]],
 uh:[[0,430,1000,2400,0,.3,1.05],[.012,440,1020,2400,1,.15,1.15],[.06,420,980,2400,.8,.2,.95],[.10,400,950,2400,.1,.35,.85],[.15,400,950,2400,0,0,.8]],
 oh:[[0,480,880,2450,0,.25,1.1],[.015,500,900,2450,1,.1,1.25],[.08,470,850,2450,.8,.1,1.05],[.14,420,800,2400,.1,.25,.85],[.19,420,800,2400,0,0,.8]],
 ah:[[0,700,1250,2550,0,.4,1.1],[.012,760,1300,2550,1,.15,1.3],[.07,720,1280,2500,.8,.15,1.1],[.12,620,1200,2500,.1,.4,.9],[.18,600,1200,2500,0,0,.85]],
 hng:[[0,260,1200,2300,0,0,1],[.01,270,1200,2300,1,.03,.95],[.05,300,1300,2300,.9,.1,.85],[.09,300,1300,2300,0,.35,.8],[.13,300,1300,2300,0,0,.8]],
 // sorpresa, per quan es topa amb algú
 ep:[[0,460,1750,2550,0,.15,1.2],[.012,500,1800,2550,1,.06,1.4],[.075,470,1750,2500,.95,.05,1.55],[.085,250,1000,2300,0,0,1.5],[.115,300,900,2300,0,0,1.5],[.12,400,1000,2400,0,.7,1.5],[.15,400,1000,2400,0,0,1.5]],
 ei:[[0,480,1750,2550,0,.2,1.2],[.02,520,1800,2550,1,.07,1.4],[.10,480,1850,2550,1,.05,1.45],[.18,330,2150,2850,.6,.05,1.15],[.25,310,2200,2900,0,0,.95]]};
const CURTES=['buf','uh','oh','ah','hng','uf'],LLARGUES=['ai','au','ui'],tria=(L,u)=>{const l=L.filter(q=>!u.includes(q));return l[Math.random()*l.length|0]};
// quina queixa toca, i com de llarga: [paraula, durada]. u: les últimes, per no repetir-se. Corrent, més de la meitat són curtes; a poc a poc, a vegades no se sent res
export function gemec(fort,cos,u){const a=Math.random(),d=.85+.35*Math.random();if(!fort)return a<.3?null:[tria(['mh','hng','buf','uf','uh'],u),d];if(cos&&a<.45)return[tria(['ep','ei','ui'],u),d];
 if(a<.6)return[tria(CURTES,u),d];return[tria(LLARGUES,u),a<.88?.55+.25*Math.random():.95+.4*Math.random()]}
// to: el de la veu, en hertz; les veus agudes també tenen la gola més curta (go). dur: com s'allarga la paraula
export function queixa(S,par,to=150,dur=1){const L=PARAULES[par],T=L[L.length-1][0]*dur,go=(to>170?1.14:1)*(.95+.1*Math.random()),aire=.6+1.1*Math.random(),n=(T+.03)*S|0,d=new Float32Array(n),AMP=[90,110,170,250,320],y1=new Float32Array(5),y2=new Float32Array(5),de=.86+.30*Math.random();let f=0,k=0,ant=0,tr=0,tq=0,ae=0;
 for(let i=0;i<n;i++){const t=i/S/dur;while(k<L.length-2&&t>L[k+1][0])k++;const A=L[k],B=L[k+1],u0=Math.min(1,Math.max(0,(t-A[0])/(B[0]-A[0]))),u=u0*u0*(3-2*u0),v=j=>A[j]+(B[j]-A[j])*u;
  if(i%220==0)tq=soroll()*.022;tr+=(tq-tr)*.01;f+=to*de*v(6)*(1+tr)/S;if(f>=1)f-=1;
  // pols de la glotis i el seu canvi, que és el que arriba a la boca
  const o=.58,g=f<o?(f/o)**2*(3-2*f/o)*(f<o*.8?1:(o-f)/(o*.2)):0,w=soroll();ae+=(w-ae)*.7;let x=(g-ant)*S/9000*v(4)+ae*v(5)*aire*.10*(v(4)>.05?.4+g:1);ant=g;
  for(let j=0;j<5;j++){const F=(j<3?v(j+1):[3600,4600][j-3])*1.04*go,C=-Math.exp(-PI2*AMP[j]/S),b=2*Math.exp(-PI2*AMP[j]/2/S)*Math.cos(PI2*F/S),q=(1-b-C)*x+b*y1[j]+C*y2[j];y2[j]=y1[j];y1[j]=q;x=q}
  if(par=='uf'||par=='buf')x+=(w-ae)*v(5)*(v(4)<.3?1.2:0);d[i]=x*Math.min(1,(n-i)/(S*.02))}
 pic(d,1.5);for(let i=0;i<n;i++)d[i]=Math.tanh(d[i]);return pic(d)}
// respiració: aire que passa per la gola i la boca. dins: inspirar, més agut; si no, treure l'aire, amb una mica de veu
export function ale(S,dins,to=150){const T=dins?.46:.56,n=T*S|0,d=new Float32Array(n),F=dins?[620,1750,2900,4100]:[680,1180,2500,3600],AMP=[260,240,380,600],y1=new Float32Array(4),y2=new Float32Array(4),de=.93+.14*Math.random();let l=0,f=0,on=0,ob=0;
 for(let i=0;i<n;i++){const u=i/n,w=soroll();if(i%900==0)ob=soroll()*.12;on+=(ob-on)*.002;l+=(w-l)*.75;const env=(dins?Math.sin(Math.PI*u**.85)**1.3*(.55+.6*u):Math.min(1,u/.10)*(1-u)**1.35)*(1+on);f+=to*.8*(1-.25*u)/S;f%=1;let x=l+(dins?0:.35*(Math.exp(-f*7)-.14)*Math.exp(-u*5)),y=0;
  for(let j=0;j<4;j++){const G=F[j]*de*(dins?1+.12*u:1-.10*u),C=-Math.exp(-PI2*AMP[j]/S),b=2*Math.exp(-PI2*AMP[j]/2/S)*Math.cos(PI2*G/S),q=(1-b-C)*x+b*y1[j]+C*y2[j];y2[j]=y1[j];y1[j]=q;y+=q*[1,.95,.6,.35][j]*(j%2?-1:1)}d[i]=y*env}
 return pic(d)}

// peu a l'aigua: el xap i, tot seguit, bombolles i gotes que cauen, cada una amb el to que puja
// una passa a la neu: molts cruixits petits i seguits, que s'espesseixen quan el peu hi carrega
export function neu(S,fort){const T=fort?.20:.30,n=T*S|0,d=new Float32Array(n);let a=0,b=0,g=0;for(let i=0;i<n;i++){const t=i/n,e=Math.sin(Math.PI*Math.pow(t,fort?.45:.6));if(Math.random()<(.010+.022*e)*44100/S)g=.35+.65*Math.random();g*=Math.exp(-1/(S*.0011));const w=soroll();a+=(w-a)*.38;b+=(a-b)*.07;d[i]=(a-b)*e*(.22+1.5*g)}pic(d,.8);return d}
// una passa al gel: un toc sec i dur, amb un ressò curt i agut de la placa
export function gel(S,fort){const n=S*.26|0,d=new Float32Array(n),f=[620,1130,1890,2960].map(q=>q*(.93+.14*Math.random()));let a=0;for(let i=0;i<n;i++){const t=i/S,w=soroll();a+=(w-a)*.5;let y=a*Math.exp(-t*(fort?70:95))*1.1+(w-a)*.10*Math.exp(-t*22);f.forEach((q,k)=>y+=Math.sin(6.283*q*t)*Math.exp(-t*(28+16*k))*.22/(1+k*.6));d[i]=y*Math.min(1,t/.0012)}pic(d,.8);return d}
export function xip(S,fort){const T=fort?.75:.5,n=T*S|0,d=new Float32Array(n);let a=0,b=0,c=0;for(let i=0;i<n;i++){const t=i/S,w=soroll(),k=.10+.45*Math.exp(-t*(fort?9:14));a+=(w-a)*k;b+=(a-b)*.03;c+=((a-b)-c)*.6;d[i]=c*Math.min(1,t/.006)*(Math.exp(-t*(fort?8:13))+.10*Math.exp(-t*4))}pic(d,.8);
 for(let g=0,G=fort?26:13;g<G;g++){const t0=(.02+Math.random()**1.4*T*.7)*S|0,f0=420+1500*Math.random()**1.5,q=26+50*Math.random(),v=(.05+.17*Math.random())*(1-t0/n);let p=0;for(let i=t0;i<n;i++){const t=(i-t0)/S,e=Math.exp(-t*q);if(e<.004)break;p+=PI2*f0*(1+t*7)/S;d[i]+=Math.sin(p)*e*v*Math.min(1,t/.002)}}
 for(let i=0;i<n;i++)d[i]*=Math.min(1,(n-i)/(S*.05));return pic(d)}
