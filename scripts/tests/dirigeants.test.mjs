// Test de la présentation des dirigeants (src/design/dirigeants.ts, logique pure).
import assert from "node:assert/strict";
import { enPosteDepuis, phraseDate, urlPhoto, creditPhoto, estPrincipal } from "../../node_modules/.cache/dirigeants/dirigeants.js";

assert.equal(enPosteDepuis("2017-05-14", 11), "en poste depuis le 14 mai 2017");
assert.equal(enPosteDepuis("2024-07-01", 11), "en poste depuis le 1er juillet 2024");
assert.equal(enPosteDepuis("2017-05-01", 10), "en poste depuis mai 2017");
assert.equal(enPosteDepuis("2017-01-01", 9), "en poste depuis 2017");
assert.equal(enPosteDepuis(null, 11), null, "date inconnue : on n'invente rien");
assert.equal(enPosteDepuis("n'importe quoi", 11), null);
assert.equal(enPosteDepuis("2017-13-40", 11), null);
assert.equal(enPosteDepuis("2017-05-14", 7), null, "précision inconnue : on n'affiche pas");

assert.equal(urlPhoto(null), null);
assert.equal(urlPhoto("../secret.jpg"), null, "pas de chemin dans un nom de fichier");
assert.equal(urlPhoto("Emmanuel_Macron_2025_(cropped).jpg", 300), "https://commons.wikimedia.org/wiki/Special:FilePath/Emmanuel_Macron_2025_(cropped).jpg?width=300");
assert.ok(urlPhoto("a b&c#d.jpg").includes("a%20b%26c%23d.jpg"), "caractères spéciaux encodés");

assert.equal(creditPhoto({ photo_author: "Jane Doe", photo_license: "CC BY-SA 4.0" }), "Jane Doe, CC BY-SA 4.0");
assert.equal(creditPhoto({ photo_author: null, photo_license: "CC0" }), "CC0");
assert.equal(creditPhoto({ photo_author: null, photo_license: null }), "Wikimedia Commons", "crédit inconnu : mention générique");

assert.equal(phraseDate({ start_date: "2017-05-14", start_precision: 11, start_verified: true }), "en poste depuis le 14 mai 2017");
assert.equal(phraseDate({ start_date: "2017-05-14", start_precision: 11, start_verified: false }), null, "date non confirmée : non affichée");
assert.equal(phraseDate({ start_date: "2017-05-14", start_precision: 11 }), null, "statut inconnu : non affichée");

const l = [{ position: 1 }, { position: 0 }, { position: 2 }];
assert.equal(estPrincipal(l[1], l), true);
assert.equal(estPrincipal(l[0], l), false);
console.log("dirigeants : OK");
