// Test du dossier Chimie : données (118 éléments, cohérence), recherche, filtres, comparaison, quiz, rubriques, dessins.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as M from "../../node_modules/.cache/chimie/chimieModel.js";
import * as S from "../../node_modules/.cache/chimie/chimieSvg.js";

const els = JSON.parse(readFileSync("public/data/chimie/elements.json", "utf8")).elements;
assert.equal(els.length, 118);
els.forEach((e, i) => assert.equal(e.z, i + 1, "ordre des numéros atomiques"));
assert.equal(els[0].s, "H"); assert.equal(els[117].s, "Og");
assert.equal(new Set(els.map((e) => e.s)).size, 118, "symboles uniques");
assert.equal(new Set(els.map((e) => e.row + "," + e.col)).size, 118, "chaque case a une position unique");
for (const e of els) {
  assert.ok(e.fr && e.en && e.usages.length && e.origine && e.nature && e.prec && e.eco, "texte absent : " + e.s);
  assert.equal(e.couches.reduce((a, b) => a + b, 0), e.z, "couches de " + e.s);
  assert.ok(e.cat && M.FAMILLES.some((f) => f.id === e.cat), "famille de " + e.s);
  assert.ok(e.m !== null || e.nm !== null, "ni masse ni nombre de masse : " + e.s);
}
// 18 groupes, 7 périodes, deux séries à part
assert.equal(new Set(els.filter((e) => e.g).map((e) => e.g)).size, 18);
assert.equal(Math.max(...els.map((e) => e.p)), 7);
assert.equal(els.filter((e) => e.cat === "lanthanide").length, 15);
assert.equal(els.filter((e) => e.cat === "actinide").length, 15);
assert.equal(els.filter((e) => e.row >= 9).length, 30);
// quelques valeurs de référence connues
assert.equal(els[28].fr, "Cuivre"); assert.equal(els[78].s, "Au"); assert.equal(els[10].s, "Na");
assert.equal(els[25].m, 55.845); assert.equal(els[42].m, null); assert.equal(els[42].nm, 98);
assert.deepEqual(els.filter((e) => e.etat === "liquide").map((e) => e.s), ["Br", "Hg"]);
assert.deepEqual(els.filter((e) => e.cat === "gaz-noble").map((e) => e.s), ["He", "Ne", "Ar", "Kr", "Xe", "Rn", "Og"]);
assert.deepEqual(els.filter((e) => e.cat === "halogene").map((e) => e.s), ["F", "Cl", "Br", "I", "At", "Ts"]);
assert.deepEqual(els.filter((e) => e.cat === "metalloide").map((e) => e.s), ["B", "Si", "Ge", "As", "Sb", "Te"]);

// recherche
assert.deepEqual([...M.rechercher(els, "Cu")], [29]);
assert.deepEqual([...M.rechercher(els, "cuivre")], [29]);
assert.deepEqual([...M.rechercher(els, "copper")], [29]);
assert.deepEqual([...M.rechercher(els, "79")], [79]);
assert.deepEqual([...M.rechercher(els, "hélium")], [2]);
assert.deepEqual([...M.rechercher(els, "helium")], [2]);
assert.equal(M.rechercher(els, "").size, 0);
// filtres
const n = (f) => els.filter((e) => M.correspond(e, { ...M.FILTRES_VIDES, ...f })).length;
assert.equal(n({}), 118);
assert.equal(n({ famille: "halogene" }), 6);
assert.equal(n({ origine: "artificiel" }) + n({ origine: "naturel" }), 118);
assert.equal(n({ metal: "metaux" }) + n({ metal: "metalloides" }) + n({ metal: "non-metaux" }), 118);
assert.equal(n({ etat: "gaz" }), 10);
assert.equal(n({ radio: "radioactif" }) + n({ radio: "stable" }), 118);
// comparaison : 4 au maximum, données absentes signalées
let sel = [];
for (const z of [1, 2, 3, 4, 5]) sel = M.basculerSelection(sel, z);
assert.deepEqual(sel, [1, 2, 3, 4]); assert.deepEqual(M.basculerSelection(sel, 2), [1, 3, 4]);
const cmp = M.lignesComparaison([els[0], els[117]]);
assert.ok(cmp.every((l) => l.v.length === 2));
assert.equal(cmp.find((l) => l.l === "Point de fusion").v[1], M.NON_RENSEIGNE);
// propriétés : données manquantes -> pas de couleur inventée
const pr = M.PROPRIETES.find((p) => p.id === "en");
const b = M.bornesPropriete(pr, els);
assert.equal(M.positionEchelle(pr, els[1], b), null, "hélium sans électronégativité");
assert.ok(M.positionEchelle(pr, els[8], b) > 0.9, "fluor très électronégatif");
// quiz : toujours une bonne réponse unique parmi 4 choix distincts (graine fixe + beaucoup de tirages)
let graine = 7; const alea = () => ((graine = (graine * 1664525 + 1013904223) % 4294967296) / 4294967296);
for (const niv of ["facile", "moyen", "difficile"]) for (let i = 0; i < 300; i++) {
  const q = M.genererQuestion(els, niv, alea);
  assert.ok(q.enonce && q.explication, "question vide");
  assert.ok(q.choix.length >= 3 && q.choix.length <= 4, niv + " : " + q.choix.length + " choix");
  assert.equal(new Set(q.choix).size, q.choix.length, "choix en double : " + q.enonce + " " + q.choix);
  assert.ok(q.bonne >= 0 && q.bonne < q.choix.length);
}
// usages
assert.ok(M.chercherUsage(els, "batteries").some((t) => t.e.s === "Li"));
assert.equal(M.chercherUsage(els, "ab").length, 0, "moins de 3 lettres : pas de recherche");
// rubriques : toutes les fiches ont A à H et des textes jamais vides
for (const e of els) {
  const s = M.sectionsFiche(e);
  assert.ok(s.length >= 9 && s.every((x) => x.lignes.length), e.s);
  assert.ok(s.flatMap((x) => x.lignes).every((l) => typeof l.t === "string"));
}
assert.equal(M.fmtMasse(els[42]), "[98]");
assert.equal(M.fmtTemp(null), M.NON_RENSEIGNE);
// dessins
assert.ok(S.svgBohr("Cu", 29, els[28].couches).includes("<svg"));
assert.equal((S.svgBohr("Cu", 29, els[28].couches).match(/chi-electron/g) || []).length, 29);
assert.ok(S.svgReseau("FCC")); assert.equal(S.svgReseau("ORC"), null); assert.equal(S.svgReseau(null), null);
console.log("chimie : OK (" + els.length + " éléments)");
