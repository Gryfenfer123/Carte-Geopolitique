// Outils « timbre » : silhouette en strates de papier, tampon de source, formats de nombres.
// Logique pure (aucun accès à la page) : on renvoie des textes SVG que l'appelant insère.
//
// POURQUOI des strates : c'est le motif de la direction artistique (papier découpé empilé).
// La silhouette est dérivée des tracés déjà présents dans le site (SOV.json) : aucune donnée nouvelle.
import { geoArea, geoCentroid, geoDistance, geoMercator, geoPath } from "d3";

type Poly = number[][][];
type Feature = GeoJSON.Feature<GeoJSON.Geometry, Record<string, unknown>>;

const DEG = 180 / Math.PI;

/**
 * Pays dont le plus grand morceau n'est pas le cœur du pays : cadre [ouest, sud, est, nord] à dessiner.
 * Danemark : le Danemark européen (Jutland, îles, Bornholm) et non le Groenland. Ne change que le dessin.
 */
const CADRES: Record<string, [number, number, number, number]> = { DNK: [7, 54, 16, 58.5] };

/**
 * Territoire « principal » d'un pays : le plus grand polygone + les îles proches
 * (≤ 14° du centre du grand polygone, hors zones polaires). La France garde donc la métropole et la Corse,
 * pas la Guyane ni la Réunion : une silhouette lisible, pas un confetti mondial.
 */
export function territoirePrincipal(f: Feature): GeoJSON.MultiPolygon | null {
  const g = f.geometry;
  const polys: Poly[] = g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : [];
  if (!polys.length) return null;
  const poly = (p: Poly): GeoJSON.Polygon => ({ type: "Polygon", coordinates: p });
  let iMax = 0;
  let aMax = -1;
  polys.forEach((p, i) => {
    const a = geoArea(poly(p));
    if (a > aMax) {
      aMax = a;
      iMax = i;
    }
  });
  const cadre = CADRES[String(f.properties?.iso_a3)];
  if (cadre) {
    const [o, s, e, n] = cadre;
    const dedans = polys.filter((p) => {
      const [lon, lat] = geoCentroid(poly(p));
      return lon >= o && lon <= e && lat >= s && lat <= n;
    });
    if (dedans.length) return { type: "MultiPolygon", coordinates: dedans };
  }
  const c0 = geoCentroid(poly(polys[iMax]));
  const gardes = polys.filter((p, i) => {
    if (i === iMax) return true;
    const c = geoCentroid(poly(p));
    return geoDistance(c, c0) * DEG <= 14 && Math.abs(c[1]) <= 72;
  });
  return { type: "MultiPolygon", coordinates: gardes };
}

export interface SilhouetteOptions {
  largeur: number;
  hauteur: number;
  /** Épaisseur des trois strates autour du pays, de la plus proche à la plus lointaine (px). */
  strates?: [number, number, number];
}

/**
 * Silhouette en strates. Les couleurs viennent de variables CSS de l'élément parent :
 *   --tile (couleur du continent), --sil-land (couleur du pays) — elles suivent donc le thème Jour/Nuit.
 */
export function silhouetteSvg(f: Feature, o: SilhouetteOptions): string {
  const mp = territoirePrincipal(f);
  if (!mp) return "";
  const [b1, b2, b3] = o.strates ?? [3, 6.5, 10];
  const pad = b3 + 3;
  const c0 = geoCentroid(mp);
  // Mercator tourné sur la longitude du pays : un pays à cheval sur l'antiméridien (Russie, Fidji) reste d'un seul tenant.
  const proj = geoMercator().rotate([-c0[0], 0]);
  const feature: GeoJSON.Feature = { type: "Feature", properties: {}, geometry: mp };
  proj.fitExtent(
    [
      [pad, pad],
      [o.largeur - pad, o.hauteur - pad],
    ],
    feature
  );
  const d = geoPath(proj)(feature);
  if (!d) return "";
  const ombre = "filter:drop-shadow(0 1.2px 1.4px rgba(var(--d-sh),.34))";
  const strate = (epaisseur: number, melange: number) =>
    `<path d="${d}" style="fill:color-mix(in srgb,var(--tile) ${melange}%,var(--sil-land));stroke:color-mix(in srgb,var(--tile) ${melange}%,var(--sil-land));stroke-width:${epaisseur * 2};stroke-linejoin:round;${ombre}"/>`;
  return (
    `<svg class="silhouette" viewBox="0 0 ${o.largeur} ${o.hauteur}" width="${o.largeur}" height="${o.hauteur}" role="img" aria-hidden="true">` +
    strate(b3, 78) +
    strate(b2, 52) +
    strate(b1, 28) +
    `<path d="${d}" style="fill:var(--sil-land);stroke:rgba(var(--d-sh),.5);stroke-width:.6;stroke-linejoin:round;${ombre}"/>` +
    `</svg>`
  );
}

