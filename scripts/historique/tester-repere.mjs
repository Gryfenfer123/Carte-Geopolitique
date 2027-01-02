#!/usr/bin/env node
// Teste le repérage dans le temps (src/historiqueRepereModel.ts).
import assert from "node:assert/strict";
import * as R from "../../src/historiqueRepereModel.ts";
import { unALaFois } from "../../src/historiqueFlux.ts";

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
const tout = R.echelle(liste, null);
assert.equal(tout.annee(0), -700);
assert.equal(tout.annee(1), 2024);
const moyenAge = R.echelle(liste, liste[1]);
assert.equal(moyenAge.annee(0), 476);
assert.equal(moyenAge.annee(1), 1491);
assert.equal(R.echelle(liste, liste[3]).annee(1), 2024);
assert.equal(R.echelle(liste, liste[3]).position(1789), 0);
assert.deepEqual(R.pasPour(1176), { pas: 200, fin: 50 });
assert.equal(R.lireAnnee("1914"), 1914);
assert.equal(R.lireAnnee("-52"), -52);
assert.equal(R.lireAnnee("52 av. J.-C."), -52);
assert.equal(R.lireAnnee("abc"), null);

// Pendant qu'une image se dessine, seule la dernière année demandée est gardée.
const vues = [];
let finir;
const demander = unALaFois((an) => { vues.push(an); return new Promise((r) => (finir = r)); }, async () => {});
demander(1); demander(2); demander(3);
assert.deepEqual(vues, [1]);
finir();
await new Promise((r) => setTimeout(r, 0));
assert.deepEqual(vues, [1, 3]);

console.log("Repérage dans le temps : OK");
