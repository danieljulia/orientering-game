// Servidor de curses. Llista: les curses que hi ha obertes. Cursa: una sala, de la inscripció a la classificació.
// El bosc no passa mai per aquí: només noms, posicions i fites
import'./ajustos.js';import'../src/config.js';
import{DurableObject}from'cloudflare:workers';
import{ESCENARIS}from'../src/escenaris.js';import{ABAST,MAXJ,MARGE,PERSONATGES,COLORS,punts,multa,lloc,text,lleig}from'../src/normes.js';
import{avui,falten,delDia,Dia,valid,PRIMER}from'./dia.js';export{Dia};
const CF=globalThis.CONFIG,ESC=Object.fromEntries(ESCENARIS.map(e=>[e.id,e]));
const VMAX=CF.velocitat.correr*1.25,COMPTE=8000,LIM=3000,ABSENT=30000,DEMANDES=12,CADENCA=15000;
const json=(o,s=200)=>Response.json(o,{status:s,headers:{'cache-control':'no-store'}}),llista=env=>env.LLISTA.get(env.LLISTA.idFromName('unica'));
const num=(v,m)=>Number.isFinite(v)?Math.max(-m,Math.min(m,v)):null;

export default{async fetch(q,env){const u=new URL(q.url),p=u.pathname.split('/').filter(Boolean),o=q.headers.get('origin');
 if(p[0]!='api')return env.ASSETS?env.ASSETS.fetch(q):json({error:'no'},404);
 if(o){let h='';try{h=new URL(o).host}catch{}if(h!=u.host)return json({error:'origen'},403)}
 const ws=q.headers.get('upgrade')=='websocket';
 if(p[1]=='curses'&&!p[2]){if(ws)return llista(env).fetch(q);
  if(q.method=='POST'){if(+q.headers.get('content-length')>2000)return json({error:'massa llarg'},413);let b;try{b=await q.json()}catch{return json({error:'dades'},400)}
   const nom=text(b?.nom,30),escenari=b?.escenari;if(!nom||!Object.hasOwn(ESC,String(escenari)))return json({error:'Posa un nom a la cursa.'},400);if(lleig(nom))return json({error:'Tria un altre nom per a la cursa.'},400);
   if(!await llista(env).lloc(q.headers.get('cf-connecting-ip')||''))return json({error:'Ara mateix hi ha massa curses. Prova-ho d’aquí a una estona.'},429);
   const id=[...crypto.getRandomValues(new Uint8Array(8))].map(n=>'abcdefghjkmnpqrstuvwxyz23456789'[n%31]).join('');await env.CURSA.get(env.CURSA.idFromName(id)).crea({id,nom,escenari,privada:!!b.privada});return json({id})}}
 if(p[1]=='curses'&&/^[a-z0-9]{8}$/.test(p[2]||'')&&ws)return env.CURSA.get(env.CURSA.idFromName(p[2])).fetch(q);
 // cursa del dia: /api/dia[/2026-12-31] la llegeix (?tots: el rànquing sencer); /surt gasta l'intent i /arriba en desa el resultat
 if(p[1]=='dia'){const ara=avui(),d=p[2]||ara;if(!valid(d))return json({error:'Aquesta cursa no existeix.'},404);const D=env.DIA.get(env.DIA.idFromName(d));
  if(q.method=='GET'&&!p[3])return json({dia:d,avui:ara,falten:falten(),es:delDia(d),primer:PRIMER,...await D.taula(u.searchParams.get('jo'),u.searchParams.has('tots')?200:10)});
  if(q.method=='POST'&&['surt','arriba'].includes(p[3])){if(+q.headers.get('content-length')>3000)return json({error:'massa llarg'},413);let b;try{b=await q.json()}catch{return json({error:'dades'},400)}
   const clau=String(b?.clau||'');if(!/^[0-9a-f-]{36}$/.test(clau))return json({error:'dades'},400);
   if(p[3]=='surt'){if(d!=ara)return json({error:'Aquesta cursa ja s’ha tancat: n’hi ha una de nova.',canvi:true},409);const nom=text(b.nom,16);if(!nom)return json({error:'Posa’t un nom per sortir a la classificació.'},400);if(lleig(nom))return json({error:'Tria un altre nom.'},400);
    const r=await D.surt(d,clau,nom,q.headers.get('cf-connecting-ip')||'');return json(r,r.error?r.ja?409:429:200)}
   const r=await D.arriba(d,clau,b);return json(r,r.error?400:200)}}
 return json({error:'no'},404)}};

