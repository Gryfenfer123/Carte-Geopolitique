// Affichage de plusieurs pays à la fois (ZEE, subdivisions) et point de départ de la modification des encadrés.
import assert from "node:assert/strict";
const D = "../../node_modules/.cache/multi/";
const { libelleMasquage, Proprietaires } = await import(D + "affichageMultipleModel.js");
const { sectionsDepartEncadre } = await import(D + "apercuEditionModel.js");
const { complementsDe, SUBDIVISIONS } = await import(D + "subdivisionsModel.js");
const { COMPLEMENTS_ZEE } = await import(D + "zeeModel.js");

// bouton unique de masquage
assert.equal(libelleMasquage([], "Masquer la ZEE", "Masquer les ZEE affichées"), null, "rien d'affiché : pas de bouton");
assert.equal(libelleMasquage(["France"], "Masquer la ZEE", "Masquer les ZEE affichées"), "Masquer la ZEE · France ×");
assert.equal(libelleMasquage(["France", "Espagne"], "Masquer la ZEE", "Masquer les ZEE affichées"), "Masquer les ZEE affichées ×");
assert.equal(libelleMasquage(["France", "France"], "Masquer la ZEE", "Masquer les ZEE affichées"), "Masquer la ZEE · France ×", "un même pays compté une fois");

// tracés partagés : jamais de doublon, et retirés seulement quand plus aucun pays ne les montre
const p = new Proprietaires();
assert.equal(p.ajouter("zone-1", "FRA"), true);
assert.equal(p.ajouter("zone-2", "FRA"), true);
assert.equal(p.ajouter("zone-2", "ESP"), false, "zone commune : déjà dessinée");
assert.equal(p.ajouter("zone-3", "ESP"), true);
assert.deepEqual(p.retirer("FRA").sort(), ["zone-1"], "la zone commune reste pour l'Espagne");
assert.ok(p.possede("zone-2") && p.possede("zone-3") && !p.possede("zone-1"));
assert.deepEqual(p.retirer("ESP").sort(), ["zone-2", "zone-3"]);
assert.equal(p.taille, 0);
p.ajouter("a", "X"); p.ajouter("b", "Y");
assert.deepEqual(p.vider().sort(), ["a", "b"]);
assert.deepEqual(p.retirer("X"), [], "retirer un pays absent ne fait rien");

// point de départ de la modification : l'existant d'abord, puis les intitulés propres au type, vides, sans doublon
const s = sectionsDepartEncadre([["Pays", "France"], ["Préfecture", "Rennes"], ["Population", "1 000 habitants"]], ["Préfecture", "Président du conseil départemental", "Sources"]);
assert.equal(s[0].titre, "Informations");
assert.deepEqual(s[0].lignes.map((l) => l.l), ["Pays", "Préfecture", "Population"]);
assert.deepEqual(s[1].lignes, [{ l: "Président du conseil départemental", t: "" }, { l: "Sources", t: "" }], "« Préfecture » déjà présente : pas redemandée");
assert.equal(sectionsDepartEncadre([["a", "b"]], ["a"]).length, 1, "tout est déjà là : pas de rubrique vide");
assert.deepEqual(sectionsDepartEncadre([], ["x"]).map((x) => x.titre), ["Informations complémentaires"]);

// champs adaptés au type de découpage
assert.notDeepEqual(complementsDe("FRA", "FRA-regions"), complementsDe("FRA", "FRA-departements"));
assert.ok(complementsDe("USA", "USA").includes("Admission dans l'Union"));
assert.ok(complementsDe("CHE", "CHE").includes("Langues officielles"));
assert.notDeepEqual(complementsDe("USA", "USA"), complementsDe("CHE", "CHE"));
assert.ok(complementsDe("POL", "POL").includes("Sources"), "pays sans liste propre : liste générale");
for (const iso of Object.keys(SUBDIVISIONS)) for (const n of SUBDIVISIONS[iso]) assert.ok(complementsDe(iso, n.fichier).length > 0);
for (const c of ["Délimitation maritime", "Statut juridique", "Accords éventuels", "Contestations", "Sources"]) assert.ok(COMPLEMENTS_ZEE.includes(c), c);
console.log("affichageMultiple : OK");
