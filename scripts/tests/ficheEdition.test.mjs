import assert from "node:assert/strict";
import { LIMITES, lireSections, memeContenu, nettoyer, sectionsDepart } from "../../node_modules/.cache/ficheedition/ficheEditionModel.js";

const info = { sections: [{ titre: "Géographie", champs: [["loc", "Localisation"], ["dim", "Dimensions"]] }] };
const element = { donnees: [["Pays", "Égypte"]], note: null };
const contenu = { sources: [], champs: { loc: { texte: "Entre Méditerranée et mer Rouge", s: [0] } } };

const dep = sectionsDepart(element, "Une note", contenu, info);
assert.deepEqual(dep.map((s) => s.titre), ["Repères de la carte", "Géographie"]);
assert.equal(dep[0].lignes.length, 2); // Pays + note
assert.deepEqual(dep[1].lignes[0], { l: "Localisation", t: "Entre Méditerranée et mer Rouge", s: [0] });
assert.equal(dep[1].lignes[1].t, ""); // rubrique non documentée : ligne vide à remplir
assert.equal(sectionsDepart(element, null, contenu, info, false)[1].lignes.length, 1);

// nettoyage : lignes vides retirées, libellé par défaut, tailles bornées, renvois invalides écartés
const n = nettoyer([
  { titre: "  ", lignes: [{ l: "", t: "  texte  ", s: [0, -1, 2.5, 3] }, { l: "x", t: "   " }] },
  { titre: "Vide", lignes: [{ l: "a", t: "" }] },
  { titre: "T".repeat(500), lignes: [{ l: "L".repeat(500), t: "z".repeat(9000) }] },
]);
assert.equal(n.length, 2);
assert.deepEqual(n[0], { titre: "Rubrique", lignes: [{ l: "Information", t: "texte", s: [0, 3] }] });
assert.equal(n[1].titre.length, LIMITES.titre);
assert.equal(n[1].lignes[0].l.length, LIMITES.libelle);
assert.equal(n[1].lignes[0].t.length, LIMITES.texte);

// le HTML reste du texte (jamais interprété à l'affichage : textContent) mais n'est pas altéré ici
assert.equal(nettoyer([{ titre: "a", lignes: [{ l: "b", t: "<b>x</b>" }] }])[0].lignes[0].t, "<b>x</b>");

// relecture tolérante
assert.equal(lireSections("n'importe quoi"), null);
assert.deepEqual(lireSections([{ titre: "A", lignes: [{ l: "b", t: "c" }, null] }, 3, { titre: "B" }]), [{ titre: "A", lignes: [{ l: "b", t: "c" }] }]);
// aller-retour
const original = [{ titre: "A", lignes: [{ l: "b", t: "c", s: [1] }] }];
assert.ok(memeContenu(lireSections(JSON.parse(JSON.stringify(original))), original));
assert.ok(!memeContenu(original, [{ titre: "A", lignes: [{ l: "b", t: "d" }] }]));
// limites de nombre
const beaucoup = Array.from({ length: 80 }, (_, i) => ({ titre: "S" + i, lignes: Array.from({ length: 90 }, (_, j) => ({ l: "l", t: "t" + j })) }));
const nb = nettoyer(beaucoup);
assert.equal(nb.length, LIMITES.sections);
assert.equal(nb[0].lignes.length, LIMITES.lignes);
console.log("ficheEdition : OK");
