// Règles de l'accueil et préparation des tracés du globe (npm run test:accueil).
import assert from "node:assert/strict";
import { doitAfficher, contourTimbreRond } from "../../src/accueil/accueilModel.ts";
import { alleger, morceaux } from "../../src/accueil/globeModel.ts";

assert.equal(doitAfficher({ dejaEntre: false, hash: "" }), true, "première visite : accueil");
assert.equal(doitAfficher({ dejaEntre: true, hash: "" }), false, "visites suivantes : carte");
assert.equal(doitAfficher({ dejaEntre: false, hash: "#legal-mentions" }), false, "lien direct : jamais d'écran devant");
assert.equal(doitAfficher({ dejaEntre: false, hash: "#error=access_denied" }), false, "lien d'un mail de compte");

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
console.log("✔ accueil");
