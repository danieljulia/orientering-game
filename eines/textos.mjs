// Comprova les traduccions: cada text de la pàgina i cada T`…` o T('…') del codi ha de ser a tots els idiomes.  npm run textos
import fs from'fs';
export function literals(s){const L=[];let i=0;const n=s.length,pre=()=>{let k=i-1;while(k>=0&&/\s/.test(s[k]))k--;return s.slice(Math.max(0,k-7),k+1)};
 const plantilla=t=>{const a=i++;let clau='',v=0;while(s[i]!='`'){if(s[i]=='\\'){clau+=s[i+1];i+=2}else if(s[i]=='$'&&s[i+1]=='{'){i+=2;clau+=`{${v++}}`;codi('}');i++}else clau+=s[i++]}i++;L.push({a,clau,t,p:1})};
 const codi=fi=>{let prof=0;while(i<n){const c=s[i];if(c=='/'&&s[i+1]=='/'){while(i<n&&s[i]!='\n')i++}else if(c=='/'&&s[i+1]=='*'){i=s.indexOf('*/',i)+2}else if(c=='"'||c=="'"){const a=i,t=/(^|[^\w$.])T\($/.test(pre());let k='';i++;while(s[i]!=c){if(s[i]=='\\'){const m=/^\\u\{?([0-9a-f]{4})\}?/i.exec(s.slice(i));if(m){k+=String.fromCharCode(parseInt(m[1],16));i+=m[0].length}else{k+=s[i+1]=='n'?'\n':s[i+1];i+=2}}else k+=s[i++]}i++;L.push({a,clau:k,t})}
   else if(c=='`')plantilla(/(^|[^\w$.])T$/.test(pre()));else if(c=='/'&&/([(,=:[!&|?{};>~+\-*%^]|return|case)$/.test(pre())){i++;let cl=false;while(s[i]!='/'||cl){if(s[i]=='\\')i++;else if(s[i]=='[')cl=true;else if(s[i]==']')cl=false;i++}i++}
   else{if(c=='{')prof++;if(c=='}'){if(!prof&&fi)return;prof--}i++}}};codi();return L}
// textos de la pàgina: el que hi ha entre etiquetes i els atributs que es llegeixen
export const html=s=>{s=s.replace(/<(style|script)[^>]*>[\s\S]*?<\/\1>/g,'');return[...[...s.matchAll(/>([^<]+)</g)].map(m=>m[1].trim()),...[...s.matchAll(/ (?:aria-label|placeholder|title|alt|content)="([^"]+)"/g)].map(m=>m[1])].map(t=>t.replace(/&amp;/g,'&'))};
const F=['main','multi','escola','dia','comparteix','repeticio','bots'],lle=f=>fs.readFileSync(f,'utf8'),lletres=t=>/[a-zà-ú]{2}/i.test(t);
const cal=new Map(),posa=(k,on)=>cal.has(k)||cal.set(k,on),mal=[];let D=new Map();
lle('src/textos.txt').split('\n').forEach((l,i)=>{if(!l)return;const c=l.split(' | ');if(c.length!=4||c.some(x=>!x))mal.push(`línia ${i+1}: calen quatre idiomes`);if(D.has(c[0]))mal.push(`línia ${i+1}: repetida`);D.set(c[0],c);const v=x=>[...new Set(x.match(/\{\d\}/g)||[])].sort().join();if(c.some(x=>v(x)!=v(c[0])))mal.push(`línia ${i+1}: no coincideixen els {n}`);if(/["'´`]/.test(c.slice(1).join('')))mal.push(`línia ${i+1}: cometes rectes`)});
const solts=[];for(const f of F){const s=lle(`src/${f}.js`);for(const m of s.matchAll(/(?:\$|mostra|fase|getElementById)\(T[(`][^)]*\)/g))mal.push(`src/${f}.js: T on va un identificador, ${m[0]}`);for(const l of literals(s)){const on=`src/${f}.js:${s.slice(0,l.a).split('\n').length}`;if(l.t)posa(l.clau,on);else if(D.has(l.clau)&&/[A-ZÀ-Ú ’]/.test(l.clau)||/[à-ú’…«·]/.test(l.clau)&&lletres(l.clau))solts.push(on+' '+l.clau.slice(0,90))}}
for(const t of html(lle('src/index.html')))if(lletres(t)&&!/^(https?:|width=|website|ca_ES|summary|#|image\/|Català$|Español$|English$|Svenska$)/.test(t)||t=='o')posa(t,'src/index.html');
// els que arriben com a dades: boscos, colors i missatges del servidor
const{ESCENARIS}=await import('../src/escenaris.js'),{COLORS}=await import('../src/normes.js');for(const e of ESCENARIS){posa(e.nom,'escenaris');posa(e.text,'escenaris');e.fites.forEach(f=>posa(f[4],'escenaris'))}COLORS.forEach(c=>posa(c[0],'normes'));for(const t of['Primavera','Estiu','Tardor','Hivern'])posa(t,'estacions');
for(const f of['index','dia'])for(const l of literals(lle(`servidor/${f}.js`)))if(/^[A-Z].*[a-zà-ú’]{2}.*\.$/.test(l.clau)&&!l.clau.includes('{'))posa(l.clau,'servidor/'+f);
posa('La cursa és plena: hi caben 8 jugadors.','servidor/index');for(const a of['Terreny suau','Relleu mitjà','Molts turons i clots'])for(const b of['',', amb rouredes espesses',', amb força clarianes'])posa(a+b+'.','servidor/dia');
for(const[k,on]of cal)if(!D.has(k))mal.push(`${on}: sense traduir «${k}»`);
const sobren=[...D.keys()].filter(k=>!cal.has(k));if(sobren.length)console.log('no es fan servir:',sobren.join(' / '));if(solts.length)console.log('al codi sense T:\n '+solts.join('\n '));
console.log(mal.length?mal.join('\n'):`${D.size} textos en quatre idiomes, cap de pendent`);process.exit(mal.length||solts.length?1:0)
