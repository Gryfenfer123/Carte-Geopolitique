// Test de src/comptes/moderationModele.ts (logique pure). Lancer : npm run test:moderation
import assert from "node:assert/strict";
import * as m from "../../node_modules/.cache/moderation/moderationModele.js";
const R = "https://x.supabase.co/rest/v1/";

// Texte lisible : balises retirées, adresses des liens et des images toujours visibles
assert.equal(m.enTexte("<p>Un <b>mot</b></p><p>deux</p>"), "Un mot\ndeux");
assert.equal(m.enTexte('<a href="https://piege.example">OTAN</a>'), "OTAN [lien : https://piege.example]");
assert.equal(m.enTexte("<img alt=x src='https://a.fr/i.png'>"), "[image : https://a.fr/i.png]");
assert.equal(m.enTexte("a &lt;b&gt; &amp;lt;"), "a <b> &lt;");
assert.equal(m.enTexte(null), "");
assert.equal(m.enTexte(false), "non");

// Changements : colonnes techniques cachées, mise en forme seule annoncée, lien changé visible
assert.deepEqual(m.changements({ before: { title: "A", updated_at: 1 }, after: { title: "B", updated_at: 2 } }), [{ champ: "Titre", avant: "A", apres: "B" }]);
assert.match(m.changements({ before: { body_html: "<p>x</p>" }, after: { body_html: "<p><b>x</b></p>" } })[0].apres, /Mise en forme/);
assert.match(m.changements({ before: { body_html: '<a href="https://a.fr">x</a>' }, after: { body_html: '<a href="https://b.fr">x</a>' } })[0].apres, /b\.fr/);
assert.equal(m.changements({ before: null, after: { name: "Zoé" } })[0].apres, "Zoé");
assert.deepEqual(m.changements({ before: { a: 1 }, after: { a: 1 } }), []);

// Long texte : seul le passage modifié est gardé, sans perdre la modification
const long = "x".repeat(1000), p = m.passage(long + "AVANT" + long, long + "APRES" + long);
assert.ok(p.apres.includes("APRES") && p.avant.includes("AVANT") && p.apres.length < 300);
const q = m.passage(long + long, long + "AJOUT" + long);
assert.ok(q.apres.includes("AJOUT"));

assert.equal(m.resume([{ action: "ajout" }, { action: "ajout" }, { action: "suppression" }]), "2 ajouts, 1 suppression");
assert.equal(m.aMontrer({ journal_modifications: [] }), false);
assert.equal(m.encoreOuverte("2026-01-01T00:00:00Z", Date.parse("2026-01-01T00:29:00Z")), true);
assert.equal(m.encoreOuverte("2026-01-01T00:00:00Z", Date.parse("2026-01-01T00:31:00Z")), false);
assert.equal(m.erreurValidation({ code: "P0002" }).forcable, true);
assert.equal(m.erreurValidation({ code: "42501" }).forcable, false);

// Un élément nouveau n'énumère pas ses réglages ordinaires ; une vraie valeur reste montrée
assert.deepEqual(m.changements({ before: null, after: { title: "A", tags: [], favorite: false, status: "published" } }).map((c) => c.champ), ["Titre"]);
assert.deepEqual(m.changements({ before: null, after: { status: "draft", is_leader: true } }).length, 2);
assert.equal(m.titre({ label: null, journal_modifications: [{ label: "Membre « X »" }] }), "Membre « X »");

// Tableur : aucune cellule ne peut devenir une formule
assert.equal(m.cellule('=HYPERLINK("x")'), `"'=HYPERLINK(""x"")"`);
assert.equal(m.cellule("normal"), '"normal"');

// Messages au contributeur
assert.match(m.messageContributeur("POST", R + "dossier_entries", "{}"), /attente/);
assert.match(m.messageContributeur("DELETE", R + "timeline_events?id=eq.1", null), /suppression/);
assert.equal(m.messageContributeur("PATCH", R + "genealogy_members?id=eq.1", '{"pos_x":1,"pos_y":2}'), null);
assert.match(m.messageContributeur("PATCH", R + "genealogy_members?id=eq.1", '{"pos_x":1,"name":"a"}'), /attente/);
assert.equal(m.messageContributeur("GET", R + "dossier_entries", null), null);
assert.equal(m.messageContributeur("DELETE", R + "favorites?id=eq.1", null), null);
console.log("moderation : ok");
