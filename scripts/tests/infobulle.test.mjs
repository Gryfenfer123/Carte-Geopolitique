import assert from "node:assert/strict";
import { placerInfobulle } from "../../node_modules/.cache/infobulle/infobulleModel.js";

const Z = [1000, 700]; // zone de la carte
const dans = (p, w, h) => p.left >= 8 && p.top >= 8 && p.left + w <= Z[0] - 8 && p.top + h <= Z[1] - 8;
// partout sur la carte, quelle que soit la taille de l'infobulle (une ligne, quatre lignes, la plus large autorisée) : elle reste entière dedans
for (const [w, h] of [[90, 28], [180, 60], [260, 110], [260, 200]])
  for (const x of [0, 5, 130, 500, 870, 995, 1000])
    for (const y of [0, 10, 60, 200, 350, 690, 700]) assert.ok(dans(placerInfobulle(w, h, x, y, ...Z), w, h), `${w}x${h} en ${x},${y}`);
// assez de place au-dessus : au-dessus du curseur ; sinon dessous
assert.equal(placerInfobulle(120, 40, 500, 400, ...Z).dessous, false);
assert.equal(placerInfobulle(120, 40, 500, 30, ...Z).dessous, true);
// centrée sur le curseur quand il y a de la place
assert.equal(placerInfobulle(100, 30, 500, 400, ...Z).left, 450);
// bord gauche et bord droit
assert.equal(placerInfobulle(100, 30, 10, 400, ...Z).left, 8);
assert.equal(placerInfobulle(100, 30, 990, 400, ...Z).left, 892);
console.log("infobulle : OK");
