// Fonctions pures du plan de ville (sans réseau).
import assert from "node:assert/strict";
import { anneaux, cadre, dedans, douteux, partDedans, lire, niveaux, requetes, typeDe, CATEGORIES_PLAN } from "../src/plans/modele.ts";

const g = (...p) => p.map(([lat, lon]) => ({ lat, lon }));
// Un carré coupé en deux tronçons, dont un dans le sens inverse.
const membres = [
  { type: "way", role: "outer", geometry: g([0, 0], [0, 10], [10, 10]) },
  { type: "way", role: "outer", geometry: g([0, 0], [10, 0], [10, 10]) },
];
const c = anneaux(membres);
assert.equal(c.length, 1);
assert.deepEqual(c[0][0], c[0].at(-1));
assert.ok(dedans([5, 5], c) && !dedans([15, 5], c));

const rel = (id, lvl, lat, lon, extra = {}) => ({ type: "relation", id, tags: { admin_level: String(lvl), name: "Zone " + id, ...extra }, center: { lat, lon } });
const n = niveaux({ type: "relation", id: 1, tags: { admin_level: "8" }, members: membres },
  [rel(1, 8, 5, 5), rel(2, 9, 2, 2, { border_type: "borough" }), rel(3, 9, 3, 3, { border_type: "borough" }), rel(4, 9, 20, 20), rel(5, 4, 5, 5), rel(6, 10, 4, 4)]);
assert.deepEqual(n.map((x) => [x.niveau, x.zones.length, x.libelle]), [[9, 2, "Arrondissements (boroughs)"], [10, 1, "Découpage de niveau 10"]]);

const l = lire([
  { type: "way", id: 1, tags: { name: "Seine", waterway: "river" }, geometry: g([0, 0], [1, 1]) },
  { type: "way", id: 2, tags: { name: "Seine", waterway: "river" }, geometry: [...g([1, 1], [2, 2]), null, ...g([3, 3], [4, 4])] },
  { type: "node", id: 3, tags: { historic: "monument" }, lat: 1, lon: 1 }, // sans nom : ignoré
  { type: "node", id: 4, tags: { name: "Louvre", tourism: "museum" }, lat: 1, lon: 1 },
]);
assert.deepEqual(l.map((e) => [e.nom, e.type, e.lignes.length]), [["Seine", "Fleuve ou rivière", 3], ["Louvre", "Musée", 0]]);
assert.equal(typeDe({ amenity: "place_of_worship", historic: "church" }), "Édifice religieux");
const boite = cadre(48.85, 2.35, 8);
assert.ok(boite[0] < 48.85 && boite[2] > 48.85);
for (const cat of CATEGORIES_PLAN) for (const q of requetes(cat.id, boite)) assert.equal(q.split("(").length, q.split(")").length, q);
// Forme irrégulière : centre hors de la ville mais territoire dedans → vérifiée puis gardée.
const carre = (a, b, s) => [[[a, b], [a, b + s], [a + s, b + s], [a + s, b], [a, b]]];
assert.ok(partDedans(carre(1, 1, 2), c) > 0.99 && partDedans(carre(20, 20, 2), c) === 0);
const creuse = [{ type: "way", role: "outer", geometry: g([0, 0], [0, 10], [4, 10], [4, 4], [6, 4], [6, 10], [10, 10], [10, 0], [0, 0]) }];
const v2 = { type: "relation", id: 1, tags: { admin_level: "8" }, members: creuse };
assert.deepEqual(douteux(v2, [rel(7, 9, 5, 7)]), [7]);
assert.equal(niveaux(v2, [rel(7, 9, 5, 7)]).length, 0);
assert.equal(niveaux(v2, [rel(7, 9, 5, 7)], new Set([7]))[0].zones.length, 1);
assert.equal(niveaux(v2, [rel(8, 9, 1, 1, { name: "Paris 1er Arrondissement" })])[0].libelle, "Arrondissements");
console.log("✔ plans de ville : contours, découpage, lecture des lieux, requêtes");
