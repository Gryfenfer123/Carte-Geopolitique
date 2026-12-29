// Mise en page du PDF d'une frise (demande de Martin, 2026-12-29). Logique pure : reçoit ce que la frise
// affiche (positions en pixels de la frise) et le dessine sur une grande page ou sur des pages A4 paysage.
// Un encadré n'est jamais coupé : chaque page couvre une tranche de dates et place ses encadrés en entier.
import type { PdfVectoriel } from "./pdfVectoriel";

export type FriseAExporter = {
  titre: string;
  sousTitre: string;
  largeur: number;
  periodes: { nom: string; dates: string; x0: number; x1: number; couleur: string; transition: boolean }[];
  graduations: { x: number; texte: string }[];
  evenements: {
    x: number;
    x2: number;
    titre: string;
    date: string;
    couleur: string;
    sousFrise: boolean;
    image: { i: number; largeur: number; hauteur: number } | null;
  }[];
  categories: { nom: string; couleur: string }[];
};
export type ModeExport = "une" | "pages";

type Ev = FriseAExporter["evenements"][number];
type Carte = { e: Ev; x: number; y: number; h: number; lignes: string[]; dessus: boolean };

const ENCRE = "#1b2346", DOUX = "#5a607a", PAPIER = "#fffaf1", TRAIT = "#d9cfba", DEFAUT = "#a8d3f5";
const A4 = { l: 842, h: 595 };
const BORD = 30, PIED = 40; // le bas de page garde une ligne pour la mention « Source : … »
const CARTE = 134, ECART = 8, MARGE_C = 7;
const BANDE = 46, REGLE = 24, BARRE = 7;
const PX = 0.55; // 1 pixel de la frise = 0,55 point : resserré pour remplir les pages

/** Éclaircit une couleur (0 = inchangée, 1 = blanche). */
function clair(hex: string, t: number): string {
  const h = hex.replace("#", "");
  return "#" + [0, 2, 4].map((i) => {
    const v = parseInt(h.slice(i, i + 2), 16) || 0;
    return Math.round(v + (255 - v) * t).toString(16).padStart(2, "0");
  }).join("");
}

function vignette(e: Ev) {
  if (!e.image) return null;
  const k = Math.min((CARTE - 2 * MARGE_C) / e.image.largeur, 84 / e.image.hauteur);
  return { l: e.image.largeur * k, h: e.image.hauteur * k };
}

function mesurer(pdf: PdfVectoriel, e: Ev) {
  const l = CARTE - 2 * MARGE_C;
  const lignes = pdf.couper(e.titre, l, 9.5, 1);
  const dates = pdf.couper(e.date, l, 8);
  const v = vignette(e);
  const h = 2 * MARGE_C + (v ? v.h + 5 : 0) + dates.length * 10 + lignes.length * 11.5 + (e.sousFrise ? 11 : 0);
  return { lignes, dates, h };
}

/**
 * Place les encadrés au-dessus et au-dessous de la frise, comme à l'écran (positions horizontales données
 * par `px`) ; s'arrête au premier qui ne tient pas. `y` est la distance à la frise.
 */
function placer(pdf: PdfVectoriel, evs: Ev[], px: (x: number) => number, gauche: number, droite: number, hautMax: number) {
  const cartes: Carte[] = [];
  const bas = [0, 0]; // hauteur prise : [au-dessus, au-dessous]
  for (const e of evs) {
    const a = px(e.x);
    const { h, lignes } = mesurer(pdf, e);
    let mieux: { x: number; y: number; cote: number } | null = null;
    for (const d of [-12, 20, 55, 95, -60, -(CARTE - 12)]) {
      const x = Math.max(gauche, Math.min(a + d, droite - CARTE));
      for (const cote of [0, 1]) {
        let y = 0;
        for (const c of cartes) if (Number(!c.dessus) === cote && x < c.x + CARTE + ECART && x + CARTE + ECART > c.x) y = Math.max(y, c.y + c.h + ECART);
        if (!mieux || y < mieux.y - 0.5) mieux = { x, y, cote };
      }
    }
    const { x, y, cote } = mieux!;
    const futur = Math.max(bas[cote], y + h);
    if (futur + bas[1 - cote] > hautMax && cartes.length) break;
    cartes.push({ e, x, y, h, lignes, dessus: cote === 0 });
    bas[cote] = futur;
  }
  return { cartes, haut: bas[0] ? bas[0] + 12 : 0, bas: bas[1] };
}

