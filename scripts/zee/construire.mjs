// Construit public/data/raw/zee/<ISO>.json (un fichier par État) à partir de Marine Regions (CC BY 4.0).
// Usage : node construire.mjs <dossier contenant eez.json et lim.json>. Voir docs/sources/carte.md.
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";

const src = path.resolve(process.argv[2] ?? ".");
const sortie = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../../public/data/raw/zee");
const mapshaper = process.env.MAPSHAPER || "mapshaper-xl";
const simplifier = (entree, champs) => {
  const out = path.join(src, "s_" + entree);
  execFileSync(mapshaper, ["-i", path.join(src, entree), "-filter-fields", champs, "-simplify", "interval=2500", "keep-shapes", "-o", "precision=0.001", out], { stdio: "inherit" });
  return JSON.parse(readFileSync(out, "utf8")).features;
};
const zones = simplifier("eez.json", "geoname,pol_type,mrgid_eez,area_km2,territory1,sovereign1,sovereign2,sovereign3,iso_sov1,iso_sov2,iso_sov3,x_1,y_1");
const limites = simplifier("lim.json", "line_id,line_name,line_type,mrgid_eez1,mrgid_eez2,source1,doc_date");

const TYPES = { "200NM": "zee", "Overlapping claim": "chevauchement", "Joint regime": "commune" };
const LIGNES = {
  Treaty: "accord", "Court ruling": "arret", "200 NM": "200", "Unilateral claim (undisputed)": "unilaterale",
  "Median line": "mediane", "Joint regime": "commune", "Connection line": "raccord",
  "Unsettled (maritime)": "litige", "Unsettled median line (maritime)": "litige", "Unsettled (land)": "litige", "Unsettled median line (land)": "litige",
};

const pays = new Map();
for (const z of zones) {
  const p = z.properties;
  const type = TYPES[p.pol_type];
  if (!type) throw new Error("Type de zone inconnu : " + p.pol_type);
  const props = {
    genre: "zone", type, id: p.mrgid_eez, nom: p.geoname, territoire: p.territory1,
    etats: [p.sovereign1, p.sovereign2, p.sovereign3].filter(Boolean), surface: p.area_km2 ?? null, point: [p.x_1, p.y_1],
  };
  for (const iso of new Set([p.iso_sov1, p.iso_sov2, p.iso_sov3].filter(Boolean))) {
    if (!pays.has(iso)) pays.set(iso, []);
    pays.get(iso).push({ type: "Feature", properties: props, geometry: z.geometry });
  }
}
for (const [iso, liste] of pays) {
  const ids = new Set(liste.map((f) => f.properties.id));
  for (const l of limites) {
    const p = l.properties;
    const statut = LIGNES[p.line_type];
    if (!statut || !l.geometry || !(ids.has(p.mrgid_eez1) || ids.has(p.mrgid_eez2))) continue; // lignes de base : ignorées
    liste.push({ type: "Feature", properties: { genre: "limite", statut, nom: p.line_name, document: p.source1 ?? null, date: p.doc_date?.slice(0, 10) ?? null }, geometry: l.geometry });
  }
  writeFileSync(path.join(sortie, iso + ".json"), JSON.stringify({ type: "FeatureCollection", features: liste }));
}
writeFileSync(path.join(sortie, "index.json"), JSON.stringify([...pays.keys()].sort()));
console.log(pays.size, "États");
