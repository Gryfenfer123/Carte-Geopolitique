import assert from "node:assert/strict";
import { construireIndex, natureDeFiche, normaliser, variantesGroupe, introduction, etiquettesVisibles, LIBELLE_NATURE } from "../../node_modules/.cache/cartefiche/carteFicheModel.js";
const idx = construireIndex({
  pays: [{ slug: "germany", label: "Allemagne" }, { slug: "cote-d-ivoire", label: "Côte d’Ivoire" }],
  groupes: [{ id: "g1", name: "OTAN" }, { id: "g2", name: "OIF (Organisation internationale de la Francophonie)" }, { id: "g3", name: "G7" }, { id: "g4", name: "Zone A (Test)" }, { id: "g5", name: "Zone B (Test)" }],
  membres: [{ id: "m1", name: "Pépin le Bref" }, { id: "m2", name: "Louis Ier" }, { id: "m3", name: "Louis Ier" }],
});
const n = (type, title) => natureDeFiche({ type, title }, idx);
assert.deepEqual(n("text", "Allemagne"), { nature: "pays", ref: "country:germany" });
assert.deepEqual(n("text", " allemagne "), { nature: "pays", ref: "country:germany" });
assert.deepEqual(n("text", "Cote d'Ivoire"), { nature: "pays", ref: "country:cote-d-ivoire" }); // accents et apostrophe typographique
assert.deepEqual(n("text", "OTAN"), { nature: "organisation", ref: "group:g1" });
assert.deepEqual(n("text", "Organisation internationale de la Francophonie"), { nature: "organisation", ref: "group:g2" }); // contenu des parenthèses
assert.deepEqual(n("text", "OIF"), { nature: "organisation", ref: "group:g2" });
assert.deepEqual(n("text", "Pépin le Bref"), { nature: "personne", ref: "genealogy-member:m1" });
assert.equal(n("text", "Louis Ier").nature, "texte");            // homonymes : on ne devine pas
assert.equal(n("text", "Test").nature, "texte");                 // « Test » désigne deux groupes : ambigu, rien
assert.equal(n("text", "La bataille de Mansourah").ref, null);
assert.equal(n("text", "Allemagne et France").nature, "texte");   // correspondance exacte seulement
assert.equal(n("text", null).nature, "texte");
assert.equal(natureDeFiche({ type: "text", title: "Allemagne" }, null).nature, "texte"); // index pas prêt : aucune image
assert.equal(n("frise", "Allemagne").nature, "frise"); assert.equal(n("genealogy", "x").nature, "arbre");
assert.equal(n("hemicycle", "x").nature, "hemicycle"); assert.equal(n("link", "x").nature, "lien"); assert.equal(n("photo", "Allemagne").nature, "photo");
for (const k of Object.keys(LIBELLE_NATURE)) assert.ok(LIBELLE_NATURE[k]);
assert.deepEqual(variantesGroupe("OTAN"), ["OTAN"]);
assert.equal(normaliser("  Éléphant  d’Or "), "elephant d'or");
assert.equal(introduction({ caption: null }), ""); assert.equal(introduction({ caption: "  Court.  " }), "Court.");
const long = "mot ".repeat(80); const i = introduction({ caption: long }); assert.ok(i.length <= 160 && i.endsWith("…"));
assert.deepEqual(etiquettesVisibles(["a", "b", "c", "d", "e"]), { vues: ["a", "b", "c"], reste: 2 });
assert.deepEqual(etiquettesVisibles(null), { vues: [], reste: 0 }); assert.deepEqual(etiquettesVisibles(["", " "]), { vues: [], reste: 0 });
console.log("carteFiche : OK");
