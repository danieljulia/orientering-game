# Models de persones

`corredor.glb`, `corredora.glb`, `corredor2.glb` i `corredora2.glb` s'han exportat amb l'editor web de CharacterCreator (https://github.com/kblood/CharacterCreator, commit e41b9b4): textures de 512 px, animacions a 30 imatges per segon, sense dents ni llengua. El que exporta l'editor és CC0 (models de MakeHuman i peces del mateix projecte). El codi de l'editor és GPL-3.0 i aquí no se'n fa servir gens.

Per canviar-ne un, exporta'l de l'editor amb les animacions incloses i desa'l aquí amb el mateix nom; després, `npm run build`.

# Moviments

Caminar, trotar, córrer, parar i saltar són gravacions de persones reals de la Carnegie Mellon University (mocap.cs.cmu.edu), d'ús lliure, també comercial. La universitat demana aquest text als agraïments: "The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217."

Versió BVH de Bruce Hahne (cgspeed), baixada de https://github.com/una-dinosauria/cmu-mocap. Els originals són a `cmu/` i no es publiquen. `npm run moviments` els adapta a cada model i escriu un `.json` per a cadascun. S'usen 07_01, 16_35, 09_01, 16_57 i 16_05; la resta queda de reserva.
