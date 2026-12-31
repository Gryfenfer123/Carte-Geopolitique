// Calculs du module « séisme », sans écran : liste des éléments, coupe déformée d'une faille, ondes, sismogramme, magnitude.

export type Element = { cle: string; couleur: string; liens: string };
const e = (cle: string, couleur: string, liens: string): Element => ({ cle, couleur, liens });

/** Légende du schéma principal, dans l'ordre de lecture (sert aussi à « précédent / suivant »). */
export const LEGENDE: readonly (readonly [string, readonly Element[]])[] = [
  ["Structures géologiques", [
    e("faille", "#c0261c", "deplacement rupture f-normale f-decrochante"),
    e("mur", "#a98a6b", "faille toit deplacement"),
    e("toit", "#8a6d52", "faille mur epicentre"),
    e("sediments", "#e6cf8f", "batiments liquefaction couches"),
    e("couches", "#c79a5b", "sediments socle deplacement"),
    e("socle", "#8f7f78", "couches foyer ondes"),
  ]],
  ["Foyer et épicentre", [
    e("foyer", "#ff3b2f", "epicentre rupture magnitude"),
    e("epicentre", "#ff8a1f", "foyer surface intensite"),
    e("rupture", "#ffb347", "foyer faille magnitude repliques"),
  ]],
  ["Ondes sismiques", [
    e("ondes", "#46566e", "onde-p onde-s onde-surface"),
    e("onde-p", "#1f6fd1", "onde-s sismogramme ondes"),
    e("onde-s", "#d9480f", "onde-p sismogramme ondes"),
    e("onde-surface", "#7b3fb5", "onde-love onde-rayleigh surface"),
  ]],
  ["Déplacements des blocs", [
    e("deplacement", "#1b2447", "faille mur toit escarpement"),
    e("escarpement", "#0f7a5a", "deplacement surface paysage"),
  ]],
  ["Éléments de surface", [
    e("surface", "#5f9e4a", "intensite escarpement batiments"),
    e("batiments", "#b05a7a", "sediments intensite construction"),
    e("station", "#2f7f93", "sismometre sismogramme surveillance"),
    e("glissement", "#7a5a34", "surface paysage tsunami"),
    e("liquefaction", "#3f8fb5", "sediments batiments surface"),
  ]],
];

/** Fiches des autres parties, dans leur ordre. */
export const AUTRES: readonly (readonly Element[])[] = [
  [e("onde-love", "#7b3fb5", "onde-rayleigh onde-surface onde-s"), e("onde-rayleigh", "#7b3fb5", "onde-love onde-surface onde-p")],
  [
    e("f-normale", "#e07b00", "faille f-inverse z-rifts z-dorsales"),
    e("f-inverse", "#d0342c", "f-chevauchement f-normale z-pacifique"),
    e("f-chevauchement", "#d0342c", "f-inverse tsunami z-alpine"),
    e("f-decrochante", "#1f9d77", "faille z-transformantes f-normale"),
  ],
  [
    e("magnitude", "#1f6fd1", "intensite rupture foyer"),
    e("intensite", "#d9480f", "ems98 magnitude batiments"),
    e("ems98", "#d9480f", "intensite construction"),
    e("sismometre", "#2f7f93", "sismogramme station"),
    e("sismogramme", "#2f7f93", "onde-p onde-s onde-surface sismometre"),
  ],
  [
    e("z-pacifique", "#d0342c", "f-inverse f-chevauchement tsunami"),
    e("z-alpine", "#a3186c", "f-chevauchement f-inverse"),
    e("z-dorsales", "#e07b00", "f-normale z-transformantes"),
    e("z-transformantes", "#1f9d77", "f-decrochante z-dorsales"),
    e("z-rifts", "#7b5cc4", "f-normale z-dorsales"),
  ],
  [
    e("repliques", "#ff8a1f", "rupture construction"),
    e("tsunami", "#1f6fd1", "f-chevauchement z-pacifique preparation"),
    e("paysage", "#0f7a5a", "escarpement glissement liquefaction"),
  ],
  [
    e("prevention", "#2f6f4a", "construction surveillance preparation"),
    e("surveillance", "#2f7f93", "station prevention sismometre"),
    e("construction", "#b05a7a", "batiments prevention"),
    e("preparation", "#e07b00", "prevention repliques tsunami"),
  ],
  [e("deroulement", "#46566e", "deplacement ondes surface")],
];
const PARTIES = [LEGENDE.flatMap(([, l]) => l), ...AUTRES];
export const element = (cle: string): Element | undefined => PARTIES.flat().find((x) => x.cle === cle);
/** Les éléments de la même partie : ceux que parcourent « précédent » et « suivant ». */
export const partie = (cle: string): readonly Element[] => PARTIES.find((p) => p.some((x) => x.cle === cle)) ?? [];

