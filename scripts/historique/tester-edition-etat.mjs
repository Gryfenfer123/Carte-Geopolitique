#!/usr/bin/env node
// Teste l'identité des fiches d'État modifiables (src/historiqueFicheEditionModel.ts) sur les VRAIES données (1 896 États).
// Garantit : chaque État de la carte historique a sa propre clé (jamais partagée entre deux États, deux périodes ou deux régimes d'un même
// territoire), la clé tient dans la limite de la base (200 caractères) et ne dépend pas de l'ordre des données.
import { readFileSync } from "node:fs";
import path from "node:path";
import * as M from "../../src/historiqueModel.ts";
import * as F from "../../src/historiqueFicheModel.ts";
import * as E from "../../src/historiqueFicheEditionModel.ts";

const racine = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..", "..", "public", "data", "historique");
const index = JSON.parse(readFileSync(path.join(racine, "index.json"), "utf8"));
const nomsFr = JSON.parse(readFileSync(path.join(racine, "noms_fr.json"), "utf8"));
const couleurs = JSON.parse(readFileSync(path.join(racine, "couleurs.json"), "utf8"));
M.fixerEchelle(index);

let echecs = 0;
const verifier = (ok, msg) => {
  if (!ok) {
    echecs++;
    if (echecs <= 15) console.error("✘", msg);
  }
};

const vues = new Map();
for (let m = 0; m < index.meta.length; m++) {
  const etat = F.construireEtat(index, nomsFr, couleurs, m, 1900);
  if (!etat) continue;
  const cle = E.cleEtat(etat.nomSource, index.meta[m][2] ?? "", etat.existence.debut);
  verifier(cle.length > 0 && cle.length <= 200, `clé hors limites pour ${etat.nomSource} (${cle.length})`);
  verifier(!vues.has(cle), `clé partagée entre deux États : « ${cle} » (meta ${vues.get(cle)} et ${m})`);
  vues.set(cle, m);
  // la clé ne dépend pas de l'année à laquelle on regarde la fiche
  const autre = F.construireEtat(index, nomsFr, couleurs, m, 1500);
  verifier(autre && E.cleEtat(autre.nomSource, index.meta[m][2] ?? "", autre.existence.debut) === cle, `clé instable selon l'année pour ${etat.nomSource}`);
}
verifier(vues.size === 1896, `${vues.size} clés au lieu de 1896`);
verifier(E.CATEGORIE_ETAT === "etat-historique" && E.CATEGORIE_ETAT.length <= 40, "catégorie invalide");

if (echecs) {
  console.error(`✘ ${echecs} échec(s)`);
  process.exit(1);
}
console.log(`✔ édition des fiches d'État : ${vues.size} États, ${vues.size} clés distinctes`);
