// Cursa del dia i reptes: la targeta de la pantalla d'inici, l'únic intent que compta i la classificació. El servidor és a servidor/dia.js
import{T,DATES}from'./t.js';import{ESCENARIS}from'./escenaris.js';import{text,lleig}from'./normes.js';
const $=i=>document.getElementById(i),mmss=t=>`${t/60|0}:${String(t%60|0).padStart(2,'0')}`,mostra=(i,v)=>$(i).hidden=!v;
export const data=(d,o={weekday:'long',day:'numeric',month:'long'})=>new Date(d+'T12:00').toLocaleDateString(DATES,o);
const api=async(c,b)=>{const r=await fetch('api/dia'+c,b?{method:'POST',body:JSON.stringify(b)}:{cache:'no-store'});let j={};try{j=await r.json()}catch{}return{...j,ok:r.ok,codi:r.status}};
export class CursaDia{
 // x: {desat, desa, prepara(), corre(es, compta)}
 constructor(x){this.x=x;this.D=null;const d=x.desat;d.dies||={};d.clau||=crypto.randomUUID?crypto.randomUUID():'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,n=>(n^crypto.getRandomValues(new Uint8Array(1))[0]&15>>n/4).toString(16));for(const k of Object.keys(d.dies).sort().slice(0,-60))delete d.dies[k];x.desa();
  // enllaç d'un repte: ?dia=2026-12-31&punts=120&segons=572 o ?escenari=mosaic&punts=120&segons=572
  const q=new URLSearchParams(location.search),n=(k,m)=>{const v=+q.get(k);return Number.isFinite(v)&&v>0&&v<=m?Math.round(v):0},p=n('punts',300),esc=ESCENARIS.find(e=>e.id==q.get('escenari')),dia=/^\d{4}-\d\d-\d\d$/.test(q.get('dia')||'')?q.get('dia'):null;
  this.repte=dia||p&&esc?{dia,es:dia?null:esc,punts:p,temps:n('segons',7200)}:null;
  $('dib').onclick=()=>this.surt();$('reb').onclick=()=>this.accepta();
  for(const b of['dir','fdr'])$(b).onclick=()=>this.ranquing(null,$(b));$('rae').onclick=()=>this.ranquing(this.salta(-1));$('ras').onclick=()=>this.ranquing(this.salta(1));$('rat2').onclick=()=>this.tanca();$('ran').addEventListener('keydown',e=>{e.stopPropagation();if(e.key=='Escape')this.tanca()})}
 // rànquing sencer d'un dia: tothom qui ha tornat a la sortida, amb els punts, les fites i el temps
 salta(n){return new Date(Date.parse(this.rd)+n*864e5).toISOString().slice(0,10)}
 tanca(){mostra('ran',false);this.rob?.focus()}
 async ranquing(d,bo){if(bo){this.rob=bo;d=bo.id=='fdr'&&this.compta||this.D?.dia;if(!d)return;mostra('ran',true);$('rat2').focus()}
  this.rd=d;const m=this.meu(d),txt=t=>{$('ram').textContent=t;mostra('ram',!!t)};$('rad').textContent=data(d).replace(/^./,c=>c.toUpperCase());$('rae').disabled=d<=(this.D?.primer||d);$('ras').disabled=d>=(this.D?.dia||d);
  mostra('rac',false);txt(T('Buscant els resultats…'));let D;try{D=await api(`/${d}?tots${m?.id?'&jo='+m.id:''}`);if(!D.ok)throw 0}catch{if(this.rd==d)txt(T('No s’han pogut llegir els resultats. Mira si tens connexió.'));return}if(this.rd!=d)return;
  const L=[...D.taula];if(D.jo?.lloc&&!L.some(l=>l.id==D.jo.id))L.push(D.jo);$('rab').replaceChildren(...L.map(l=>{const f=document.createElement('tr');for(const v of[l.lloc,l.nom,l.total,l.n,mmss(l.temps)]){const c=document.createElement('td');c.textContent=v;f.append(c)}if(l.id==D.jo?.id)f.className='jo';return f}));mostra('rac',!!L.length);
  txt(D.n?D.n>1?T`${D.n} corredors classificats. Si hi ha empat a punts, guanya qui ha trigat menys.`:'':d==D.avui?T('Encara no s’ha classificat ningú. Pots ser el primer.'):T('Aquest dia no es va classificar ningú.'))}
 meu(d=this.D?.dia){return this.x.desat.dies[d]}
 async mira(){try{await this.pendents();const d=await api(this.id()?'?jo='+this.id():'');if(!d.ok)throw 0;
   // si l'intent d'avui no es va fer amb aquest identificador, es torna a demanar amb el bo
   this.D=d;if(this.meu()?.id&&d.jo?.id!=this.meu().id){const e=await api('?jo='+this.meu().id);if(e.ok)this.D=e}
   const r=this.repte;if(r?.dia&&!r.es){if(r.dia==this.D.dia)r.es=this.D.es;else{const e=await api('/'+r.dia);if(e.ok)r.es=e.es;else this.repte=null}}this.pinta()}
  catch{mostra('dia',false);this.repte?.es?this.pintaRepte():mostra('repte',false)}}
 id(){const k=Object.keys(this.x.desat.dies).sort().pop();return k&&this.x.desat.dies[k].id}
 pinta(){const D=this.D,m=this.meu(),j=D.jo&&m?D.jo:null;mostra('dia',true);$('did').textContent=T`${data(D.dia).replace(/^./,c=>c.toUpperCase())}. ${T(D.es.text)} ${D.es.minuts} minuts.`;
  $('die').textContent=!m?T('El mateix bosc per a tothom. Només compta el primer intent.'):j?.lloc?T`Has fet ${j.total} punts: ${j.lloc==1?T('vas al davant'):T`lloc ${j.lloc} de ${D.n}`}. La pròxima, d’aquí a ${this.falten()}.`:m.pend?T('El teu resultat encara no s’ha pogut enviar.'):T`Avui no t’has classificat. N’hi haurà una altra d’aquí a ${this.falten()}.`;
  $('dit3').replaceChildren(...this.files(D,3));mostra('dit3',!!D.n);mostra('dinl',!m);if(!$('din').value)$('din').value=text(this.x.desat.nom,16);$('dib').textContent=m?T('Torna-hi, sense comptar'):T('Corre la cursa del dia');$('dib').disabled=false;$('dim').textContent='';this.pintaRepte()}
 falten(){const s=this.D.falten;return s>5400?T`${Math.round(s/3600)} hores`:s>3000?T('una hora'):s<90?T('un minut'):T`${Math.round(s/60)} minuts`}
 files(D,n){const L=D.taula.slice(0,n);if(D.jo?.lloc&&!L.some(l=>l.id==D.jo.id))L.push(D.jo);return L.map(l=>{const t=document.createElement('li');for(const[c,v]of[['',l.lloc],['',l.nom],['',T`${l.total} punts`],['',mmss(l.temps)]]){const p=document.createElement('p');p.textContent=v;t.append(p)}if(l.id==D.jo?.id)t.className='jo';return t})}
 pintaRepte(){const r=this.repte,v=!!r?.es&&(r.punts>0||r.dia!=this.D?.dia);mostra('repte',v);if(!v)return;const on=r.dia?r.dia==this.D?.dia?T('a la cursa d’avui'):T`a la cursa del ${data(r.dia,{day:'numeric',month:'long'})}`:T`al bosc «${T(r.es.nom)}»`;$('ret').textContent=r.punts?T('T’han desafiat'):T('Una cursa d’un altre dia');$('rep2').textContent=r.punts?T`Han fet ${r.punts} punts${r.temps?T` en ${mmss(r.temps)}`:''} ${on}. Els pots superar?`:T`T’han enviat la cursa del ${data(r.dia,{day:'numeric',month:'long'})}.`;mostra('reb',r.dia!=this.D?.dia||!r.dia)}
 accepta(){const r=this.repte;if(!r?.es)return;this.x.prepara();this.x.corre(r.es,false)}
 async surt(){const D=this.D,x=this.x,m=this.meu();if(!D)return;x.prepara();if(m)return x.corre(D.es,false);
  const diu=t=>{$('dim').textContent=t;$('dib').disabled=false},nom=text($('din').value,16);if(!nom||lleig(nom)){diu(nom?T('Tria un altre nom.'):T('Posa’t un nom per sortir a la classificació.'));return $('din').focus()}x.desat.nom=nom;x.desa();$('dib').disabled=true;
  let r;try{r=await api(`/${D.dia}/surt`,{clau:x.desat.clau,nom})}catch{return diu(T('Ara no hi ha connexió. L’intent no s’ha gastat.'))}
  if(r.canvi)return this.mira();if(!r.id)return diu(r.error&&T(r.error)||T('No s’ha pogut començar. L’intent no s’ha gastat.'));x.desat.dies[D.dia]={id:r.id};x.desa();if(!r.ok)return this.mira();this.compta=D.dia;x.corre(D.es,true)}
 // envia el resultat; si no hi ha connexió queda desat i es torna a provar en tornar a l'inici
 async arriba(dia,fetes,temps){const m=this.x.desat.dies[dia];m.pend={fetes,temps};this.x.desa();return this.envia(dia)}
 async envia(dia){const m=this.x.desat.dies[dia];let r;try{r=await api(`/${dia}/arriba`,{clau:this.x.desat.clau,...m.pend})}catch{return null}if(r.codi>=500)return null;delete m.pend;this.x.desa();return r}
 async pendents(){for(const[d,m]of Object.entries(this.x.desat.dies))if(m.pend)await this.envia(d)}
 // com ha anat respecte del repte de l'enllaç, si és d'aquest bosc
 contra(es,total,temps){const r=this.repte;if(!r?.punts||r.es?.id!=es.id||!temps)return'';return total>r.punts||total==r.punts&&r.temps&&temps<r.temps?T` Repte superat: n’havien fet ${r.punts}.`:total==r.punts?T(' Has empatat el repte.'):T` No has superat el repte: n’havien fet ${r.punts}.`}}
