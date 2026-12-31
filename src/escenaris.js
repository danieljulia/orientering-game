// Fet amb eines/tria.mjs. Cada escenari és la llavor del bosc, la sortida i les fites: el terreny el calcula cada navegador
// fites: [codi, x, z, punts, descripció]
export const ESCENARIS=[
 {id:'planer',nom:'Bosc planer',text:'Poc desnivell i clarianes: per començar.',llavor:53,minuts:10,volta:2017,sortida:[103.09,76.77],llacs:[[235,243,0.09],[186,35,-3.36],[65,75,-3.13]],fites:[
  [14,231.76,-50.36,10,'Darrere la barraca'],
  [18,268.44,110.59,10,'Peu de la roca'],
  [25,-32,88,20,'Fons del clot'],
  [27,152,220,20,'Cim del turó'],
  [31,-4.52,219.7,30,'Cim del turó'],
  [38,0,-176,30,'Fons del clot'],
  [41,-175.31,-120.78,40,'Extrem del mur'],
  [43,233.53,-223.59,40,'Darrere la barraca'],
  [57,-200.02,-290.18,50,'Peu de la roca'],
  [55,-225.27,107.55,50,'Extrem del mur']]},
 {id:'mosaic',nom:'Mosaic',text:'Pinedes, rouredes i prats barrejats.',llavor:75,minuts:12,volta:2198,sortida:[30.62,-40.63],llacs:[[65,-149,2.49],[240,-220,-6.97],[-74,-153,5.21]],fites:[
  [19,124.44,79.32,10,'Darrere la barraca'],
  [13,-246.23,-96.24,10,'Darrere la barraca'],
  [24,-245.49,79.99,20,'Extrem del mur'],
  [28,-46.5,-174.78,20,'Peu de la roca'],
  [34,0,216,30,'Cim del turó'],
  [32,159.73,-270.1,30,'Peu de la roca'],
  [43,289.74,77.36,40,'Darrere la barraca'],
  [45,282.1,-165.7,40,'Extrem del mur'],
  [55,-244,244,50,'Cim del turó'],
  [59,-248,-276,50,'Fons del clot']]},
 {id:'turons',nom:'Turons i clots',text:'Molt relleu: aquí manen les corbes de nivell.',llavor:196,minuts:13,volta:2205,sortida:[-21.77,40.23],llacs:[[-60,163,-7.83],[80,-33,5.38],[-32,-178,1.86]],fites:[
  [13,76.6,172.52,10,'Extrem del mur'],
  [19,-112.88,228.98,10,'Peu de la roca'],
  [24,124.12,-66.13,20,'Extrem del mur'],
  [22,-255.99,-102.74,20,'Darrere la barraca'],
  [39,-258.66,129.95,30,'Darrere la barraca'],
  [35,0,-264,30,'Cim del turó'],
  [46,284.17,22.62,40,'Peu de la roca'],
  [43,-92,-128,40,'Fons del clot'],
  [59,275.58,-191.83,50,'Cim del turó'],
  [54,-175.99,-284.1,50,'Fons del clot']]},
];
