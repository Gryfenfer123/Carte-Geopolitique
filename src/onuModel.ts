/// <reference path="./preferences/global.d.ts" />
// Opérations de maintien de la paix de l'ONU : données, statut et placement des casques. Aucune dépendance au DOM.

export type Operation = {
  k: string; // sigle officiel (anglais)
  kf: string; // sigle français, s'il diffère
  n: string;
  en: string;
  lieu: string;
  ll: [number, number]; // position indicative du casque : [latitude, longitude]
  d: string; // début AAAA-MM
  f: string | null; // fin AAAA-MM ou AAAA-MM-JJ ; null = sans fin fixée
  ctx: string;
  m: string;
  o: string;
  et: string[];
  st: string;
  src: [string, string][];
};

export type ModeOMP = "en-cours" | "terminees" | "toutes";

/** Une opération est terminée quand sa date de fin est passée (le jour de fin compte comme en cours). */
export function terminee(op: Operation, aujourdhui: string): boolean {
  if (!op.f) return false;
  return op.f.length === 7 ? aujourdhui.slice(0, 7) >= op.f : aujourdhui > op.f;
}
export const filtrer = (ops: Operation[], mode: ModeOMP, jour: string): Operation[] =>
  mode === "toutes" ? ops : ops.filter((o) => terminee(o, jour) === (mode === "terminees"));

export const sigle = (op: Operation): string => (op.kf && op.kf !== op.k ? `${op.kf} (${op.k})` : op.k);

const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
export function dateTexte(d: string): string {
  const [a, m, j] = d.split("-");
  const choisie = j ? globalThis.atlasFormats?.date(Number(a), Number(m), Number(j)) : null;
  if (choisie) return choisie;
  return `${j ? (j === "01" ? "1er " : Number(j) + " ") : ""}${MOIS[Number(m) - 1]} ${a}`;
}
export function statutTexte(op: Operation, jour: string): string {
  if (terminee(op, jour)) return op.st || "Terminée";
  return op.st ? `En cours. ${op.st}` : "En cours";
}

/**
 * Décale les casques trop proches pour qu'ils restent tous visibles : ceux qui se chevauchent (moins de `pas` pixels)
 * sont rangés en grille autour du centre de leur groupe. Entrée et sortie en pixels d'écran, même ordre.
 */
export function ecarter(points: [number, number][], pas: number): [number, number][] {
  const groupes: { x: number; y: number; membres: number[] }[] = [];
  points.forEach(([x, y], i) => {
    const g = groupes.find((q) => Math.abs(q.x - x) < pas && Math.abs(q.y - y) < pas);
    if (g) g.membres.push(i);
    else groupes.push({ x, y, membres: [i] });
  });
  const sortie = points.slice();
  for (const g of groupes) {
    const n = g.membres.length;
    if (n < 2) continue;
    const cx = g.membres.reduce((s, i) => s + points[i][0], 0) / n;
    const cy = g.membres.reduce((s, i) => s + points[i][1], 0) / n;
    const colonnes = Math.ceil(Math.sqrt(n));
    const lignes = Math.ceil(n / colonnes);
    g.membres.forEach((i, r) => {
      sortie[i] = [cx + ((r % colonnes) - (colonnes - 1) / 2) * pas, cy + (Math.floor(r / colonnes) - (lignes - 1) / 2) * pas];
    });
  }
  return sortie;
}
