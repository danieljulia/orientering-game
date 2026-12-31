// Jugar amb altres: perfil, llista de curses, sala d'espera i els altres corredors dins del bosc
import*as THREE from'three';import{T}from'./t.js';import{ESCENARIS}from'./escenaris.js';import{alt}from'./mon.js';import{model,Persona}from'./persona.js';
import{COLORS,PERSONATGES,MAXJ,lloc,punts,text,lleig}from'./normes.js';import{Linia,clau,recorda,oblida,pendent,prenPendent}from'./xarxa.js';
const $=i=>document.getElementById(i),mostra=(i,v)=>$(i).hidden=!v,gir=a=>Math.atan2(Math.sin(a),Math.cos(a));
const h=(t,p={},...k)=>{const e=document.createElement(t);for(const a in p)a in e&&a!='list'?e[a]=p[a]:e.setAttribute(a,p[a]);e.append(...k.filter(x=>x!=null));return e};
const NOMS={corredor:T('Noi castany de cabell curt'),corredora:T('Noia castanya amb trena'),corredor2:T('Noi pèl-roig'),corredora2:T('Noia rossa amb cua')},RETARD=.25,VEU=140,ETI=40;
const MOTIU={rebutjat:T('El creador no ha acceptat la teva sol·licitud.'),noexisteix:T('Aquesta cursa ja no existeix.'),comencada:T('Aquesta cursa ja ha començat.'),plena:T('Aquesta cursa és plena.'),altra:T('Has obert la cursa en una altra finestra.'),marxat:T('Ja havies sortit d’aquesta cursa.'),nom:T('Tria un altre nom de jugador.'),dades:T('Falten dades: revisa el nom i el personatge.')};
const PERDUT=T('S’ha perdut la connexió. Hi tornem…'),quin=t=>`${t/60|0}:${String(t%60|0).padStart(2,'0')}`;

