import assert from "node:assert/strict";
import { paysVises } from "../../node_modules/.cache/zoneiles/zoneIlesModel.js";

const ile = (pays, x, y, t = 2) => ({ pays, x1: x, y1: y, x2: x + t, y2: y + t });
const deux = [ile("TUV", 100, 100), ile("FJI", 140, 100)];
assert.deepEqual(paysVises(deux, 110, 100, 22), ["TUV"]); // près d'une île : elle seule
assert.deepEqual(paysVises(deux, 121, 101, 22), ["TUV", "FJI"]); // à égale distance : on demande
assert.deepEqual(paysVises(deux, 100, 200, 22), []); // pleine mer
assert.deepEqual(paysVises([ile("AUS", 0, 0, 500)], 510, 100, 22), []); // grande île : pas de zone autour
assert.deepEqual(paysVises([ile("FJI", 0, 0), ile("FJI", 10, 0)], 5, 1, 22), ["FJI"]); // un archipel = un seul pays
console.log("zoneIles : OK");
