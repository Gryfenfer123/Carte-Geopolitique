import assert from "node:assert/strict";
import { filtrer } from "../../node_modules/.cache/recherche-indicateurs/rechercheIndicateursModel.js";

const cats = [
  { id: "eco", label: "Économie", indicators: [{ label: "PIB par habitant" }, { label: "Dette publique" }] },
  { id: "eau", label: "Eau", indicators: [{ label: "Accès à l’eau potable" }] },
];
assert.equal(filtrer(cats, ""), cats);
assert.deepEqual(filtrer(cats, "pib habit").map((c) => c.indicators.length), [1]);
assert.equal(filtrer(cats, "economie")[0].indicators.length, 2); // sans accent, par le nom de la catégorie
assert.equal(filtrer(cats, "acces eau")[0].id, "eau");
assert.equal(filtrer(cats, "zzz").length, 0);
console.log("recherche d'indicateurs : OK");
