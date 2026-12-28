import assert from "node:assert/strict";
import fs from "node:fs";
import { ETAT_DU_PAYS, etatDuPays } from "../../node_modules/.cache/outremer/outreMerModel.js";

const g = JSON.parse(fs.readFileSync(new URL("../../public/data/raw/OUTRE_MER.json", import.meta.url)));
const etats = new Set(g.features.map((f) => f.properties.etat));
// chaque État du fichier a un pays (donc un bouton) ; chaque pays de la liste a bien des territoires dans le fichier
assert.deepEqual([...Object.values(ETAT_DU_PAYS)].sort(), [...etats].sort());
assert.equal(new Set(Object.values(ETAT_DU_PAYS)).size, Object.keys(ETAT_DU_PAYS).length);
// pays sans territoire : pas de bouton
for (const iso of ["DEU", "ITA", "JPN", "BRA", "CHN", "RUS", "IND", "CAN", "XXX", "", undefined, null]) assert.equal(etatDuPays(iso), null, String(iso));
assert.equal(etatDuPays("FRA"), "France");
// la France ne montre que les siens : aucun territoire britannique, néerlandais, américain…
const deLaFrance = g.features.filter((f) => f.properties.etat === etatDuPays("FRA")).map((f) => f.properties.nom);
assert.ok(deLaFrance.includes("Guadeloupe") && !deLaFrance.includes("Anguilla") && !deLaFrance.includes("Porto Rico") && !deLaFrance.includes("Aruba"));
console.log("outreMerPays : OK", Object.fromEntries(Object.entries(ETAT_DU_PAYS).map(([k, v]) => [k, g.features.filter((f) => f.properties.etat === v).length])));
