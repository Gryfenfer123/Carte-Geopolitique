// Territoires contestés (demande de Martin, 2026-12-27) : tracés et nom propre au survol (public/data/raw/TERRITOIRES.json).
// Le contenu des fiches est dans public/data/fiches/territoire.json (voir fichesLieux.ts).
import * as d3 from "d3";

type Territoire = { nom: string };
export type TraitTerritoire = GeoJSON.Feature<GeoJSON.Geometry, Record<string, unknown>>;

let contenu: Record<string, Territoire> = {};
let traits: TraitTerritoire[] = [];
// Entités qui ont leur propre tracé dans les frontières mais manquent au calque Natural Earth.
const DEPUIS_LES_FRONTIERES = ["Kosovo", "Taiwan"];

const cle = (p: Record<string, unknown>) => (p.BRK_NAME as string) || (p.name as string) || (p.NAME as string) || "";

/** Charge le contenu et complète la liste des tracés. */
export async function preparerTerritoires(disputes: TraitTerritoire[], frontieres: TraitTerritoire[]): Promise<TraitTerritoire[]> {
  const r = await fetch(import.meta.env.BASE_URL + "data/raw/TERRITOIRES.json");
  if (r.ok) contenu = (await r.json()) as Record<string, Territoire>;
  traits = [...disputes, ...frontieres.filter((f) => DEPUIS_LES_FRONTIERES.includes(f.properties.name as string))];
  return traits;
}

export function nomTerritoire(p: Record<string, unknown>): string {
  return contenu[cle(p)]?.nom ?? cle(p);
}

export const territoires = (): TraitTerritoire[] => traits;

/** Libellé du survol si le point est dans un territoire contesté. */
export function survolTerritoire(lonlat: [number, number]): string | null {
  const f = traits.find((t) => d3.geoContains(t as unknown as GeoJSON.GeoJSON, lonlat));
  return f ? nomTerritoire(f.properties) + " · territoire contesté" : null;
}
