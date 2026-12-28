import assert from "node:assert/strict";
import fs from "node:fs";
import { bullesParPays, lireBiens, lireElements, pointsDesBiens, regrouper, ZOOM_SANS_AMAS, degradeAmas } from "../../node_modules/.cache/unesco/unescoModel.js";

const lire = (f) => JSON.parse(fs.readFileSync(new URL("../../public/data/raw/" + f, import.meta.url)));
const biens = lireBiens(lire("UNESCO_PM.json"));
const elements = lireElements(lire("UNESCO_PCI.json"));
assert.equal(biens.length, 1273);
assert.equal(elements.length, 903);
assert.deepEqual([...new Set(biens.map((b) => b.c))].sort(), ["C", "M", "N"]);
// catégories : 991 culturels, 240 naturels, 42 mixtes (jeu whc001, 28 déc. 2026)
assert.deepEqual(["C", "N", "M"].map((c) => biens.filter((b) => b.c === c).length), [991, 240, 42]);

// un point par composante, sans réduction des biens en série
const tous = pointsDesBiens(biens, "tous");
assert.equal(tous.length, biens.reduce((s, b) => s + b.k.length, 0));
assert.ok(tous.length > 6000);
assert.equal(pointsDesBiens(biens, "N").length, biens.filter((b) => b.c === "N").reduce((s, b) => s + b.k.length, 0));
assert.ok(biens.some((b) => b.k.length > 100)); // bien en série à très nombreuses composantes

// regroupement : chaque point d'entrée est représenté une fois, à tous les zooms
for (const z of [2, 3, 5, 7, 9, 10, 11, 14]) {
  const m = regrouper(tous, z);
  const vus = m.reduce((s, x) => s + (x.type === "point" ? x.point.fondues : x.amas.points.reduce((t, p) => t + p.fondues, 0)), 0);
  assert.equal(vus, tous.length, "zoom " + z);
  if (z >= ZOOM_SANS_AMAS) assert.equal(m.length, tous.length);
  for (const x of m) if (x.type === "amas") {
    assert.ok(x.amas.sites >= 2);
    assert.equal(x.amas.parCat.C + x.amas.parCat.N + x.amas.parCat.M, x.amas.sites);
  }
}
// moins de marques à petit zoom qu'à grand zoom, et lisible à l'échelle du monde
assert.ok(regrouper(tous, 2).length < 700);
assert.ok(regrouper(tous, 2).length < regrouper(tous, 6).length);
assert.ok(regrouper(tous, 6).length < regrouper(tous, 11).length);

// deux biens voisins → un amas ; deux composantes d'un même bien voisines → un seul point fondu
const b1 = { i: 1, n: "A", c: "C", a: 1990, d: 0, p: ["FRA"], k: [[2.3, 48.8], [2.31, 48.81]] };
const b2 = { i: 2, n: "B", c: "N", a: 1990, d: 0, p: ["FRA"], k: [[2.32, 48.82]] };
const seul = regrouper(pointsDesBiens([b1], "tous"), 4);
assert.equal(seul.length, 1); assert.equal(seul[0].type, "point"); assert.equal(seul[0].point.fondues, 2);
const duo = regrouper(pointsDesBiens([b1, b2], "tous"), 4);
assert.equal(duo.length, 1); assert.equal(duo[0].type, "amas"); assert.equal(duo[0].amas.sites, 2);
assert.equal(regrouper(pointsDesBiens([b1], "tous"), 13).length, 2);
assert.match(degradeAmas({ C: 1, N: 1, M: 0 }), /^conic-gradient\(#e08a1e 0\.0% 50\.0%, #1f9d6b 50\.0% 100\.0%\)$/);

// patrimoine immatériel : un élément multinational compte pour chacun de ses pays
const t = bullesParPays(elements, "toutes");
assert.equal(t.reduce((s, b) => s + b.total, 0), elements.reduce((s, e) => s + e.p.length, 0));
assert.equal(bullesParPays(elements, "USL").reduce((s, b) => s + b.elements.length, 0), elements.filter((e) => e.l === "USL").reduce((s, e) => s + e.p.length, 0));
assert.deepEqual(["RL", "USL", "Art18"].map((l) => elements.filter((e) => e.l === l).length), [768, 92, 43]);
// critères : le jeu ouvert de l'UNESCO n'a jamais le critère (vi) ; l'importateur le retrouve dans la déclaration de valeur universelle exceptionnelle
const fiches = {};
for (let n = 0; n < 19; n++) Object.assign(fiches, JSON.parse(fs.readFileSync(new URL(`../../public/data/fiches/patrimoine/${n}.json`, import.meta.url))));
const crit = (id) => fiches[id].crit;
assert.equal(crit(86), "(i), (iii), (vi)"); // Memphis et sa nécropole
assert.equal(crit(31), "(vi)"); // Auschwitz-Birkenau
assert.equal(crit(775), "(vi)"); // Mémorial de la paix d'Hiroshima
assert.equal(crit(252), "(i)"); // Taj Mahal
assert.equal(crit(150), "(vii), (viii), (x)"); // Mammoth Cave
assert.equal(fiches[148].crit_incomplet, true); // vieille ville de Jérusalem : pas de déclaration disponible
const cult = new Set(["i", "ii", "iii", "iv", "v", "vi"]), nat = new Set(["vii", "viii", "ix", "x"]);
for (const [id, f] of Object.entries(fiches)) {
  const r = new Set((f.crit ?? "").replace(/[() ]/g, "").split(",").filter(Boolean));
  assert.ok(r.size > 0, "critères absents : " + id);
  const aCult = [...r].some((x) => cult.has(x)), aNat = [...r].some((x) => nat.has(x));
  if (f.cat === "N") assert.ok(!aCult && aNat, "naturel : " + id);
  if (f.cat === "M" && !f.crit_incomplet) assert.ok(aCult && aNat, "mixte : " + id);
  if (f.cat === "C" && !f.crit_incomplet) assert.ok(aCult && !aNat, "culturel : " + id);
}
console.log("unesco : OK", { biens: biens.length, points: tous.length, amasZoom2: regrouper(tous, 2).length, bulles: t.length });