// --- Coupe d'une faille inclinée ---------------------------------------------------------------------------------
export type Coupe = {
  largeur: number;
  /** Abscisse de la faille à la surface, hauteur de la surface, pente (degrés, vers la droite). */
  xf: number;
  ys: number;
  pente: number;
  /** Bas de chaque couche, de haut en bas. */
  fonds: readonly number[];
  relief: (x: number) => number;
};
export type Point = readonly [number, number];
/**
 * Déplacement d'un point, le long de la faille. `glissement` > 0 : le bloc du dessus descend (faille normale).
 * `charge` : part accumulée (0 à 1), courbée près de la faille bloquée. `rupture` : 0 bloquée, 1 a glissé.
 * C'est le rebond élastique : loin de la faille rien ne change, au bord tout se joue à la rupture.
 */
export function deplacer(c: Coupe, [x, y]: Point, cote: -1 | 1, glissement: number, charge: number, rupture: number): Point {
  const a = (c.pente * Math.PI) / 180;
  const d = Math.abs(x - xFaille(c, y));
  const part = charge * ((1 - rupture) * (2 / Math.PI) * Math.atan(d / 110) + rupture);
  const u = (cote * glissement * part) / 2;
  return [x + u * Math.cos(a), y + u * Math.sin(a)];
}
export const xFaille = (c: Coupe, y: number): number => c.xf + (y - c.ys) / Math.tan((c.pente * Math.PI) / 180);

const tracer = (p: readonly Point[]): string => p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L");
/** Contour de chaque couche, d'un côté de la faille. */
export function couches(c: Coupe, cote: -1 | 1, glissement: number, charge: number, rupture: number): string[] {
  const bord = cote < 0 ? -90 : c.largeur + 90;
  const limite = (fond: number, i: number): Point[] => {
    const y0 = (x: number): number => (i < 0 ? c.relief(x) : fond + 6 * Math.sin(x / 130 + i));
    // Le point de la faille se cherche en deux passes : la limite n'est pas tout à fait horizontale.
    let xf = xFaille(c, y0(c.xf));
    xf = xFaille(c, y0(xf));
    return Array.from({ length: 25 }, (_, k) => {
      const x = xf + (bord - xf) * (k / 24) ** 1.5;
      return deplacer(c, k ? [x, y0(x)] : [xFaille(c, y0(xf)), y0(xf)], cote, glissement, charge, rupture);
    });
  };
  const lignes = [c.ys, ...c.fonds].map((f, i) => limite(f, i - 1));
  return lignes.slice(1).map((bas, i) => `M${tracer(lignes[i])}L${tracer([...bas].reverse())}Z`);
}

// --- Ondes : mouvement des particules -----------------------------------------------------------------------------
export type TypeOnde = "p" | "s" | "love" | "rayleigh";
/**
 * Déplacement d'une particule. x : sens de propagation, y : horizontal en travers, h : vers le haut.
 * prof : profondeur de 0 (surface) à 1. Les ondes de surface s'atténuent avec la profondeur.
 */
