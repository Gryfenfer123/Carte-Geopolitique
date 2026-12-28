import assert from "node:assert/strict";
import { OCEANS, placerOceans, taillePolice, ZOOM_MAX_OCEANS } from "../../node_modules/.cache/oceans/oceansModel.js";

const vue = { largeur: 1400, hauteur: 800, marges: { haut: 70, bas: 130, gauche: 60, droite: 60 } };
// vraie projection Web Mercator au zoom 2 (monde de 1024 px), vue centrée sur [0°, 20°N]
const merc = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * (1024 / (2 * Math.PI));
const proj = ([lon, lat]) => [700 + lon * (1024 / 360), 400 - (merc(lat) - merc(20))];

assert.equal(OCEANS.length, 5, "cinq océans");
assert.deepEqual(OCEANS.map((o) => o.nom), ["Océan Pacifique", "Océan Atlantique", "Océan Indien", "Océan Arctique", "Océan Austral"]);

const p = placerOceans(2, vue, proj, []);
assert.ok(p.length >= 3, "au moins 3 océans visibles dans la vue du monde (les polaires sortent du cadre) : " + p.length);
for (const a of p) for (const b of p) if (a !== b) assert.ok(!(a.rect.x < b.rect.x + b.rect.w && b.rect.x < a.rect.x + a.rect.w && a.rect.y < b.rect.y + b.rect.h && b.rect.y < a.rect.y + a.rect.h), "pas de recouvrement entre étiquettes");

// un obstacle sur la première position pousse l'étiquette vers une autre position
const premiere = p.find((x) => x.id === "pacifique");
const [ox, oy] = proj(premiere.lonlat);
const q = placerOceans(2, vue, proj, [{ x: ox - 20, y: oy - 20, w: 40, h: 40 }]);
const deplace = q.find((x) => x.id === "pacifique");
assert.ok(!deplace || deplace.lonlat[0] !== premiere.lonlat[0] || deplace.lonlat[1] !== premiere.lonlat[1], "l'étiquette évite l'obstacle");

assert.equal(placerOceans(ZOOM_MAX_OCEANS + 1, vue, proj, []).length, 0, "masquées très près");
assert.ok(taillePolice(2) < taillePolice(5) && taillePolice(12) <= 30, "taille croissante et plafonnée");
console.log("oceans : OK");
