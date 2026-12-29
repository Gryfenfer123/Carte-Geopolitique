import assert from "node:assert/strict";
import fs from "node:fs";
import { PdfVectoriel, lirePolice } from "../../node_modules/.cache/frisepdf/pdfVectoriel.js";
import { composerFrise, decouper } from "../../node_modules/.cache/frisepdf/friseExportModel.js";

const police = (n) => lirePolice(new Uint8Array(fs.readFileSync(new URL(`../../public/fonts/BricolageGrotesque-${n}.ttf`, import.meta.url))));
const polices = [police("Regular"), police("Bold")];
for (const c of "éàçœÉÈ’«»→–") assert.ok(polices[0].glyphe(c.codePointAt(0)), "la police doit contenir « " + c + " »");

const doc = () => new PdfVectoriel(polices);
const titre = "Traité de Verdun : partage de l’empire carolingien entre les trois fils de Louis le Pieux « en 843 »";
assert.equal(doc().couper(titre, 120, 10).join(" ").replace(/\u00a0/g, " "), titre, "le retour à la ligne ne perd rien");
assert.ok(doc().couper(titre, 120, 10).every((l) => !/^[»:;!?]/.test(l)), "pas de ponctuation seule en début de ligne");

function frise(n, largeur) {
  const evenements = Array.from({ length: n }, (_, i) => {
    const x = (i % 5 === 0 ? 0.5 : i / n) * largeur; // beaucoup d'événements à la même date
    return { x, x2: i % 9 === 4 ? Math.min(largeur, x + 400) : x, titre, date: "vers 843", couleur: "#2980b9", sousFrise: false, image: null };
  });
  const periodes = [{ nom: "Une période au nom très long pour sa largeur", dates: "500 → 800", x0: 0, x1: 40, couleur: "", transition: false }, { nom: "Moyen Âge", dates: "800", x0: 40, x1: largeur, couleur: "#27ae60", transition: false }];
  return { titre: "Essai", sousTitre: "", largeur, periodes, graduations: [{ x: 0, texte: "500" }], evenements, categories: [] };
}

for (const [n, largeur] of [[0, 900], [3, 900], [120, 9000], [60, 500]]) {
  const f = frise(n, largeur);
  const tranches = decouper(doc(), f);
  const places = tranches.flatMap((t) => t.evs);
  assert.equal(places.length, n, `${n} événements : tous présents`);
  assert.equal(new Set(places).size, n, "aucun en double");
  for (const t of tranches) for (const e of t.evs) assert.ok(e.x >= t.u0 - 1 && e.x <= t.u1 + 1, "chaque encadré est sur la page de sa date");
  assert.equal(tranches.at(-1).u1, largeur, "la dernière page va jusqu'au bout");
  for (const mode of ["une", "pages"]) {
    const d = doc();
    composerFrise(d, f, mode);
    assert.equal(d.nombreDePages, mode === "une" ? 1 : tranches.length);
    const texte = Buffer.from(d.sortie()).toString("latin1");
    assert.ok(texte.startsWith("%PDF-1.5") && texte.trimEnd().endsWith("%%EOF"));
    assert.equal((texte.match(/\/FMention 7 Tf/g) ?? []).length, d.nombreDePages, "mention de source sur chaque page");
  }
}
console.log("export PDF des frises : OK");
