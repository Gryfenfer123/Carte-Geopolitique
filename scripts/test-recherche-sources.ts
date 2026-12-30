import assert from "node:assert/strict";
import { indexer, noter } from "../src/rechercheSourcesModel.ts";

const s = (titre: string, contexte = "", adresse = "") => indexer({ titre, contexte, adresse });
const onu = s("Opérations de maintien de la paix — Organisation des Nations unies");
const autre = s("Rapport sur le commerce maritime", "Cité dans « Détroit de Malacca »", "example.org");
assert.ok(noter(onu, "ONU maintien de la paix") > 0);
assert.ok(noter(s("Peacekeeping factsheet — United Nations"), "onu maintien de la paix") > 0);
assert.equal(noter(autre, "ONU maintien de la paix"), 0);
assert.ok(noter(autre, "MALACCA détroit") > 0, "accents, majuscules, contexte");
assert.ok(noter(autre, "comerce maritme") > 0, "petites fautes");
assert.ok(noter(autre, "example.org") > 0, "nom du site");
assert.equal(noter(autre, "zzzz"), 0);
assert.ok(noter(s("Commerce mondial"), "commerce") > noter(s("Divers", "commerce"), "commerce"), "le titre passe devant");
console.log("recherche des sources : OK");
