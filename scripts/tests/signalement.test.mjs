// Test de src/signalement/modele.ts (logique pure). Lancer : npm run test:signalement
import assert from "node:assert/strict";
import { emplacement, probleme, messageRefus } from "../../node_modules/.cache/signalement/modele.js";
assert.equal(emplacement(["France", " Histoire\n", "", null, "Les  Capétiens"]), "France › Histoire › Les Capétiens");
assert.equal(emplacement(["France", "France"]), "France");
assert.equal(emplacement(["a".repeat(900)]).length, 500);
const ok = { type: "erreur", emplacement: "France", message: "La date est fausse.", nom: "", email: "", bonneFoi: false };
assert.equal(probleme(ok), null);
assert.match(probleme({ ...ok, emplacement: " " }), /endroit/);
assert.match(probleme({ ...ok, message: "   court   " }), /10 caractères/);
assert.match(probleme({ ...ok, email: "a@b" }), /e-mail/);
assert.match(probleme({ ...ok, email: "a@b.fr?bcc=c@d.fr" }), /e-mail/);
assert.equal(probleme({ ...ok, email: " a.b@c.fr " }), null);
assert.match(probleme({ ...ok, type: "illicite" }), /bonne foi/);
assert.equal(probleme({ ...ok, type: "illicite", bonneFoi: true }), null);
assert.equal(messageRefus({ code: "P0001", message: "Trop de signalements." }), "Trop de signalements.");
assert.match(messageRefus({ code: "23514", message: "violates check constraint" }), /pas pu être envoyé/);
console.log("signalement : OK");
