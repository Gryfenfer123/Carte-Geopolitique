// Contrôle des calculs et du fichier de données : node --experimental-strip-types scripts/comparateur/tester.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FONCTIONS, fichePaie, repartir } from "../../src/comparaisonSalaireModel.ts";

const d = JSON.parse(readFileSync(new URL("../../public/data/comparateur/salaire.json", import.meta.url)));
const f = fichePaie(1000, d.pays.FRA.retenues["100"]);
assert.equal(Math.round(f.net), 720);
assert.equal(Math.round(f.coutTotal), 1363);
for (const [iso, p] of Object.entries(d.pays)) {
  if (!p.depenses) continue;
  assert.equal(p.depenses.length, FONCTIONS.length, iso);
  const parts = repartir(100, p.depenses);
  assert.ok(Math.abs(parts.reduce((s, x) => s + x, 0) - 100) < 1e-9, iso);
}
assert.deepEqual(repartir(10, [1, -1, null]), [10, 0, null]);
console.log("comparateur : calculs et données conformes");
