// Connexió amb el servidor de curses: si cau, s'hi torna a connectar sola
export class Linia{
 constructor(cami,{obre,rep,estat}){Object.assign(this,{url:new URL(cami,document.baseURI).href.replace(/^http/,'ws'),obre,rep,estat,viva:true,intents:0,ok:false});this.connecta();
  // un senyal cada 10 segons. Si l'anterior no ha tingut resposta, la connexió és morta encara que no ho sembli
  this.pols=setInterval(()=>{if(!this.ok)return;if(this.espera){this.w.close();return this.cau(this.w)}this.espera=true;this.w.send('ping')},10000);this.desp=()=>{if(!this.ok&&this.viva){clearTimeout(this.tm);this.connecta()}};addEventListener('online',this.desp)}
 connecta(){const w=this.w=new WebSocket(this.url);this.espera=false;w.onopen=()=>{if(w!==this.w)return w.close();this.ok=true;this.obre?.();};w.onmessage=e=>{if(w!==this.w)return;this.espera=false;if(e.data=='pong')return;this.intents=0;this.estat?.(true);this.rep(JSON.parse(e.data))};w.onclose=()=>this.cau(w)}
 cau(w){if(w!==this.w)return;this.w=null;this.ok=false;if(!this.viva)return;this.intents++;this.estat?.(false,this.intents);clearTimeout(this.tm);this.tm=setTimeout(()=>this.connecta(),Math.min(5000,400*1.7**this.intents)*(.8+Math.random()*.4))}
 envia(o){if(!this.ok)return false;this.w.send(JSON.stringify(o));return true}
 tanca(o){this.viva=false;if(o)this.envia(o);clearInterval(this.pols);clearTimeout(this.tm);removeEventListener('online',this.desp);const w=this.w;this.w=null;this.ok=false;w&&setTimeout(()=>w.close(),o?300:0)}}
// Qui ets a una cursa ho diu una clau secreta. És de cada pestanya, perquè se'n puguin obrir dues per provar-ho;
// la darrera també queda desada, per tornar a la cursa si es tanca la finestra sense voler
const llegeix=(s,k)=>{try{return JSON.parse(s.getItem(k))}catch{return null}},K='orientacio-cursa';let meva=null;
const agafa=clau=>!navigator.locks?Promise.resolve(true):new Promise(f=>navigator.locks.request('orientacio-'+clau,{ifAvailable:true},l=>{f(!!l);return l?new Promise(()=>{}):null}).catch(()=>f(true)));
async function pren(clau){if(meva===clau)return true;if(!await agafa(clau))return false;meva=clau;return true}
export async function clau(){if(meva)return meva;const d=llegeix(sessionStorage,K);if(d?.clau&&await pren(d.clau))return meva;const c=crypto.randomUUID?crypto.randomUUID():'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,n=>(n^crypto.getRandomValues(new Uint8Array(1))[0]&15>>n/4).toString(16));await pren(c);return c}
export function recorda(id,nom){const d=JSON.stringify({id,nom,clau:meva});try{sessionStorage.setItem(K,d);localStorage.setItem(K,d)}catch{}}
export function oblida(){try{const m=llegeix(localStorage,K);if(m?.clau===meva)localStorage.removeItem(K);sessionStorage.setItem(K,JSON.stringify({clau:meva}))}catch{}}
// la cursa on eres, si n'hi ha cap que no estigui oberta en una altra pestanya
export async function pendent(){const s=llegeix(sessionStorage,K);if(s?.id)return s;const d=llegeix(localStorage,K);if(!d?.id)return null;if(d.clau!==meva&&navigator.locks){const q=await navigator.locks.query();if(q.held.some(l=>l.name=='orientacio-'+d.clau))return null}return d}
export const prenPendent=d=>pren(d.clau);
