#!/usr/bin/env node
// Teste le repérage dans le temps (src/historiqueRepereModel.ts).
import assert from "node:assert/strict";
import * as R from "../../src/historiqueRepereModel.ts";

const liste = R.periodes(-700, 2024);
assert.equal(R.periodeDe(liste, -700).nom, "Antiquité");
assert.equal(R.periodeDe(liste, 475).nom, "Antiquité");
assert.equal(R.periodeDe(liste, 476).nom, "Moyen Âge");
assert.equal(R.periodeDe(liste, 1492).nom, "Époque moderne");
assert.equal(R.periodeDe(liste, 1789).nom, "Époque contemporaine");
for (const an of [-700, -44, 476, 800, 1492, 1500, 1789, 1914, 2024]) assert.equal(R.anneeSurPeriodes(liste, R.positionSurPeriodes(liste, an)), an, String(an));
assert.equal(R.siecle(1500), "XVe siècle");
assert.equal(R.siecle(1501), "XVIe siècle");
assert.equal(R.siecle(1), "Ier siècle");
assert.equal(R.siecle(-44), "Ier siècle av. J.-C.");
assert.equal(R.siecle(-500), "Ve siècle av. J.-C.");
assert.equal(R.siecle(2024), "XXIe siècle");
const g = R.graduations(1475, 1525, 10, 1, -700, 2024);
assert.equal(g.length, 51);
assert.deepEqual(g.filter((t) => t.grand).map((t) => t.annee), [1480, 1490, 1500, 1510, 1520]);
assert.equal(R.graduations(-825, -575, 50, 10, -700, 2024)[0].annee, -700);
console.log("Repérage dans le temps : OK");
