import assert from "node:assert/strict";
import { lireMarkdown, inline, estProvisoire } from "../../node_modules/.cache/legal/legal/markdown.js";
const b = lireMarkdown("# Titre\n\nUn **gras** et *italique* [lien](https://a.fr/x).\nsuite\n\n- un\n- deux\n  suite\n\n1. a\n2. b\n\n| A | B |\n|---|---|\n| 1 | 2 |\n| 3 | 4 |\n\nFin");
assert.equal(b[0].t, "h"); assert.equal(b[0].n, 1);
assert.deepEqual(b[1].i.map((x) => x.k), ["t", "b", "t", "i", "t", "a", "t", "t"].slice(0, b[1].i.length));
assert.ok(b[1].i.some((x) => x.k === "a" && x.href === "https://a.fr/x"));
assert.equal(b[2].t, "ul"); assert.equal(b[2].items.length, 2);
assert.equal(b[3].t, "ol"); assert.equal(b[3].items.length, 2);
assert.equal(b[4].t, "table"); assert.equal(b[4].lignes.length, 2); assert.equal(b[4].tete.length, 2);
assert.equal(b[5].t, "p");
// pas de HTML interprété : un lien javascript: reste du texte
assert.ok(!inline("[x](javascript:alert(1))").some((x) => x.k === "a"));
assert.equal(estProvisoire("a [À COMPLÉTER : x]"), true); assert.equal(estProvisoire("complet"), false);
console.log("legal : tout est bon");
