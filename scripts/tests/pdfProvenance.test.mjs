// Mention de provenance des PDF : sur chaque page, en bas à droite, sans toucher au contenu ; nom du site pris dans la configuration.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
const D = "../../node_modules/.cache/pdfprov/";
const { ecrirePdf } = await import(D + "pdfImages.js");
const P = await import(D + "pdfProvenance.js");
const { NOM_SITE } = await import(D + "siteConfig.js");

assert.equal(P.MENTION_PDF, "Source : " + NOM_SITE);
const jpeg = new Uint8Array([255, 216, 255, 217]);
const page = (largeur, hauteur, bande) => ({ largeur, hauteur, jpeg, pxLargeur: 1, pxHauteur: 1, ...(bande ? { bande: { hauteur: P.BANDE_MENTION_PT, fond: [1, 0.98, 0.95] } } : {}) });
const pages = [page(595, 842), page(842, 595), page(2400, 900, true), page(14400, 3000, true), page(300, 300)];
const pdf = Buffer.from(ecrirePdf(pages)).toString("latin1");

// fichier valide : tous les objets sont à la position annoncée par la table
assert.ok(pdf.startsWith("%PDF-1.4") && pdf.endsWith("%%EOF\n"));
const table = Number(pdf.match(/startxref\n(\d+)/)[1]);
const lignes = pdf.slice(table).split("\n").slice(3, 3 + 4 + pages.length * 3 - 1);
lignes.forEach((l, i) => assert.ok(pdf.slice(Number(l.slice(0, 10))).startsWith(`${i + 1} 0 obj`), "objet " + (i + 1)));
assert.equal((pdf.match(/\/Type \/Page /g) ?? []).length, pages.length);
assert.match(pdf, /\/BaseFont \/Helvetica \/Encoding \/WinAnsiEncoding/);

// chaque page : une mention, au bon texte, dans la page, à droite, hors du contenu
const hexAttendu = "<" + P.octetsWinAnsi(P.MENTION_PDF).map((o) => o.toString(16).padStart(2, "0")).join("") + ">";
assert.ok(hexAttendu.includes("e9"), "le é est encodé en WinAnsi");
const flux = [...pdf.matchAll(/stream\n([^\n]*(?:BT|cm)[^\n]*)\nendstream/g)].map((m) => m[1]);
assert.equal(flux.length, pages.length, "un flux de dessin par page");
flux.forEach((f, i) => {
  const p = pages[i];
  assert.equal((f.match(/ Tj ET/g) ?? []).length, 1, "une seule mention par page " + (i + 1));
  assert.ok(f.includes(hexAttendu), "texte de la mention, page " + (i + 1));
  const [x, y] = f.match(/rg ([\d.]+) ([\d.]+) Td/).slice(1).map(Number);
  const w = P.largeurTexte(P.MENTION_PDF, 7);
  assert.ok(x >= 0 && x + w <= p.largeur - 28 + 0.01, "à droite et dans la page " + (i + 1));
  assert.ok(x + w > p.largeur - 40, "calée contre la marge de droite " + (i + 1));
  const bande = p.bande?.hauteur ?? 0;
  if (bande) {
    assert.ok(y >= 0 && y + 7 <= bande, "dans la bande basse, page " + (i + 1));
    assert.match(f, new RegExp(`0 ${bande} cm /Im Do`), "l'image commence au-dessus de la bande");
  } else assert.equal(y, 12);
});
const tailles = [...pdf.matchAll(/\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/g)].map((m) => [Number(m[1]), Number(m[2])]);
assert.deepEqual(tailles, [[595, 842], [842, 595], [2400, 920], [14400, 3020], [300, 300]], "la bande s'ajoute à la hauteur, les autres pages gardent leur format");

// largeur du texte : « Source : » en Helvetica 7 pt, H 722 + e 556 + l 222 + l 222 + o 556 = 2278 millièmes
assert.ok(Math.abs(P.largeurTexte("Hello", 10) - 22.78) < 0.01);
// couleur : discrète mais lisible, en clair comme en sombre (contraste ≥ 3 : mention de 7 pt, texte secondaire)
const lum = (c) => c.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
const contraste = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
for (const [encre, fond] of [["rgb(27, 36, 71)", "rgb(255, 251, 242)"], ["rgb(243, 235, 221)", "rgb(27, 60, 105)"]]) {
  const c = P.couleurMention(encre, fond), f = P.analyserCouleur(fond);
  assert.ok(contraste(c, f) >= 3, "contraste " + encre + " sur " + fond + " = " + contraste(c, f).toFixed(2));
  assert.ok(contraste(c, f) < contraste(P.analyserCouleur(encre), f), "plus discret que le texte courant");
}
assert.deepEqual(P.analyserCouleur("#fff"), [1, 1, 1]); assert.equal(P.analyserCouleur("nope"), null);
assert.deepEqual(P.couleurMention("nope", "x"), P.MENTION_PAR_DEFAUT.couleur);

// le nom du site n'est écrit qu'à un seul endroit du code
const trouves = [];
(function parcourir(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const f = path.join(d, e.name);
    if (e.isDirectory()) parcourir(f);
    else if (/\.(ts|css)$/.test(e.name) && fs.readFileSync(f, "utf8").includes(NOM_SITE)) trouves.push(f);
  }
})("src");
assert.deepEqual(trouves, [path.join("src", "siteConfig.ts")], "nom du site recopié ailleurs : " + trouves.join(", "));
console.log("pdfProvenance : OK");
