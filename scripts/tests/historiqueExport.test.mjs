// Export PDF de la carte historique : titre, nom de fichier, cadrage, couleurs, et un document complet.
import assert from "node:assert/strict";
import fs from "node:fs";
import { PdfVectoriel, lirePolice } from "../../node_modules/.cache/histpdf/pdfVectoriel.js";
import { cadre, composerCarte, meler, nomFichier, rgb, titreCarte } from "../../node_modules/.cache/histpdf/historiqueExportModel.js";

const monde = { annee: 1990, bornes: [[-85, -190], [85, 190]], zone: null, selection: null };
const europe = { annee: -200, bornes: [[34, -14], [62, 45]], zone: "Europe", selection: null };
assert.equal(titreCarte(monde), "Carte politique du monde — Situation en 1990");
assert.equal(titreCarte(europe), "Carte politique — Europe — Situation en 200 av. J.-C.");
assert.equal(nomFichier(monde), "carte-politique-monde-1990.pdf");
assert.equal(nomFichier(europe), "carte-politique-europe-200-av-jc.pdf");
assert.equal(nomFichier({ ...europe, annee: 1500, zone: null }), "carte-politique-1500.pdf");
assert.deepEqual(cadre(monde), [[-58, -180], [80, 180]]);
assert.deepEqual(rgb("hsl(0 100% 50%)"), [255, 0, 0]);
assert.equal(meler("#000000", "#ffffff", 0.5), "#808080");

const police = (n) => lirePolice(new Uint8Array(fs.readFileSync(new URL(`../../public/fonts/BricolageGrotesque-${n}.ttf`, import.meta.url))));
const carre = (s, o, c) => [[[s, o], [s, o + c], [s + c, o + c], [s + c, o]]];
const territoire = (nom, s, o, c) => ({
  nom, latlngs: [carre(s, o, c)], centre: [s + c / 2, o + c / 2], boite: [[s, o], [s + c, o + c]],
  remplissage: "#aa3333", contour: "#551111", famille: null, selectionne: false,
});
const doc = new PdfVectoriel([police("Regular"), police("Bold")]);
const avant = JSON.stringify(monde);
composerCarte(doc, monde, [territoire("Grand État", 20, 0, 40), territoire("Minuscule principauté", 45, 80, 0.2)], [carre(-30, -60, 50)], []);
assert.equal(doc.nombreDePages, 2, "le petit territoire renvoie à une page d'index");
assert.equal(JSON.stringify(monde), avant, "la vue n'est jamais modifiée");
assert.equal(new TextDecoder().decode(doc.sortie().subarray(0, 8)), "%PDF-1.5");
console.log("✔ export PDF de la carte historique");