export function particule(type: TypeOnde, x: number, prof: number, t: number): { x: number; y: number; h: number } {
  const VITESSE = { p: 1.73, s: 1, love: 0.92, rayleigh: 0.85 }[type]; // ordre des vitesses, onde S = 1
  const phase = 2 * Math.PI * (x - 0.16 * VITESSE * t) * 2.6;
  const attenue = Math.exp(-2.6 * prof);
  if (type === "p") return { x: Math.sin(phase), y: 0, h: 0 };
  if (type === "s") return { x: 0, y: 0, h: Math.sin(phase) };
  if (type === "love") return { x: 0, y: attenue * Math.sin(phase), h: 0 };
  // Rétrograde : au sommet de l'ellipse, la particule recule par rapport au sens de l'onde.
  return { x: 0.75 * attenue * Math.sin(phase), y: 0, h: attenue * Math.cos(phase) };
}

// --- Sismogramme ----------------------------------------------------------------------------------------------------
/** Vitesses moyennes (km/s) : Pn 8,0, Sn 4,6 (Kayal) ; ondes de surface 3,5 (Rayleigh, Berkeley). */
export const VITESSES = { p: 8, s: 4.6, surface: 3.5 } as const;
export const DISTANCES = { min: 200, max: 1000, depart: 500 } as const;
export type Arrivees = { p: number; s: number; surface: number };
export const arrivees = (km: number): Arrivees => ({ p: km / VITESSES.p, s: km / VITESSES.s, surface: km / VITESSES.surface });
/** Durée affichée, la même quelle que soit la distance : on voit les arrivées s'écarter. */
export const DUREE = 420;
/** Tracé d'illustration (pas un enregistrement réel), entre -1 et 1. */
export function signal(t: number, a: Arrivees): number {
  const paquet = (debut: number, force: number, periode: number, chute: number): number => {
    const d = t - debut;
    return d < 0 ? 0 : force * Math.min(1, d / 2) * Math.exp(-d / chute) * Math.sin((2 * Math.PI * d) / periode) * (0.75 + 0.25 * Math.sin(d * 1.7));
  };
  const bruit = 0.018 * (Math.sin(t * 3.1) + Math.sin(t * 5.3 + 1) + Math.sin(t * 1.3 + 2));
  const montee = Math.min(1, Math.max(0, t - a.surface) / 14);
  return bruit + paquet(a.p, 0.24, 2.6, 22) + paquet(a.s, 0.5, 4.2, 26) + montee * paquet(a.surface, 1, 11, 60);
}

// --- Magnitude --------------------------------------------------------------------------------------------------------
/** Un degré : amplitude × 10, énergie × 10^1,5 (environ 32). */
export const rapports = (a: number, b: number): { amplitude: number; energie: number } => ({ amplitude: 10 ** Math.abs(b - a), energie: 10 ** (1.5 * Math.abs(b - a)) });
/** « 1 000 », « 32 », « 1,4 » : deux chiffres significatifs, parce que ce sont des ordres de grandeur. */
export const arrondi = (n: number): string => Number(n.toPrecision(2)).toLocaleString("fr-FR");

// --- Déroulement ------------------------------------------------------------------------------------------------------
export const ETAPES = 7;
/** Rayon parcouru par les ondes P et S à l'instant T (en étapes) ; même rapport de vitesses que dans la croûte (5,5 / 3,2). */
export const rayons = (T: number): { p: number; s: number } => ({ p: Math.max(0, T - 3.3) * 175, s: (Math.max(0, T - 3.3) * 175 * 3.2) / 5.5 });
const palier = (v: number): number => Math.min(1, Math.max(0, v));
export const etat = (T: number): { charge: number; rupture: number } => ({ charge: palier((T - 0.6) / 1.4), rupture: palier((T - 2.25) / 0.6) });
