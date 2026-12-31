// El que el joc necessita de l'idioma triat (idioma.js). Fora del navegador, o si no s'ha pogut llegir, tot queda en català
const I=globalThis.IDIOMA;
export const LANG=I?.LANG||'ca',T=I?.T||((s,...v)=>Array.isArray(s)?s.reduce((a,p,i)=>a+v[i-1]+p):s);
export const DATES={ca:'ca',es:'es',en:'en-GB',sv:'sv'}[LANG];
export const km=m=>`${(m/1000).toFixed(1).replace('.',LANG=='en'?'.':',')} km`;
export const RUMBS={ca:['N','NE','E','SE','S','SO','O','NO'],es:['N','NE','E','SE','S','SO','O','NO'],en:['N','NE','E','SE','S','SW','W','NW'],sv:['N','NO','Ö','SO','S','SV','V','NV']}[LANG];
// rivals virtuals: el nom i el model de persona
const P=['corredor','corredora','corredor2','corredora2'];
export const GENT={ca:['Nil','Ona','Pol','Laia','Jan','Bruna','Arnau','Mar'],es:['Hugo','Lucía','Pablo','Carmen','Diego','Elena','Álvaro','Marta'],en:['Jack','Emily','Oliver','Grace','Harry','Chloe','Finn','Ruby'],sv:['Erik','Elsa','Nils','Astrid','Oskar','Maja','Gustav','Freja']}[LANG].map((n,i)=>[n,P[i%4]]);
