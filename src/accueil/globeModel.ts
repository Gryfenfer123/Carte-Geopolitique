// Préparation des tracés du globe de l'accueil — calculs purs, sans DOM.
// Les tracés sont ceux du site (SOV.json, ANTARCTIQUE.json, LAKES.json) : aucune donnée géographique nouvelle.
import { geoArea } from "d3";

type Point = [number, number];
const RAD = Math.PI / 180;
/** Détail gardé, en degrés : environ un sixième de pixel sur un globe de 550 px, donc invisible, pour deux fois moins de points à dessiner. */
const TOLERANCE = 0.035;

/** Allège une ligne sans la déformer (Douglas-Peucker ; les longitudes comptent moins près des pôles). */
export function alleger(p: Point[], tolerance = TOLERANCE): Point[] {
  if (p.length < 3) return p;
  const garde = new Uint8Array(p.length);
  garde[0] = garde[p.length - 1] = 1;
  const pile: Point[] = [[0, p.length - 1]];
  while (pile.length) {
    const [i, j] = pile.pop()!;
    if (j - i < 2) continue;
    const a = p[i], b = p[j];
    const c = Math.max(0.05, Math.cos(a[1] * RAD));
    const dx = (b[0] - a[0]) * c, dy = b[1] - a[1], long = Math.hypot(dx, dy);
    let max = 0, k = 0;
    for (let q = i + 1; q < j; q++) {
      const x = (p[q][0] - a[0]) * c, y = p[q][1] - a[1];
      const d = long ? Math.abs(dy * x - dx * y) / long : Math.hypot(x, y);
      if (d > max) { max = d; k = q; }
    }
    // Anneau fermé (départ = arrivée) : on garde toujours le point le plus éloigné, sinon l'île disparaîtrait.
    if (max > tolerance || (long === 0 && k)) { garde[k] = 1; pile.push([i, k], [k, j]); }
  }
  return p.filter((_, i) => garde[i]);
}

/** Un morceau de terre, prêt à être projeté : coordonnées sur la sphère, et cercle qui l'entoure (centre x, y, z ; rayon). */
export type Morceau = {
  forme: GeoJSON.Polygon;
  /** Contour à tracer quand la forme est coupée au 180e méridien ou au pôle : sans cette couture, qui n'est pas une frontière. */
  trait: GeoJSON.MultiLineString | null;
  sphere: Float32Array[];
  x: number; y: number; z: number; rayon: number;
};

const surCouture = (q: Point) => Math.abs(q[0]) > 179.98 || q[1] < -89.9;

function morceau(anneaux: Point[][]): Morceau {
  const forme: GeoJSON.Polygon = { type: "Polygon", coordinates: anneaux };
  // d3 lit le sens des anneaux : tourné à l'envers, un pays deviendrait « tout le globe sauf lui ».
  if (geoArea(forme) > 2 * Math.PI) for (const a of anneaux) a.reverse();
  const sphere = anneaux.map((a) => {
    const v = new Float32Array(a.length * 3);
    a.forEach(([lon, lat], i) => {
      const k = Math.cos(lat * RAD);
      v.set([k * Math.cos(lon * RAD), k * Math.sin(lon * RAD), Math.sin(lat * RAD)], i * 3);
    });
    return v;
  });
  let x = 0, y = 0, z = 0;
  const bord = sphere[0];
  for (let i = 0; i < bord.length; i += 3) { x += bord[i]; y += bord[i + 1]; z += bord[i + 2]; }
  const n = Math.hypot(x, y, z) || 1;
  x /= n; y /= n; z /= n;
  let min = 1;
  for (let i = 0; i < bord.length; i += 3) min = Math.min(min, bord[i] * x + bord[i + 1] * y + bord[i + 2] * z);
  const lignes: Point[][] = [];
  let cousu = false;
  for (const a of anneaux) {
    let l: Point[] = [a[0]];
    for (let i = 1; i < a.length; i++) {
      if (surCouture(a[i - 1]) && surCouture(a[i])) {
        cousu = true;
        if (l.length > 1) lignes.push(l);
        l = [a[i]];
      } else l.push(a[i]);
    }
    if (l.length > 1) lignes.push(l);
  }
  return { forme, trait: cousu ? { type: "MultiLineString", coordinates: lignes } : null, sphere, x, y, z, rayon: Math.acos(Math.max(-1, min)) };
}

/** tolerance 0 : tracé déjà allégé, à garder tel quel (la banquise passe le 180e méridien). */
export function morceaux(g: GeoJSON.Geometry, tolerance = TOLERANCE): Morceau[] {
  const polygones = g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : [];
  return polygones
    .map((po) => po.map((a) => alleger(a as Point[], tolerance)).filter((a) => a.length > 3))
    .filter((po) => po.length)
    .map(morceau);
}
