import assert from "node:assert/strict";
import { decoupages } from "../src/geoDossierModel.ts";
import { blocsDe, memePays, trier } from "../src/geoPaysModel.ts";
import { SUBDIVISIONS } from "../src/subdivisionsModel.ts";

const d = decoupages();
assert.equal(d.length, Object.values(SUBDIVISIONS).flat().length, "tous les découpages de la carte sont classés");
assert.ok(d.every((x) => x.type !== "Autres subdivisions"), "chaque découpage a son terme propre");
assert.deepEqual(d.filter((x) => x.iso3 === "FRA").map((x) => x.type).sort(), ["Départements", "Régions"]);
assert.deepEqual(blocsDe("Géographie", "Hydrologie"), ["hydro"]);
assert.deepEqual(blocsDe("Géographie", "Gestion des ressources"), ["ressources"]);
assert.deepEqual(blocsDe("Économie", "Hydrologie"), [], "rien hors du thème Géographie");
assert.deepEqual(blocsDe("Géographie", null), []);
assert.ok(memePays("Côte d’Ivoire", ["CÔTE D'IVOIRE"]));
assert.ok(!memePays("Niger", ["Nigéria"]));
const e = (n: string, groupe: string) => ({ c: "ressource" as const, s: n, n, p: ["France"], groupe });
assert.deepEqual(trier([e("b", "Uranium"), e("é", "Gaz"), e("a", "Gaz")]).map(([g, l]) => [g, l.map((x) => x.n)]), [["Gaz", ["a", "é"]], ["Uranium", ["b"]]]);
console.log("géographie des pays : OK");
