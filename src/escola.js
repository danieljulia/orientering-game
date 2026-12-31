// Partida d'aprenentatge: un recorregut curt al bosc planer, amb un pas cada vegada. Cada pas es dona per fet quan qui juga ho fa de debò
import{T,RUMBS}from'./t.js';import{ESCENARIS}from'./escenaris.js';
const $=i=>document.getElementById(i),B=ESCENARIS[0];
export const ESCOLA={...B,id:'escola',escola:true,nom:'',text:'',minuts:15,volta:300,fites:[[11,83.6,37.9,10,T('Peu de la roca')],[22,170.1,21,20,T('Peu de la roca')],[33,154,113.9,30,T('Darrere la barraca')]]};
const ON=[T('al nord'),T('al nord-est'),T('a l’est'),T('al sud-est'),T('al sud'),T('al sud-oest'),T('a l’oest'),T('al nord-oest')],GIR=[T('amunt'),T('amunt a l’esquerra'),T('a l’esquerra'),T('avall a l’esquerra'),T('avall'),T('avall a la dreta'),T('a la dreta'),T('amunt a la dreta')];
// x: el que el joc deixa fer servir (main.js)
export class Escola{constructor(x){this.x=x;this.i=-1;this.on=false;$('ecsurt').onclick=()=>x.surt()}
 // direcció del mapa cap a un punt, en radians des del nord i cap a l'est
 rumb(a,b){const{E}=this.x;return Math.atan2(a-E.x,-(b-E.z))}
 lluny(a,b){return Math.hypot(a-this.x.E.x,b-this.x.E.z)}
 vuit(w){return(Math.round(w/(Math.PI/4))%8+8)%8}
 passos(){const x=this.x,{E}=x,P=()=>x.P(),f=c=>ESCOLA.fites.find(q=>q[0]==c),te=c=>P().fetes[c]!==undefined,tac=x.tac,m=()=>x.mapa(),[A,Z,D]=[11,22,33].map(f),cap=q=>{const k=this.vuit(this.rumb(q[1],q[2]));return[ON[k],GIR[k],RUMBS[k]]};
  return[
   {t:T('Camina i mira'),p:tac()?T('Arrossega un dit per l’esquerra de la pantalla per caminar, i un altre per la dreta per mirar al voltant.'):T('Mou-te amb W, A, S i D, i mira al voltant amb el ratolí. Si el ratolí no respon, clica la pantalla.'),fa:()=>{this.y0??=E.yaw;this.gir=Math.max(this.gir||0,Math.abs(E.yaw-this.y0));return P().m>5&&this.gir>.5}},
   {t:T('Obre el mapa'),p:tac()?T('Toca el botó «Mapa».'):T('Prem M. El rellotge no s’atura mai, però pots caminar amb el mapa obert.'),fa:m},
   {t:T('Llegeix el mapa'),p:T`El triangle és la sortida. Els cercles són les fites. El nord és a dalt. El mapa no diu mai on ets! Busca la fita 11 i tanca el mapa${tac()?T(' amb «Plega».'):' (M).'}`,min:2,fa:()=>!m()},
   {t:T('Orienta’t amb la brúixola'),p:()=>{const[a,b,c]=cap(A);return T`La punta vermella marca el nord, i les lletres del centre, cap on mires. La fita 11 és cap ${a}: gira fins que hi digui ${c}, amb la punta vermella ${b}.`},fa:()=>{const g=this.rumb(A[1],A[2])+E.yaw;return Math.abs(Math.atan2(Math.sin(g),Math.cos(g)))<.3},dura:.6},
   {t:T('Corre'),p:tac()?T('Empeny la palanca fins al final per córrer.'):T('Aguanta Maj mentre camines. Amb R corres sempre.'),fa:()=>Math.hypot(E.vx,E.vz)>x.caminar*1.5,dura:.7,salta:()=>te(11)},
   {t:T('Troba la fita 11'),p:T('És al peu d’una roca, que al mapa és un punt negre. Busca la llanterna taronja i blanca. Aquesta vegada la fletxa t’hi porta.'),q:A,ajuda:0,fa:()=>te(11)||this.lluny(A[1],A[2])<x.abast},
   {t:T('Marca-la'),p:tac()?T('Toca el botó «Marca la fita».'):T('Prem E quan la tinguis a tocar.'),q:A,ajuda:0,fa:()=>te(11)},
   {t:T('Salta'),p:T`Si topes amb un arbre corrent, quedes aturat. Els troncs caiguts s’han de saltar: ${tac()?T('toca «Salta»'):T('prem l’espai')}. Prova-ho ara.`,fa:()=>P().salts>0},
   {t:T('Vigila l’energia'),p:T('Córrer la gasta. Si s’acaba, només pots caminar. Es recupera de pressa si et pares: és un bon moment per mirar el mapa.'),fa:()=>true,min:7},
   {t:T('Troba la fita 22'),p:()=>{const[a,b]=cap(Z);return T`Ara sense fletxa. Des d’aquí és cap ${a}: la punta vermella ha de quedar ${b}. Val 20 punts, perquè comença per 2.`},q:Z,ajuda:45,fa:()=>te(22)},
   {t:T('Troba la fita 33'),p:T('Aquesta, amb el mapa i la brúixola. És darrere d’una barraca de pedra: un cercle negre amb un punt al mig. Els corriols són el camí més ràpid.'),q:D,ajuda:60,fa:()=>te(33)},
   {t:T('Torna a la sortida'),p:T`Ja les tens totes. Torna al triangle i ${tac()?T('toca «Acaba»'):T('prem E')}. En una cursa, cada minut de retard resta 10 punts, i si no tornes no et classifiques.`,q:[0,...ESCOLA.sortida],ajuda:40,fa:()=>P().fi}]}
 comenca(){this.i=-1;this.y0=undefined;this.gir=0;this.on=true;this.L=this.passos();document.body.classList.add('escola');this.seg()}
 para(){this.on=false;document.body.classList.remove('escola');this.mostra(false)}
 mostra(v){$('escola').hidden=!(v&&this.on)}
 seg(){this.i++;this.t=this.ok=0;const s=this.L[this.i];if(!s)return;$('ecn').textContent=T`Pas ${this.i+1} de ${this.L.length}`;$('ect').textContent=s.t;this.text();$('ecf').hidden=true}
 text(){const p=this.L[this.i].p,t=typeof p=='function'?p():p;if($('ecp').textContent!==t)$('ecp').textContent=t}
 frame(dt){if(!this.on)return;const s=this.L[this.i];if(!s)return;this.t+=dt;if(typeof s.p=='function'&&(this.tt=(this.tt||0)-dt)<0){this.tt=.5;this.text()}
  // la fletxa surt de seguida a la primera fita, i a les altres només si costa
  const v=!!s.q&&this.t>=s.ajuda;$('ecf').hidden=!v;if(v){$('ecfl').style.transform=`rotate(${this.rumb(s.q[1],s.q[2])+this.x.E.yaw}rad)`;const m=`${s.ajuda?T('Ajuda: '):''}${Math.max(1,Math.round(this.lluny(s.q[1],s.q[2])))} m`;if($('ecm').textContent!==m)$('ecm').textContent=m}
  this.ok=s.fa()?this.ok+dt:0;if(s.salta?.()||(this.ok>0&&this.ok>=(s.dura||0)&&this.t>=(s.min||.4))){if(this.i<this.L.length-1)this.x.be();this.seg()}}}
