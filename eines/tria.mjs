// Traçador: busca llavors amb bon terreny, hi posa la sortida i 10 fites i ho desa a src/escenaris.js
//   npm run escenaris   (després, npm run llacs per tornar-hi a posar els llacs)
import fs from'fs';import{traca}from'./tracat.mjs';
const T=[];for(let ll=1;ll<=260;ll++){const t=traca(ll);if(t&&t.var>=4&&t.ob>.05&&t.ob<.35&&t.ro<.55)T.push(t)}
console.log('candidats',T.length);
// tres caràcters: suau, variat i trencat
const agafa=(v,ja)=>T.filter(t=>!ja.includes(t)).sort((a,b)=>v(b)-v(a))[0];
const suau=agafa(t=>-t.pe*6+t.ob*1.5-t.L/2500,[]),dur=agafa(t=>t.pe*8+t.turons*.03,[suau]),mig=agafa(t=>t.var*.3+t.ob+t.ro-Math.abs(t.ro-.3)*2-Math.abs(t.pe-.2)*5,[suau,dur]);
const N=[['planer','Bosc planer','Poc desnivell i clarianes: per començar.',suau,10],['mosaic','Mosaic','Pinedes, rouredes i prats barrejats.',mig,12],['turons','Turons i clots','Molt relleu: aquí manen les corbes de nivell.',dur,13]];
let o='// Fet amb eines/tria.mjs. Cada escenari és la llavor del bosc, la sortida i les fites: el terreny el calcula cada navegador\n// fites: [codi, x, z, punts, descripció]\nexport const ESCENARIS=[\n';
for(const[id,nom,text,t,min]of N){console.log(id,'llavor',t.ll,'desnivell',t.des.toFixed(0),'pendent',t.pe.toFixed(3),'obert',t.ob.toFixed(2),'roureda',t.ro.toFixed(2),'volta',t.L.toFixed(0)+' m');console.log('  '+t.F.map(f=>`${f.codi}:${f.punts} ${f.tipus} ${f.ds|0}m camí ${f.dc}`).join(' | '));
 o+=` {id:'${id}',nom:'${nom}',text:'${text}',llavor:${t.ll},minuts:${min},volta:${Math.round(t.L)},sortida:[${t.s.x},${t.s.z}],fites:[\n${t.F.map(f=>`  [${f.codi},${f.x},${f.z},${f.punts},'${f.desc}']`).join(',\n')}]},\n`}
fs.writeFileSync('src/escenaris.js',o+'];\n');
