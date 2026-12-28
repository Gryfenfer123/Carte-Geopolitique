// UNESCO : logique pure (sans écran) des deux calques de la carte — biens du patrimoine mondial et éléments du patrimoine
// culturel immatériel. Données : public/data/raw/UNESCO_PM.json et UNESCO_PCI.json (scripts/unesco/importer.py, source UNESCO).

export type CatBien = "C" | "N" | "M";
export type Composante = [lon: number, lat: number, nom?: string];
export type Bien = { i: number; n: string; c: CatBien; a: number; d: 0 | 1; p: string[]; k: Composante[] };
export type ModeBiens = "tous" | CatBien;

export const NOM_CAT: Record<CatBien, string> = { C: "Culturel", N: "Naturel", M: "Mixte" };
export const NOM_CAT_PLURIEL: Record<CatBien, string> = { C: "Biens culturels", N: "Biens naturels", M: "Biens mixtes" };
/** Couleurs choisies pour rester distinctes entre elles (y compris en daltonisme) et lisibles sur fond clair comme sombre. */
export const COULEUR_CAT: Record<CatBien, string> = { C: "#e08a1e", N: "#1f9d6b", M: "#8e5bd9" };

export type PointBien = { lon: number; lat: number; bien: Bien; /** nom de la composante quand le bien en a plusieurs */ composante?: string; /** nombre de composantes fondues dans ce point */ fondues: number };
export type Amas = { lon: number; lat: number; sites: number; points: PointBien[]; parCat: Record<CatBien, number> };
export type Marque = { type: "point"; point: PointBien } | { type: "amas"; amas: Amas };

/** Un point par composante : un bien en série ou transfrontalier n'est jamais réduit à un seul point. */
export function pointsDesBiens(biens: Bien[], mode: ModeBiens): PointBien[] {
  const out: PointBien[] = [];
  for (const b of biens) {
    if (mode !== "tous" && b.c !== mode) continue;
    for (const [lon, lat, nom] of b.k) out.push({ lon, lat, bien: b, composante: nom, fondues: 1 });
  }
  return out;
}

