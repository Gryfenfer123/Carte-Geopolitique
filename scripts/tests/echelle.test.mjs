import assert from "node:assert/strict";
import { echelleContinue, logPossible } from "../../node_modules/.cache/echelle/echelleModel.js";

const pop = [1e4, 1e6, 3.4e8, 1.4e9];
const log = echelleContinue(pop, "log");
assert.equal(log.t(1e4), 0);
assert.equal(log.t(1.4e9), 1);
// États-Unis et Chine restent distincts, et les petits pays s'étalent.
assert.ok(log.t(1.4e9) - log.t(3.4e8) > 0.1);
assert.ok(log.t(1e6) > echelleContinue(pop, "degrade").t(1e6));
assert.ok(Math.abs(log.valeur(log.t(1e6)) - 1e6) < 1);
assert.equal(echelleContinue([0, 10, 100], "log").t(0), 0);
assert.equal(logPossible([-1, 2]), false);
assert.equal(logPossible([0, 0]), false);
assert.equal(echelleContinue([-4, 9], "degrade", true).t(0), 0.5);
assert.equal(echelleContinue([5, 5], "degrade").t(5), 0.5);
console.log("echelle : ok");
