/// <reference path="./preferences/global.d.ts" />
// Taux de change — calculs purs (ni page ni base). Test : npm run test:devises.
// Stockage : « combien d'unités de la devise vaut 1 dollar US », par année, clé du jour « MMJJ ».
// Convention affichée partout : 1 unité de la PREMIÈRE monnaie vaut X unités de la SECONDE (A → B).

export type Point = { jour: string; taux: number }; // jour = « AAAA-MM-JJ »
export type Annees = Map<number, Record<string, number>>;
export type Periode = "1m" | "3m" | "6m" | "1a" | "5a" | "10a" | "tout";

export const PERIODES: { id: Periode; court: string; long: string; mois: number }[] = [
  { id: "1m", court: "1 mois", long: "sur 1 mois", mois: 1 },
  { id: "3m", court: "3 mois", long: "sur 3 mois", mois: 3 },
  { id: "6m", court: "6 mois", long: "sur 6 mois", mois: 6 },
  { id: "1a", court: "1 an", long: "sur 1 an", mois: 12 },
  { id: "5a", court: "5 ans", long: "sur 5 ans", mois: 60 },
  { id: "10a", court: "10 ans", long: "sur 10 ans", mois: 120 },
  { id: "tout", court: "Tout", long: "depuis le début des données", mois: 0 },
];

/** Devise pivot : vaut 1 par définition, rien n'est stocké pour elle. */
export const PIVOT = "USD";

/** Premier jour de la période, en partant du dernier jour connu (« » = tout). */
export function debutPeriode(fin: string, periode: Periode): string {
  const mois = PERIODES.find((p) => p.id === periode)!.mois;
  if (!mois) return "";
  const [a, m, j] = fin.split("-").map(Number);
  const cible = new Date(Date.UTC(a, m - 1 - mois, 1));
  const dernier = new Date(Date.UTC(cible.getUTCFullYear(), cible.getUTCMonth() + 1, 0)).getUTCDate();
  cible.setUTCDate(Math.min(j, dernier)); // 31 mars moins 1 mois = fin février, pas début mars
  return cible.toISOString().slice(0, 10);
}

function valeursPar(annees: Annees): Map<string, number> {
  const m = new Map<string, number>();
  for (const [an, jours] of annees) for (const [cle, v] of Object.entries(jours)) if (v > 0) m.set(`${an}-${cle.slice(0, 2)}-${cle.slice(2)}`, Number(v));
  return m;
}

/** Série A → B sur les seuls jours connus pour les DEUX monnaies (aucune valeur inventée). */
export function serie(a: string, anneesA: Annees, b: string, anneesB: Annees): Point[] {
  const va = a === PIVOT ? null : valeursPar(anneesA);
  const vb = b === PIVOT ? null : valeursPar(anneesB);
  const jours = [...(va ?? vb ?? new Map<string, number>()).keys()].sort();
  const points: Point[] = [];
  for (const jour of jours) {
    const x = va ? va.get(jour) : 1;
    const y = vb ? vb.get(jour) : 1;
    if (x && y) points.push({ jour, taux: a === b ? 1 : y / x });
  }
  return points;
}

/** Variation de la valeur de A exprimée en B (0.05 = A vaut 5 % de plus). */
export function variation(points: Point[]): number | null {
  if (points.length < 2) return null;
  return points[points.length - 1].taux / points[0].taux - 1;
}

/** Saisie à la française : « 1 234,5 » ou « 1234.5 ». null si ce n'est pas un montant positif. */
export function lireMontant(texte: string): number | null {
  const t = texte.replace(/[\s\u00a0\u202f']/g, "").replace(",", ".");
  if (!/^(\d+\.?\d*|\.\d+)$/.test(t)) return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

/** Un taux garde 5 chiffres utiles, qu'il vaille 0,0000004 ou 2 000 000. */
export function formatTaux(v: number): string {
  const o: Intl.NumberFormatOptions = v >= 1000 ? { maximumFractionDigits: 1 } : { maximumSignificantDigits: 5 };
  return globalThis.atlasFormats?.nombre(v, o) ?? new Intl.NumberFormat("fr-FR", o).format(v);
}

/** Montant converti : 2 décimales en général, davantage pour les très petites sommes. */
export function formatMontant(v: number): string {
  const o: Intl.NumberFormatOptions = v !== 0 && v < 1 ? { maximumSignificantDigits: 4 } : { maximumFractionDigits: 2 };
  return globalThis.atlasFormats?.nombre(v, o) ?? new Intl.NumberFormat("fr-FR", o).format(v);
}

/** Échelle logarithmique quand la monnaie a été multipliée par plus de 20 sur la période (courbe illisible sinon). */
export function echelleLog(points: Point[]): boolean {
  let bas = Infinity;
  let haut = 0;
  for (const p of points) {
    if (p.taux < bas) bas = p.taux;
    if (p.taux > haut) haut = p.taux;
  }
  return haut / bas > 20;
}

/** Graduations « rondes » d'une échelle logarithmique : 1, 2, 5 × puissances de 10 (6 au plus). */
export function graduationsLog(bas: number, haut: number): number[] {
  for (const bases of [[1, 2, 5], [1], []]) {
    const pas = bases.length ? 1 : Math.ceil(Math.log10(haut / bas) / 5);
    const t: number[] = [];
    for (let e = Math.floor(Math.log10(bas)); e <= Math.ceil(Math.log10(haut)); e += pas) {
      for (const b of bases.length ? bases : [1]) {
        const v = Number(`${b}e${e}`);
        if (v >= bas && v <= haut) t.push(v);
      }
    }
    if (t.length <= 6) return t;
  }
  return [];
}

/** Vrai si le taux change de plus de 20 % d'un relevé au suivant (nouveau taux officiel, changement de régime ou de source). */
export function sautsBrusques(points: Point[]): boolean {
  return points.some((p, i) => i > 0 && (p.taux / points[i - 1].taux > 1.2 || points[i - 1].taux / p.taux > 1.2));
}

/** Point le plus proche d'un instant (liste triée par jour). */
export function plusProche(points: Point[], instant: number): number {
  let g = 0;
  let d = points.length - 1;
  while (d - g > 1) {
    const m = (g + d) >> 1;
    if (Date.parse(points[m].jour) < instant) g = m;
    else d = m;
  }
  return Math.abs(Date.parse(points[g].jour) - instant) <= Math.abs(Date.parse(points[d].jour) - instant) ? g : d;
}
