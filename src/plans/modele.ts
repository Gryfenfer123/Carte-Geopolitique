// Plan de ville : requêtes OpenStreetMap (Overpass), lecture des réponses, géométrie. Sans écran ni réseau.
// Rien n'est inventé : un élément sans nom est ignoré, et les monuments ou lieux doivent avoir une fiche
// Wikidata ou Wikipédia dans OpenStreetMap (critère objectif de notoriété).

export type Point = [number, number]; // [lat, lon]
export type Tags = Record<string, string>;
export type Brut = {
  type: "node" | "way" | "relation"; id: number; tags?: Tags; lat?: number; lon?: number;
  center?: { lat: number; lon: number };
  geometry?: ({ lat: number; lon: number } | null)[];
  members?: { type: string; role: string; geometry?: ({ lat: number; lon: number } | null)[] }[];
};
export type Element = { cle: string; nom: string; type: string; tags: Tags; point: Point; lignes: Point[][] };

export type CategorieId = "monuments" | "culture" | "places" | "parcs" | "eau" | "transport" | "autres";
export const CATEGORIES_PLAN: { id: CategorieId; nom: string; couleur: string }[] = [
  { id: "monuments", nom: "Monuments et patrimoine", couleur: "#c2410c" },
  { id: "culture", nom: "Musées, culture et sport", couleur: "#7c3aed" },
  { id: "places", nom: "Places et rues célèbres", couleur: "#db2777" },
  { id: "parcs", nom: "Parcs et jardins", couleur: "#15803d" },
  { id: "eau", nom: "Fleuves, canaux et relief", couleur: "#0369a1" },
  { id: "transport", nom: "Transports et ponts", couleur: "#334155" },
  { id: "autres", nom: "Marchés et institutions", couleur: "#a16207" },
];

/** Carré autour du centre : « sud,ouest,nord,est ». */
export function cadre(lat: number, lon: number, km: number): [number, number, number, number] {
  const dLat = km / 111.32;
  const dLon = km / (111.32 * Math.cos((lat * Math.PI) / 180));
  return [lat - dLat, lon - dLon, lat + dLat, lon + dLon];
}

const NOTABLE = ['["wikidata"]', '["wikipedia"]'];
const notables = (filtre: string) => NOTABLE.map((n) => `nwr${filtre}["name"]${n};`).join("");

const SELECTIONS: Record<CategorieId, { points: string; lignes?: string }> = {
  monuments: { points: notables('["historic"]') + notables('["amenity"="place_of_worship"]') + notables('["tourism"="attraction"]') + notables('["building"~"^(palace|castle|cathedral|basilica|temple|mosque)$"]') },
  culture: { points: notables('["tourism"="museum"]') + notables('["amenity"~"^(theatre|arts_centre|library|university)$"]') + notables('["leisure"="stadium"]') },
  places: { points: notables('["place"="square"]'), lignes: 'way["highway"]["name"]["wikidata"];' },
  parcs: { points: notables('["leisure"~"^(park|garden|nature_reserve)$"]') },
  eau: { points: 'nwr["place"~"^(island|islet)$"]["name"];node["natural"="peak"]["name"];' + notables('["natural"="water"]') + notables('["harbour"="yes"]'), lignes: 'way["waterway"~"^(river|canal)$"]["name"];' },
  transport: { points: 'nwr["aeroway"="aerodrome"]["name"]["iata"];node["railway"="station"]["name"];' + notables('["man_made"="bridge"]'), lignes: 'relation["route"="subway"];' },
  autres: { points: 'nwr["amenity"="marketplace"]["name"];' + notables('["amenity"~"^(townhall|courthouse)$"]') + notables('["office"~"^(government|diplomatic)$"]') + notables('["building"~"^(government|parliament)$"]') },
};

export function requetes(c: CategorieId, boite: [number, number, number, number]): string[] {
  const b = boite.map((x) => x.toFixed(5)).join(",");
  const entete = `[out:json][timeout:90][bbox:${b}];`;
  const { points, lignes } = SELECTIONS[c];
  const r = [`${entete}(${points});out tags center 1500;`];
  if (lignes) r.push(`${entete}(${lignes});out geom(${b}) 3000;`);
  return r;
}

export const requeteQuartiers = (boite: [number, number, number, number]) =>
  `[out:json][timeout:90][bbox:${boite.map((x) => x.toFixed(5)).join(",")}];node["place"~"^(suburb|quarter|neighbourhood)$"]["name"];out 1500;`;

/** La limite de la ville (avec géométrie), puis toutes les limites administratives situées à l'intérieur. */
export const requeteDecoupage = (wikidata: string) =>
  `[out:json][timeout:120];rel["boundary"="administrative"]["wikidata"="${wikidata}"]->.v;.v out geom;.v map_to_area->.a;rel(area.a)["boundary"="administrative"]["name"];out tags center;`;

export const requeteLimites = (ids: number[]) => `[out:json][timeout:120];rel(id:${ids.join(",")});out geom;`;

