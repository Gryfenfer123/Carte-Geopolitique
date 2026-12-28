// Rattache la Crimée à l'Ukraine dans les deux fonds de frontières (Natural Earth la dessine en Russie).
// Source : AG de l'ONU, résolutions 68/262 et 80/223 (docs/sources/carte.md). Sans effet si déjà fait.
// Usage, depuis la racine du dépôt : node scripts/carte/crimee_ukraine.cjs
const fs = require("fs");
const path = require("path");
const tc = require(path.resolve("node_modules/topojson-client"));

const dansCrimee = (ring) => ring.every(([x, y]) => x > 32 && x < 37 && y > 44 && y < 46.5);
const TOPO = "public/data/raw/SOV.json";
const GEO = "public/data/countries.geojson";

const topo = JSON.parse(fs.readFileSync(TOPO));
const pays = topo.objects.sovereignty_50m.geometries;
const russie = pays.find((g) => g.properties.NAME === "Russia");
const ukraine = pays.find((g) => g.properties.NAME === "Ukraine");
const i = russie.arcs.findIndex((p) => dansCrimee(tc.feature(topo, { type: "Polygon", arcs: p }).geometry.coordinates[0]));
if (i < 0) process.exit(console.log("Déjà fait."));
const [crimee] = russie.arcs.splice(i, 1);
const fusion = tc.mergeArcs(topo, [ukraine, { type: "Polygon", arcs: crimee }]); // efface le trait dans l'isthme
ukraine.type = fusion.type;
ukraine.arcs = fusion.arcs;
fs.writeFileSync(TOPO, JSON.stringify(topo));

const geo = JSON.parse(fs.readFileSync(GEO));
const trouver = (nom) => geo.features.find((f) => f.properties.name === nom);
const ru = trouver("Russia").geometry;
ru.coordinates = ru.coordinates.filter((p) => !dansCrimee(p[0]));
const arrondi = (c) => (typeof c[0] === "number" ? c.map((v) => Math.round(v * 1e5) / 1e5) : c.map(arrondi));
const g = tc.feature(topo, ukraine).geometry;
trouver("Ukraine").geometry = { type: g.type, coordinates: arrondi(g.coordinates) };
fs.writeFileSync(GEO, JSON.stringify(geo));
console.log("Crimée rattachée à l'Ukraine.");