/** En-tête de la première page : titre, contexte, légende. Renvoie le bas. */
function entete(pdf: PdfVectoriel, f: FriseAExporter, l: number, dessiner: boolean): number {
  let y = BORD;
  for (const ligne of pdf.couper(f.titre, l - 2 * BORD, 22, 1)) {
    if (dessiner) pdf.texte(ligne, BORD, y + 18, 22, ENCRE, 1);
    y += 27;
  }
  for (const ligne of f.sousTitre ? pdf.couper(f.sousTitre, l - 2 * BORD, 11) : []) {
    if (dessiner) pdf.texte(ligne, BORD, y + 9, 11, DOUX);
    y += 15;
  }
  const items: { nom: string; dessin: (x: number, y: number) => void }[] = f.categories.map((c) => ({
    nom: c.nom,
    dessin: (x, y) => pdf.rect(x, y, 9, 9, { fond: c.couleur, rayon: 4.5 }),
  }));
  if (f.periodes.some((p) => p.transition)) items.push({ nom: "Transition", dessin: (x, y) => hachures(pdf, x, y, 9, 9) });
  if (f.evenements.some((e) => e.x2 - e.x > 1)) items.push({ nom: "Durée (barre sous les dates)", dessin: (x, y) => pdf.rect(x, y + 2, 9, 5, { fond: DOUX, rayon: 2 }) });
  let x = BORD;
  y += 6;
  for (const it of items) {
    const w = 14 + pdf.largeur(it.nom, 9) + 18;
    if (x + w > l - BORD && x > BORD) {
      x = BORD;
      y += 15;
    }
    if (dessiner) {
      it.dessin(x, y);
      pdf.texte(it.nom, x + 14, y + 8, 9, ENCRE);
    }
    x += w;
  }
  return y + (items.length ? 18 : 0);
}

function hachures(pdf: PdfVectoriel, x: number, y: number, l: number, h: number) {
  pdf.rect(x, y, l, h, { fond: "#e6e1d6" });
  pdf.decoupe(x, y, l, h, () => {
    for (let d = -h; d < l; d += 6) pdf.ligne([[x + d, y + h], [x + d + h, y]], { trait: "#bdb5a2", epaisseur: 1 });
  });
}

/** Périodes visibles entre u0 et u1 ; celles dont le nom ne tient pas reçoivent un numéro, détaillé en dessous. */
function reperes(pdf: PdfVectoriel, f: FriseAExporter, u0: number, u1: number, px: (x: number) => number) {
  const vues = f.periodes.filter((p) => p.x1 > u0 + 0.01 && p.x0 < u1 - 0.01);
  let n = 0;
  return vues.map((p) => {
    const a = px(Math.max(p.x0, u0)), b = px(Math.min(p.x1, u1));
    const l = b - a - 8;
    const nom = p.nom && l > 24 ? pdf.couper(p.nom, l, 10, 1) : [];
    const entier = !p.nom || (nom.length > 0 && nom.length <= 2 && p.nom.split(/\s+/).every((m) => pdf.largeur(m, 10, 1) <= l));
    const datesTiennent = pdf.largeur(p.dates, 8) <= l;
    const numero = !entier || (!!p.dates && !datesTiennent) ? ++n : 0;
    return { p, a, b, nom: entier ? nom : [], numero, dates: datesTiennent ? p.dates : "" };
  });
}

function lignesCle(pdf: PdfVectoriel, r: ReturnType<typeof reperes>, l: number): string[] {
  const t = r.filter((c) => c.numero).map((c) => `${c.numero}. ${c.p.nom || "Transition"}${c.p.dates ? " (" + c.p.dates + ")" : ""}`);
  return t.length ? pdf.couper(t.join("   ·   "), l, 8.5) : [];
}

type Tranche = { u0: number; u1: number; k: number; evs: Ev[] };

