// Territoires contestés (demande de Martin, 2026-12-27) : nom propre au survol, fiche qui sépare
// dénomination, administration effective, revendications et reconnaissances. Contenu : public/data/raw/TERRITOIRES.json.
import * as d3 from "d3";

export type Source = { titre: string; url: string };
export type Territoire = {
  nom: string; statut?: string; administration?: string; revendications?: string;
  reconnaissances?: string; note?: string; sources: Source[];
};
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

/** Libellé du survol si le point est dans un territoire contesté. */
export function survolTerritoire(lonlat: [number, number]): string | null {
  const f = traits.find((t) => d3.geoContains(t as unknown as GeoJSON.GeoJSON, lonlat));
  return f ? nomTerritoire(f.properties) + " · territoire contesté" : null;
}

export function ficheTerritoire(p: Record<string, unknown>): { nom: string; lignes: [string, string][]; sources: Source[] } {
  const t = contenu[cle(p)];
  if (!t) return { nom: cle(p), lignes: [], sources: [] };
  const lignes: [string, string][] = [];
  const ajoute = (libelle: string, v?: string) => { if (v) lignes.push([libelle, v]); };
  ajoute("Statut", t.statut);
  ajoute("Administration effective", t.administration);
  ajoute("Revendications de souveraineté", t.revendications);
  ajoute("Reconnaissances internationales", t.reconnaissances);
  ajoute("Précision", t.note);
  lignes.push(["À noter", "Le nom affiché désigne le territoire ; il ne prend pas position sur sa souveraineté."]);
  return { nom: t.nom, lignes, sources: t.sources };
}

/** Liens des sources, ajoutés sous la fiche latérale. */
export function blocSources(sources: Source[]): HTMLElement {
  const bloc = document.createElement("details");
  const titre = document.createElement("summary");
  titre.textContent = "Sources";
  bloc.append(titre);
  for (const s of sources) {
    const a = document.createElement("a");
    a.href = s.url; a.target = "_blank"; a.rel = "noopener noreferrer"; a.textContent = s.titre;
    const p = document.createElement("p");
    p.append(a);
    bloc.append(p);
  }
  return bloc;
}
