// Tria els llacs de cada escenari i els desa a src/escenaris.js:  npm run llacs
// Són clots naturals plens fins a un nivell, lluny de fites, sortida, corriols, murs, roques i barraques
import fs from'fs';import{ESCENARIS}from'../src/escenaris.js';import{llacs}from'./tracat.mjs';
let src=fs.readFileSync('src/escenaris.js','utf8');
for(const e of ESCENARIS){const{T,n}=llacs(e);
 console.log(e.id,'possibles',n,T.map(t=>`(${t.x}, ${t.z}) ${t.area} m², a ${Math.hypot(t.x-e.sortida[0],t.z-e.sortida[1])|0} m de la sortida`).join(' | '));
 src=src.replace(new RegExp(`(\\{id:'${e.id}'.*?sortida:\\[[^\\]]*\\],)(llacs:\\[.*?\\]\\],)?fites`,'s'),(_,a)=>`${a}llacs:${JSON.stringify(T.map(t=>[t.x,t.z,t.niv]))},fites`)}
fs.writeFileSync('src/escenaris.js',src);