/** Dessine bande, règle, barres, traits et encadrés d'une tranche, à partir de la hauteur `y`. */
function tranche(pdf: PdfVectoriel, f: FriseAExporter, t: Tranche, y: number, l: number) {
  const px = (x: number) => BORD + (x - t.u0) * t.k;
  const fin = px(t.u1);
  const { cartes, haut: hautDessus, bas } = placer(pdf, t.evs, px, BORD, l - BORD, Infinity);
  const sommet = y; // au-dessus de la bande : les encadrés du haut
  y += hautDessus;
  const hautBande = y;
  const bandes = reperes(pdf, f, t.u0, t.u1, px);
  for (const c of bandes) {
    const teinte = c.p.couleur || DEFAUT;
    if (c.p.transition) hachures(pdf, c.a, y, c.b - c.a, BANDE);
    else pdf.rect(c.a, y, c.b - c.a, BANDE, { fond: clair(teinte, 0.62) });
    pdf.rect(c.a, y, c.b - c.a, 5, { fond: c.p.transition ? "#bdb5a2" : teinte });
    pdf.ligne([[c.a, y], [c.a, y + BANDE]], { trait: PAPIER, epaisseur: 2 });
  }
  y += BANDE;
  const cle = lignesCle(pdf, bandes, l - 2 * BORD);
  const hautCle = y;
  y += cle.length * 11;
  // Écrits après les traits, sur un petit fond, pour rester lisibles quand un trait passe dessous.
  const ecrire = (s: string, x: number, base: number, taille: number, teinte: string, fond: string, gras: 0 | 1 = 0) => {
    pdf.rect(x - 1.5, base - taille * 0.85, pdf.largeur(s, taille, gras) + 3, taille * 1.15, { fond, rayon: 2 });
    pdf.texte(s, x, base, taille, teinte, gras);
  };
  const legender = () => {
    for (const c of bandes) {
      const fond = c.p.transition ? "#e6e1d6" : clair(c.p.couleur || DEFAUT, 0.62);
      pdf.decoupe(c.a, hautBande, c.b - c.a, BANDE, () => {
        c.nom.forEach((s, i) => ecrire(s, c.a + 4, hautBande + 17 + i * 11, 10, ENCRE, fond, 1));
        if (c.numero) ecrire(String(c.numero), c.a + 4, c.nom.length ? hautBande + BANDE - 4 : hautBande + 18, 9, ENCRE, fond, 1);
        else if (c.dates) ecrire(c.dates, c.a + 4, hautBande + BANDE - 4, 8, DOUX, fond);
      });
    }
    cle.forEach((s, i) => ecrire(s, BORD, hautCle + 11 + i * 11, 8.5, DOUX, PAPIER));
  };
  y += 10;
  const axe = y;
  pdf.ligne([[BORD, axe], [fin, axe]], { trait: ENCRE, epaisseur: 1.4 });
  let libre = -1e9;
  for (const g of f.graduations) {
    if (g.x < t.u0 - 0.01 || g.x > t.u1 + 0.01) continue;
    const w = pdf.largeur(g.texte, 8.5, 1);
    const x = Math.max(BORD, Math.min(px(g.x) - w / 2, l - BORD - w));
    pdf.ligne([[px(g.x), axe], [px(g.x), axe + 5]], { trait: ENCRE, epaisseur: 1 });
    if (x < libre) continue;
    pdf.texte(g.texte, x, axe + 15, 8.5, ENCRE, 1);
    libre = x + w + 8;
  }

  // Barres des durées, y compris celles commencées sur une page précédente.
  const rangs: number[] = [];
  const barres = f.evenements
    .filter((e) => e.x2 - e.x > 1 && e.x2 > t.u0 && e.x <= t.u1)
    .sort((a, b) => a.x - b.x)
    .map((e) => {
      const avant = !t.evs.includes(e) && e.x <= t.u0 + 0.01;
      const note = avant ? "suite : " + e.titre : "";
      const a = px(Math.max(e.x, t.u0));
      const b = Math.max(px(Math.min(e.x2, t.u1)), a + 3);
      const occupe = note ? Math.max(b, a + pdf.largeur(note, 7.5) + 4) : b;
      let r = rangs.findIndex((d) => d <= a);
      if (r < 0) r = rangs.length;
      rangs[r] = occupe + 4;
      return { e, a, b, r, note };
    });
  const hautBarre = (r: number) => axe + REGLE + r * (BARRE + 9);
  const debutCartes = axe + REGLE + rangs.length * (BARRE + 9) + 8;

  // Traits d'abord : les encadrés passent par-dessus.
  const sommetCarte = (c: Carte) => (c.dessus ? sommet + hautDessus - 12 - c.y - c.h : debutCartes + c.y);
  for (const c of cartes) {
    const a = px(c.e.x);
    const dedans = a >= c.x + 4 && a <= c.x + CARTE - 4;
    const bord = c.dessus ? sommetCarte(c) + c.h : sommetCarte(c); // côté de l'encadré tourné vers la frise
    const coude = c.dessus ? bord + 4 : bord - 4;
    const cx = a < c.x ? c.x + 10 : c.x + CARTE - 10;
    const depart = c.dessus ? hautBande : axe;
    const chemin: [number, number][] = dedans ? [[a, axe], [a, bord]] : [[a, axe], [a, depart], [a, coude], [cx, coude], [cx, bord]];
    pdf.ligne(chemin, { trait: clair(c.e.couleur, 0.25), epaisseur: 0.9 });
    pdf.rect(a - 3, axe - 3, 6, 6, { fond: c.e.couleur, trait: PAPIER, epaisseur: 0.8, rayon: 3 });
  }
  legender();
  for (const b of barres) {
    pdf.rect(b.a, hautBarre(b.r), b.b - b.a, BARRE, { fond: b.e.couleur, rayon: 2 });
    if (b.note) pdf.texte(b.note, b.a + 2, hautBarre(b.r) + BARRE + 7, 7.5, DOUX);
  }
  for (const c of cartes) {
    const top = sommetCarte(c);
    const { dates } = mesurer(pdf, c.e);
    pdf.rect(c.x, top, CARTE, c.h, { fond: "#ffffff", trait: TRAIT, epaisseur: 0.8, rayon: 5 });
    pdf.decoupe(c.x, top, CARTE, c.h, () => pdf.rect(c.x, top, 3.5, c.h, { fond: c.e.couleur }), 5);
    let yy = top + MARGE_C;
    const v = vignette(c.e);
    if (v && c.e.image) {
      const ix = c.x + (CARTE - v.l) / 2, i = c.e.image.i;
      pdf.decoupe(ix, yy, v.l, v.h, () => pdf.image(i, ix, yy, v.l, v.h), 3);
      yy += v.h + 5;
    }
    for (const s of dates) {
      pdf.texte(s, c.x + MARGE_C + 2, yy + 8, 8, DOUX);
      yy += 10;
    }
    for (const s of c.lignes) {
      pdf.texte(s, c.x + MARGE_C + 2, yy + 9, 9.5, ENCRE, 1);
      yy += 11.5;
    }
    if (c.e.sousFrise) pdf.texte("Détaillé dans une sous-frise", c.x + MARGE_C + 2, yy + 9, 7.5, DOUX);
  }
  return Math.max(debutCartes + bas, debutCartes);
}

