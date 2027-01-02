// Mapa d'orientació: es dibuixa sencer un sol cop per escenari. Nord a dalt (-z). No diu mai on ets
import{macro,camiF,bio,bedollar,roques,barraques,murs,blocs,LLACS,vora,LLOCS,RIERA,enMon}from'./mon.js';import{M,EQ,graella,isolinies,cims}from'./terreny.js';
export const COL={bosc:'#fffefa',obert:'#ffd070',semi:'#ffe9b5',verd:'#bfe5ae',corba:'#b8692a',negre:'#1c1c1c',gris:'#6d6d6d',mag:'#b0128f',nord:'#5aa7cf',aigua:'#6fc3ea',bedoll:'#4f9a4a'};
const cam=(x,P,pt)=>{x.moveTo(...pt(P[0]));for(let i=1;i<P.length-1;i++){const a=pt(P[i]),b=pt(P[i+1]);x.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}x.lineTo(...pt(P[P.length-1]))};
export function pintaBase(cv,W){cv.width=cv.height=W;const x=cv.getContext('2d'),e=W/(2*M),pt=p=>[(p[0]+M)*e,(p[1]+M)*e];
 // vegetació
 const n=640,o=document.createElement('canvas');o.width=o.height=n;const y=o.getContext('2d'),im=y.createImageData(n,n),rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),B=rgb(COL.bosc),O=rgb(COL.obert),S=rgb(COL.semi),V=rgb(COL.verd);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const b=bio((i+.5)/n*2*M-M,(j+.5)/n*2*M-M),c=b[3]>.5?(b[4]>.5?S:O):b[2]>.4?V:B,k=(j*n+i)*4;im.data[k]=c[0];im.data[k+1]=c[1];im.data[k+2]=c[2];im.data[k+3]=255}y.putImageData(im,0,0);x.imageSmoothingQuality='high';x.drawImage(o,0,0,W,W);
 // bosc de bedolls: punts verds sobre el color que hi toqui
 x.fillStyle=COL.bedoll;for(let j=0,z=-M+3;z<M;z+=5.2,j++)for(let u=-M+(j%2?3:6);u<M;u+=6)if(bedollar(u,z)>.5&&bio(u,z)[3]<=.5){x.beginPath();x.arc((u+M)*e,(z+M)*e,.95*e,0,7);x.fill()}
 x.lineJoin=x.lineCap='round';
 // línies de nord
 x.strokeStyle=COL.nord;x.lineWidth=.45*e;x.globalAlpha=.75;x.beginPath();for(let q=-M+40;q<M;q+=80){const X=(q+M)*e;x.moveTo(X,0);x.lineTo(X,W)}x.stroke();x.globalAlpha=1;
 // corbes de nivell, amb la mestra cada cinc i una marca cap avall a les tancades que són clots
 const g=graella(macro,3);let a=1e9,b=-1e9;for(const h of g.d){if(h<a)a=h;if(h>b)b=h}x.strokeStyle=COL.corba;for(let h=Math.ceil(a/EQ);h*EQ<b;h++){const L=isolinies(g,h*EQ+.001);x.lineWidth=(h%5?.62:1.15)*e;x.beginPath();for(const P of L)if(!P.tancada||P.length>7)cam(x,P,pt);x.stroke()}
 x.lineWidth=.62*e;for(const c of cims(-1)){let r=1;const h0=Math.ceil(macro(c.x,c.z)/EQ)*EQ;for(const s of[-1,1]){for(r=1;r<40&&macro(c.x+s*r,c.z)<h0;r+=.5);if(r<40){const p=pt([c.x+s*r,c.z]);x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(p[0]-s*3.4*e,p[1]);x.stroke()}}}
 // rierol: una línia blava, més prima on neix
 {const R=RIERA();if(R){x.strokeStyle='#2f93cf';for(const[a,b,w]of[[0,40,1],[38,R.P.length,1.5]]){x.lineWidth=w*e;x.beginPath();cam(x,R.P.slice(a,b).filter((_,i,L)=>i%4==0||i==L.length-1),pt);x.stroke()}}}
 // llacs: tapen les corbes de dins
 for(const l of LLACS()){x.fillStyle=COL.aigua;x.strokeStyle=COL.negre;x.lineWidth=.6*e;x.beginPath();const m=l.r-1,g={n:m*2+1,pas:1,m,d:new Float32Array((m*2+1)**2)};for(let j=-m;j<=m;j++)for(let i=-m;i<=m;i++)g.d[(j+m)*g.n+i+m]=vora(l.x+i,l.z+j,l);for(const P of isolinies(g,.001))cam(x,P.map(p=>[p[0]+l.x,p[1]+l.z]),pt);x.fill('evenodd');x.stroke()}
 // corriols
 x.strokeStyle=COL.negre;x.lineWidth=1.0*e;x.lineCap='butt';x.setLineDash([5.2*e,1.5*e]);x.beginPath();for(const P of isolinies(graella(camiF,3),0))cam(x,P,pt);x.stroke();x.setLineDash([]);x.lineCap='round';
 // murs
 for(const P of murs(0,0,M)){x.strokeStyle=x.fillStyle=COL.negre;x.lineWidth=.6*e;x.beginPath();let u=null;for(const p of P){const[X,Y]=pt(p);u&&Math.hypot(u[0]-p[0],u[1]-p[1])<2.2?x.lineTo(X,Y):x.moveTo(X,Y);u=p}x.stroke();for(let k=2;k<P.length;k+=9){const[X,Y]=pt(P[k]);x.beginPath();x.arc(X,Y,1.15*e,0,7);x.fill()}}
 // roques grosses i barraques
 x.fillStyle=COL.negre;for(const t of roques(0,0,M*1.5)){const[X,Y]=pt([t.x,t.z]);x.beginPath();x.arc(X,Y,(1.5+.35*(t.s-2))*e,0,7);x.fill()}
 for(const t of blocs(0,0,M*1.5))if(t.s>.95){const[X,Y]=pt([t.x,t.z]);x.beginPath();x.arc(X,Y,(.9+.42*t.s)*e,0,7);x.fill()}
 for(const t of barraques(0,0,M*1.5)){const[X,Y]=pt([t.x,t.z]);x.lineWidth=1.1*e;x.strokeStyle=COL.negre;x.fillStyle='#fff';x.beginPath();x.arc(X,Y,2.7*e,0,7);x.fill();x.stroke();x.beginPath();x.fillStyle=COL.negre;x.arc(X,Y,.8*e,0,7);x.fill()}
 // llocs: pont, cabana, mirador i arbre enorme caigut
 for(const o of LLOCS()){const L=(k,w,...P)=>{x.strokeStyle=k;x.lineWidth=w*e;x.beginPath();for(const[u,v]of P){const[X,Y]=pt(enMon(o,u,v));x.lineTo(X,Y)}x.stroke()};const[X,Y]=pt([o.x,o.z]);x.lineCap='butt';x.lineJoin='miter';
  if(o.tipus=='pont')for(const s of[-1,1])L(COL.negre,1.1,[-5,s*3.6],[-3.4,s*2.2],[3.4,s*2.2],[5,s*3.6]);
  else if(o.tipus=='cabana'){x.fillStyle=COL.negre;x.beginPath();for(const[u,v]of[[-3.4,-2.8],[3.4,-2.8],[3.4,2.8],[-3.4,2.8]])x.lineTo(...pt(enMon(o,u,v)));x.fill()}
  else if(o.tipus=='mirador'){x.fillStyle='#fffefa';x.beginPath();x.arc(X,Y,4.6*e,0,7);x.fill();x.strokeStyle=COL.negre;x.lineWidth=1.3*e;x.beginPath();x.moveTo(X,Y+4.2*e);x.lineTo(X,Y-3.4*e);x.moveTo(X-3.4*e,Y-3.4*e);x.lineTo(X+3.4*e,Y-3.4*e);x.moveTo(X-2.6*e,Y+4.2*e);x.lineTo(X+2.6*e,Y+4.2*e);x.stroke()}
  else{L('#fffefa',3.6,[-12,0],[11,0]);L(COL.negre,1.9,[-11,0],[10.5,0]);L(COL.negre,1.7,[-11,-4],[-11,4])}x.lineJoin=x.lineCap='round'}}
