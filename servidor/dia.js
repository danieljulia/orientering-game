// Cursa del dia: un bosc per dia, igual per a tothom, amb un sol intent que compta. Cada dia té el seu objecte, que s'esborra al cap d'uns mesos
import{DurableObject}from'cloudflare:workers';import DIES from'./dies.json';import{ABAST,punts,multa}from'../src/normes.js';
export const PRIMER='2026-12-31';const DIAMS=864e5,V=globalThis.CONFIG.velocitat.correr*1.25,CAP=5000,GUARDA=120;
// el dia canvia a mitjanit d'aquí, sigui on sigui el servidor
const FM=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}),ara=()=>Object.fromEntries(FM.formatToParts(new Date()).map(p=>[p.type,p.value]));
export const avui=()=>{const a=ara();return`${a.year}-${a.month}-${a.day}`};
export const falten=()=>{const a=ara();return 86400-(a.hour*3600+a.minute*60+ +a.second)};
const num=d=>Math.round((Date.parse(d)-Date.parse(PRIMER))/DIAMS);
// els dies que han de venir no es poden mirar
export const valid=d=>/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&num(d)>=0&&d<=avui();
export function delDia(d){const{pe,ob,ro,...e}=DIES[num(d)%DIES.length];return{...e,id:'d'+d,dia:d,nom:'Cursa del dia',text:`${pe<.147?'Terreny suau':pe<.156?'Relleu mitjà':'Molts turons i clots'}${ro>.42?', amb rouredes espesses':ob>.32?', amb força clarianes':''}.`,minuts:e.volta<2000?10:e.volta<2120?11:e.volta<2230?12:13}}
export class Dia extends DurableObject{
 constructor(c,e){super(c,e);this.J=new Map();this.ips=new Map();this.L=null;c.blockConcurrencyWhile(async()=>{for(const[k,v]of await c.storage.list({prefix:'j:'}))this.J.set(k.slice(2),v)})}
 // primer més punts, i si empaten, menys temps. Només es classifica qui ha tornat a la sortida
 llista(){if(this.L)return this.L;const L=[...this.J.values()].filter(j=>j.temps>0).sort((a,b)=>b.total-a.total||a.temps-b.temps);let k=0;L.forEach((j,i)=>{const u=L[i-1];j.lloc=u&&u.total===j.total&&u.temps===j.temps?k:k=i+1});return this.L=L}
 taula(id,max=10){const f=({id,nom,lloc,total,temps,n})=>({id,nom,lloc,total,temps,n}),L=this.llista(),j=id&&[...this.J.values()].find(j=>j.id===id);return{n:L.length,taula:L.slice(0,max).map(f),jo:j?{...f(j),lloc:j.temps>0?j.lloc:0,fet:j.fet||false}:null}}
 async surt(dia,clau,nom,ip){const v=this.J.get(clau);if(v)return{ja:true,error:'Ja has gastat l’intent d’avui.',id:v.id};const n=this.ips.get(ip)||0;if(this.J.size>=CAP||n>=60)return{error:'Avui ja no hi cap ningú més.'};this.ips.set(ip,n+1);
  const j={id:crypto.randomUUID().slice(0,8),nom,t0:Date.now(),total:0,temps:0,n:0};this.J.set(clau,j);if(this.J.size==1)await this.ctx.storage.setAlarm(Date.now()+GUARDA*DIAMS);await this.ctx.storage.put('j:'+clau,j);return{id:j.id}}
 // els punts els compta el servidor, i els temps han de ser possibles: ni més llargs que el que ha passat ni més ràpids que corrent
 async arriba(dia,clau,b){const j=this.J.get(clau),es=delDia(dia);if(!j)return{error:'sense sortida'};if(j.fet)return this.taula(j.id);
  const F=Array.isArray(b.fetes)&&b.fetes.length<=10?b.fetes:null,t=b.temps,no={error:'Aquest resultat no quadra.'};if(!F||!Number.isFinite(t)||t<0)return no;let p=es.sortida,u=0;const fetes={},cap=(q,s)=>Number.isFinite(s)&&s>=u&&Math.hypot(q[0]-p[0],q[1]-p[1])-2*ABAST-3<=V*(s-u)+1;
  for(const x of F){const f=Array.isArray(x)&&es.fites.find(f=>f[0]===x[0]);if(!f||fetes[f[0]]!==undefined||!cap([f[1],f[2]],x[1]))return no;fetes[f[0]]=u=x[1];p=[f[1],f[2]]}
  if(t&&(!F.length||!cap(es.sortida,t)))return no;if(Math.max(t,u)>(Date.now()-j.t0)/1000+2)return no;
  Object.assign(j,{fet:true,total:Math.max(0,punts(es,fetes)-(t?multa(t,es.minuts):0)),temps:Math.round(t*10)/10,n:F.length});this.L=null;await this.ctx.storage.put('j:'+clau,j);return this.taula(j.id)}
 async alarm(){this.J.clear();this.L=null;await this.ctx.storage.deleteAll()}}