/** Hauteur occupée au-dessus des encadrés (bande, clé des périodes, règle, barres). */
function hautAvantCartes(pdf: PdfVectoriel, f: FriseAExporter, u0: number, u1: number, k: number, l: number) {
  const px = (x: number) => BORD + (x - u0) * k;
  const cle = lignesCle(pdf, reperes(pdf, f, u0, u1, px), l - 2 * BORD).length;
  const barres = Math.min(f.evenements.filter((e) => e.x2 - e.x > 1 && e.x2 > u0 && e.x <= u1).length, 6);
  return BANDE + cle * 11 + 10 + REGLE + barres * (BARRE + 9) + 8;
}

/** Découpe la frise en tranches qui tiennent chacune sur une page A4 paysage. */
export function decouper(pdf: PdfVectoriel, f: FriseAExporter): Tranche[] {
  const utile = A4.l - 2 * BORD;
  const tri = [...f.evenements].sort((a, b) => a.x - b.x);
  // Frise courte : tout sur une page, ajusté à la largeur.
  const kBase = f.largeur * PX <= utile * 1.25 ? utile / f.largeur : PX;
  const tranches: Tranche[] = [];
  let u0 = 0, i = 0;
  while (tranches.length < 200) {
    const haut = tranches.length ? BORD + 34 : entete(pdf, f, A4.l, false);
    const libre = (u1: number, k: number) => A4.h - PIED - 12 - haut - hautAvantCartes(pdf, f, u0, u1, k, A4.l);
    let u1 = Math.min(f.largeur, u0 + utile / kBase);
    const dernier = u1 >= f.largeur - 0.01;
    const candidats = tri.slice(i).filter((e) => (dernier ? true : e.x < u1));
    const px = (x: number) => BORD + (x - u0) * kBase;
    let n = placer(pdf, candidats, px, BORD, A4.l - BORD, libre(u1, kBase)).cartes.length;
    // Beaucoup d'événements à la même date : la page garde une largeur lisible et la suivante reprend à cette date.
    if (n < candidats.length) u1 = Math.min(f.largeur, Math.max(candidats[n].x, u0 + (0.35 * utile) / kBase));
    // On préfère tourner la page à un changement de période, s'il n'est pas trop tôt.
    if (u1 < f.largeur - 0.01) {
      const bord = f.periodes.map((p) => p.x0).filter((x) => x > u0 + (u1 - u0) * 0.6 && x < u1).pop();
      if (bord !== undefined) u1 = bord;
      n = Math.min(n, candidats.filter((e) => e.x < u1).length);
    }
    let evs = candidats.slice(0, n);
    // La tranche est étirée sur toute la largeur (les encadrés n'ont alors que plus de place).
    let k = Math.min(utile / Math.max(u1 - u0, 1), Math.max(kBase, 2.5));
    if (placer(pdf, evs, (x) => BORD + (x - u0) * k, BORD, A4.l - BORD, libre(u1, k)).cartes.length < evs.length) k = kBase;
    evs = evs.slice(0, placer(pdf, evs, (x) => BORD + (x - u0) * k, BORD, A4.l - BORD, libre(u1, k)).cartes.length);
    tranches.push({ u0, u1, k, evs });
    i += evs.length;
    if (u1 >= f.largeur - 0.01 && i >= tri.length) break;
    u0 = Math.min(u1, tri[i]?.x ?? u1, f.largeur - 1); // ne jamais dépasser le premier événement restant
  }
  return tranches;
}