// sobreimpressió: sortida, fites i, al final, el recorregut
const GR=Math.min(innerWidth,innerHeight)<600?1.55:1; // al telèfon, números més grossos
export function pintaTraç(cv,W,es,fetes,rastre,altres=[],meu='#0b63c4'){cv.width=cv.height=W;const x=cv.getContext('2d'),e=W/(2*M),X=v=>(v+M)*e;x.lineJoin='round';x.lineCap='round';
 for(const{c,r}of altres){if(r.length<2)continue;for(const[k,w]of[['#fff',2.2],[c,1.2]]){x.strokeStyle=k;x.lineWidth=w*e;x.beginPath();for(const[a,b]of r)x.lineTo(X(a),X(b));x.stroke()}}
 if(rastre&&rastre.length>1){for(const[c,w]of[[altres.length?'#1c1c1c':'#fff',3.4],[meu,2]]){x.strokeStyle=c;x.lineWidth=w*e;x.beginPath();for(const[a,b]of rastre)x.lineTo(X(a),X(b));x.stroke()}}
 x.strokeStyle=x.fillStyle=COL.mag;x.lineWidth=1.25*e;const[a,b]=es.sortida;x.beginPath();for(let k=0;k<3;k++)x.lineTo(X(a)+Math.sin(k*2.0944)*10*e,X(b)-Math.cos(k*2.0944)*10*e);x.closePath();x.stroke();
 x.font=`700 ${11*GR*e}px Figtree,system-ui,sans-serif`;x.textBaseline='middle';for(const[c,u,v,p]of es.fites){const f=fetes&&fetes[c];x.strokeStyle=x.fillStyle=COL.mag;x.beginPath();x.arc(X(u),X(v),9*e,0,7);if(f){x.globalAlpha=.20;x.fill();x.globalAlpha=1}x.stroke();const dr=u>M-52,q=dr?-1:1;x.textAlign=dr?'right':'left';const ty=X(v)+(v<-M+20?9:-8)*e;x.lineWidth=2.6*e;x.strokeStyle='rgba(255,255,255,.85)';x.strokeText(c,X(u)+q*9.5*e,ty);x.fillText(c,X(u)+q*9.5*e,ty);x.lineWidth=1.25*e;if(f){x.strokeStyle=COL.mag;x.lineWidth=2*e;x.beginPath();x.moveTo(X(u)-4.5*e,X(v));x.lineTo(X(u)-1.2*e,X(v)+3.6*e);x.lineTo(X(u)+5*e,X(v)-4.2*e);x.stroke();x.lineWidth=1.25*e}}}
