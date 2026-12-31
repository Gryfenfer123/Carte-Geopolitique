// Construit public/data/comparateur/detail.json (détail des budgets, dépenses des ménages) et monde.json
// (indicateurs de tous les pays). Sources et licences : docs/sources/comparateur.md.
// Relancer : node scripts/comparateur/detail.mjs
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const get = (url, accept = "*/*") =>
  execFileSync("curl", ["-sSf", "-m", "600", "-H", `Accept: ${accept}`, url], { maxBuffer: 2e8 }).toString();
const OCDE = "https://sdmx.oecd.org/public/rest/data/";
// Fichiers CSV sans virgule dans les valeurs utilisées.
const csv = (chemin) => {
  const [tete, ...lignes] = get(OCDE + chemin, "application/vnd.sdmx.data+csv; charset=utf-8").trim().split(/\r?\n/);
  const cles = tete.split(",");
  return lignes.map((l) => Object.fromEntries(l.split(",").map((v, i) => [cles[i], v])));
};
const arrondi = (v, d = 1) => Math.round(v * 10 ** d) / 10 ** d;
const groupes = new Set(["EA20", "EU27_2020"]);

// 1. Dépenses publiques, niveau 2 de la COFOG, 2023 : part de chaque sous-poste dans son poste (%).
const brut = {};
for (const x of csv("OECD.SDD.NAD,DSD_NASEC10@DF_TABLE11,/all?startPeriod=2023&endPeriod=2023")) {
  if (x.SECTOR !== "S13" || x.TRANSACTION !== "OTE" || !x.EXPENDITURE.startsWith("GF") || groupes.has(x.REF_AREA)) continue;
  if (x.OBS_VALUE !== "") (brut[x.REF_AREA] ??= {})[x.EXPENDITURE] = Number(x.OBS_VALUE);
}
const budgets = {};
for (const [iso, v] of Object.entries(brut)) {
  const sous = {};
  for (const [code, val] of Object.entries(v))
    if (code.length === 6 && v[code.slice(0, 4)] > 0) sous[code] = arrondi((val / v[code.slice(0, 4)]) * 100);
  if (Object.keys(sous).length > 40) budgets[iso] = sous;
}

// 2. Consommation des ménages par fonction (COICOP 1999, prix courants), dernière année complète.
const conso = {};
for (const x of csv("OECD.SDD.NAD,DSD_NAMAIN10@DF_TABLE5_T501,/all?startPeriod=2021&endPeriod=2025")) {
  if (x.PRICE_BASE !== "V" || x.UNIT_MEASURE !== "XDC" || x.OBS_VALUE === "" || groupes.has(x.REF_AREA)) continue;
  (((conso[x.REF_AREA] ??= {})[x.TIME_PERIOD] ??= {}))[x.EXPENDITURE] = Number(x.OBS_VALUE);
}
const divisions = Array.from({ length: 12 }, (_, i) => "CP" + String(i + 1).padStart(2, "0"));
const menages = {};
for (const [iso, annees] of Object.entries(conso)) {
  for (const annee of Object.keys(annees).sort().reverse()) {
    const v = annees[annee];
    if (!v._T || divisions.some((c) => v[c] === undefined)) continue;
    const parts = divisions.map((c) => arrondi((v[c] / v._T) * 100));
    if (Math.abs(parts.reduce((s, p) => s + p, 0) - 100) > 1.5) continue;
    menages[iso] = { annee: Number(annee), parts };
    break;
  }
}

// 3. Banque mondiale, tous les pays : dernière valeur publiée depuis 2019, avec son année.
const WB = "https://api.worldbank.org/v2/";
const vraisPays = new Set(JSON.parse(get(WB + "country?format=json&per_page=400"))[1].filter((c) => c.region.value !== "Aggregates").map((c) => c.id));
const serie = (code) => {
  const s = {};
  for (const x of JSON.parse(get(`${WB}country/all/indicator/${code}?format=json&date=2015:2025&per_page=20000`))[1])
    if (x.value !== null && vraisPays.has(x.countryiso3code)) (s[x.countryiso3code] ??= {})[x.date] = x.value;
  return s;
};
const derniere = (annees) => Object.keys(annees).sort().reverse().find((a) => a >= "2019");
const monde = {};
const ajouter = (cle, code, decimales) => {
  for (const [iso, annees] of Object.entries(serie(code))) {
    const a = derniere(annees);
    if (a) (monde[iso] ??= {})[cle] = [arrondi(annees[a], decimales), Number(a)];
  }
};
ajouter("revenu", "NY.GDP.PCAP.PP.CD", 0);
ajouter("inflation", "FP.CPI.TOTL.ZG", 1);
ajouter("armee", "MS.MIL.XPND.GD.ZS", 1);
ajouter("ecole", "SE.XPD.TOTL.GD.ZS", 1);
ajouter("sante", "SH.XPD.GHED.GD.ZS", 1);
// Hausse des prix depuis 2015 : indice des prix de la dernière année rapporté à celui de 2015.
for (const [iso, annees] of Object.entries(serie("FP.CPI.TOTL"))) {
  const a = derniere(annees);
  if (a && annees["2015"]) (monde[iso] ??= {}).prix = [arrondi((annees[a] / annees["2015"] - 1) * 100), Number(a)];
}

const releve = new Date().toISOString().slice(0, 10);
const ecrire = (nom, d) => writeFileSync(new URL(`../../public/data/comparateur/${nom}`, import.meta.url), JSON.stringify(d));
ecrire("detail.json", { releve, budgets, menages });
ecrire("monde.json", { releve, pays: monde });
console.log(`budgets détaillés : ${Object.keys(budgets).length} pays ; ménages : ${Object.keys(menages).length} ; monde : ${Object.keys(monde).length}`);
