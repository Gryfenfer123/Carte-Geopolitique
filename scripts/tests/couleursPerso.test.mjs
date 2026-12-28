import assert from "node:assert/strict";
import { ecarts, fusion } from "../../node_modules/.cache/couleurs/couleursPersoModel.js";

const site = { indicatorGradients: { eco: "#111111" }, linkColors: { conflit: "#222222" }, mapColors: { port: "#333333", disputed: "#444444" } };

// Aucun choix : les couleurs du site.
assert.deepEqual(fusion(site, undefined), site);
// Un choix s'applique ; une clé inconnue ou une valeur qui n'est pas une couleur est ignorée.
const f = fusion(site, { mapColors: { port: "#ABCDEF", disputed: "red; background:url(x)", inconnue: "#000000" } });
assert.deepEqual(f.mapColors, { port: "#ABCDEF", disputed: "#444444" });
// On ne garde que les écarts, sans modifier les couleurs du site.
assert.deepEqual(ecarts(site, f), { mapColors: { port: "#ABCDEF" } });
assert.deepEqual(ecarts(site, fusion(site, {})), {});
assert.equal(site.mapColors.port, "#333333");
console.log("couleurs personnelles : tous les tests passent");
