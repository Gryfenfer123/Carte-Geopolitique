// Recherche du haut de page : tolérance de saisie, ordre des résultats, filtres, idées (src/recherche/correspondance.ts).
import assert from "node:assert/strict";
import { chercher, famillesPresentes, idees, normalizeSearch } from "../../src/recherche/correspondance.ts";

const page = (kind, label, autour = "", plus = {}) => ({ kind, label, matchText: normalizeSearch(label + " " + autour), ...plus });
const pages = [
  page("section", "France médiévale", "France Histoire", { vide: true }),
  page("dossier-entry", "La bataille de Mansourah", "Saint-Louis est fait prisonnier France Histoire", { entryType: "text", pistes: ["Capétiens", "France"] }),
  page("genealogy-member", "Saint-Louis (Louis IX)", "Capétiens", { pistes: ["Capétiens"] }),
  page("dossier-entry", "Les Capétiens", "France", { entryType: "genealogy" }),
  page("country", "France"),
  page("country", "Côte d’Ivoire"),
];
const noms = (q) => chercher(pages, q).map((r) => r.label);

for (const q of ["saint louis", "Saint-Louis", "  SAINT  louis", "louis saint"]) assert.deepEqual(noms(q), ["Saint-Louis (Louis IX)", "La bataille de Mansourah"], q);
assert.deepEqual(noms("cote d'ivoire"), ["Côte d’Ivoire"]);
assert.equal(noms("france")[0], "France", "le titre exact d'abord");
assert.equal(noms("france").at(-1), "France médiévale", "une rubrique vide en dernier");
assert.deepEqual(noms("  - "), []);
assert.deepEqual(noms("zzz"), []);
assert.deepEqual(famillesPresentes(chercher(pages, "capetiens")), ["arbre", "personnage"]);
assert.deepEqual(idees(chercher(pages, "saint louis"), "saint louis"), ["Capétiens", "France"]);
assert.deepEqual(idees(chercher(pages, "mansourah"), "france"), ["Capétiens"], "pas la saisie elle-même");
console.log("recherche : ok");
