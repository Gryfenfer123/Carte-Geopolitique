// Construit public/data/raw/subdivisions/<fichier>.json à partir des données officielles ou libres
// (voir telecharger.sh et docs/sources/carte.md). Usage : node construire.mjs <dossier des sources> [fichiers à refaire…].
// Règle du projet : ce qui n'est pas sourcé n'est pas écrit (capitale, population, superficie restent vides).
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { NOMS, RUSSIE, CHINE, INDE_UT } from "./noms.mjs";
import { nouveauxPays } from "./nouveaux.mjs";
import { septPays } from "./sept-pays.mjs";

const src = path.resolve(process.argv[2] ?? ".");
const sortie = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../../public/data/raw/subdivisions");
const lire = (f) => readFileSync(path.join(src, f), "utf8");
const json = (f) => JSON.parse(lire(f));

// --- géométrie (longitude/latitude, suffisant pour des tests d'appartenance) --------------------
const polys = (g) => (g.type === "Polygon" ? [g.coordinates] : g.coordinates);
const dansAnneau = ([x, y], a) => {
  let d = false;
  for (let i = 0, j = a.length - 1; i < a.length; j = i++)
    if (a[i][1] > y !== a[j][1] > y && x < ((a[j][0] - a[i][0]) * (y - a[i][1])) / (a[j][1] - a[i][1]) + a[i][0]) d = !d;
  return d;
};
const contient = (g, p) => polys(g).some(([ext, ...trous]) => dansAnneau(p, ext) && !trous.some((t) => dansAnneau(p, t)));
const aire = (a) => Math.abs(a.reduce((s, p, i) => { const q = a[(i + 1) % a.length]; return s + (p[0] * q[1] - q[0] * p[1]) * Math.cos((p[1] * Math.PI) / 180); }, 0)) / 2;
const surface = (g) => polys(g).reduce((s, [e, ...t]) => s + aire(e) - t.reduce((u, a) => u + aire(a), 0), 0);
function pointInterieur(g) {
  const ext = polys(g).map((p) => p[0]).sort((a, b) => aire(b) - aire(a))[0];
  const ys = ext.map((p) => p[1]);
  const y = (Math.min(...ys) + Math.max(...ys)) / 2 + 1e-7;
  const xs = [];
  for (let i = 0, j = ext.length - 1; i < ext.length; j = i++)
    if (ext[i][1] > y !== ext[j][1] > y) xs.push(((ext[j][0] - ext[i][0]) * (y - ext[i][1])) / (ext[j][1] - ext[i][1]) + ext[i][0]);
  xs.sort((a, b) => a - b);
  let best = [0, 0];
  for (let i = 0; i + 1 < xs.length; i += 2) if (xs[i + 1] - xs[i] > best[1]) best = [(xs[i] + xs[i + 1]) / 2, xs[i + 1] - xs[i]];
  return [best[0], y];
}