/** Tampon de poste : double cercle, texte en arc en haut et en bas, mot central. Couleur = currentColor. */
export function postmarkSvg(o: { haut: string; bas: string; centre: string; taille?: number; angle?: number }): string {
  const t = o.taille ?? 76;
  const a = o.angle ?? -12;
  const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
  return (
    `<svg class="postmark" viewBox="0 0 100 100" width="${t}" height="${t}" style="transform:rotate(${a}deg)" aria-hidden="true">` +
    `<defs><path id="pm-haut" d="M 17 50 A 33 33 0 0 1 83 50"/><path id="pm-bas" d="M 8 50 A 42 42 0 0 0 92 50"/></defs>` +
    `<circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" stroke-width="2.2"/>` +
    `<circle cx="50" cy="50" r="29" fill="none" stroke="currentColor" stroke-width="1.2"/>` +
    `<text fill="currentColor" style="font:700 7.4px var(--font-ui);letter-spacing:.7px"><textPath href="#pm-haut" startOffset="50%" text-anchor="middle">${esc(o.haut)}</textPath></text>` +
    `<text fill="currentColor" style="font:700 9px var(--font-ui);letter-spacing:1.1px"><textPath href="#pm-bas" startOffset="50%" text-anchor="middle">${esc(o.bas)}</textPath></text>` +
    `<text x="50" y="54.2" text-anchor="middle" fill="currentColor" style="font:800 12px var(--font-ui);letter-spacing:.6px">${esc(o.centre)}</text>` +
    `</svg>`
  );
}

const nf1 = {
  format: (v: number) => globalThis.atlasFormats?.nombre(v, { maximumFractionDigits: 1 }) ?? new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 }).format(v),
};
const nf2 = {
  format: (v: number) => globalThis.atlasFormats?.nombre(v, { maximumFractionDigits: 2 }) ?? new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 }).format(v),
};
const nf0 = {
  format: (v: number) => globalThis.atlasFormats?.nombre(v, { maximumFractionDigits: 0 }) ?? new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(v),
};

/** 66 548 532 → « 66,5 M » ; 1 428 000 000 → « 1,43 Md » ; 54 305 → « 54 305 ». */
export function formaterPopulation(n: number): string {
  if (n >= 1e9) return `${nf2.format(n / 1e9)}\u202fMd`;
  if (n >= 1e6) return `${nf1.format(n / 1e6)}\u202fM`;
  return nf0.format(n);
}

export function formaterEntier(n: number): string {
  return nf0.format(n);
}

/** Continent (noms anglais de Natural Earth, utilisés par le site) → français + teinte de la silhouette. */
export function continentInfo(c: string | undefined | null): { fr: string; teinte: "sky" | "lilac" | "butter" | "sage" | "pink" | "coral" } {
  switch ((c || "").trim()) {
    case "Europe":
      return { fr: "Europe", teinte: "lilac" };
    case "Asia":
      return { fr: "Asie", teinte: "butter" };
    case "Africa":
      return { fr: "Afrique", teinte: "coral" };
    case "North America":
      return { fr: "Amérique du Nord", teinte: "sky" };
    case "South America":
      return { fr: "Amérique du Sud", teinte: "sage" };
    case "Oceania":
      return { fr: "Océanie", teinte: "pink" };
    default:
      return { fr: c || "", teinte: "sky" };
  }
}
