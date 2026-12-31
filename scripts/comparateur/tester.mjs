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
{
  const { classement, postes } = await import("../../src/comparaisonSalaireModel.ts");
  const assert = (await import("node:assert")).default;
  const d = JSON.parse((await import("node:fs")).readFileSync(new URL("../../public/data/comparateur/salaire.json", import.meta.url)));
  for (const i of [0, 8]) {
    const liste = classement(d.pays, i, "cent");
    assert(liste.length > 30 && liste.every((x, k) => !k || liste[k - 1].v >= x.v), "classement trié");
  }
  const somme = postes(d.pays.FRA.depenses, "cent").reduce((s, v) => s + v, 0);
  assert(Math.abs(somme - 100) < 1e-6, "les postes sur 100 font 100");
  console.log("budgets des États conformes");
}
