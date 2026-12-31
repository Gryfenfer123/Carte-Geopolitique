// ---------------------------------------------------------------------------
// Ce que la carte exportée montre : territoires, indicateur choisi, organisations affichées à l'écran.
// Le module LIT l'écran (calques SVG, légende des organisations) sans dépendre de groups.ts.
// ---------------------------------------------------------------------------

import * as d3 from "d3";
import { owidCategories, owidData } from "./design/owid";
export type Atlas = {
  pays: Record<string, [number, number, number, string]>; // nom Natural Earth -> longitude, latitude, importance, nom français
  lakes: GeoJSON.Geometry[];
};

export type CountryRef = { isoA3: string; slug: string; iso2: string | null };
export type MapExportDeps = {
  button: HTMLElement;
  getFeatures: () => GeoJSON.Feature[];
  getCountries: () => CountryRef[];
  getSelectedIndicator: () => { cat: string | null; ind: string | null };
  showBanner: (text: string) => void;
};
export type Territory = GeoJSON.Feature<GeoJSON.Geometry, { name: string; iso_a3: string; CONTINENT: string }>;
export type GroupItem = { iso3: string; color: string; rank: number; slot: number; slots: number; feature: GeoJSON.Feature };
export type LegendRow = { label: string; color: string; rank: number; hatch?: boolean };
export type Block = { title: string; lines: string[]; rows: LegendRow[]; circles?: { r: number; label: string }[]; bar?: { stops: string[]; ticks: string[] } };
export type Indicator = {
  id: string;
  category: string;
  label: string;
  unit: string;
  decimals: number;
  source: string;
  entries: Map<string, { v: number; y: number }>;
};

// Codes absents (« -99 ») de Natural Earth ; même usage que la carte à l'écran (indicators.ts).
const ISO_FIX: Record<string, string> = { France: "FRA", Norway: "NOR", Kosovo: "XKX" };

let territories: Promise<Territory[]> | null = null;

/**
 * Territoires (Natural Earth « admin 0 countries » 1:50m) : le Groenland, Porto Rico… y sont séparés de leur
 * État et portent donc leurs propres chiffres ; les départements d'outre-mer restent avec la France.
 */
export function loadTerritories(): Promise<Territory[]> {
  territories ??= fetch(import.meta.env.BASE_URL + "data/countries.geojson")
    .then((r) => {
      if (!r.ok) throw new Error("frontières illisibles (HTTP " + r.status + ")");
      return r.json() as Promise<{ features: { geometry: GeoJSON.Geometry; properties: Record<string, string> }[] }>;
    })
    .then((geo) =>
      geo.features.filter((f) => f.properties.name !== "Antarctica").map((f) => {
        const p = f.properties;
        const iso = p.iso_a3 && p.iso_a3 !== "-99" ? p.iso_a3 : ISO_FIX[p.name] || p.name;
        return { type: "Feature" as const, geometry: f.geometry, properties: { name: p.name, iso_a3: iso, CONTINENT: p.continent } };
      })
    )
    .catch((err) => {
      territories = null;
      throw err;
    });
  return territories;
}

let atlas: Promise<Atlas> | null = null;

const json = <T>(path: string): Promise<T> =>
  fetch(import.meta.env.BASE_URL + path).then((r) => {
    if (!r.ok) throw new Error(path + " illisible (HTTP " + r.status + ")");
    return r.json() as Promise<T>;
  });

/** Noms des pays et contours des lacs, pour la carte exportée. */
export function loadAtlas(): Promise<Atlas> {
  atlas ??= Promise.all([json<Omit<Atlas, "lakes">>("data/export/noms.json"), json<GeoJSON.Geometry[]>("data/raw/LAKES.json")])
    .then(([noms, lakes]) => ({
      ...noms,
      // d3 lit les contours sur une sphère : un anneau tourné à l'envers couvrirait le reste du globe.
      lakes: lakes.map((l) => {
        const g = { type: l.type, coordinates: (l as GeoJSON.Polygon).coordinates } as GeoJSON.Polygon;
        if (d3.geoArea(g) > 2 * Math.PI) g.coordinates = (g.type as string) === "MultiPolygon" ? (g.coordinates as unknown as GeoJSON.Position[][][]).map((p) => p.map((r) => [...r].reverse())) as never : g.coordinates.map((r) => [...r].reverse());
        return g;
      }),
    }))
    .catch((err) => {
      atlas = null;
      throw err;
    });
  return atlas;
}

export function groupItems(): GroupItem[] {
  return d3.selectAll<SVGPathElement, GroupItem>("#group-highlights path.group-highlight").data();
}

/** Lit la légende des organisations déjà affichée à l'écran (src/groupLegend.ts). */
export function groupBlocks(): Block[] {
  const host = document.getElementById("group-legend");
  if (!host || host.hidden) return [];
  return Array.from(host.querySelectorAll(".gl-org")).map((org) => ({
    title: org.querySelector(".gl-title")?.textContent || "",
    lines: [],
    rows: Array.from(org.querySelectorAll(".gl-row")).map((row) => {
      const sw = row.querySelector<HTMLElement>(".gl-swatch")!;
      return {
        label: row.textContent || "",
        color: sw.style.getPropertyValue("--gc") || "#e8b34a",
        rank: sw.classList.contains("near2") ? 2 : sw.classList.contains("near") ? 1 : 0,
      };
    }),
  }));
}

export async function loadIndicator(deps: MapExportDeps, lands: Territory[]): Promise<Indicator | null> {
  const { cat, ind } = deps.getSelectedIndicator();
  const layer = document.getElementById("indicator-layer");
  if (!ind || !cat || !layer || layer.style.display === "none") return null;
  const [cats, data] = await Promise.all([owidCategories(), owidData()]);
  const meta = cats?.find((c) => c.id === cat)?.indicators.find((i) => i.id === ind);
  if (!meta || !data) return null;
  const entries = new Map<string, { v: number; y: number }>();
  for (const f of lands) {
    const e = data[f.properties.iso_a3]?.[ind];
    if (e) entries.set(f.properties.iso_a3, e);
  }
  if (!entries.size) return null;
  return { id: ind, category: cat, label: meta.label, unit: meta.unit, decimals: meta.decimals, source: (meta as { source?: string }).source || "non enregistrée", entries };
}