// x: el que el joc deixa fer servir (main.js)
export function fesMulti(x){const{sc,E,desat,desa}=x;let L=null,S=null,C=null,F=null,espera=null,plegant=0,priv=false,esc=ESCENARIS[0].id;const A=new Map(),et=$('noms'),v=new THREE.Vector3();
 // --- perfil
 desat.pers=PERSONATGES.includes(desat.pers)?desat.pers:PERSONATGES[Math.random()*4|0];$('pnom').value=text(desat.nom,16);
 for(const p of PERSONATGES){const i=h('input',{type:'radio',name:'pers',value:p,checked:p==desat.pers});i.onchange=()=>{desat.pers=p;desa();x.vesteix()};$('ptria').append(h('label',{},i,h('img',{src:`persones/${p}.webp`,alt:NOMS[p],width:120,height:160,draggable:false})))}
 $('pnom').onchange=()=>{desat.nom=$('pnom').value=text($('pnom').value,16);desa();if(!$('cnom').dataset.toc)$('cnom').value=desat.nom?T`Cursa de ${desat.nom}`.slice(0,30):''};$('pnom').onchange();$('cnom').oninput=()=>$('cnom').dataset.toc=1;
 const diu=(t='')=>{$('cavis').textContent=t;$('cavis').hidden=!t},perfil=()=>{$('pnom').onchange();const t=!desat.nom?T('Posa’t un nom per jugar.'):lleig(desat.nom)?T('Tria un altre nom de jugador.'):'';if(t){diu(t);$('pnom').focus()}return!t};
 const bosc=id=>ESCENARIS.find(e=>e.id==id);const triaEsc=(on,quin,f)=>{on.replaceChildren(...ESCENARIS.map(e=>h('button',{type:'button',textContent:T(e.nom),'aria-pressed':e.id==quin,onclick:()=>f(e.id)})))};
 const posaEsc=id=>{esc=id;triaEsc($('cesc'),esc,posaEsc)};posaEsc(esc);
 // --- curses obertes a la pantalla d'inici: només hi surten si n'hi ha
 let O=null,vull=null;const demana=c=>{if(desat.nom&&!lleig(desat.nom))return entra(c.id);vull=c.id;curses(T`Posa’t un nom i demana entrar a «${c.nom}».`);$('pnom').focus()};
 function vigila(v){if(!v){O?.tanca();O=null;mostra('obertes',false);return}if(O)return;O=new Linia('api/curses',{rep:({curses:Q})=>{if(!O)return;const P=Q.filter(c=>c.fase=='sala'&&c.n<MAXJ),m=Q.filter(c=>c.fase=='cursa').length;mostra('obertes',!!(P.length||m));$('obt').textContent=P.length?P.length>1?T`${P.length} curses obertes`:T('Hi ha una cursa oberta'):T('Ara hi ha gent corrent');
   $('obl').replaceChildren(...P.slice(0,3).map(c=>targeta(c,()=>demana(c))));const t=[P.length>3&&T`I ${P.length-3} més, a «Juga amb altres».`,m&&(m>1?T`${m} curses en marxa ara mateix.`:T('Una cursa en marxa ara mateix.'))].filter(Boolean).join(' ');$('obm').textContent=t;mostra('obm',!!t)},estat:ok=>{if(!ok)mostra('obertes',false)}})}
 const targeta=(c,f)=>h('li',{},h('div',{},h('h4',{textContent:c.nom}),h('p',{textContent:T`${T(bosc(c.escenari)?.nom||'')} · ${c.creador} · ${c.n} de ${MAXJ}`})),h('button',{type:'button',textContent:T('Demana entrar'),onclick:f}));
 // --- llista de curses
 async function curses(avis=''){tancaCursa();x.fase('curses');diu(avis);$('clli').replaceChildren(h('li',{},h('p',{textContent:T('Buscant curses…')})));L?.tanca();L=new Linia('api/curses',{rep:pintaLlista,estat:(ok,n)=>{if(!ok&&n>1)$('clli').replaceChildren(h('li',{},h('p',{textContent:T('No s’ha pogut connectar amb el servidor de curses. Ho continuem provant. Mentrestant pots jugar sol.')})))}});
  const d=await pendent();mostra('ctor',!!d&&E.fase=='curses');if(d){$('ctorn').textContent=T`Tens lloc a «${d.nom}».`;$('ctorb').onclick=async()=>{if(!await prenPendent(d))return diu(MOTIU.altra);entra(d.id)}}}
 function pintaLlista({curses:Q}){const conv=new URLSearchParams(location.search).get('cursa'),li=c=>{if(c.fase=='sala'&&c.n<MAXJ)return targeta(c,()=>entra(c.id));return h('li',{className:'no'},h('div',{},h('h4',{textContent:c.nom}),h('p',{textContent:T`${T(bosc(c.escenari)?.nom||'')} · ${c.creador} · ${c.n} de ${MAXJ}`})),h('p',{textContent:c.fase=='sala'?T('Plena'):T('En marxa')}))};
  const K=[];if(conv&&/^[a-z0-9]{8}$/.test(conv)&&!Q.some(c=>c.id==conv))K.push(h('li',{},h('div',{},h('h4',{textContent:T('T’han convidat a una cursa')}),h('p',{textContent:T('Hi has arribat amb un enllaç.')})),h('button',{type:'button',textContent:T('Demana entrar'),onclick:()=>entra(conv)})));
  const w=c=>(c.id==conv||c.id==vull)*2+(c.fase=='sala'&&c.n<MAXJ);Q.sort((a,b)=>w(b)-w(a));K.push(...Q.map(li));$('clli').replaceChildren(...(K.length?K:[h('li',{},h('p',{textContent:T('Ara no n’hi ha cap d’oberta. Crea’n una.')}))]))}
 $('cfor').onsubmit=async e=>{e.preventDefault();if(!perfil())return;const b=$('cbot');b.disabled=true;try{const r=await fetch('api/curses',{method:'POST',body:JSON.stringify({nom:$('cnom').value||T`Cursa de ${desat.nom}`,escenari:esc,privada:$('cpri').checked})}),d=await r.json().catch(()=>({}));if(!r.ok||!d.id)throw Error(d.error||'');await entra(d.id)}catch(e){diu(e.message&&!/fetch/i.test(e.message)?T(e.message):T('No s’ha pogut crear la cursa. Mira si tens connexió.'))}b.disabled=false};
 $('cinici').onclick=()=>{L?.tanca();L=null;x.surt()};
 // --- una cursa: C és la connexió, S l'estat que n'ha dit el servidor
 async function entra(id){if(!perfil())return;x.engega();const k=await clau();L?.tanca();L=null;C?.tanca();S=F=null;x.fase('sala');$('snom').textContent=T('Connectant…');for(const i of['screa','sjug','sdem'])mostra(i,false);$('sav').textContent='';mostra('sav',false);
  C=new Linia('api/curses/'+id,{obre:()=>C.envia({t:'hola',clau:k,nom:desat.nom,pers:desat.pers}),rep,estat:ok=>{mostra('xar',!ok&&!!x.cursa());if(!ok&&!x.cursa()){$('sav').textContent=PERDUT;mostra('sav',true)}else if(ok&&$('sav').textContent==PERDUT)mostra('sav',false)}})}
 function tancaCursa(o){tancaXat();conv.hidden=true;$('xll').replaceChildren();mostra('xll',false);meva?.remove();meva=null;C?.tanca(o);C=S=F=null;x.cursa(null);for(const a of A.values())a.fora();A.clear();mostra('xar',false);mostra('compte',false);$('feed').replaceChildren();document.title=TIT}
 const TIT=document.title,jo=()=>S?.jugadors.find(j=>j.id==S.jo),altre=id=>S?.jugadors.find(j=>j.id==id);
 function rep(m){if(m[0]=='p'){A.get(m[1])?.rep(m);return}switch(m.t){
  case'sala':return sala(m);
  case'xat':return xat(m);
  case'fora':{if(m.motiu!='altra')oblida();return curses(MOTIU[m.motiu]||T('Has sortit de la cursa.'))}
  case'avis':$('sav').textContent=T(m.text);return mostra('sav',true);
  case'enrere':return x.posa(m.x,m.z);
  case'fita':if(m.id==S?.jo){espera?.delete(m.c);return x.temps(m.c,m.temps)}return feed(m.id,T`ha trobat la ${m.c}`);
  case'nofita':espera?.delete(m.c);return x.desfes(m.c);
  case'arriba':{const j=altre(m.id);if(j)j.fi=true;if(m.id==S?.jo)return fet(m.temps);feed(m.id,T('ha arribat'));return pintaEspera()}
  case'marxa':{const j=altre(m.id);if(j)j.fi=true;A.get(m.id)?.amaga();if(m.id==S?.jo)return fet(0);feed(m.id,T('ha plegat'));return pintaEspera()}
  case'viu':{const j=altre(m.id);if(j)j.viu=m.viu;if(!m.viu)feed(m.id,T('ha perdut la connexió'));return}
  case'final':return final(m)}}
 function feed(id,t,j=altre(id),dura=6000){if(!j)return;const p=h('p',{},h('b',{textContent:j.nom}),' '+t);p.style.borderColor=COLORS[j.color]?.[1];$('feed').append(p);while($('feed').children.length>4)$('feed').firstChild.remove();setTimeout(()=>p.remove(),dura)}
 // --- xat: a la cursa surt com una bombolla sobre el cap de qui parla i, a més, a la llista d'avisos. A la sala, a l'espera i al final és una conversa
 const conv=$('conv'),dura=t=>3500+t.length*70;let meva=null;
 function bombolla(t,color){const b=h('p',{className:'bom',textContent:t});b.style.borderColor=color;b.hidden=true;et.append(b);b.fi=performance.now()+dura(t);return b}
 const posaBom=(b,vis,X,Y,a=1)=>{if(performance.now()>b.fi){b.remove();return null}b.hidden=!vis;if(vis){b.style.transform=`translate(${X}px,${Y}px) translate(-50%,-100%)`;b.style.opacity=a}return b};
 function xat(m){const j=altre(m.id);if(!j)return;const c=COLORS[j.color]?.[1],l=h('li',{},h('b',{textContent:j.nom}),' '+m.text);l.style.borderColor=c;$('xll').append(l);while($('xll').children.length>40)$('xll').firstChild.remove();$('xll').scrollTop=1e6;mostra('xll',true);
  if(E.fase!='joc'&&E.fase!='pausa')return;feed(m.id,m.text,j,dura(m.text)+2500);if(m.id==S.jo){meva?.remove();meva=bombolla(m.text,c)}else{const a=A.get(m.id);if(a&&!a.fet){a.bo?.remove();a.bo=bombolla(m.text,c)}}}
 const envia=i=>{const t=text(i.value,80);i.value='';if(t)C?.envia({t:'xat',text:t})};
 $('xfo').onsubmit=e=>{e.preventDefault();envia($('xin'))};$('cfx').onsubmit=e=>{e.preventDefault();envia($('cix'));tancaXat()};$('cix').onkeydown=e=>{if(e.key=='Escape'){e.preventDefault();e.stopPropagation();tancaXat()}};$('cix').onblur=()=>tancaXat();
 function obreXat(){if(!x.cursa()||E.fase!='joc')return;x.solta();mostra('cfx',true);$('cix').focus({preventScroll:true})}
 // diu si estava obert
 function tancaXat(){if($('cfx').hidden)return false;mostra('cfx',false);$('cix').value='';$('c').focus({preventScroll:true});return true}
 // la conversa és una sola i va a la pantalla que hi hagi oberta
 const onXat=()=>{const p={sala:'sala',espera:'espera',final:'final'}[E.fase],v=!!C&&S?.estat=='dins'&&!!p;conv.hidden=!v;if(v){const q=$('conv-'+p);if(conv.parentNode!==q)q.append(conv)}};
 // --- sala d'espera
 const pastilla=j=>{const i=h('img',{src:`persones/${j.pers}.webp`,alt:'',width:45,height:60});i.style.borderColor=COLORS[j.color]?.[1]||'#d9d7ca';return i};
 function sala(m){const abans=S;S=m;if(m.estat=='dins')recorda(m.id,m.nom);if(m.fase=='cursa')return comenca(m);if(m.fase=='final')return;
  if(x.cursa()&&!F){x.cursa(null)}for(const a of A.values())a.fora();A.clear();if(E.fase=='final'){$('nou').textContent=T('Torna a la sala');return}if(E.fase!='sala')x.fase('sala');pintaSala(m);onXat()}
 function pintaSala(m){const mana=m.creador==m.jo,dins=m.jugadors.filter(j=>j.estat=='dins'),dem=m.jugadors.filter(j=>j.estat=='demana');$('snom').textContent=m.nom;
  const c=altre(m.creador);$('sexp').textContent=m.estat=='demana'?T`Has demanat entrar-hi. ${c?.nom||T('El creador')} t’ha d’acceptar.`:mana?T('Quan hi sigueu tots, comença tu la cursa.'):T`${c?.nom||T('El creador')} començarà la cursa quan hi sigueu tots.`;
  $('sbosc').textContent=T`${T(bosc(m.escenari).nom)}: ${T(bosc(m.escenari).text)} ${m.minuts} minuts.`;mostra('sesc',mana);if(mana)triaEsc($('sesc'),m.escenari,id=>C.envia({t:'escenari',escenari:id}));
  mostra('sjug',m.estat=='dins');$('sjugt').textContent=T`Corredors (${dins.length} de ${MAXJ})`;$('sll').replaceChildren(...dins.map(j=>h('li',{},pastilla(j),h('div',{},h('h4',{textContent:j.nom+(j.id==m.jo?T(' (tu)'):'')}),h('p',{textContent:[T(COLORS[j.color][0]),j.id==m.creador&&T('creador'),!j.viu&&T('sense connexió')].filter(Boolean).join(' · ')})),mana&&j.id!=m.jo?h('button',{type:'button',className:'s',textContent:T('Treu'),onclick:()=>C.envia({t:'rebutja',id:j.id})}):null)));
  mostra('sdem',mana);$('sdl').replaceChildren(...(dem.length?dem.map(j=>h('li',{},pastilla(j),h('div',{},h('h4',{textContent:j.nom}),h('p',{textContent:T('vol entrar')})),h('button',{type:'button',textContent:T('Accepta'),onclick:()=>C.envia({t:'accepta',id:j.id})}),h('button',{type:'button',className:'s',textContent:T('Rebutja'),onclick:()=>C.envia({t:'rebutja',id:j.id})}))):[h('li',{},h('p',{textContent:T('Encara no ho ha demanat ningú. Pots passar l’enllaç de la cursa a qui vulguis.')}))]));
  mostra('screa',mana);const n=dins.filter(j=>j.viu).length;$('scom').disabled=n<2;$('scomt').textContent=n<2?T('Cal un altre corredor com a mínim.'):dem.length?T('Qui no hagis acceptat es quedarà fora.'):'';mostra('senl',m.estat=='dins');document.title=(mana&&dem.length?`(${dem.length}) `:'')+TIT;
  if(x.es().id!=m.escenari)setTimeout(()=>S===m&&x.carrega(bosc(m.escenari)),30)}
 $('scom').onclick=()=>{$('scom').disabled=true;C.envia({t:'inicia'})};$('ssurt').onclick=()=>marxa();
 $('senl').onclick=async()=>{const u=new URL('?cursa='+S.id,location.href).href;try{await navigator.clipboard.writeText(u);$('senl').textContent=T('Enllaç copiat')}catch{prompt(T('Copia aquest enllaç:'),u)}setTimeout(()=>$('senl').textContent=T('Copia l’enllaç'),2500)};
 function marxa(){const s=S;C?.envia({t:'surt'});oblida();tancaCursa();curses(s?T('Has sortit de la cursa.'):'')}
 // --- cursa
 function comenca(m){const j=jo();for(const q of m.jugadors){if(q.id!=m.jo&&!A.has(q.id)&&!q.fi){const a=new Altre(q);A.set(q.id,a);const p=m.pos?.[q.id];if(p)a.buf.push([-1,p[0],p[1],0,0,0,0,0])}if(q.fi)A.get(q.id)?.amaga()}
  const c=x.cursa();if(c&&c.inici===m.inici){// la connexió ha tornat: el que el servidor no sap encara, se li torna a dir
   if(m.fi&&E.fase!='espera')return fet(0);for(const k in m.fetes)x.temps(+k,m.fetes[k]);for(const f of espera||[])if(m.fetes[f]===undefined){const q=x.es().fites.find(q=>q[0]==f);C.envia({t:'fita',c:f,x:q[1],z:q[2]})}if(c.arribant)api.arriba();return}
  F=null;espera=new Set();const t0=performance.now()+m.inici-m.ara,e=bosc(m.escenari);x.cursa({inici:m.inici,t0,t:()=>(performance.now()-t0)/1e3,pers:j.pers,color:COLORS[j.color][1]});document.title=TIT;
  x.carrega(e);const p=m.on||lloc(e,j.lloc);x.posa(p[0],p[1]);for(const k of m.ordre||[])x.temps(k,m.fetes[k],true);if(m.fi)return fet(0);x.comenca();if(m.ara<m.inici)mostra('compte',true)}
 function fet(t){if(E.fase=='espera')return;const s=x.punts();x.fase('espera');$('et').textContent=t?T`Has arribat amb ${s} punts`:T('Has plegat');$('ep').textContent=t?T`Temps: ${quin(t)}. La classificació surt quan tothom ha acabat.`:T('La classificació surt quan tothom ha acabat.');pintaEspera();onXat()}
 function pintaEspera(){if(E.fase!='espera'||!S)return;$('ell').replaceChildren(...S.jugadors.filter(j=>j.estat=='dins').map(j=>h('li',{},pastilla(j),h('div',{},h('h4',{textContent:j.nom+(j.id==S.jo?T(' (tu)'):'')}),h('p',{textContent:j.fi?T('ha acabat'):T('encara corre')})))))}
 $('esurt').onclick=()=>marxa();
 function taula(L,jo){mostra('fcl',true);mostra('fdt',false);$('fcb').replaceChildren(...L.map(l=>{const c=h('i');c.style.background=COLORS[l.color][1];return h('tr',{className:l.id==jo?'jo':''},h('td',{textContent:l.lloc||'–'}),h('td',{},c,l.nom),h('td',{textContent:l.total}),h('td',{textContent:Object.keys(l.fetes).length}),h('td',{textContent:l.lloc?quin(l.temps):T('no ha tornat')}))}));}
 function final(m){F=m;const e=bosc(m.escenari),y=m.L.find(l=>l.id==S?.jo),n=m.L.filter(l=>l.lloc).length;if(!y)return;if(x.es().id!=e.id)x.carrega(e);for(const a of A.values())a.fora();A.clear();mostra('xar',false);mostra('compte',false);x.fase('final');x.cursa(null);
  $('fp').textContent=y.lloc==1?(n>1?T('Has guanyat!'):T('Has arribat!')):y.lloc?T`Lloc ${y.lloc} de ${m.L.length}`:T('No has tornat a la sortida');$('fr').textContent=y.lloc?T`${y.total} punts${y.multa?T`, ${y.multa} menys per arribar tard`:''}.`:T`Tenies ${y.punts} punts, però per classificar-se cal tornar a la sortida.`;
  taula(m.L,y.id);
  x.pintaFinal(e,y,m.L.filter(l=>l.id!=y.id).map(l=>({nom:l.nom,c:COLORS[l.color][1],r:l.rastre,fetes:l.fetes,temps:l.temps})),COLORS[y.color][1]);
  $('nou').textContent=S.creador==S.jo?T('Una altra cursa amb els mateixos'):T('Torna a la sala');mostra('fsurt',true);onXat()}
 $('fsurt').onclick=()=>marxa();
 // --- els altres corredors
 class Altre{constructor(j){Object.assign(this,{j,rs:x.petges(),buf:[],c:{nom:j.nom,ok:false},xoc:0,p:null,ac:0,viu:true,et:h('p',{textContent:j.nom})});this.et.style.borderColor=COLORS[j.color][1];this.et.hidden=true;et.append(this.et);model(j.pers).then(g=>{if(this.viu){this.p=new Persona(sc,g,COLORS[j.color][1]);this.p.o.visible=false}}).catch(e=>console.error(e))}
  rep(m){const b=this.buf,u=b[b.length-1],s=m.slice(2);if(u&&s[0]<=u[0])return;b.push(s);if(b.length>20)b.shift()}
  amaga(){this.fet=true;this.bo?.remove();this.bo=null;if(this.p)this.p.o.visible=false;this.et.hidden=true}
  fora(){this.viu=false;this.bo?.remove();this.bo=null;this.et.remove();this.p?.treu();this.p=null}
  // es dibuixa on era fa un quart de segon, entre les dues posicions rebudes més properes
  on(t){const b=this.buf;if(!b.length)return null;let i=b.length-1;while(i>0&&b[i][0]>t)i--;const a=b[i],c=b[i+1];if(!c||a[0]>t){const d=t-a[0],q=d>0&&d<.35?d:0;return[a[1]-Math.sin(a[4])*a[6]*q,a[2]-Math.cos(a[4])*a[6]*q,a[3],a[4],a[5],d>.5?0:a[6],d>.5?0:a[7]]}const k=(t-a[0])/(c[0]-a[0]);if(Math.hypot(c[1]-a[1],c[2]-a[2])>40)return c.slice(1);
   // qui està quiet només ho diu de tant en tant: no s'ha de moure a poc a poc durant tota l'espera
   const q=c[0]-a[0]>.6?Math.max(0,1-(c[0]-t)/.25):k,m=(u,v)=>u+(v-u)*q;return[m(a[1],c[1]),m(a[2],c[2]),m(a[3],c[3]),a[4]+gir(c[4]-a[4])*q,a[5]+gir(c[5]-a[5])*q,m(a[6],c[6]),a[7]]}
  frame(dt,t,cam){if(!this.p||this.fet)return false;const s=this.on(t);if(!s)return false;const[X,Z,H,co,mi,ve,fl]=s,d=Math.hypot(X-E.x,Z-E.z),o=this.p.o;Object.assign(this.c,{x:X,z:Z,h:H,vx:-Math.sin(co)*ve,vz:-Math.cos(co)*ve,ok:t>-.5});if((fl&4)&&!this.xoc&&d<60)x.gemec(this.j.pers,X,Z);this.xoc=fl&4;const va=t>0,rs=(dt,p)=>va&&this.rs.pas(dt,X,Z,ve>.4?co:mi,ve,!!(fl&1),p);if(!(o.visible=d<VEU)){rs(dt,null);this.et.hidden=true;if(this.bo)this.bo=posaBom(this.bo,false);return false}
   // lluny, amb la meitat dels moviments n'hi ha prou
   this.ac+=dt;if(d<45||this.ac>.03){this.p.mou(this.ac,X,alt(X,Z)+H,Z,co,ve,{gambada:x.gambada,aire:!!(fl&1),mira:[mi,0],cansat:fl&2?1:0});rs(this.ac,this.p);this.ac=0}
   v.set(X,o.position.y+2.08,Z).project(cam);const veu=d<ETI&&v.z<1&&Math.abs(v.x)<1.1&&Math.abs(v.y)<1.1;this.et.hidden=!veu;if(veu){this.et.style.transform=`translate(${(v.x+1)/2*innerWidth}px,${(1-v.y)/2*innerHeight}px) translate(-50%,-100%)`;this.et.style.opacity=Math.min(1,(ETI-d)/12)}if(this.bo)this.bo=posaBom(this.bo,d<ETI*1.6&&v.z<1&&Math.abs(v.x)<1.1&&Math.abs(v.y)<1.2,(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight-(veu?34:0));return d<26}}
 let ant=0,ul=null,nc=-1;
 const api={curses,vigila,taula,obreXat,tancaXat,
  // --- rivals virtuals (bots.js), quan es juga sol: es dibuixen com els corredors de debò
  virtuals(L){for(const a of A.values())a.fora();A.clear();$('feed').replaceChildren();nc=-1;for(const b of L){const a=new Altre(b);a.buf.push([-9,b.x,b.z,0,b.cara,b.cara,0,0]);A.set(b.id,a)}},
  passa(b){A.get(b.id)?.rep(['p',b.id,...b.estat()])},diuVirtual(b,t,fi){feed(b.id,t,b);if(fi)A.get(b.id)?.amaga()},
  frameV(dt,t,cam){let p=false;for(const a of A.values())if(a.frame(dt,t-RETARD,cam))p=true;return p},
  compta(t){const n=Math.ceil(-t);if(n===nc)return;nc=n;if(n>0)$('compte').textContent=n;mostra('compte',n>0);x.tic(n)},entra,marxa,get S(){return S},get A(){return A},get C(){return C},
  // el botó del final: tornar a la sala, on ja hi pot haver els altres
  nou(){if(!S)return false;if(S.fase=='final'&&S.creador==S.jo)C.envia({t:'torna'});x.fase('sala');if(S.fase=='sala')pintaSala(S);else{$('snom').textContent=S.nom;$('sexp').textContent=S.creador==S.jo?T('Obrint la sala…'):T`Esperant que ${altre(S.creador)?.nom||T('el creador')} obri la sala per a una altra cursa.`;for(const i of['screa','sjug','sdem','sesc','sav'])mostra(i,false);$('sbosc').textContent=''}return true},
  fita(f){espera.add(f[0]);C.envia({t:'fita',c:f[0],x:E.x,z:E.z})},arriba(){x.cursa().arribant=true;C.envia({t:'arriba',x:E.x,z:E.z})},plega(){C.envia({t:'plega'})},
  // els que són a prop i es poden tocar
  cossos(){const l=[];for(const a of A.values())if(a.c.ok&&!a.fet&&a.p&&altre(a.j.id)?.viu!==false&&Math.abs(a.c.x-E.x)<3&&Math.abs(a.c.z-E.z)<3)l.push(a.c);return l},
  frame(dt,cam){const c=x.cursa();if(!c)return false;const t=c.t();let prop=false;for(const a of A.values())if(a.frame(dt,t-RETARD,cam))prop=true;
   if(meva){v.set(E.x,E.y+E.h+1.84,E.z).project(cam);meva=posaBom(meva,E.fase=='joc'&&x.tercera()&&v.z<1,(v.x+1)/2*innerWidth,Math.max(90,(1-v.y)/2*innerHeight))}
   const n=Math.ceil(-t);if(n!==nc){nc=n;if(n>0)$('compte').textContent=n;mostra('compte',n>0&&E.fase!='espera');x.tic(n)}
   if(t>=0&&(E.fase=='joc'||E.fase=='pausa')&&t-ant>.195||t<ant){const V=Math.hypot(E.vx,E.vz),p=x.jo(),fl=(E.terra?0:1)|(p.cansat?2:0)|(E.cop>.5&&E.t-E.tx<.4?4:0),r=k=>Math.round(k*100)/100,s=[r(t),r(E.x),r(E.z),r(E.h+E.salt),r(E.cara),r(E.yaw),r(V),fl];if(t>=0&&(!ul||t<ant||t-ant>3||Math.hypot(s[1]-ul[1],s[2]-ul[2])>.04||s[7]!=ul[7]||Math.abs(s[5]-ul[5])>.12||s[6]!=ul[6])){if(C?.envia(s)){ul=s;ant=t}}else if(t<ant)ant=t}
   return prop}};
 return api}
