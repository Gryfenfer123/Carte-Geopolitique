// Mention de provenance des PDF : « Source : <nom du site> », en bas à droite de CHAQUE page.
// Écrite par l'écrivain de PDF commun (pdfImages.ts) : tout PDF produit par le site la reçoit, sans que chaque export y pense.
// Texte vectoriel (net à toute échelle, sélectionnable) en Helvetica, police standard des PDF (rien à embarquer). Logique pure, sans DOM.

import { NOM_SITE } from "./siteConfig.js";

export const MENTION_PDF = "Source : " + NOM_SITE;
/** Hauteur (points) à réserver sous un contenu quand la page n'a pas déjà de marge basse (page unique : voir PagePdf.bande). */
export const BANDE_MENTION_PT = 20;

export type Couleur = [number, number, number]; // composantes de 0 à 1
export type Mention = { texte: string; taille: number; couleur: Couleur; margeDroite: number; margeBas: number };
export const MENTION_PAR_DEFAUT: Mention = { texte: MENTION_PDF, taille: 7, couleur: [0.43, 0.47, 0.58], margeDroite: 28, margeBas: 12 };

/** Largeurs Helvetica (millièmes d'em) des caractères 32 à 126. */
const LARGEURS = [
  278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556,
  1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556,
  333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584,
];
const WIN_ANSI: Record<string, number> = { "€": 0x80, "…": 0x85, "‘": 0x91, "’": 0x92, "“": 0x93, "”": 0x94, "•": 0x95, "–": 0x96, "—": 0x97 };

/** Octets du texte en WinAnsi (l'encodage de la police) ; ce qui n'existe pas devient « ? ». */
export function octetsWinAnsi(texte: string): number[] {
  return [...texte].map((c) => {
    const n = c.codePointAt(0)!;
    if (n < 128) return n;
    if (WIN_ANSI[c] !== undefined) return WIN_ANSI[c];
    return n >= 0xa0 && n <= 0xff ? n : 63;
  });
}
const hex = (octets: number[]) => "<" + octets.map((o) => o.toString(16).padStart(2, "0")).join("") + ">";

/** Largeur du texte en points. Les lettres accentuées ont la largeur de leur lettre de base. */
export function largeurTexte(texte: string, taille: number): number {
  let total = 0;
  for (const c of texte) {
    let b = c;
    if (c.codePointAt(0)! > 126) b = c.normalize("NFD")[0];
    const n = b.codePointAt(0)!;
    total += n >= 32 && n <= 126 ? LARGEURS[n - 32] : c === "·" ? 278 : 556;
  }
  return (total * taille) / 1000;
}

const nombre = (v: number) => String(Math.round(v * 100) / 100);

/** Instructions PDF qui écrivent la mention en bas à droite d'une page (police /FMention). `bande` : hauteur d'une bande basse réservée à la mention. */
export function commandesMention(page: { largeur: number; bande?: number }, m: Mention = MENTION_PAR_DEFAUT): string {
  const x = page.largeur - m.margeDroite - largeurTexte(m.texte, m.taille);
  const y = page.bande ? Math.max(2, (page.bande - m.taille * 0.72) / 2) : m.margeBas;
  const [r, v, b] = m.couleur.map(nombre);
  return `BT /FMention ${nombre(m.taille)} Tf ${r} ${v} ${b} rg ${nombre(x)} ${nombre(y)} Td ${hex(octetsWinAnsi(m.texte))} Tj ET`;
}

/** Une couleur CSS « rgb(…) », « rgba(…) » ou « #rrggbb » en composantes 0 à 1 ; null si illisible. */
export function analyserCouleur(css: string | null | undefined): Couleur | null {
  const s = (css ?? "").trim().toLowerCase();
  const rgb = /^rgba?\(\s*(\d+(?:\.\d+)?)[ ,]+(\d+(?:\.\d+)?)[ ,]+(\d+(?:\.\d+)?)/.exec(s);
  if (rgb) return [Number(rgb[1]) / 255, Number(rgb[2]) / 255, Number(rgb[3]) / 255];
  const h = /^#([0-9a-f]{6})$/.exec(s) ?? /^#([0-9a-f])([0-9a-f])([0-9a-f])$/.exec(s);
  if (!h) return null;
  const six = h.length === 2 ? h[1] : h[1] + h[1] + h[2] + h[2] + h[3] + h[3];
  return [0, 2, 4].map((i) => parseInt(six.slice(i, i + 2), 16) / 255) as Couleur;
}

/** Couleur de la mention pour un document : l'encre du document, très atténuée vers son fond (lisible mais discrète, en clair comme en sombre). */
export function couleurMention(encre: string | null | undefined, fond: string | null | undefined): Couleur {
  const e = analyserCouleur(encre), f = analyserCouleur(fond);
  if (!e || !f) return MENTION_PAR_DEFAUT.couleur;
  return e.map((v, i) => v * 0.55 + f[i] * 0.45) as Couleur;
}
