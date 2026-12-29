// Écrit un fichier PDF dont chaque page est une image JPEG pleine page. Sans dépendance, sans DOM.
// C'est L'ÉCRIVAIN COMMUN des PDF du site : il ajoute sur chaque page la mention de provenance (pdfProvenance.ts), automatiquement.

import { commandesMention, MENTION_PAR_DEFAUT, type Couleur, type Mention } from "./pdfProvenance.js";

/** `bande` : bande basse ajoutée SOUS l'image (points, couleur de fond) pour y loger la mention quand l'image n'a pas de marge basse. */
export type PagePdf = { largeur: number; hauteur: number; jpeg: Uint8Array; pxLargeur: number; pxHauteur: number; bande?: { hauteur: number; fond: Couleur } };

/** `largeur` et `hauteur` sont en points (1/72 pouce). */
export function ecrirePdf(pages: PagePdf[], mention: Partial<Mention> = {}): Uint8Array {
  const m: Mention = { ...MENTION_PAR_DEFAUT, ...mention };
  const enc = new TextEncoder();
  const morceaux: Uint8Array[] = [];
  const positions: number[] = [];
  let taille = 0;
  const ecrire = (x: string | Uint8Array) => {
    const o = typeof x === "string" ? enc.encode(x) : x;
    morceaux.push(o);
    taille += o.length;
  };
  const objet = (n: number, corps: string, flux?: Uint8Array) => {
    positions[n] = taille;
    ecrire(`${n} 0 obj\n${corps}\n`);
    if (flux) {
      ecrire("stream\n");
      ecrire(flux);
      ecrire("\nendstream\n");
    }
    ecrire("endobj\n");
  };
  const nombre = (v: number) => String(Math.round(v * 100) / 100);
  ecrire("%PDF-1.4\n");
  ecrire(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));
  objet(1, "<< /Type /Catalog /Pages 2 0 R >>");
  objet(2, `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${4 + i * 3} 0 R`).join(" ")}] >>`);
  objet(3, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
  pages.forEach((p, i) => {
    const n = 4 + i * 3;
    const bande = p.bande?.hauteur ?? 0;
    const l = nombre(p.largeur), h = nombre(p.hauteur), haut = nombre(p.hauteur + bande);
    const fond = p.bande ? `q ${p.bande.fond.map(nombre).join(" ")} rg 0 0 ${l} ${nombre(bande)} re f Q ` : "";
    const dessin = enc.encode(`${fond}q ${l} 0 0 ${h} 0 ${nombre(bande)} cm /Im Do Q ${commandesMention({ largeur: p.largeur, bande: bande || undefined }, m)}`);
    objet(n, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${l} ${haut}] /Resources << /XObject << /Im ${n + 2} 0 R >> /Font << /FMention 3 0 R >> >> /Contents ${n + 1} 0 R >>`);
    objet(n + 1, `<< /Length ${dessin.length} >>`, dessin);
    objet(n + 2, `<< /Type /XObject /Subtype /Image /Width ${p.pxLargeur} /Height ${p.pxHauteur} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpeg.length} >>`, p.jpeg);
  });
  const table = taille, total = 4 + pages.length * 3;
  ecrire(`xref\n0 ${total}\n0000000000 65535 f \n`);
  for (let n = 1; n < total; n++) ecrire(`${String(positions[n]).padStart(10, "0")} 00000 n \n`);
  ecrire(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${table}\n%%EOF\n`);
  const tout = new Uint8Array(taille);
  let ici = 0;
  for (const m of morceaux) {
    tout.set(m, ici);
    ici += m.length;
  }
  return tout;
}