export const nomDe = (t: Tags) => t["name:fr"] || t["name:latin"] || (t["name:en"] && !/^[\p{Script=Latin}\P{L}]+$/u.test(t.name ?? "") ? `${t["name:en"]} (${t.name})` : t.name) || "";

const TYPES: [string, RegExp, string][] = [
  ["aeroway", /aerodrome/, "Aéroport"], ["station", /subway/, "Station de métro"], ["railway", /station/, "Gare"], ["route", /subway/, "Ligne de métro"],
  ["man_made", /bridge/, "Pont"], ["waterway", /river/, "Fleuve ou rivière"], ["waterway", /canal/, "Canal"], ["natural", /water/, "Plan d'eau"],
  ["natural", /peak/, "Sommet"], ["place", /island|islet/, "Île"], ["harbour", /yes/, "Port"], ["place", /square/, "Place"], ["highway", /./, "Rue ou avenue"],
  ["tourism", /museum/, "Musée"], ["amenity", /theatre/, "Théâtre"], ["amenity", /arts_centre/, "Centre culturel"], ["amenity", /library/, "Bibliothèque"],
  ["amenity", /university/, "Université"], ["leisure", /stadium/, "Stade"], ["leisure", /park/, "Parc"], ["leisure", /garden/, "Jardin"],
  ["leisure", /nature_reserve/, "Réserve naturelle"], ["amenity", /place_of_worship/, "Édifice religieux"], ["historic", /archaeological_site/, "Site archéologique"],
  ["historic", /castle|fort|city_gate|citywalls/, "Fortification ou château"], ["historic", /./, "Monument ou site historique"],
  ["amenity", /marketplace/, "Marché"], ["amenity", /townhall/, "Hôtel de ville"], ["amenity", /courthouse/, "Palais de justice"],
  ["office", /diplomatic/, "Représentation diplomatique"], ["office", /government/, "Administration"], ["building", /government|parliament/, "Bâtiment officiel"],
  ["place", /suburb|quarter|neighbourhood/, "Quartier"], ["building", /./, "Bâtiment remarquable"], ["tourism", /attraction/, "Lieu à voir"],
];
export const typeDe = (t: Tags) => TYPES.find(([cle, v]) => v.test(t[cle] ?? "") && t[cle])?.[2] ?? "Lieu";

const points = (g: ({ lat: number; lon: number } | null)[] | undefined): Point[][] => {
  const morceaux: Point[][] = [[]];
  for (const p of g ?? []) p ? morceaux[morceaux.length - 1].push([p.lat, p.lon]) : morceaux.push([]); // null : hors du cadre
  return morceaux.filter((m) => m.length > 1);
};

/** Réponse Overpass → éléments nommés ; les tronçons d'une même rue, rivière ou ligne sont réunis. */
export function lire(bruts: Brut[]): Element[] {
  const par = new Map<string, Element>();
  for (const e of bruts) {
    const tags = e.tags ?? {};
    const nom = tags.route === "subway" ? tags["name:fr"] || (tags.ref ? `Ligne ${tags.ref}` : tags.name ?? "") : nomDe(tags);
    if (!nom) continue;
    const lignes = e.geometry ? points(e.geometry) : (e.members ?? []).filter((m) => m.type === "way" && !/platform|stop/.test(m.role)).flatMap((m) => points(m.geometry));
    const centre = e.center ?? (e.lat !== undefined ? { lat: e.lat, lon: e.lon! } : null);
    const point: Point | null = centre ? [centre.lat, centre.lon] : lignes[0]?.[Math.floor(lignes[0].length / 2)] ?? null;
    if (!point) continue;
    const type = typeDe(tags);
    const cle = lignes.length ? `l:${type}:${nom}` : `${e.type}/${e.id}`;
    const deja = par.get(cle);
    if (deja) deja.lignes.push(...lignes);
    else par.set(cle, { cle, nom, type, tags, point, lignes });
  }
  return [...par.values()];
}

/** Recolle les tronçons d'une limite en contours fermés. */
export function anneaux(membres: NonNullable<Brut["members"]>): Point[][] {
  const reste = membres.filter((m) => m.type === "way" && (m.role === "outer" || m.role === "inner" || m.role === "")).flatMap((m) => points(m.geometry));
  const egal = (a: Point, b: Point) => a[0] === b[0] && a[1] === b[1];
  const resultat: Point[][] = [];
  while (reste.length) {
    let contour = reste.pop()!;
    while (!egal(contour[0], contour[contour.length - 1])) {
      const fin = contour[contour.length - 1];
      const i = reste.findIndex((s) => egal(s[0], fin) || egal(s[s.length - 1], fin));
      if (i < 0) break;
      const [suite] = reste.splice(i, 1);
      contour = contour.concat((egal(suite[0], fin) ? suite : [...suite].reverse()).slice(1));
    }
    resultat.push(contour);
  }
  return resultat;
}

