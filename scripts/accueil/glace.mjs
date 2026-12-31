// Glaces du globe de l'accueil : banquise permanente (grille faite par banquise.py) + glaciers, calottes et
// plateformes de glace de Natural Earth. Sources : docs/sources/accueil.md.
// Usage : node scripts/accueil/glace.mjs grille.json ne_50m_glaciated_areas.geojson ne_50m_antarctic_ice_shelves_polys.geojson
import { readFileSync, writeFileSync } from "node:fs";
import { contours } from "d3";

const [grille, ...terres] = process.argv.slice(2).map((f) => JSON.parse(readFileSync(f, "utf8")));
const RAD = Math.PI / 180, A = 6378273, B = 6356889.449, E = Math.sqrt(1 - (B / A) ** 2);
const rond = (v) => Math.round(v * 100) / 100;

/** Stéréographique polaire (ellipsoïde) vers longitude, latitude (Snyder, « Map Projections », 1987, p. 162-163). */
function inverse(x, y, sud) {
  const c = 70 * RAD, es = (a) => ((1 - E * Math.sin(a)) / (1 + E * Math.sin(a))) ** (E / 2);
  const t = (Math.hypot(x, y) * Math.tan(Math.PI / 4 - c / 2) / es(c)) / ((A * Math.cos(c)) / Math.sqrt(1 - (E * Math.sin(c)) ** 2));
  let lat = Math.PI / 2 - 2 * Math.atan(t);
  for (let i = 0; i < 6; i++) lat = Math.PI / 2 - 2 * Math.atan(t * es(lat));
  const lon = (sud ? 0 : -45) + Math.atan2(x, sud ? y : -y) / RAD;
  return [((lon + 540) % 360) - 180, (sud ? -lat : lat) / RAD];
}

/** Douglas-Peucker sur la grille (en cases), avant de passer en degrés : pas de problème au 180e méridien. */
function alleger(p, tol) {
  if (p.length < 3) return p;
  const [a, b] = [p[0], p[p.length - 1]], dx = b[0] - a[0], dy = b[1] - a[1], long = Math.hypot(dx, dy);
  let max = 0, k = 0;
  p.forEach((q, i) => {
    const d = long ? Math.abs(dy * (q[0] - a[0]) - dx * (q[1] - a[1])) / long : Math.hypot(q[0] - a[0], q[1] - a[1]);
    if (d > max) { max = d; k = i; }
  });
  return max > tol ? [...alleger(p.slice(0, k + 1), tol).slice(0, -1), ...alleger(p.slice(k), tol)] : [a, b];
}

const banquise = [];
for (const [nom, g] of Object.entries(grille)) {
  const sud = nom === "sud";
  for (const [x, y, lon, lat] of g.temoin) { // contrôle : on retrouve les coordonnées fournies par le fichier NOAA
    const [l, f] = inverse(x, y, sud);
    if (Math.abs(f - lat) > 0.01 || Math.abs(((l - lon + 540) % 360) - 180) > 0.01) throw new Error(`projection fausse (${nom}) : ${l} ${f} au lieu de ${lon} ${lat}`);
  }
  for (const poly of contours().size([g.l, g.h]).thresholds([0.5])(g.v)[0].coordinates) {
    const anneaux = poly
      .map((a) => alleger(a, 0.6))
      .filter((a) => a.length > 4)
      .map((a) => a.map(([cx, cy]) => inverse(g.x0 + (cx - 0.5) * g.pas, g.y0 + (cy - 0.5) * g.pasy, sud).map(rond)));
    if (anneaux.length) banquise.push(anneaux);
  }
}
const glaces = terres.flatMap((c) => c.features.map((f) => f.geometry))
  .flatMap((g) => (g.type === "Polygon" ? [g.coordinates] : g.coordinates))
  .map((po) => po.map((a) => a.map((q) => q.map(rond))));

writeFileSync("public/data/raw/GLACE.json", JSON.stringify({ banquise: { type: "MultiPolygon", coordinates: banquise }, glaces: { type: "MultiPolygon", coordinates: glaces } }));
console.log("banquise", banquise.length, "morceaux ; glaces", glaces.length);
