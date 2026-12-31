// Normes que comparteixen el joc i el servidor
export const ABAST=2.1,MULTA=10,MAXJ=8,MARGE=180; // marge: segons després del temps límit fins que es tanca la cursa
export const PERSONATGES=['corredor','corredora','corredor2','corredora2'];
// colors de dorsal: prou diferents entre ells i del verd del bosc
export const COLORS=[['vermell','#d8232a'],['blau','#1f6fd6'],['groc','#f2c414'],['blanc','#f1f1ec'],['lila','#8a3fd1'],['turquesa','#17b8b0'],['rosa','#f06bb0'],['negre','#26262b']];
export const punts=(es,fetes)=>es.fites.reduce((a,f)=>a+(fetes[f[0]]!==undefined?f[3]:0),0);
export const multa=(t,minuts)=>{const q=t-minuts*60;return q>0?Math.ceil(q/60)*MULTA:0};
// la sortida és al voltant del triangle: cadascú té el seu lloc
export const lloc=(es,i)=>{const w=i/MAXJ*6.2832+.4;return[es.sortida[0]+Math.cos(w)*2.3,es.sortida[1]+Math.sin(w)*2.3]};
const net=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/0/g,'o').replace(/[1!|]/g,'i').replace(/3/g,'e').replace(/[4@]/g,'a').replace(/[5$]/g,'s');
const MAL=/\b(put[aeo]s?|puto?n|cabr[oa]n?s?|merd[ae]s?|mierdas?|colla?ons|cony|conyo|cono|gilipolles|gilipollas|subnormal|maric[oa]n?e?s?|malparit|fill de puta|hijo ?de ?puta|hijoputa|follar|polla|zorra|fuck\w*|shit\w*|bitch\w*|cunt|nigger|nigga|faggot|asshole|nazi|hitler|retard)\b/;
export const text=(s,n)=>String(s??'').replace(/[\p{C}<>]/gu,'').replace(/\s+/g,' ').trim().slice(0,n);
export const lleig=s=>MAL.test(net(s));