// --- chiffres officiels --------------------------------------------------------------------------
const eurostat = (f) => {
  const d = json(f);
  const idx = d.dimension.geo.category.index;
  // toutes les autres dimensions ont une seule valeur : la position suit directement le code géographique
  return Object.fromEntries(Object.entries(idx).map(([code, i]) => [code, d.value[i]]));
};
const popE = eurostat("pop.json");
const aireE = eurostat("area.json");
const nuts = json("nuts.geojson").features;
function chiffresEurostat(geom, iso2, niveaux) {
  const p = pointInterieur(geom);
  for (const n of niveaux) {
    const f = nuts.find((x) => x.properties.CNTR_CODE === iso2 && x.properties.LEVL_CODE === n && contient(x.geometry, p));
    if (!f || !contient(geom, pointInterieur(f.geometry))) continue;
    if (Math.abs(surface(f.geometry) / surface(geom) - 1) > 0.12) continue; // pas le même découpage : rien
    const c = f.properties.NUTS_ID;
    const r = {};
    if (popE[c]) { r.population = popE[c]; r.anneePop = 2024; }
    if (aireE[c]) r.superficie = Math.round(aireE[c]);
    return r;
  }
  return {};
}
const parse = (l) => l.match(/("[^"]*"|[^,]*)(,|$)/g).map((v) => v.replace(/,$/, "").replace(/^"|"$/g, ""));
const usLignes = lire("us.csv").trim().split("\n").map(parse);
const usPop = new Map(usLignes.slice(1).map((l) => [l[usLignes[0].indexOf("NAME")], Number(l[usLignes[0].indexOf("POPESTIMATE2025")])]));
const br = json("br.json");
const brSerie = (i) => new Map(br[i].resultados[0].series.map((s) => [s.localidade.nome, Number(s.serie["2022"])]));
const brPop = brSerie(0);
const brAire = brSerie(1);

// --- capitales : gardées seulement si Natural Earth ET GeoNames désignent la même ville ----------
const norm = (s) => s.normalize("NFD").replace(/[^a-zA-Z]/g, "").toLowerCase();
const nePP = json("ne_pp.geojson").features;
const geonames = lire("cities5000.txt").split("\n").filter(Boolean).map((l) => l.split("\t"))
  .filter((c) => c[7] === "PPLC" || c[7] === "PPLA")
  .map((c) => ({ noms: [c[1], c[2], ...c[3].split(",")].map(norm), pos: [Number(c[5]), Number(c[4])] }));
function capitale(geom, iso3) {
  const ne = nePP.filter((f) => f.properties.ADM0_A3 === iso3 && /Admin-1 capital|Admin-1 region capital|Admin-0 capital/.test(f.properties.FEATURECLA) && contient(geom, f.geometry.coordinates));
  const gn = geonames.filter((g) => contient(geom, g.pos));
  const communs = ne.filter((f) => {
    const n = [f.properties.NAME, f.properties.NAMEASCII, f.properties.NAME_EN].filter(Boolean).map(norm);
    return gn.some((g) => n.some((x) => g.noms.includes(x)));
  });
  return communs.length === 1 ? communs[0].properties.NAME_FR || communs[0].properties.NAME : null;
}
const cog = lire("cog.csv").trim().split("\n").slice(1).map(parse);
const communes = new Map(json("cheflieux.json").map((c) => [c.code, c.nom]));
const chefLieu = new Map(cog.map((l) => [l[0], communes.get(l[2])]));

// --- pays -----------------------------------------------------------------------------------------
const ne = json("ne_admin1.geojson").features;
const de = (iso3) => ne.filter((f) => f.properties.adm0_a3 === iso3);
const prefixe = (s) => s.replace(/^voïvodie (de |d'|des )?/i, "").replace(/^canton (de |d'|des )?/i, "").replace(/^Préfecture (de |d'|des )?/i, "");
const maj = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const base = (p, statut, extra = {}) => ({ id: p.iso_3166_2, nom: NOMS[p.iso_3166_2] ?? maj(prefixe(p.name_fr || p.name)), local: p.name, statut, ...extra });
const u = (iso3, iso2, niveaux, statut, garder = () => true) =>
  de(iso3).filter((f) => f.properties.name && garder(f.properties)).map((f) => {
    const props = base(f.properties, typeof statut === "function" ? statut(f.properties) : statut);
    const cap = capitale(f.geometry, iso3);
    if (cap) props.capitale = cap;
    if (niveaux) Object.assign(props, chiffresEurostat(f.geometry, iso2, niveaux));
    return { type: "Feature", properties: props, geometry: f.geometry };
  });

// Fusionne des unités plus petites (provinces italiennes, espagnoles, départements…) en régions.
function fondre(features, cle) {
  const entree = path.join(src, "tmp_entree.geojson");
  const out = path.join(src, "tmp_sortie.geojson");
  writeFileSync(entree, JSON.stringify({ type: "FeatureCollection", features: features.map((f) => ({ type: "Feature", properties: { cle: cle(f.properties) }, geometry: f.geometry })) }));
  mapshaper([entree, "-dissolve", "cle", "-o", out]);
  return json("tmp_sortie.geojson").features;
}
const mapshaper = (args) => execFileSync(process.env.MAPSHAPER || "mapshaper", args, { stdio: ["ignore", "ignore", "inherit"] });
function regions(iso3, iso2, niveaux, table, statut) {
  return fondre(de(iso3), (p) => p.region).map((f) => {
    const t = table[f.properties.cle];
    if (!t) throw new Error("Région inconnue : " + f.properties.cle);
    const props = { id: t[0], nom: t[1], local: t[2], statut: statut(t[0]) };
    const cap = capitale(f.geometry, iso3);
    if (cap) props.capitale = cap;
    Object.assign(props, chiffresEurostat(f.geometry, iso2, niveaux));
    return { type: "Feature", properties: props, geometry: f.geometry };
  });
}
const { ITALIE, ESPAGNE, FRANCE } = await import("./noms.mjs");

const uk = () => json("uk.geojson").features.map((f) => {
  const code = f.properties.CTYUA25CD;
  const nation = { E: "Angleterre", S: "Écosse", W: "pays de Galles", N: "Irlande du Nord" }[code[0]];
  const statut = { E06: "Autorité unitaire", E08: "District métropolitain", E09: "Borough de Londres", E10: "Comté", S12: "Zone de conseil (council area)", W06: "Autorité unitaire (principal area)", N09: "District" }[code.slice(0, 3)];
  if (!statut) throw new Error("Code britannique inconnu " + code);
  return { type: "Feature", properties: { id: code, nom: f.properties.CTYUA25NM, local: f.properties.CTYUA25NM, statut: `${statut} (${nation})` }, geometry: f.geometry };
});

const PAYS = {
  CAN: () => u("CAN", "CA", null, (p) => (p.type_en === "Territory" ? "Territoire" : "Province")),
  USA: () => u("USA", "US", null, (p) => (p.type_en === "State" ? "État fédéré" : "District fédéral")).map((f) => {
    const v = usPop.get(f.properties.local);
    if (v) Object.assign(f.properties, { population: v, anneePop: 2025 });
    return f;
  }),
  MEX: () => u("MEX", "MX", null, (p) => (p.iso_3166_2 === "MX-DIF" ? "Ville de Mexico (entité fédérative)" : "État fédéré")),
  BRA: () => u("BRA", "BR", null, (p) => (p.iso_3166_2 === "BR-DF" ? "District fédéral" : "État fédéré")).map((f) => {
    const pop = brPop.get(f.properties.local), s = brAire.get(f.properties.local);
    if (pop) Object.assign(f.properties, { population: pop, anneePop: 2022 });
    if (s) f.properties.superficie = Math.round(s);
    return f;
  }),
  ESP: () => regions("ESP", "ES", [2], ESPAGNE, (id) => (id === "ES-CE" || id === "ES-ML" ? "Ville autonome" : "Communauté autonome")),
  ITA: () => regions("ITA", "IT", [2], ITALIE, (id) => (["IT-25", "IT-32", "IT-36", "IT-82", "IT-88"].includes(id) ? "Région à statut spécial" : "Région à statut ordinaire")),
  PRT: () => u("PRT", "PT", [2], (p) => (p.type_en === "District" ? "District" : "Région autonome")),
  CHE: () => u("CHE", "CH", [3], "Canton"),
  DEU: () => u("DEU", "DE", [1], (p) => (["DE-BE", "DE-HH", "DE-HB"].includes(p.iso_3166_2) ? "Land (ville-État)" : "Land")),
  BEL: () => u("BEL", "BE", [2], (p) => (p.iso_3166_2 === "BE-BRU" ? "Région (hors province)" : "Province")),
  NLD: () => u("NLD", "NL", [2], "Province", (p) => p.type_en === "Province"),
  GBR: uk,
  AUT: () => u("AUT", "AT", [2], "Land"),
  POL: () => u("POL", "PL", [2, 1], "Voïvodie"),
  GRC: () => u("GRC", "EL", [2], (p) => (p.iso_3166_2 === "GR-69" ? "Communauté monastique autonome" : "Périphérie")),
  TUR: () => u("TUR", "TR", [3], "Province"),
  // La Crimée et Sébastopol sont retirées (Ukraine ; résolution 68/262 de l'Assemblée générale de l'ONU).
  RUS: () => u("RUS", "RU", null, (p) => RUSSIE[p.iso_3166_2]?.[1], (p) => p.iso_3166_2.startsWith("RU-") && !p.iso_3166_2.includes("X"))
    .map((f) => ((f.properties.nom = RUSSIE[f.properties.id][0]), f)),
  IND: () => u("IND", "IN", null, (p) => (INDE_UT.includes(p.iso_3166_2) ? "Territoire de l'Union" : "État")),
  CHN: () => {
    const m = u("CHN", "CN", null, (p) => ({ "Autonomous Region": "Région autonome", Municipality: "Municipalité", Province: "Province" })[p.type_en], (p) => !!p.type_en);
    for (const f of m) {
      if (CHINE[f.properties.id]) f.properties.nom = CHINE[f.properties.id];
      if (f.properties.statut === "Municipalité") delete f.properties.capitale;
    }
    const ras = [["HKG", "CN-HK", "Hong Kong"], ["MAC", "CN-MO", "Macao"]].map(([iso, id, nom]) => ({ type: "Feature", properties: { id, nom, local: nom, statut: "Région administrative spéciale" }, geometry: fondre(de(iso), () => iso)[0].geometry }));
    return [...m, ...ras];
  },
  JPN: () => u("JPN", "JP", null, (p) => ({ "JP-13": "Métropole (to)", "JP-01": "Préfecture (dō)", "JP-26": "Préfecture (fu)", "JP-27": "Préfecture (fu)" })[p.iso_3166_2] ?? "Préfecture"),
  AUS: () => u("AUS", "AU", null, (p) => (p.type_en === "State" ? "État" : "Territoire"), (p) => !["AU-X02~", "AU-X03~"].includes(p.iso_3166_2) && p.name !== "Lord Howe Island"),
  "FRA-regions": () => regions("FRA", "FR", [1, 2], FRANCE, (id) => (id === "FR-20R" ? "Collectivité à statut particulier" : ["FR-01", "FR-02", "FR-03", "FR-04", "FR-06"].includes(id) ? "Région d'outre-mer" : "Région")),
  "FRA-departements": () => u("FRA", "FR", [3], (p) => (p.type_en === "Overseas department" ? "Département d'outre-mer" : "Département")).map((f) => {
    const code = f.properties.id.slice(3);
    const c = chefLieu.get(code) ?? chefLieu.get({ GF: "973", GP: "971", MQ: "972", RE: "974", YT: "976" }[code]);
    delete f.properties.capitale;
    if (c) f.properties.capitale = c;
    if (code === "75" || code === "75C") f.properties.statut = "Collectivité à statut particulier (Ville de Paris)";
    return f;
  }),
};

Object.assign(PAYS, nouveauxPays({ json, u, de, fondre, capitale, popE, aireE, nuts }));
// Retire d'une wilaya « mère » le territoire de la wilaya nouvelle qui en est tirée (voir sept-pays.mjs).
function soustraire(mere, enfant) {
  const a = path.join(src, "tmp_mere.geojson"), b = path.join(src, "tmp_enfant.geojson"), out = path.join(src, "tmp_reste.geojson");
  const f = (g) => JSON.stringify({ type: "FeatureCollection", features: [{ type: "Feature", properties: { k: 1 }, geometry: g }] });
  writeFileSync(a, f(mere));
  writeFileSync(b, f(enfant));
  mapshaper([a, "-erase", b, "-o", out]);
  return json("tmp_reste.geojson").features[0].geometry;
}
Object.assign(PAYS, septPays({ json, de, soustraire }));

// Nombre d'unités attendu : le script s'arrête si le découpage obtenu ne correspond pas.
const ATTENDU = { CAN: 13, USA: 51, MEX: 32, BRA: 27, ESP: 19, ITA: 20, PRT: 20, CHE: 26, DEU: 16, BEL: 11, NLD: 12, GBR: 218, AUT: 9, POL: 16, GRC: 14, TUR: 81, RUS: 83, IND: 36, CHN: 33, JPN: 47, AUS: 8, "FRA-regions": 18, "FRA-departements": 101,
  ARG: 24, SAU: 13, KOR: 16, IDN: 38, IRL: 31, "NZL-regions": 16, "NZL-territoires": 67, DNK: 5, "DNK-2027": 4,
  ZAF: 9, NGA: 37, EGY: 27, MAR: 12, CZE: 14, IRN: 31, DZA: 69 };

const seuls = process.argv.slice(3);
for (const [nom, faire] of Object.entries(PAYS)) {
  if (seuls.length && !seuls.includes(nom)) continue;
  const features = faire();
  if (features.length !== ATTENDU[nom]) throw new Error(`${nom} : ${features.length} unités au lieu de ${ATTENDU[nom]}`);
  const tmp = path.join(src, "tmp_pays.geojson");
  writeFileSync(tmp, JSON.stringify({ type: "FeatureCollection", features }));
  const out = path.join(sortie, nom + ".json");
  const tol = ["CAN", "RUS"].includes(nom) ? "3500" : ["USA", "BRA", "CHN", "AUS", "IND", "MEX", "ARG", "IDN", "SAU"].includes(nom) ? "2000" : ["DZA", "IRN", "EGY", "NGA", "ZAF"].includes(nom) ? "1000" : "600";
  // gj2008 : sens des anneaux attendu par d3 ; les petites îles sont conservées (keep-shapes).
  mapshaper([tmp, "-simplify", "interval=" + tol, "keep-shapes", "-o", "gj2008", "precision=0.001", out]);
  const n = (k) => features.filter((f) => f.properties[k]).length;
  console.log(nom, features.length, "capitales", n("capitale"), "population", n("population"), "superficie", n("superficie"), Math.round(readFileSync(out).length / 1024) + " Ko");
}
