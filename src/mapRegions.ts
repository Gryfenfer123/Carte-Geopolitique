// ---------------------------------------------------------------------------
// Cadrages proposés à l'export de la carte et pays qui en font partie. Logique pure. Les cadrages sont
// des fenêtres en degrés ; l'appartenance vient du champ CONTINENT de Natural Earth (docs/sources/carte.md).
// ---------------------------------------------------------------------------

export type Region = { id: string; label: string; box?: { west: number; east: number; south: number; north: number } };

export const REGIONS: Region[] = [
  { id: "monde", label: "Monde" },
  { id: "europe", label: "Europe", box: { west: -12, east: 40, south: 35, north: 70 } },
  { id: "afrique", label: "Afrique", box: { west: -18, east: 52, south: -35, north: 37 } },
  { id: "moyen-orient", label: "Moyen-Orient", box: { west: 26, east: 63, south: 12, north: 42 } },
  { id: "asie", label: "Asie", box: { west: 45, east: 145, south: -10, north: 60 } },
  { id: "amerique-nord", label: "Amérique du Nord", box: { west: -135, east: -60, south: 8, north: 72 } },
  { id: "amerique-sud", label: "Amérique du Sud", box: { west: -82, east: -35, south: -55, north: 12 } },
  { id: "oceanie", label: "Océanie", box: { west: 112, east: 180, south: -47, north: 0 } },
];

/** Points le long du bord d'une fenêtre : sert à cadrer la projection dessus. */
export function boxOutline(box: NonNullable<Region["box"]>, steps = 24): [number, number][] {
  const points: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const lon = box.west + ((box.east - box.west) * i) / steps;
    const lat = box.south + ((box.north - box.south) * i) / steps;
    points.push([lon, box.south], [lon, box.north], [box.west, lat], [box.east, lat]);
  }
  return points;
}

const CONTINENT: Record<string, string> = {
  europe: "Europe",
  afrique: "Africa",
  asie: "Asia",
  "amerique-nord": "North America",
  "amerique-sud": "South America",
  oceanie: "Oceania",
};
// Aucune liste officielle du Moyen-Orient : Asie de l'Ouest sans le Caucase, plus l'Égypte et l'Iran (usage courant).
const MOYEN_ORIENT = new Set("BHR CYP CYN EGY IRN IRQ ISR JOR KWT LBN OMN PSE QAT SAU SYR TUR ARE YEM".split(" "));

type CountryProps = { iso_a3?: string; CONTINENT?: string };
// Îles de l'océan Indien que Natural Earth classe « Seven seas » : rattachées à leur région ONU.
const ILES: Record<string, string> = { MUS: "Africa", SYC: "Africa", MDV: "Asia" };

/** Le pays fait-il partie de la zone étudiée ? Sinon il est estompé sur la carte. */
export function inRegion(region: Region, p: CountryProps): boolean {
  if (region.id === "monde") return true;
  if (region.id === "moyen-orient") return MOYEN_ORIENT.has(p.iso_a3 || "");
  // La Russie est à cheval : Natural Earth la range en Europe, on la garde aussi sur la carte d'Asie.
  if (region.id === "asie" && p.iso_a3 === "RUS") return true;
  const continent = ILES[p.iso_a3 || ""] ?? p.CONTINENT;
  return continent === CONTINENT[region.id];
}
