// Chaque langue a les mêmes textes, et les mêmes emplacements {} que le français.
import { readFileSync, readdirSync } from "node:fs";
const dossier = new URL("../src/langues/textes/", import.meta.url);
const tables = Object.fromEntries(readdirSync(dossier).map((f) => [f, JSON.parse(readFileSync(new URL(f, dossier), "utf8"))]));
const cles = new Set(Object.values(tables).flatMap(Object.keys));
const trous = (s) => (s.match(/\{\}/g) ?? []).length;
let erreurs = 0;
for (const [f, t] of Object.entries(tables))
  for (const c of cles) {
    if (!t[c]?.trim()) { console.error(`${f} : traduction absente « ${c} »`); erreurs++; }
    else if (trous(t[c]) !== trous(c)) { console.error(`${f} : {} différents « ${c} »`); erreurs++; }
  }
console.log(erreurs ? `✗ ${erreurs} erreur(s)` : `✔ ${Object.keys(tables).length} langues, ${cles.size} textes chacune`);
process.exit(erreurs ? 1 : 0);
