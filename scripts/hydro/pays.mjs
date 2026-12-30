// Pays de chaque fleuve et de chaque lac de la carte, calculés à partir des tracés et des frontières que le site affiche
// (public/data/raw/SOV.json, Natural Earth). Sortie : public/data/fiches/hydro_pays.json. À relancer si ces fichiers changent.
//   node scripts/hydro/pays.mjs
// Règle de certitude : fleuve = au moins 50 km du tracé dans le pays (ou le quart du fleuve s'il est court) ;
// lac = au moins 5 % de sa surface. Entre les deux seuils, le pays n'est pas retenu et le cas est listé à l'écran.
import { readFileSync, writeFileSync } from "node:fs";
import * as d3 from "d3-geo";
import * as topojson from "topojson-client";

const lire = (f) => JSON.parse(readFileSync(`public/data/${f}`, "utf8"));
const slugify = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const frNames = lire("raw/FR_NAMES.json");
const sov = lire("raw/SOV.json");
const pays = topojson.feature(sov, sov.objects.sovereignty_50m).features.map((f) => {
  const n = f.properties.NAME || f.properties.ADMIN;
  return { nom: frNames[n] || n, f, b: d3.geoBounds(f) };
});
const dans = ([x, y], [[x0, y0], [x1, y1]]) => y >= y0 && y <= y1 && (x0 <= x1 ? x >= x0 && x <= x1 : x >= x0 || x <= x1);
const paysDe = (p) => pays.find((c) => dans(p, c.b) && d3.geoContains(c.f, p))?.nom;
const km = (a, b) => d3.geoDistance(a, b) * 6371;

const sortie = [];
const douteux = [];

// Fleuves : tous les tronçons du même nom français forment un fleuve.
const nomsF = lire("fiches/noms_fleuves.json");
const fleuves = new Map();
for (const r of [...lire("raw/RIVERS.json"), ...lire("raw/FLEUVES_EUROPE.json")]) {
  const nom = nomsF[r.name] ?? r.name;
  if (!fleuves.has(slugify(nom))) fleuves.set(slugify(nom), { nom, troncons: [] });
  fleuves.get(slugify(nom)).troncons.push(r.points);
}
for (const [slug, { nom, troncons }] of fleuves) {
  const par = new Map();
  let total = 0;
  for (const t of troncons)
    for (let i = 1; i < t.length; i++) {
      const d = km(t[i - 1], t[i]);
      const n = Math.max(1, Math.ceil(d / 5));
      const interp = d3.geoInterpolate(t[i - 1], t[i]);
      for (let k = 0; k < n; k++) {
        const p = paysDe(interp((k + 0.5) / n));
        total += d / n;
        if (p) par.set(p, (par.get(p) ?? 0) + d / n);
      }
    }
  const surs = [], limites = [];
  for (const [p, l] of par) {
    if (l >= 50 || l >= total * 0.25) surs.push(p);
    else if (l >= 15) limites.push(`${p} (${Math.round(l)} km)`);
  }
  if (limites.length) douteux.push(`fleuve ${nom} : ${limites.join(", ")}`);
  sortie.push({ c: "fleuve", s: slug, n: nom, p: surs.sort((a, b) => a.localeCompare(b, "fr")) });
}

// Lacs : grille de points à l'intérieur du contour.
const nomsL = lire("fiches/noms_lacs.json");
const lacs = new Map();
for (const l of lire("raw/LAKES.json")) {
  const nom = nomsL[l.name] ?? l.name;
  if (!lacs.has(slugify(nom))) lacs.set(slugify(nom), { nom, formes: [] });
  lacs.get(slugify(nom)).formes.push(l);
}
for (const [slug, { nom, formes }] of lacs) {
  const par = new Map();
  let total = 0;
  for (const g of formes) {
    const [[x0, y0], [x1, y1]] = d3.geoBounds(g);
    const large = x1 >= x0 ? x1 - x0 : x1 + 360 - x0;
    let avant = total;
    for (let n = 60; n <= 240 && total === avant; n *= 2)
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          const p = [x0 + (large * (i + 0.5)) / n, y0 + ((y1 - y0) * (j + 0.5)) / n];
          if (!d3.geoContains(g, p)) continue;
          total++;
          const c = paysDe(p);
          if (c) par.set(c, (par.get(c) ?? 0) + 1);
        }
  }
  const surs = [], limites = [];
  for (const [p, k] of par) {
    if (k >= total * 0.05) surs.push(p);
    else if (k >= total * 0.01) limites.push(`${p} (${((100 * k) / total).toFixed(1)} %)`);
  }
  if (limites.length) douteux.push(`lac ${nom} : ${limites.join(", ")}`);
  sortie.push({ c: "lac", s: slug, n: nom, p: surs.sort((a, b) => a.localeCompare(b, "fr")) });
}

// Compléments sourcés (docs/sources/dossiers.md) : riverains que le tracé simplifié ne traverse pas assez pour le seuil.
const COMPLEMENTS = { danube: ["Croatie", "Moldavie", "Ukraine"], rhin: ["Autriche", "Liechtenstein"] };
for (const x of sortie) if (x.c === "fleuve" && COMPLEMENTS[x.s]) x.p = [...new Set([...x.p, ...COMPLEMENTS[x.s]])].sort((a, b) => a.localeCompare(b, "fr"));

sortie.sort((a, b) => a.n.localeCompare(b.n, "fr"));
writeFileSync("public/data/fiches/hydro_pays.json", JSON.stringify(sortie) + "\n");
console.log(`${fleuves.size} cours d'eau, ${lacs.size} lacs, ${sortie.filter((x) => !x.p.length).length} sans pays`);
console.log(douteux.join("\n"));
