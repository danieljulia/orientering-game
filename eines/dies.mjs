// Recull de boscos per a la cursa del dia: un per dia, a servidor/dies.json.  npm run dies [quants]
// Es fa per endavant i no a cada navegador, perquè tothom tingui exactament les mateixes fites. Quan s'acaba, torna a començar
import fs from'fs';import os from'os';import{Worker,isMainThread,parentPort,workerData}from'worker_threads';import{traca,llacs}from'./tracat.mjs';import{setLlavor,fondaria}from'../src/mon.js';
if(!isMainThread){for(let ll=workerData.a;;ll+=workerData.p){const t=traca(ll);if(!t||t.var<4||t.ob<.05||t.ob>.35||t.ro>.55||t.L<1700||t.L>2350){parentPort.postMessage({ll});continue}
 const e={llavor:ll,sortida:[t.s.x,t.s.z],fites:t.F.map(f=>[f.codi,f.x,f.z,f.punts,f.desc])},L=llacs(e).T.map(t=>[t.x,t.z,t.niv]),pt=[e.sortida,...e.fites.map(f=>[f[1],f[2]])];
 // cap fita dins l'aigua
 setLlavor(ll,L,pt);if(pt.some(p=>fondaria(...p)>0)){parentPort.postMessage({ll});continue}
 parentPort.postMessage({ll,d:{...e,volta:Math.round(t.L),pe:+t.pe.toFixed(3),ob:+t.ob.toFixed(2),ro:+t.ro.toFixed(2),llacs:L}})}}
else{const Q=+process.argv[2]||366,p=Math.max(1,Math.min(4,os.cpus().length-2)),D=[];let vist=0;const T=Date.now();
 // comença per llavors que no fan servir els boscos fixos
 const W=Array.from({length:p},(_,i)=>new Worker(new URL(import.meta.url),{workerData:{a:1001+i,p}}));
 for(const w of W){w.on('error',e=>{throw e});w.on('message',m=>{vist++;if(!m.d||D.length>=Q)return;D.push(m.d);if(D.length%50==0)console.log(D.length,'de',Q,(Date.now()-T)/1e3|0,'s');if(D.length==Q){W.forEach(w=>w.terminate());
  // barrejats, però sempre igual: el relleu canvia d'un dia a l'altre
  D.sort((a,b)=>(a.llavor*7919%10007)-(b.llavor*7919%10007));fs.writeFileSync('servidor/dies.json','[\n'+D.map(d=>JSON.stringify(d)).join(',\n')+'\n]\n');const v=k=>D.map(d=>d[k]).sort((a,b)=>a-b),q=k=>{const u=v(k);return[0,.33,.66,.999].map(f=>u[f*u.length|0]).join(' ')};console.log(D.length,'boscos de',vist,'llavors, pendent',q('pe'),'obert',q('ob'),'roureda',q('ro'),'volta',q('volta'))}})}}