/** Le point est-il dans le territoire délimité par ces contours ? (règle pair-impair, enclaves comprises) */
export function dedans([lat, lon]: Point, contours: Point[][]): boolean {
  let in_ = false;
  for (const c of contours)
    for (let i = 0, j = c.length - 1; i < c.length; j = i++) {
      const [ya, xa] = c[i], [yb, xb] = c[j];
      if (ya > lat !== yb > lat && lon < ((xb - xa) * (lat - ya)) / (yb - ya) + xa) in_ = !in_;
    }
  return in_;
}

/** Part (0 à 1) d'un territoire située dans la ville, mesurée sur une grille de points intérieurs. */
export function partDedans(zone: Point[][], ville: Point[][]): number {
  const tous = zone.flat();
  if (!tous.length) return 0;
  const lats = tous.map((p) => p[0]), lons = tous.map((p) => p[1]);
  const [s, n, o, e] = [Math.min(...lats), Math.max(...lats), Math.min(...lons), Math.max(...lons)];
  let total = 0, communs = 0;
  for (let i = 0; i < 15; i++)
    for (let j = 0; j < 15; j++) {
      const p: Point = [s + ((n - s) * (i + 0.5)) / 15, o + ((e - o) * (j + 0.5)) / 15];
      if (!dedans(p, zone)) continue;
      total++;
      if (dedans(p, ville)) communs++;
    }
  return total ? communs / total : 0;
}

/** Limites dont le centre du cadre tombe hors de la ville tout en restant près d'elle : formes irrégulières à vérifier. */
export function douteux(ville: Brut, autres: Brut[]): number[] {
  const contours = anneaux(ville.members ?? []);
  const tous = contours.flat();
  if (!tous.length) return [];
  const lats = tous.map((p) => p[0]), lons = tous.map((p) => p[1]);
  const [s, n, o, e] = [Math.min(...lats), Math.max(...lats), Math.min(...lons), Math.max(...lons)];
  const propre = Number(ville.tags?.admin_level ?? 0);
  return autres
    .filter((r) => r.id !== ville.id && Number(r.tags?.admin_level) > propre && r.center && r.center.lat >= s && r.center.lat <= n && r.center.lon >= o && r.center.lon <= e && !dedans([r.center.lat, r.center.lon], contours))
    .slice(0, 60)
    .map((r) => r.id);
}

// Mot présent dans les noms eux-mêmes (« Paris 12e Arrondissement », « Quartier Bel-Air »).
const DANS_LES_NOMS: [RegExp, string][] = [
  [/arrondissement/i, "Arrondissements"], [/^quartier |quarter$/i, "Quartiers"], [/borough/i, "Arrondissements (boroughs)"],
  [/district/i, "Districts"], [/\bward\b/i, "Circonscriptions (wards)"], [/^municipio /i, "Municipi"],
];

export type Niveau = { niveau: number; libelle: string; zones: { id: number; nom: string; tags: Tags }[] };

const DECOUPAGES: Record<string, string> = {
  borough: "Arrondissements (boroughs)", "municipal_arrondissement": "Arrondissements", arrondissement: "Arrondissements", district: "Districts",
  municipio: "Municipi", distrito: "Districts", barrio: "Quartiers", ward: "Circonscriptions (wards)", quarter: "Quartiers", quartier: "Quartiers",
  neighbourhood: "Quartiers", suburb: "Quartiers", "alcaldía": "Alcaldías", bezirk: "Arrondissements (Bezirke)", ortsteil: "Quartiers (Ortsteile)",
};

/** Niveaux de découpage situés dans la ville. Le libellé vient des données (border_type, designation) ; sinon « niveau N ». */
export function niveaux(ville: Brut, autres: Brut[], repeches: Set<number> = new Set()): Niveau[] {
  const contours = anneaux(ville.members ?? []);
  const propre = Number(ville.tags?.admin_level ?? 0);
  const par = new Map<number, Niveau["zones"]>();
  for (const r of autres) {
    const n = Number(r.tags?.admin_level);
    if (r.id === ville.id || !(n > propre) || !r.center || !(repeches.has(r.id) || dedans([r.center.lat, r.center.lon], contours))) continue;
    const zones = par.get(n) ?? [];
    zones.push({ id: r.id, nom: nomDe(r.tags!), tags: r.tags! });
    par.set(n, zones);
  }
  return [...par.entries()].sort((a, b) => a[0] - b[0]).map(([niveau, zones]) => {
    const compte = new Map<string, number>();
    for (const z of zones) {
      const t = (z.tags.border_type || z.tags.designation || "").toLowerCase();
      if (DECOUPAGES[t]) compte.set(DECOUPAGES[t], (compte.get(DECOUPAGES[t]) ?? 0) + 1);
    }
    const [majoritaire, fois] = [...compte.entries()].sort((a, b) => b[1] - a[1])[0] ?? ["", 0];
    const parNom = DANS_LES_NOMS.find(([motif]) => zones.filter((z) => motif.test(z.nom)).length > zones.length / 2)?.[1];
    return { niveau, libelle: fois > zones.length / 2 ? majoritaire : (parNom ?? `Découpage de niveau ${niveau}`), zones: zones.sort((a, b) => a.nom.localeCompare(b.nom, "fr", { numeric: true })) };
  });
}