/** Position en pixels du monde (projection de la carte, tuiles de 256 px) au niveau de zoom donné. */
export function pixelMonde(lon: number, lat: number, zoom: number): [number, number] {
  const echelle = 256 * 2 ** zoom;
  const s = Math.sin((Math.max(-85.0511, Math.min(85.0511, lat)) * Math.PI) / 180);
  return [((lon + 180) / 360) * echelle, (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * echelle];
}

export const ZOOM_SANS_AMAS = 11; // à partir d'ici, chaque composante a son point
export const CASE_AMAS_PX = 46; // côté de la case de regroupement, en pixels d'écran

/**
 * Regroupe les points proches selon le zoom : cases de CASE_AMAS_PX pixels. Dans une case, les composantes d'un même bien
 * sont fondues en un point (elles se séparent en zoomant) ; s'il reste plusieurs biens, ils forment un amas qui annonce
 * le nombre de BIENS (pas de composantes). Chaque point d'entrée est représenté exactement une fois.
 */
export function regrouper(points: PointBien[], zoom: number): Marque[] {
  if (zoom >= ZOOM_SANS_AMAS) return points.map((point) => ({ type: "point", point }));
  const cases = new Map<string, Map<number, PointBien[]>>();
  for (const p of points) {
    const [x, y] = pixelMonde(p.lon, p.lat, zoom);
    const cle = Math.floor(x / CASE_AMAS_PX) + ":" + Math.floor(y / CASE_AMAS_PX);
    let parBien = cases.get(cle);
    if (!parBien) cases.set(cle, (parBien = new Map()));
    const l = parBien.get(p.bien.i);
    if (l) l.push(p);
    else parBien.set(p.bien.i, [p]);
  }
  const marques: Marque[] = [];
  for (const parBien of cases.values()) {
    const fondus: PointBien[] = [];
    for (const l of parBien.values()) {
      if (l.length === 1) fondus.push(l[0]);
      else {
        const lon = l.reduce((s, p) => s + p.lon, 0) / l.length;
        const lat = l.reduce((s, p) => s + p.lat, 0) / l.length;
        fondus.push({ lon, lat, bien: l[0].bien, composante: undefined, fondues: l.length });
      }
    }
    if (fondus.length === 1) marques.push({ type: "point", point: fondus[0] });
    else {
      const parCat: Record<CatBien, number> = { C: 0, N: 0, M: 0 };
      for (const p of fondus) parCat[p.bien.c]++;
      marques.push({
        type: "amas",
        amas: { lon: fondus.reduce((s, p) => s + p.lon, 0) / fondus.length, lat: fondus.reduce((s, p) => s + p.lat, 0) / fondus.length, sites: fondus.length, points: fondus, parCat },
      });
    }
  }
  return marques;
}

/** Rayon (px) du point d'un bien : petit, un peu plus grand quand on s'approche. */
export const rayonBien = (zoom: number): number => (zoom < 4 ? 3.5 : zoom < 7 ? 4.2 : 5);

/** Rayon (px) d'un amas : croît lentement avec le nombre de biens. */
export const rayonAmas = (sites: number): number => Math.min(20, 9 + Math.sqrt(sites) * 1.8);

/** Dégradé conique des catégories d'un amas (la part de chaque couleur = la part de chaque catégorie). */
export function degradeAmas(parCat: Record<CatBien, number>): string {
  const total = parCat.C + parCat.N + parCat.M || 1;
  let acc = 0;
  const parts: string[] = [];
  for (const c of ["C", "N", "M"] as CatBien[]) {
    if (!parCat[c]) continue;
    const debut = (acc / total) * 100;
    acc += parCat[c];
    parts.push(`${COULEUR_CAT[c]} ${debut.toFixed(1)}% ${((acc / total) * 100).toFixed(1)}%`);
  }
  return `conic-gradient(${parts.join(", ")})`;
}

export function lireBiens(brut: unknown): Bien[] {
  const l = (brut as { biens?: unknown })?.biens;
  if (!Array.isArray(l)) return [];
  return (l as Bien[]).filter((b) => b && typeof b.i === "number" && Array.isArray(b.k) && (b.c === "C" || b.c === "N" || b.c === "M"));
}

// ---------- Patrimoine culturel immatériel ----------
export type ListePCI = "RL" | "USL" | "Art18";
export type ElementPCI = { i: number; n: string; l: ListePCI; a: number; p: string[] };
export type ModePCI = "toutes" | ListePCI;
export const NOM_LISTE: Record<ListePCI, string> = {
  RL: "Liste représentative",
  USL: "Liste de sauvegarde urgente",
  Art18: "Registre de bonnes pratiques de sauvegarde",
};
export const COULEUR_LISTE: Record<ListePCI, string> = { RL: "#d9534f", USL: "#e8a317", Art18: "#2f7fc1" };

export function lireElements(brut: unknown): ElementPCI[] {
  const l = (brut as { elements?: unknown })?.elements;
  return Array.isArray(l) ? (l as ElementPCI[]).filter((e) => e && typeof e.i === "number" && Array.isArray(e.p)) : [];
}

export type BullePays = { iso: string; total: number; parListe: Record<ListePCI, number>; elements: ElementPCI[] };
/** Un élément multinational compte pour chacun de ses pays. */
export function bullesParPays(elements: ElementPCI[], mode: ModePCI): BullePays[] {
  const m = new Map<string, BullePays>();
  for (const e of elements) {
    if (mode !== "toutes" && e.l !== mode) continue;
    for (const iso of e.p) {
      let b = m.get(iso);
      if (!b) m.set(iso, (b = { iso, total: 0, parListe: { RL: 0, USL: 0, Art18: 0 }, elements: [] }));
      b.total++;
      b.parListe[e.l]++;
      b.elements.push(e);
    }
  }
  return [...m.values()].sort((a, b) => b.total - a.total);
}
export const rayonBulle = (total: number): number => Math.min(22, 8 + Math.sqrt(total) * 2.2);

export function degradeListes(parListe: Record<ListePCI, number>): string {
  const total = parListe.RL + parListe.USL + parListe.Art18 || 1;
  let acc = 0;
  const parts: string[] = [];
  for (const l of ["RL", "USL", "Art18"] as ListePCI[]) {
    if (!parListe[l]) continue;
    const debut = (acc / total) * 100;
    acc += parListe[l];
    parts.push(`${COULEUR_LISTE[l]} ${debut.toFixed(1)}% ${((acc / total) * 100).toFixed(1)}%`);
  }
  return `conic-gradient(${parts.join(", ")})`;
}