// finestra del mapa: arrossegar, zoom i posar-hi el dit. El mapa no segueix el corredor
export class Vista{constructor(caixa,full,dit){Object.assign(this,{caixa,full,dit,z:1,cx:0,cz:0,ang:0,gira:false,p:null});this.pt=new Map();
  caixa.addEventListener('wheel',e=>{e.preventDefault();this.zoom(Math.exp(-Math.max(-60,Math.min(60,e.deltaY))*.006),e)},{passive:false});
  caixa.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;e.preventDefault();caixa.setPointerCapture(e.pointerId);this.pt.set(e.pointerId,[e.clientX,e.clientY]);this.mog=this.pt.size>1?99:0});
  caixa.addEventListener('pointermove',e=>{const u=this.pt.get(e.pointerId);if(!u)return;const v=[e.clientX,e.clientY];if(this.pt.size==2){const o=[...this.pt].find(([k])=>k!=e.pointerId)[1],d0=Math.hypot(u[0]-o[0],u[1]-o[1]),d1=Math.hypot(v[0]-o[0],v[1]-o[1]);if(d0>8)this.zoom(d1/d0,{clientX:(v[0]+o[0])/2,clientY:(v[1]+o[1])/2})}
   const k=this.pt.size,dx=(v[0]-u[0])/k,dy=(v[1]-u[1])/k;this.mog+=Math.hypot(dx,dy);const[a,b]=this.inv(dx,dy);this.cx-=a;this.cz-=b;this.pt.set(e.pointerId,v);this.posa()});
  const fi=e=>{if(!this.pt.delete(e.pointerId))return;if(e.type=='pointerup'&&this.mog<6&&!this.pt.size){const[a,b]=this.mon(e);if(Math.abs(a)<M&&Math.abs(b)<M){this.p=[a,b];this.posa()}}};caixa.addEventListener('pointerup',fi);caixa.addEventListener('pointercancel',fi)}
 get e(){return this.caixa.clientWidth?Math.min(this.caixa.clientWidth,this.caixa.clientHeight)/(2*M)*this.z:1}
 inv(dx,dy){const c=Math.cos(-this.ang),s=Math.sin(-this.ang);return[(c*dx-s*dy)/this.e,(s*dx+c*dy)/this.e]}
 mon(ev){const r=this.caixa.getBoundingClientRect(),[a,b]=this.inv(ev.clientX-r.left-r.width/2,ev.clientY-r.top-r.height/2);return[this.cx+a,this.cz+b]}
 zoom(k,ev){const a=this.mon(ev);this.z=Math.max(1,Math.min(5,this.z*k));const b=this.mon(ev);this.cx+=a[0]-b[0];this.cz+=a[1]-b[1];this.posa()}
 reset(){this.z=1;this.cx=this.cz=0;this.p=null;this.posa()}
 // yaw: només compta si el mapa s'orienta amb la brúixola
 frame(yaw){const a=this.gira?yaw:0;if(a!==this.ang){this.ang=a;this.posa()}}
 posa(){const m=M*(1-1/this.z)+(this.gira?M*.45:0);this.cx=Math.max(-m,Math.min(m,this.cx));this.cz=Math.max(-m,Math.min(m,this.cz));const w=this.full.offsetWidth||1,s=this.e*2*M/w;this.full.style.transform=`translate(${this.caixa.clientWidth/2}px,${this.caixa.clientHeight/2}px) rotate(${this.ang}rad) scale(${s}) translate(${-(this.cx+M)/(2*M)*w}px,${-(this.cz+M)/(2*M)*w}px)`;this.dit.hidden=!this.p;if(this.p){this.dit.style.left=(this.p[0]+M)/(2*M)*100+'%';this.dit.style.top=(this.p[1]+M)/(2*M)*100+'%';this.dit.style.transform=`translate(-50%,-50%) scale(${1/s})`}}}
