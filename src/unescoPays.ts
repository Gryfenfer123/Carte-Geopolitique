// Position d'un pays (code ISO à 3 lettres) pour les bulles du patrimoine immatériel : centre de sa plus grande partie.
// Natural Earth donne « -99 » comme code à la France et à la Norvège : on les retrouve par leur nom.
import * as d3 from "d3";

type F = { properties: { name?: string; iso_a3?: string }; geometry: { type: string; coordinates: unknown } };
const PAR_NOM: Record<string, string> = { FRA: "France", NOR: "Norway" };

export function creerPointPays(features: () => F[]): (iso3: string) => [number, number] | null {
  const memo = new Map<string, [number, number] | null>();
  return (iso3) => {
    if (memo.has(iso3)) return memo.get(iso3)!;
    const f = features().find((x) => (PAR_NOM[iso3] ? x.properties.name === PAR_NOM[iso3] : x.properties.iso_a3 === iso3));
    let pos: [number, number] | null = null;
    if (f) {
      const parties: unknown[] = f.geometry.type === "MultiPolygon" ? (f.geometry.coordinates as unknown[]) : [f.geometry.coordinates];
      let meilleure: unknown = null;
      let aire = -1;
      for (const c of parties) {
        const poly = { type: "Polygon", coordinates: c } as unknown as GeoJSON.GeoJSON;
        const a = d3.geoArea(poly);
        if (a > aire) [aire, meilleure] = [a, poly];
      }
      if (meilleure) pos = d3.geoCentroid(meilleure as GeoJSON.GeoJSON) as [number, number];
    }
    memo.set(iso3, pos);
    return pos;
  };
}
