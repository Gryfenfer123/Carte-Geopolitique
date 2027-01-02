// Règles de l'accueil et préparation des tracés du globe (npm run test:accueil).
import assert from "node:assert/strict";
import { doitAfficher, contourTimbreRond } from "../../src/accueil/accueilModel.ts";
import { alleger, morceaux } from "../../src/accueil/globeModel.ts";
import { decouper, placer, rythme } from "../../src/accueil/envolModel.ts";

assert.equal(doitAfficher(""), true, "chaque arrivée : accueil");
assert.equal(doitAfficher("#"), true, "« # » seul : accueil");
assert.equal(doitAfficher("#legal-mentions"), false, "lien direct : jamais d'écran devant");
assert.equal(doitAfficher("#error=access_denied"), false, "lien d'un mail de compte");

const contour = contourTimbreRond(490, 84, 9.5);
assert.equal(contour.match(/A/g).length, 168, "84 dents et 84 bords");
assert.ok(!contour.includes("NaN"));

assert.deepEqual(alleger([[0, 0], [1, 0.001], [2, 0]]), [[0, 0], [2, 0]], "un point presque aligné disparaît");
assert.equal(alleger([[0, 0], [1, 1], [2, 0]]).length, 3, "un vrai angle reste");
assert.ok(alleger([[0, 0], [0.01, 0], [0.01, 0.01], [0, 0]]).length >= 3, "une île minuscule reste");

const carre = [[0, 0], [0, 10], [10, 10], [10, 0], [0, 0]];
for (const sens of [carre, [...carre].reverse()]) {
  const [m] = morceaux({ type: "Polygon", coordinates: [sens] });
  assert.ok(m.rayon < 0.2, "quel que soit le sens du tracé, le pays reste petit");
  assert.equal(m.trait, null);
}
const [coupe] = morceaux({ type: "Polygon", coordinates: [[[170, 0], [170, 10], [180, 10], [180, 0], [170, 0]]] });
assert.ok(coupe.trait, "la couture du 180e méridien n'est pas tracée comme une frontière");
const anneaux = decouper({ type: "Polygon", coordinates: [[[-175, 0], [-175, 10], [-165, 10], [-165, 0], [-175, 0]]] });
assert.equal(anneaux.length, 2, "un pays à cheval sur le bord de la carte est coupé en deux");
assert.ok(anneaux.every((a) => a.every(Number.isFinite)));
const etat = { u: 0, bascule: 0, x: 500, y: 400, rayon: 100, echelle: 200 };
const p = [0, 0, 0];
placer(0, 0, etat, p);
assert.deepEqual(p, [500, 400, 1], "face à nous : au centre, devant");
placer(Math.PI, 0.1, etat, p);
assert.ok(p[2] < 0 && Math.hypot(p[0] - 500, p[1] - 400) < 100, "face cachée : derrière, dans le disque");
placer(1, 0.5, { ...etat, u: 1 }, p);
assert.ok(Math.abs(p[0] - 700) < 1e-9 && Math.abs(p[1] - (400 - 200 * Math.asinh(Math.tan(0.5)))) < 1e-9 && p[2] === 0, "à l'arrivée : la carte plane");
assert.deepEqual([rythme(0), rythme(1)], [0, 1]);
console.log("✔ accueil");
