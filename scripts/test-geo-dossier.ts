import assert from "node:assert/strict";
import { decoupages, grouper } from "../src/geoDossierModel.ts";
import { SUBDIVISIONS } from "../src/subdivisionsModel.ts";

const d = decoupages();
assert.equal(d.length, Object.values(SUBDIVISIONS).flat().length, "tous les découpages de la carte sont classés");
assert.ok(d.every((x) => x.type !== "Autres subdivisions"), "chaque découpage a son terme propre");
assert.deepEqual(grouper(d, (x) => x.type).find(([t]) => t === "Cantons")![1].map((x) => x.iso3), ["CHE"]);
console.log("géographie territoriale : OK");
