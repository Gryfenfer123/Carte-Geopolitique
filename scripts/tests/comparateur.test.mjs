// Règles du comparateur (src/comparateurModel.ts) : npm run test:comparateur
import assert from "node:assert/strict";
import { anneesDifferentes, longueurs, misEnAvant, places } from "../../node_modules/.cache/comparateur/comparateurModel.js";

assert.deepEqual(longueurs([50, -100, null]), [50, 100, 0]);
assert.equal(anneesDifferentes([2023, null, 2023]), false);
assert.equal(anneesDifferentes([2023, 2024]), true);

const p = places([{ iso: "A", v: 9 }, { iso: "B", v: 0 }, { iso: "C", v: 0 }]);
assert.equal(p.get("A"), 0);
assert.equal(p.get("B"), 0.75);
assert.equal(p.get("C"), 0.75);

const c = (id, categorie, pl, annees = [2023, 2023], total = 200) => ({ id, categorie, places: pl, annees, total });
const r = misEnAvant(
  [
    c("ecart-moyen", "x", [0.1, 0.6]),
    c("grand-ecart", "x", [0, 0.9]),
    c("autre-theme", "y", [0.2, 0.8]),
    c("trop-ancien", "z", [0, 1], [2010, 2023]),
    c("trop-peu-de-pays", "z", [0, 1], [2023, 2023], 10),
    c("manquant", "z", [0, null]),
    c("tous-en-haut", "x", [0.05, 0.08]),
    c("tous-au-milieu", "y", [0.5, 0.51]),
  ],
  true
);
assert.deepEqual(r.distinguent, ["grand-ecart", "autre-theme"]);
assert.deepEqual(r.rapprochent, ["tous-en-haut"]);
assert.equal(misEnAvant([c("a", "x", [0, 0.9]), c("b", "x", [0.1, 0.8])], false).distinguent.length, 2);
console.log("comparateur : règles vérifiées");
