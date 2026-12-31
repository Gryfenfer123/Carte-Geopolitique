#!/usr/bin/env node
// Teste la recherche d'un État (src/historiqueRechercheModel.ts) sur les vraies données.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chercherEtats, indexerEtats } from "../../src/historiqueRechercheModel.ts";

const lire = (f) => JSON.parse(readFileSync(new URL("../../public/data/historique/" + f, import.meta.url)));
const etats = indexerEtats(lire("index.json"), lire("noms_fr.json"));
assert.ok(chercherEtats(etats, "qin", 8).some((e) => e.nom === "dynastie Qin" || e.nom === "Dynastie Qin"));
assert.ok(chercherEtats(etats, "kin", 8).some((e) => e.nom.startsWith("Grands Jin")));
assert.ok(chercherEtats(etats, "empire romain", 4).length > 0);
assert.equal(chercherEtats(etats, "a", 8).length, 0);
assert.equal(chercherEtats(etats, "zzzz", 8).length, 0);
console.log("recherche d'État OK (" + etats.length + " États)");
