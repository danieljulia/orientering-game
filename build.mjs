import{build}from'esbuild';import fs from'fs';import{createHash}from'crypto';
// els sons van a part del joc. L'adreça porta la seva empremta: si no canvien, el navegador no els torna a baixar
const SONS=['efectes','vent','ocells'],SV=createHash('sha1');for(const s of SONS)SV.update(fs.readFileSync(`sons/${s}.mp3`));
const r=await build({entryPoints:['src/main.js'],bundle:true,minify:true,format:'esm',target:'es2022',write:false,legalComments:'inline',loader:{'.jpg':'base64','.svg':'text'},define:{SONS_V:JSON.stringify(SV.digest('hex').slice(0,8))}});
const idi=await build({entryPoints:['src/idioma.js'],bundle:true,minify:true,format:'iife',target:'es2022',write:false,charset:'utf8',loader:{'.txt':'text'}});
fs.mkdirSync('dist',{recursive:true});fs.writeFileSync('dist/joc.js',`(async()=>{'use strict';\n${r.outputFiles[0].text}\n})();`);fs.writeFileSync('dist/idioma.js',idi.outputFiles[0].text);
// una pàgina per idioma, ja traduïda i amb els seus metatags. L'arrel (/) és la catalana, i porta qui hi entra a l'idioma triat o al del navegador
const WEB='https://orientacio.orientacio.workers.dev/',IDI=['ca','es','en','sv'],LOC=['ca_ES','es_ES','en_GB','sv_SE'],V=Date.now().toString(36),TX=fs.readFileSync('src/textos.txt','utf8').split('\n').filter(Boolean).map(l=>l.split(' | '));
const pagina=(l,arrel)=>{const n=IDI.indexOf(l),D=new Map(TX.map(c=>[c[0],c[n]])),net=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'),tr=t=>D.has(t)?net(D.get(t)):t;
 let h=fs.readFileSync('src/index.html','utf8').split(/(<(?:style|script)[^>]*>[\s\S]*?<\/(?:style|script)>)/).map((p,i)=>i%2?p:p.replace(/>([^<]+)</g,(m,t)=>'>'+t.replace(t.trim(),()=>tr(t.trim()))+'<').replace(/( (?:aria-label|placeholder|title|alt|content)=")([^"]+)"/g,(m,a,t)=>a+tr(t)+'"')).join('');
 const U=WEB+(arrel?'':l+'/'),posa=(a,b)=>{if(!h.includes(a))throw Error('index.html: falta '+a);h=h.replaceAll(a,b)};
 posa('<html lang="ca">',`<html lang="${l}">`);posa(`<link rel="canonical" href="${WEB}">`,`<link rel="canonical" href="${U}">`+IDI.map(x=>`<link rel="alternate" hreflang="${x}" href="${WEB}${x}/">`).join('')+`<link rel="alternate" hreflang="x-default" href="${WEB}">`);
 posa(`<meta property="og:url" content="${WEB}">`,`<meta property="og:url" content="${U}">`);posa('<meta property="og:locale" content="ca_ES">',`<meta property="og:locale" content="${LOC[n]}">`+LOC.filter(x=>x!=LOC[n]).map(x=>`<meta property="og:locale:alternate" content="${x}">`).join(''));posa('portada.jpg',`portada-${l}.jpg`);
 h=h.replace('src="idioma.js"',`src="idioma.js?v=${V}"`);posa("fetch('joc.js')",`fetch('joc.js?v=${V}')`);posa('MIDA_JOC',fs.statSync('dist/joc.js').size);
 // primer ?lang=, després l'idioma triat, després els del navegador; si no n'hi ha cap dels quatre, anglès
 if(arrel)posa('<meta charset="utf-8">',`<meta charset="utf-8"><script>{const q=new URLSearchParams(location.search),I=${JSON.stringify(IDI)};let d;try{d=localStorage.getItem('orientacio-idioma')}catch{}const l=[q.get('lang'),d,...(navigator.languages||[navigator.language]).map(x=>String(x).slice(0,2).toLowerCase())].find(x=>I.includes(x))||'en';q.delete('lang');location.replace('/'+l+'/'+(q.size?'?'+q:''))}</script>`);
 return h};
fs.writeFileSync('dist/index.html',pagina('ca',true));for(const l of IDI){fs.mkdirSync('dist/'+l,{recursive:true});fs.writeFileSync(`dist/${l}/index.html`,pagina(l))}
// config.js s'enllaça, no es copia: així es pot retocar sense tornar a construir
try{fs.unlinkSync('dist/config.js')}catch{}fs.symlinkSync('../src/config.js','dist/config.js');
for(const f of['logo.svg','icona.png',...IDI.map(l=>`portada-${l}.jpg`)])if(fs.existsSync('src/'+f))fs.copyFileSync('src/'+f,'dist/'+f);
fs.mkdirSync('dist/sons',{recursive:true});for(const s of SONS)fs.copyFileSync(`sons/${s}.mp3`,`dist/sons/${s}.mp3`);
fs.writeFileSync('dist/_headers','/sons/*\n  Cache-Control: public, max-age=31536000, immutable\n');
// models de persones, a part del joc
if(fs.existsSync('persones'))fs.cpSync('persones','dist/persones',{recursive:true,filter:f=>!f.includes('cmu')});
console.log('dist/joc.js',(fs.statSync('dist/joc.js').size/1024|0)+' KB');