/** Libellé de l'endroit où commence / finit une tranche : la graduation la plus proche. */
function borne(f: FriseAExporter, x: number): string {
  const p = f.periodes.filter((q) => q.x0 <= x + 0.5).pop();
  const g = f.graduations.filter((q) => q.x <= x + 0.5).pop() ?? f.graduations[0];
  return g ? g.texte : p?.nom ?? "";
}

export function composerFrise(pdf: PdfVectoriel, f: FriseAExporter, mode: ModeExport): void {
  if (mode === "une") {
    let k = Math.max(PX, (A4.l - 2 * BORD) / f.largeur);
    k = Math.min(k, 13800 / f.largeur);
    const l = Math.max(A4.l, f.largeur * k + 2 * BORD);
    const evs = [...f.evenements].sort((a, b) => a.x - b.x);
    const t: Tranche = { u0: 0, u1: f.largeur, k, evs };
    const debut = entete(pdf, f, Math.min(l, A4.l), false);
    const pose = placer(pdf, evs, (x) => BORD + x * k, BORD, l - BORD, Infinity);
    const contenu = debut + pose.haut + hautAvantCartes(pdf, f, 0, f.largeur, k, l) + pose.bas + PIED;
    const h = Math.max(A4.h * 0.7, contenu);
    pdf.page(l, h);
    pdf.rect(0, 0, l, h, { fond: PAPIER });
    entete(pdf, f, Math.min(l, A4.l), true);
    tranche(pdf, f, t, debut + (h - contenu) / 2, l); // frise courte : centrée en hauteur
    return;
  }
  const tranches = decouper(pdf, f);
  const total = tranches.length;
  tranches.forEach((t, i) => {
    pdf.page(A4.l, A4.h);
    pdf.rect(0, 0, A4.l, A4.h, { fond: PAPIER });
    let y: number;
    if (!i) y = entete(pdf, f, A4.l, true);
    else {
      pdf.couper(f.titre + " (suite)", A4.l - 2 * BORD, 13, 1).slice(0, 1).forEach((s) => pdf.texte(s, BORD, BORD + 10, 13, ENCRE, 1));
      pdf.texte("À partir de " + borne(f, t.u0), BORD, BORD + 25, 9, DOUX);
      y = BORD + 34;
    }
    const px = (x: number) => BORD + (x - t.u0) * t.k;
    const pose = placer(pdf, t.evs, px, BORD, A4.l - BORD, Infinity);
    const libre = A4.h - PIED - y - pose.haut - hautAvantCartes(pdf, f, t.u0, t.u1, t.k, A4.l) - pose.bas;
    tranche(pdf, f, t, y + Math.max(0, libre / 2), A4.l);
    // Pied : où l'on est dans la frise, et le passage d'une page à l'autre.
    const bas = A4.h - 28;
    const g = i ? `< suite de la page ${i}` : "Début de la frise";
    const d = i < total - 1 ? `suite page ${i + 2} >` : "Fin de la frise";
    pdf.texte(g, BORD, bas, 8.5, DOUX);
    pdf.texte(d, A4.l - BORD - pdf.largeur(d, 8.5), bas, 8.5, DOUX);
    const barre = 260, x0 = (A4.l - barre) / 2;
    pdf.rect(x0, bas - 6, barre, 5, { fond: "#e6e1d6", rayon: 2.5 });
    pdf.rect(x0 + (t.u0 / f.largeur) * barre, bas - 6, Math.max(4, ((t.u1 - t.u0) / f.largeur) * barre), 5, { fond: ENCRE, rayon: 2.5 });
    const num = `Page ${i + 1} / ${total}`;
    pdf.texte(num, x0 + barre + 12, bas, 8.5, DOUX);
  });
}
