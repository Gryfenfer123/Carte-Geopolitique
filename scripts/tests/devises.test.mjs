import assert from "node:assert/strict";
import { debutPeriode, serie, variation, lireMontant, echelleLog, plusProche, graduationsLog, sautsBrusques } from "../../node_modules/.cache/devises/devisesModel.js";

assert.equal(debutPeriode("2026-03-31", "1m"), "2026-02-28");
assert.equal(debutPeriode("2026-12-28", "10a"), "2016-12-28");
assert.equal(debutPeriode("2026-12-28", "tout"), "");

const eur = new Map([[2026, { "0101": 0.8, "0102": 0.5 }]]);
const gbp = new Map([[2026, { "0101": 0.4, "0103": 0.7 }]]);
assert.deepEqual(serie("EUR", eur, "USD", new Map()), [{ jour: "2026-01-01", taux: 1.25 }, { jour: "2026-01-02", taux: 2 }]);
assert.deepEqual(serie("USD", new Map(), "EUR", eur)[0], { jour: "2026-01-01", taux: 0.8 });
assert.deepEqual(serie("EUR", eur, "GBP", gbp), [{ jour: "2026-01-01", taux: 0.5 }]); // seuls les jours communs
assert.equal(variation([{ jour: "a", taux: 2 }, { jour: "b", taux: 3 }]), 0.5);

assert.equal(lireMontant("1 234,5"), 1234.5);
assert.equal(lireMontant("-3"), null);
assert.equal(lireMontant("abc"), null);
assert.equal(lireMontant(""), null);
assert.equal(echelleLog([{ jour: "a", taux: 1 }, { jour: "b", taux: 30 }]), true);
assert.equal(plusProche([{ jour: "2026-01-01", taux: 1 }, { jour: "2026-01-05", taux: 2 }], Date.parse("2026-01-04")), 1);
assert.deepEqual(graduationsLog(0.08, 60), [0.1, 1, 10]);
assert.ok(graduationsLog(1e-7, 2e6).length <= 6);
assert.equal(sautsBrusques([{ jour: "a", taux: 1 }, { jour: "b", taux: 1.1 }]), false);
assert.equal(sautsBrusques([{ jour: "a", taux: 2 }, { jour: "b", taux: 1 }]), true);
console.log("devises : ok");
