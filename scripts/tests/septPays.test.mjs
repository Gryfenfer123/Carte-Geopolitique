// Contrôle des sept découpages ajoutés le 2026-12-30 (Afrique du Sud, Nigeria, Égypte, Maroc, Tchéquie, Iran, Algérie).
import { readFileSync } from "node:fs";
const lire = (c) => JSON.parse(readFileSync(new URL(`../../public/data/raw/subdivisions/${c}.json`, import.meta.url), "utf8")).features;
const ATTENDU = { ZAF: 9, NGA: 37, EGY: 27, MAR: 12, CZE: 14, IRN: 31, DZA: 69 };
const echecs = [];
const verifie = (ok, msg) => { if (!ok) echecs.push(msg); };
for (const [code, n] of Object.entries(ATTENDU)) {
  const f = lire(code);
  verifie(f.length === n, `${code} : ${f.length} unités au lieu de ${n}`);
  verifie(new Set(f.map((x) => x.properties.id)).size === f.length, `${code} : identifiants en double`);
  verifie(new Set(f.map((x) => x.properties.nom)).size === f.length, `${code} : noms en double`);
  for (const x of f) {
    const p = x.properties;
    verifie(p.id && p.nom && p.local && p.statut, `${code} ${p.id} : champ obligatoire manquant`);
    verifie(!("population" in p) && !("superficie" in p), `${code} ${p.id} : chiffre non sourcé`);
    verifie(["Polygon", "MultiPolygon"].includes(x.geometry.type), `${code} ${p.id} : géométrie`);
  }
}
// Nigeria : le territoire de la capitale fédérale se distingue des 36 États.
const ng = lire("NGA");
verifie(ng.filter((x) => x.properties.statut === "État").length === 36, "NGA : 36 États attendus");
verifie(ng.filter((x) => /n'est pas un État/.test(x.properties.statut)).length === 1, "NGA : un seul territoire fédéral attendu");
// Algérie : 69 numéros, de 01 à 69, 11 wilayas créées en 2026.
const dz = lire("DZA");
verifie(dz.every((x, i) => x.properties.id === "DZ-" + String(i + 1).padStart(2, "0")), "DZA : numéros 01 à 69 attendus dans l'ordre");
verifie(dz.filter((x) => /2026/.test(x.properties.statut)).length === 11, "DZA : 11 wilayas nouvelles attendues");
// Maroc : deux régions du sud portent la mention du Sahara occidental.
verifie(lire("MAR").filter((x) => /Sahara occidental/.test(x.properties.statut)).length === 2, "MAR : 2 régions avec mention du Sahara occidental attendues");
// Tchéquie : Prague est présente.
verifie(lire("CZE").some((x) => x.properties.nom === "Prague"), "CZE : Prague absente");
if (echecs.length) { console.error(echecs.join("\n")); process.exit(1); }
console.log("sept pays : OK");