// els senyals de vida es contesten sense despertar el servidor
const respon=c=>c.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping','pong'));
export class Llista extends DurableObject{
 constructor(c,e){super(c,e);respon(c);this.L=new Map();this.crea=new Map();c.blockConcurrencyWhile(async()=>{for(const[k,v]of await c.storage.list({prefix:'c:'}))this.L.set(k.slice(2),v)})}
 // si una sala deixa de donar senyals, no es queda a la llista per sempre
 neta(){const a=Date.now();for(const[k,v]of this.L)if(a-v.vist>36e5){this.L.delete(k);this.ctx.storage.delete('c:'+k)}}
 lloc(ip){this.neta();const a=Date.now(),h=(this.crea.get(ip)||[]).filter(t=>a-t<6e5);if(h.length>=10||this.L.size>=80)return false;h.push(a);this.crea.set(ip,h);if(this.crea.size>500)this.crea.clear();return true}
 text(){return JSON.stringify({t:'llista',curses:[...this.L.values()].filter(v=>!v.privada).sort((a,b)=>(a.fase!='sala')-(b.fase!='sala')||b.feta-a.feta).map(({id,nom,escenari,creador,n,fase})=>({id,nom,escenari,creador,n,fase}))})}
 envia(){const s=this.text();for(const w of this.ctx.getWebSockets())try{w.send(s)}catch{}}
 async posa(i){i.vist=Date.now();this.L.set(i.id,i);await this.ctx.storage.put('c:'+i.id,i);this.envia()}
 async treu(id){if(this.L.delete(id)){await this.ctx.storage.delete('c:'+id);this.envia()}}
 async fetch(){const[a,b]=Object.values(new WebSocketPair());if(this.ctx.getWebSockets().length>500)return json({error:'ple'},503);this.neta();this.ctx.acceptWebSocket(b);b.send(this.text());return new Response(null,{status:101,webSocket:a})}
 webSocketMessage(){}webSocketClose(w){try{w.close()}catch{}}webSocketError(){}}

