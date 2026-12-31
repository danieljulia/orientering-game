import{build}from'esbuild';import fs from'fs';
const r=await build({entryPoints:['src/main.js'],bundle:true,minify:true,format:'esm',target:'es2022',write:false,legalComments:'inline',loader:{'.jpg':'base64','.mp3':'base64','.svg':'text'}});
const idi=await build({entryPoints:['src/idioma.js'],bundle:true,minify:true,format:'iife',target:'es2022',write:false,charset:'utf8',loader:{'.txt':'text'}});
fs.mkdirSync('dist',{recursive:true});fs.writeFileSync('dist/joc.js',`(async()=>{'use strict';\n${r.outputFiles[0].text}\n})();`);fs.writeFileSync('dist/idioma.js',idi.outputFiles[0].text);fs.writeFileSync('dist/index.html',fs.readFileSync('src/index.html','utf8').replace(/src="(joc|idioma)\.js"/g,(_,f)=>`src="${f}.js?v=${Date.now().toString(36)}"`));
// config.js s'enllaça, no es copia: així es pot retocar sense tornar a construir
try{fs.unlinkSync('dist/config.js')}catch{}fs.symlinkSync('../src/config.js','dist/config.js');
for(const f of['logo.svg','icona.png','portada.jpg'])if(fs.existsSync('src/'+f))fs.copyFileSync('src/'+f,'dist/'+f);
// models de persones, a part del joc
if(fs.existsSync('persones'))fs.cpSync('persones','dist/persones',{recursive:true,filter:f=>!f.includes('cmu')});
console.log('dist/joc.js',(fs.statSync('dist/joc.js').size/1024|0)+' KB');
