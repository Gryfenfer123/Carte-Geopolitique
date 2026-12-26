// Test des rôles (src/design/access.ts, logique pure).
import assert from "node:assert/strict";
import { peutAjouter, peutEditer, peutAdministrer, normaliserRole, verifierChangement } from "../../node_modules/.cache/access/access.js";

assert.equal(normaliserRole("n'importe quoi"), "reader");
assert.equal(normaliserRole(undefined), "reader");
assert.deepEqual(["reader", "contributor", "moderator", "admin"].map(peutAjouter), [false, true, true, true]);
assert.deepEqual(["reader", "contributor", "moderator", "admin"].map(peutEditer), [false, false, true, true]);
assert.deepEqual(["reader", "contributor", "moderator", "admin"].map(peutAdministrer), [false, false, false, true]);
assert.equal(peutEditer(null), false, "pas de compte = pas d'édition");

const c = (id, role) => ({ id, username: id, email: null, role, created_at: "", last_sign_in_at: null });
const liste = [c("a", "admin"), c("b", "admin"), c("m", "moderator")];
assert.equal(verifierChangement(liste, "m", "reader", "a").ok, true);
assert.equal(verifierChangement(liste, "m", "moderator", "a").ok, false, "déjà ce rôle");
assert.equal(verifierChangement(liste, "a", "reader", "a").ok, false, "on ne se rétrograde pas soi-même");
assert.equal(verifierChangement(liste, "b", "reader", "a").ok, true, "un autre admin peut être rétrogradé s'il en reste un");
assert.equal(verifierChangement([c("a", "admin"), c("m", "moderator")], "a", "reader", "m").ok, false, "jamais le dernier admin");
assert.equal(verifierChangement(liste, "zzz", "reader", "a").ok, false, "compte inconnu");
console.log("access : OK");
