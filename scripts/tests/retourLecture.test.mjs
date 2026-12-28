import assert from "node:assert/strict";
import { empiler, depiler, cleLecture, libelleRetour, PILE_MAX } from "../../node_modules/.cache/retourlecture/retourLectureModel.js";
const R = (cle, titre = cle) => ({ cle, titre, donnees: { cle } });
// A → B → C → D : on empile A, puis C ; deux retours : C puis A.
let p = empiler([], R("A")); p = empiler(p, R("C"));
let x = depiler(p); assert.equal(x.reprise.cle, "C"); x = depiler(x.pile); assert.equal(x.reprise.cle, "A"); assert.equal(depiler(x.pile).reprise, null);
// même endroit cliqué deux fois : pas de doublon, on garde la plus récente
p = empiler(empiler([], { cle: "A", titre: "A", donnees: 1 }), { cle: "A", titre: "A", donnees: 2 });
assert.equal(p.length, 1); assert.equal(p[0].donnees, 2);
// pile bornée, la plus ancienne tombe
let g = []; for (let i = 0; i < PILE_MAX + 5; i++) g = empiler(g, R("k" + i)); assert.equal(g.length, PILE_MAX); assert.equal(g[0].cle, "k5");
// immuable
const base = [R("A")]; empiler(base, R("B")); assert.equal(base.length, 1);
// clés distinctes selon la page, le passage lu et la profondeur
const k = (o) => cleLecture({ type: "country", id: "FRA", mode: "lecture", categorie: "c1", chemin: [], entree: "e1", ...o });
assert.notEqual(k({}), k({ entree: "e2" })); assert.notEqual(k({}), k({ chemin: ["s1"] })); assert.equal(k({}), k({}));
assert.equal(libelleRetour([]).principal, ""); assert.match(libelleRetour([R("A", "Texte A"), R("C", "Fiche C")]).detail, /Fiche C \(2 retours/);
console.log("retourLecture : OK");