// Estat d'una sala: S. Jugadors a S.J per id: {id,clau,nom,pers,color,lloc,estat:'demana'|'dins'|'vetat',marxa, fetes,ordre,fi,plega}
export class Cursa extends DurableObject{
 constructor(c,e){super(c,e);respon(c);this.S=null;this.pos={};this.R={};this.ritme=new WeakMap();this.net=true;this.des=0;
  c.blockConcurrencyWhile(async()=>{this.S=await c.storage.get('S')||null;if(this.S?.fase=='cursa')for(const[k,v]of await c.storage.list({prefix:'r:'})){const id=k.slice(2);this.R[id]=v.r;this.pos[id]=v.p}})}
 async crea(o){if(this.S)return;this.S={...o,feta:Date.now(),fase:'sala',J:{},creador:null,seg:1,inici:0};await this.desa();await this.rellotge()}
 // --- desar
 async desa(){await this.ctx.storage.put('S',this.S)}
 async desaR(){this.des=Date.now();const o={};for(const k in this.R)o['r:'+k]={r:this.R[k],p:this.pos[k]};if(Object.keys(o).length)await this.ctx.storage.put(o)}
 async anuncia(){const S=this.S,D=this.dins();if(!D.length||S.fase=='final')return llista(this.env).treu(S.id);await llista(this.env).posa({id:S.id,nom:S.nom,escenari:S.escenari,privada:S.privada,feta:S.feta,fase:S.fase,n:D.length,creador:S.J[S.creador]?.nom||''})}
 // --- jugadors
 dins(){return Object.values(this.S.J).filter(j=>j.estat=='dins')}
 socs(id){return this.ctx.getWebSockets().filter(w=>{const a=w.deserializeAttachment();return a&&a.id===id&&!a.mort})}
 viu(id){return this.socs(id).length>0}
 a(id,o){const s=JSON.stringify(o);for(const w of this.socs(id))try{w.send(s)}catch{}}
 tots(o,menys){const s=JSON.stringify(o);for(const w of this.ctx.getWebSockets()){const a=w.deserializeAttachment();if(!a?.id||a.mort||a.id===menys||this.S.J[a.id]?.estat!='dins')continue;try{w.send(s)}catch{}}}
 minuts(){return CF.minuts[this.S.escenari]}
 // qui encara no està acceptat només veu el nom de la cursa i el creador
 sala(jo){const S=this.S,m=S.J[jo],d=m.estat=='dins',c=S.J[S.creador];return{t:'sala',id:S.id,nom:S.nom,escenari:S.escenari,privada:S.privada,fase:S.fase,creador:S.creador,jo,estat:m.estat,inici:S.inici,ara:Date.now(),minuts:this.minuts(),
  jugadors:(d?Object.values(S.J).filter(j=>j.estat=='dins'||j.estat=='demana'&&jo===S.creador&&this.viu(j.id)):[c,m].filter((x,i,A)=>x&&A.indexOf(x)==i)).map(j=>({id:j.id,nom:j.nom,pers:j.pers,color:j.color,lloc:j.lloc,estat:j.estat,viu:this.viu(j.id),fi:!!(j.fi||j.plega)})),
  ...(S.fase=='cursa'&&d?{fetes:m.fetes,ordre:m.ordre,fi:!!(m.fi||m.plega),pos:Object.fromEntries(this.dins().map(j=>[j.id,this.pos[j.id]?.slice(0,2)])),on:this.pos[jo]?.slice(0,2)}:{})}}
 envSala(){for(const w of this.ctx.getWebSockets()){const a=w.deserializeAttachment();if(a?.id&&!a.mort&&this.S.J[a.id])try{w.send(JSON.stringify(this.sala(a.id)))}catch{}}}
 fora(id,motiu){const m=JSON.stringify({t:'fora',motiu});for(const w of this.socs(id)){w.serializeAttachment({id,mort:1});try{w.send(m);w.close(1000,'fora')}catch{}}}
 entra(j){const us=new Set(this.dins().map(x=>x.color)),l=COLORS.map((_,i)=>i).filter(i=>!us.has(i)),ll=new Set(this.dins().map(x=>x.lloc));j.color=l[crypto.getRandomValues(new Uint32Array(1))[0]%l.length];j.lloc=[...Array(MAXJ).keys()].find(i=>!ll.has(i));j.estat='dins'}
 hereu(){const S=this.S,D=this.dins().filter(j=>this.viu(j.id)).sort((a,b)=>a.n-b.n);S.creador=(D[0]||this.dins()[0])?.id??null}
 async treu(id){const S=this.S;delete S.J[id];if(S.creador===id)this.hereu();await this.canvi()}
 async canvi(){await this.desa();this.envSala();await this.anuncia();await this.rellotge()}
 // --- connexió
 async fetch(){const[a,b]=Object.values(new WebSocketPair());this.ctx.acceptWebSocket(b);if(this.ctx.getWebSockets().length>60){b.close(1013,'ple');return new Response(null,{status:101,webSocket:a})}b.serializeAttachment({});return new Response(null,{status:101,webSocket:a})}
 massa(w){const a=Date.now(),r=this.ritme.get(w)||{t:a,n:0};r.n=Math.max(0,r.n-(a-r.t)*.025)+1;r.t=a;this.ritme.set(w,r);return r.n>200}
 async webSocketMessage(w,s){if(typeof s!='string'||s.length>1500||this.massa(w))return w.close(1008,'massa');let m;try{m=JSON.parse(s)}catch{return}
  const a=w.deserializeAttachment()||{};if(a.mort)return;if(Array.isArray(m))return a.id&&this.mou(a.id,m);if(!m||typeof m!='object')return;if(m.t=='hola')return a.id?null:this.hola(w,m);
  const S=this.S,jo=S?.J[a.id];if(!jo)return;const cap=S.creador===jo.id,altre=S.J[m.id];
  switch(m.t){
   case'surt':w.serializeAttachment({mort:1});try{w.close(1000,'adeu')}catch{}if(S.fase=='cursa'&&jo.estat=='dins'){if(!jo.fi)jo.plega=true;jo.marxat=true;this.tots({t:'marxa',id:jo.id});if(cap)this.hereu();await this.desa();return this.mirafi()}return this.treu(jo.id);
   case'accepta':if(!cap||S.fase!='sala'||altre?.estat!='demana')return;if(this.dins().length>=MAXJ)return this.a(jo.id,{t:'avis',text:`La cursa és plena: hi caben ${MAXJ} jugadors.`});this.entra(altre);return this.canvi();
   case'rebutja':if(!cap||S.fase!='sala'||!altre||altre===jo||altre.estat=='vetat')return;altre.estat='vetat';this.fora(altre.id,'rebutjat');return this.canvi();
   case'escenari':if(!cap||S.fase!='sala'||!Object.hasOwn(ESC,m.escenari))return;S.escenari=m.escenari;return this.canvi();
   // xat: només entre els que són a dins, i com a molt uns cinc missatges seguits
   case'xat':{if(jo.estat!='dins')return;const tx=text(m.text,80);if(!tx)return;const a=Date.now(),r=(this.xats||={})[jo.id]||={n:0,t:a};r.n=Math.max(0,r.n-(a-r.t)/2500);r.t=a;if(r.n>4)return;r.n++;return this.tots({t:'xat',id:jo.id,text:lleig(tx)?'…':tx})}
   case'inicia':return cap&&S.fase=='sala'?this.inicia():null;
   case'torna':return cap&&S.fase=='final'?this.tornaSala():null;
   case'fita':return this.fita(jo,m);case'arriba':return this.arriba(jo,m);
   case'plega':if(S.fase!='cursa'||jo.fi||jo.plega)return;jo.plega=true;this.tots({t:'marxa',id:jo.id});await this.desa();return this.mirafi()}}
 async hola(w,m){const S=this.S,no=x=>{w.serializeAttachment({mort:1});w.send(JSON.stringify({t:'fora',motiu:x}));w.close(1000,'fora')};if(!S)return no('noexisteix');
  const clau=String(m.clau||'');if(!/^[0-9a-f-]{36}$/.test(clau))return no('dades');let j=Object.values(S.J).find(x=>x.clau===clau);
  if(j?.estat=='vetat')return no('rebutjat');if(j?.marxat)return no('marxat');
  if(j){this.fora(j.id,'altra');w.serializeAttachment({id:j.id});delete j.marxa;if(S.fase=='final'){w.send(JSON.stringify(this.sala(j.id)));if(j.estat=='dins')w.send(await this.ctx.storage.get('F')||'{}');await this.desa();return this.envSala()}return this.canvi()}
  const nom=text(m.nom,16);if(!nom||!PERSONATGES.includes(m.pers))return no('dades');if(lleig(nom))return no('nom');if(S.fase!='sala')return no('comencada');
  const D=this.dins(),primer=!D.length;if(!primer&&D.length>=MAXJ)return no('plena');if(Object.values(S.J).filter(x=>x.estat=='demana').length>=DEMANDES)return no('plena');
  // dos noms iguals confondrien: el segon porta un número
  let n=nom,k=2;while(Object.values(S.J).some(x=>x.estat!='vetat'&&x.nom.toLowerCase()==n.toLowerCase()))n=`${nom.slice(0,14)} ${k++}`;
  j={id:'j'+S.seg,n:S.seg++,clau,nom:n,pers:m.pers,color:null,lloc:null,estat:'demana'};S.J[j.id]=j;if(primer){this.entra(j);S.creador=j.id}w.serializeAttachment({id:j.id});return this.canvi()}
 async webSocketClose(w){const a=w.deserializeAttachment();try{w.close()}catch{}if(!a?.id||a.mort)return;w.serializeAttachment({id:a.id,mort:1});const S=this.S,j=S?.J[a.id];if(!j||this.viu(j.id))return;j.marxa=Date.now();
  if(S.fase=='cursa')this.tots({t:'viu',id:j.id,viu:false});return this.canvi()}
 webSocketError(w){return this.webSocketClose(w)}
 // --- cursa
 async inicia(){const S=this.S;if(this.dins().filter(j=>this.viu(j.id)).length<2)return this.a(S.creador,{t:'avis',text:'Cal que hi hagi algú més connectat per començar.'});
  for(const j of Object.values(S.J))if(j.estat!='dins'){if(j.estat=='demana')this.fora(j.id,'comencada');delete S.J[j.id]}
  S.fase='cursa';S.inici=Date.now()+COMPTE;this.R={};this.pos={};for(const j of this.dins()){Object.assign(j,{fetes:{},ordre:[],m:0});delete j.fi;delete j.plega;const l=lloc(ESC[S.escenari],j.lloc);this.pos[j.id]=[...l,S.inici,60];this.R[j.id]=[[...l.map(Math.round),0]]}
  await this.desaR();await this.canvi()}
 // la posició compta si s'hi pot haver arribat corrent: cada segon dona dret a uns metres, i se'n poden acumular (una connexió que va a batzegades)
 // el recorregut porta l'hora de cada punt, en dècimes de segon, per a la repetició. Si algú ha estat quiet, també s'apunta fins quan
 dec(a){return Math.max(0,Math.round((a-this.S.inici)/100))}
 val(j,x,z){const a=Date.now(),p=this.pos[j.id];if(!p||a<this.S.inici-500)return false;const M=Math.min(VMAX*90,p[3]+VMAX*Math.max(0,a-p[2])/1000),d=Math.hypot(x-p[0],z-p[1]),ab=[Math.round(p[0]),Math.round(p[1]),this.dec(p[2])];p[2]=a;if(d>M){p[3]=M;return false}p[0]=x;p[1]=z;p[3]=M-d;j.m+=d;const r=this.R[j.id],u=r[r.length-1];if(Math.hypot(u[0]-x,u[1]-z)>5&&r.length<4000){if(ab[2]-u[2]>25)r.push(ab);r.push([Math.round(x),Math.round(z),this.dec(a)])}return true}
 // [rellotge, x, z, alçada, cos, mirada, velocitat, marques]
 mou(id,m){const S=this.S,j=S?.J[id];if(!j||S.fase!='cursa'||j.estat!='dins'||j.fi||j.plega||m.length!=8)return;const v=[num(m[0],1e5),num(m[1],LIM),num(m[2],LIM),num(m[3],5),num(m[4],1e3),num(m[5],1e3),num(m[6],20),num(m[7],7)];if(v.includes(null)||Date.now()<S.inici-500)return;
  if(!this.val(j,v[1],v[2])){const p=this.pos[id];return this.a(id,{t:'enrere',x:p[0],z:p[1]})}this.tots(['p',id,...v],id);if(Date.now()-this.des>CADENCA)return this.desaR()}
 temps(){return Math.max(0,(Date.now()-this.S.inici)/1000)}
 async fita(j,m){const S=this.S,E=ESC[S.escenari],f=E.fites.find(f=>f[0]===m.c);if(S.fase!='cursa'||!f||j.fi||j.plega)return;if(j.fetes[f[0]]!==undefined)return this.a(j.id,{t:'fita',id:j.id,c:f[0],temps:j.fetes[f[0]]});
  const x=num(m.x,LIM),z=num(m.z,LIM);if(x===null||z===null||!this.val(j,x,z)||Math.hypot(x-f[1],z-f[2])>ABAST+.5)return this.a(j.id,{t:'nofita',c:f[0]});const t=Math.round(this.temps()*10)/10;j.fetes[f[0]]=t;j.ordre.push(f[0]);this.tots({t:'fita',id:j.id,c:f[0],temps:t});await this.desa()}
 async arriba(j,m){const S=this.S,E=ESC[S.escenari];if(S.fase!='cursa'||j.fi||j.plega||!j.ordre.length)return;const x=num(m.x,LIM),z=num(m.z,LIM);if(x===null||z===null||!this.val(j,x,z)||Math.hypot(x-E.sortida[0],z-E.sortida[1])>ABAST+1.2)return this.a(j.id,{t:'noarriba'});
  j.fi=Math.round(this.temps()*10)/10;this.tots({t:'arriba',id:j.id,temps:j.fi});await this.desa();return this.mirafi()}
 async mirafi(){if(this.S.fase=='cursa'&&this.dins().every(j=>j.fi||j.plega))return this.acaba();await this.anuncia();await this.rellotge()}
 // primer qui ha tornat, per punts i després per hora d'arribada; després qui no ha tornat
 async acaba(){const S=this.S,E=ESC[S.escenari],L=this.dins().map(j=>{const p=punts(E,j.fetes),t=j.fi||0,q=t?multa(t,this.minuts()):0;return{id:j.id,nom:j.nom,pers:j.pers,color:j.color,punts:p,multa:q,total:Math.max(0,p-q),temps:t,m:Math.round(j.m),fetes:j.fetes,ordre:j.ordre,rastre:this.R[j.id]||[]}}).sort((a,b)=>!a.temps-!b.temps||b.total-a.total||a.temps-b.temps||b.punts-a.punts);
  let k=0;L.forEach((l,i)=>{const u=L[i-1];l.lloc=l.temps?(u&&u.total===l.total&&u.temps===l.temps?k:k=i+1):0});
  const F=JSON.stringify({t:'final',escenari:S.escenari,minuts:this.minuts(),L});S.fase='final';S.acabada=Date.now();for(const j of this.dins())if(j.marxat)delete S.J[j.id];if(!S.J[S.creador])this.hereu();
  await this.ctx.storage.put('F',F);await this.ctx.storage.delete([...Object.keys(this.R)].map(k=>'r:'+k));await this.desa();this.envSala();for(const w of this.ctx.getWebSockets()){const a=w.deserializeAttachment();if(a?.id&&!a.mort)try{w.send(F)}catch{}}this.R={};this.pos={};await this.anuncia();await this.rellotge()}
 async tornaSala(){const S=this.S;S.fase='sala';S.inici=0;S.feta=Date.now();await this.ctx.storage.delete('F');return this.canvi()}
 // --- una sola alarma per a tot el que venç
 async rellotge(){const S=this.S;if(!S)return;const T=[];if(S.fase=='cursa')T.push(S.inici+(this.minuts()*60+MARGE)*1000);else for(const j of Object.values(S.J))if(j.marxa&&j.estat!='vetat')T.push(j.marxa+ABSENT);if(S.fase!='cursa'&&!Object.values(S.J).some(j=>j.estat=='dins'))T.push(Date.now()+ABSENT);T.push(Date.now()+18e5);await this.ctx.storage.setAlarm(Math.max(Date.now()+200,Math.min(...T)))}
 async alarm(){const S=this.S,a=Date.now();if(!S)return;if(S.fase=='cursa'){if(a>=S.inici+(this.minuts()*60+MARGE)*1000)return this.acaba();await this.anuncia();return this.rellotge()}
  let c=false;for(const j of Object.values(S.J))if(j.estat!='vetat'&&!this.viu(j.id)&&(!j.marxa||a-j.marxa>=ABSENT)){delete S.J[j.id];c=true;if(S.creador===j.id)this.hereu()}
  if(!this.dins().length&&a-S.feta>=ABSENT-1000){for(const w of this.ctx.getWebSockets())try{w.send('{"t":"fora","motiu":"noexisteix"}');w.close(1000,'fora')}catch{}await llista(this.env).treu(S.id);this.S=null;await this.ctx.storage.deleteAlarm();return this.ctx.storage.deleteAll()}
  if(c)return this.canvi();await this.anuncia();return this.rellotge()}}
