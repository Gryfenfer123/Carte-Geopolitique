// Test des choix « où poser le nom d'une organisation » (src/groupLabels.ts, partie sans DOM).
import assert from "node:assert/strict";
import { distanceKm, fitInArea, heaviestCluster, labelFontSize, spreadLabels } from "../../node_modules/.cache/grouplabels/groupLabels.js";

// Paris–Berlin ≈ 880 km ; Paris–New York ≈ 5840 km
const paris = { lon: 2.35, lat: 48.85 };
assert.ok(Math.abs(distanceKm(paris, { lon: 13.4, lat: 52.5 }) - 880) < 40, "Paris–Berlin ≈ 880 km");
assert.ok(Math.abs(distanceKm(paris, { lon: -74, lat: 40.7 }) - 5840) < 80, "Paris–New York ≈ 5840 km");

// OTAN simplifiée : Europe lourde (4 pays) contre Amérique du Nord (2 gros pays) → le nom va sur le groupe le plus lourd
const spots = [
  { iso3: "FRA", lon: 2.3, lat: 46.6, weight: 1 },
  { iso3: "DEU", lon: 10.4, lat: 51.2, weight: 1 },
  { iso3: "ITA", lon: 12.5, lat: 42.8, weight: 1 },
  { iso3: "ESP", lon: -3.7, lat: 40.2, weight: 1 },
  { iso3: "USA", lon: -98, lat: 39.5, weight: 2.5 },
  { iso3: "CAN", lon: -106, lat: 56, weight: 2.5 },
];
const cl = heaviestCluster(spots).sort();
assert.deepEqual(cl, ["CAN", "USA"], "ici l'Amérique du Nord pèse plus (5 contre 4) : le groupe le plus lourd gagne");
const spots2 = spots.map((s) => (["USA", "CAN"].includes(s.iso3) ? { ...s, weight: 1 } : s));
assert.deepEqual(heaviestCluster(spots2).sort(), ["DEU", "ESP", "FRA", "ITA"], "Europe plus lourde : le nom va sur l'Europe");
assert.deepEqual(heaviestCluster([{ iso3: "ARG", lon: -64, lat: -34, weight: 1 }]), ["ARG"], "un seul pays");

// Taille : discrète, bornée entre 10 et 16 px
assert.equal(labelFontSize(10, "Mercosur"), 10);
assert.equal(labelFontSize(5000, "UE"), 16);
assert.ok(labelFontSize(5000, "Union européenne") <= 16, "jamais de grandes lettres");

// Le nom reste dans la zone visible : décalé s'il déborde, réduit s'il est trop large
const area = { left: 140, right: 700, top: 80, bottom: 800 };
const f1 = fitInArea(690, 300, 16, "Union européenne", area);
assert.ok(f1.x + (16 * 0.8 * 16) / 2 <= 700, "ne dépasse pas à droite");
const f2 = fitInArea(150, 300, 16, "OTAN", area);
assert.ok(f2.x - (4 * 0.8 * 16) / 2 >= 140, "ne dépasse pas à gauche");
const f3 = fitInArea(400, 300, 16, "Union européenne", { left: 140, right: 300, top: 80, bottom: 800 });
assert.ok(f3.size < 16 && 16 * 0.8 * f3.size <= 160, "réduit si la zone est étroite");
assert.ok(fitInArea(400, 10, 16, "OTAN", area).y >= 96, "ne passe pas sous la barre du haut");

// Deux étiquettes au même endroit : la seconde est décalée vers le bas
const ys = spreadLabels([
  { x: 100, y: 100, size: 20, width: 100 },
  { x: 100, y: 102, size: 20, width: 100 },
]);
assert.ok(ys[1] - ys[0] >= 20, "pas de chevauchement");
console.log("groupLabels : tous les contrôles OK");
