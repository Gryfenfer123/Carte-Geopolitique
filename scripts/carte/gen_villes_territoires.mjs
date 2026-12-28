// Principales villes situées dans le contour de chaque territoire contesté (GeoNames cities5000).
// Usage : node scripts/carte/gen_villes_territoires.mjs cities5000.txt > scripts/carte/villes_territoires.json
import { readFileSync } from "node:fs";
import * as topojson from "topojson-client";
import { geoContains } from "d3-geo";

const t = JSON.parse(readFileSync("public/data/raw/DISP.json"));
const traits = topojson.feature(t, t.objects.disputed_50m_given).features;
const villes = readFileSync(process.argv[2], "utf8").split("\n").filter((l) => l && !["PPLX", "PPLQ", "PPLH", "PPLW"].includes(l.split("\t")[7])).map((l) => {
  const c = l.split("\t");
  return { nom: c[1], point: [+c[5], +c[4]], pays: c[8], pop: +c[14] };
}).sort((a, b) => b.pop - a.pop);
const sortie = {};
for (const f of traits) {
  const p = f.properties;
  const cle = p.BRK_NAME || p.name || p.NAME;
  const dedans = villes.filter((v) => geoContains(f, v.point)).slice(0, 5).map((v) => v.nom);
  if (dedans.length) sortie[cle] = dedans;
}
// Kosovo et Taïwan : contours ajoutés par l'application, on prend le code pays de GeoNames.
for (const [cle, code] of [["Kosovo", "XK"], ["Taiwan", "TW"]]) sortie[cle] = villes.filter((v) => v.pays === code).slice(0, 5).map((v) => v.nom);
console.log(JSON.stringify(sortie, null, 1));
