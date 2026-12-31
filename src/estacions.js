// Les quatre estacions. El bosc és el mateix (la llavor no canvia); canvien els colors, les plantes, la neu, el gel dels llacs i el temps
import{U}from'./llum.js';import{setHivern}from'./mon.js';
export const ESTACIONS=[['primavera','Primavera'],['estiu','Estiu'],['tardor','Tardor'],['hivern','Hivern']];
const IDS=ESTACIONS.map(e=>e[0]),V={primavera:[0,1,0],estiu:[0,0,0],tardor:[1,0,0],hivern:[0,0,1]};
export const estacio={id:'estiu'};
// amb la mateixa llavor (el dia, o l'hora de sortida d'una cursa amb altres) surt la mateixa estació a tothom
export function perLlavor(s){let t=Math.imul((s|0)^(s>>>15)^0x9e3779b9,0x2c1b3c6d);t=Math.imul(t^t>>>12,0x297a2d39);return IDS[((t^t>>>15)>>>0)%4]}
export const aLAtzar=()=>{const L=IDS.filter(i=>i!=estacio.id);return L[Math.random()*L.length|0]};
export const val=i=>IDS.includes(i);
// torna cert si ha canviat. La boira (uEs.w) la posa el temps
export function posaEstacio(id){const nou=id!=estacio.id;estacio.id=id;const v=V[id];U.uEs.value.set(v[0],v[1],v[2],0);setHivern(id=='hivern');return nou}
