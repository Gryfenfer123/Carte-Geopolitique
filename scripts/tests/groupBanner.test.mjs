// Test du placement du bandeau des organisations (src/groupBanner.ts, partie sans DOM).
import assert from "node:assert/strict";
import { bannerLayout } from "../../node_modules/.cache/groupbanner/groupBanner.js";

const full = bannerLayout({ left: 140, right: 1200 });
assert.equal(full.left, 152, "démarre juste après le menu de gauche");
assert.equal(full.left + full.width, 1188, "finit avant le bord droit");

const withPanel = bannerLayout({ left: 140, right: 700 });
assert.ok(withPanel.left + withPanel.width <= 700, "ne passe jamais sous un panneau ouvert à droite");

const narrow = bannerLayout({ left: 140, right: 200 });
assert.ok(narrow.width >= 120, "largeur minimale");
console.log("groupBanner : tous les contrôles OK");
