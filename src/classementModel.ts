// Classement d'un indicateur et préparation des courbes. Logique pure (aucun accès à la page).
import type { OwidData } from "./design/owid";

export type Ligne = { iso: string; v: number; y: number; n: number; rang: number };

/** Pays de `isos` qui ont une valeur, du plus haut au plus bas (ou l'inverse). Les ex æquo partagent le rang. */
export function classer(data: OwidData, indicateur: string, isos: Iterable<string>, croissant = false): Ligne[] {
  const lignes: Ligne[] = [];
  for (const iso of isos) {
    const e = data[iso]?.[indicateur];
    if (e && Number.isFinite(e.v)) lignes.push({ iso, v: e.v, y: e.y, n: e.n ?? 1, rang: 0 });
  }
  lignes.sort((a, b) => (croissant ? a.v - b.v : b.v - a.v));
  lignes.forEach((l, i) => (l.rang = i && l.v === lignes[i - 1].v ? lignes[i - 1].rang : i + 1));
  return lignes;
}

// Territoires qui ont des chiffres mais pas de tracé sur la carte : « code à 3 lettres:code à 2 lettres » (norme ISO 3166).
const TERRITOIRES =
  "ABW:AW AIA:AI ASM:AS BES:BQ BLM:BL BMU:BM COK:CK CUW:CW CYM:KY FLK:FK FRO:FO GGY:GG GIB:GI GLP:GP GRL:GL GUF:GF GUM:GU HKG:HK IMN:IM JEY:JE MAC:MO MAF:MF MNP:MP MSR:MS MTQ:MQ MYT:YT NCL:NC NIU:NU PRI:PR PSE:PS PYF:PF REU:RE SHN:SH SPM:PM SXM:SX TCA:TC TKL:TK VGB:VG VIR:VI WLF:WF XKX:XK";

/** Ces territoires, nommés en français par le navigateur. */
export function territoiresHorsCarte(): { iso: string; nom: string; iso2: string }[] {
  const noms = new Intl.DisplayNames(["fr"], { type: "region" });
  return TERRITOIRES.split(" ").map((paire) => {
    const [iso, iso2] = paire.split(":");
    return { iso, iso2, nom: noms.of(iso2) ?? iso };
  });
}

export type Points = [number, number][];

/** Toutes les années entre la première et la dernière ; `null` là où il n'y a pas de chiffre (la courbe s'interrompt). */
export function surAnnees(series: Points[]): { annees: number[]; valeurs: (number | null)[][] } {
  const toutes = series.flatMap((s) => s.map((p) => p[0]));
  if (!toutes.length) return { annees: [], valeurs: series.map(() => []) };
  const debut = Math.min(...toutes);
  const annees = Array.from({ length: Math.max(...toutes) - debut + 1 }, (_, i) => debut + i);
  return { annees, valeurs: series.map((s) => annees.map((a) => s.find((p) => p[0] === a)?.[1] ?? null)) };
}
