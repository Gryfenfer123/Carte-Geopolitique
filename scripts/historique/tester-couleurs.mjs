#!/usr/bin/env node
// Teste les couleurs par famille (public/data/historique/couleurs.json) avec la VRAIE logique du site (src/historiqueCouleurs.ts)
// sur les VRAIES données du dépôt. Lancer : node scripts/historique/tester-couleurs.mjs   (Node 22.18 ou plus récent).
// Sortie 0 = tout passe, 1 = au moins un échec. À relancer après chaque `construire_familles.py`.
//
// Ce que ça garantit (demande de Martin, 2026-12-25 : « on ne passe pas du orange au bleu, mais entre couleurs proches ») :
//  - chaque territoire de chaque année a une couleur du fichier (jamais la couleur de secours) ;
//  - tous les États d'une famille restent dans une bande étroite de teintes (≤ 30° en OKLCH) ;
//  - deux régimes qui se suivent dans une famille se distinguent (distance OKLab ≥ 0,05) ;
//  - les États listés dans une famille « source » sont bien dans cette famille, à toute époque ;
//  - un État n'a la couleur d'un ensemble que pendant qu'il en fait partie (ex. la Suisse et le Saint-Empire) ;
//  - « rien n'est pris s'il n'est pas sourcé » : chaque famille active a ≥ 1 source universitaire, ≥ 1 ouvrage de référence, chacune avec lien,
//    constat et date de vérification, et le registre docs/sources/historique_familles.md cite chaque famille et chaque lien.
import { readFileSync } from "node:fs";
import path from "node:path";
import * as C from "../../src/historiqueCouleurs.ts";
import * as M from "../../src/historiqueModel.ts";

const ici = path.dirname(new URL(import.meta.url).pathname);
const racine = path.resolve(ici, "..", "..", "public", "data", "historique");
const index = JSON.parse(readFileSync(path.join(racine, "index.json"), "utf8"));
const couleurs = JSON.parse(readFileSync(path.join(racine, "couleurs.json"), "utf8"));
const familles = JSON.parse(readFileSync(path.join(ici, "familles", "familles.json"), "utf8")).familles.filter((f) => f.statut === "source");

let echecs = 0;
const verifier = (condition, message) => {
  if (!condition) {
    echecs++;
    if (echecs <= 40) console.error("  ✘ " + message);
  }
};

// ---- couleurs : hex → OKLab / OKLCH -------------------------------------------------------------
function oklab(hex) {
  const lin = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  const [r, g, b] = lin;
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
const distance = (h1, h2) => Math.hypot(...oklab(h1).map((v, i) => v - oklab(h2)[i]));
const teinte = (hex) => {
  const [, a, b] = oklab(hex);
  return ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
};
const chroma = (hex) => Math.hypot(oklab(hex)[1], oklab(hex)[2]);
const ecartTeinte = (a, b) => {
  const d = Math.abs(a - b) % 360;
  return Math.min(d, 360 - d);
};

// ---- 1. couverture : chaque ligne a une couleur du fichier, une unité décrite ----------------------
verifier(couleurs.version === 2, "couleurs.json : version 2 attendue");
const HEX = /^#[0-9a-f]{6}$/;
const nomLigne = (l) => M.nomDeLigne(index, l);
let sansCouleur = 0;
let sansUnite = 0;
const unitesVues = new Set();
for (const l of index.lignes) {
  const nom = nomLigne(l);
  const groupe = M.groupeDeLigne(index, l);
  const ens = C.ensembleDeLigne(index, l);
  const c = C.couleurEntite(couleurs, nom, groupe, ens);
  if (!HEX.test(c.remplissage) || !HEX.test(c.contour)) sansCouleur++;
  const u = C.cleUnite(couleurs, nom, groupe, ens);
  unitesVues.add(u);
  if (!(u in couleurs.unites)) sansUnite++;
}
verifier(sansCouleur === 0, `${sansCouleur} ligne(s) sans couleur dans couleurs.json`);
verifier(sansUnite === 0, `${sansUnite} ligne(s) dont l'unité de couleur n'est pas décrite dans « unites »`);
verifier(Object.values(couleurs.couleurs).every(([f, c]) => HEX.test(f) && HEX.test(c)), "format #rrggbb de toutes les couleurs");
verifier(Object.keys(couleurs.couleurs).every((k) => k in couleurs.unite_de) && Object.keys(couleurs.unite_de).every((k) => k in couleurs.couleurs), "couleurs et unite_de ont les mêmes clés");

// ---- 2. les membres des familles actives sont dans leur famille, à toute époque ------------------------
const lignesDe = new Map();
for (const l of index.lignes) {
  const n = nomLigne(l);
  if (!lignesDe.has(n)) lignesDe.set(n, []);
  lignesDe.get(n).push(l);
}
// lignes d'un membre de famille : l'État du même nom s'il existe, sinon les lignes de l'ensemble de ce nom
const lignesDuMembre = (nom) => lignesDe.get(nom) ?? index.lignes.filter((l) => l[4] >= 0 && index.noms[l[4]].includes("(" + nom + ")"));
// années entre deux États (négatif ou nul : ils coexistent)
const ecartTemps = (A, B) => Math.min(...A.flatMap((a) => B.map((b) => Math.max(a[1], b[1]) - Math.min(a[2], b[2]))));
const ECART_SUCCESSEUR_ANS = 5; // même valeur que dans construire_familles.py
// couleur de fond d'un membre : celle de sa première ligne (pour un ensemble sans État du même nom : celle de son premier membre)
const fondMembre = (m) => {
  const l = lignesDuMembre(m)[0];
  return C.couleurEntite(couleurs, nomLigne(l), M.groupeDeLigne(index, l), C.ensembleDeLigne(index, l)).remplissage;
};
for (const f of familles) {
  const membres = f.membres.map((m) => (m.startsWith("=") ? m.slice(1) : m));
  const entites = membres.filter((m) => lignesDe.has(m));
  verifier(entites.length > 0, `famille ${f.id} : aucun membre n'existe comme État dans l'index`);
  for (const m of entites) {
    for (const l of lignesDe.get(m)) {
      const u = C.cleUnite(couleurs, m, M.groupeDeLigne(index, l), C.ensembleDeLigne(index, l));
      if (u !== "f:" + f.id) { verifier(false, `${m} (${l[1]}–${l[2]}) devrait être dans la famille ${f.id}, il est dans ${u}`); break; }
    }
  }
  verifier(C.familleDe(couleurs, entites[0]) === couleurs.unites["f:" + f.id], `libellé de la famille ${f.id}`);

  // ---- 3. bande de teintes étroite : jamais du orange au bleu ----
  const fonds = [...new Set([...new Set(membres)].filter((m) => lignesDuMembre(m).length > 0).map(fondMembre))];
  let large = 0;
  for (const a of fonds) for (const b of fonds) large = Math.max(large, ecartTeinte(teinte(a), teinte(b)));
  verifier(large <= 30, `famille ${f.id} : teintes trop éloignées (${large.toFixed(0)}° d'écart, max 30°)`);
  verifier(fonds.every((h) => chroma(h) > 0.06), `famille ${f.id} : une couleur est trop grise pour que sa teinte compte`);

  // ---- 4. deux régimes qui se suivent (à ± 5 ans) ou qui coexistent se distinguent ----
  const tous = [...new Set(membres)].filter((m) => lignesDuMembre(m).length > 0);
  for (let i = 0; i < tous.length; i++) {
    for (let j = i + 1; j < tous.length; j++) {
      if (ecartTemps(lignesDuMembre(tous[i]), lignesDuMembre(tous[j])) > ECART_SUCCESSEUR_ANS) continue;
      const d = distance(fondMembre(tous[i]), fondMembre(tous[j]));
      verifier(d >= 0.05, `famille ${f.id} : ${tous[i]} et ${tous[j]} se suivent mais sont trop proches (distance ${d.toFixed(3)} < 0,05)`);
    }
  }
}

// ---- 5. cas concrets ----------------------------------------------------------------------------
const unitDe = (nom, an) => {
  const l = (lignesDe.get(nom) ?? []).find((x) => x[1] <= an && an <= x[2]);
  return l ? C.cleUnite(couleurs, nom, M.groupeDeLigne(index, l), C.ensembleDeLigne(index, l)) : null;
};
const fondDe = (nom, an) => {
  const l = (lignesDe.get(nom) ?? []).find((x) => x[1] <= an && an <= x[2]);
  return l ? C.couleurEntite(couleurs, nom, M.groupeDeLigne(index, l), C.ensembleDeLigne(index, l)).remplissage : null;
};
if (familles.some((f) => f.id === "france")) {
  // Martin : « le royaume des Francs, la Troisième République puis la Cinquième gardent la même base de couleur »
  for (const [nom, an] of [["Kingdom of the Franks", 600], ["Kingdom of France", 1550], ["French Third Republic", 1900], ["French Fifth Republic", 2000], ["Vichy France", 1941]]) {
    verifier(unitDe(nom, an) === "f:france", `${nom} (${an}) devrait être de la famille France, unité : ${unitDe(nom, an)}`);
  }
  verifier(fondDe("French Third Republic", 1900) !== fondDe("French Fifth Republic", 2000), "IIIe et Ve République : deux nuances différentes");
  verifier(unitDe("French Africa", 1900) === "f:france", "l'Afrique française (1900) prend la couleur de la IIIe République");
}
if (familles.some((f) => f.id === "saint-empire")) {
  const suisse = lignesDe.get("Swiss Confederation") ?? [];
  const dedans = suisse.filter((l) => C.cleUnite(couleurs, "Swiss Confederation", "", C.ensembleDeLigne(index, l)) === "f:saint-empire");
  const dehors = suisse.filter((l) => C.cleUnite(couleurs, "Swiss Confederation", "", C.ensembleDeLigne(index, l)) !== "f:saint-empire");
  verifier(dedans.length > 0 && dehors.length > 0, "Confédération suisse : la couleur du Saint-Empire doit dépendre de l'ensemble du moment");
  verifier(unitDe("Swiss Confederation", 1900) !== "f:saint-empire", "la Suisse de 1900 ne doit plus avoir la couleur du Saint-Empire");
}

// ---- 6. sources : « rien n'est pris s'il n'est pas sourcé » ----------------------------------------
const registre = readFileSync(path.resolve(ici, "..", "..", "docs", "sources", "historique_familles.md"), "utf8");
for (const f of familles) {
  const types = f.sources.map((s) => s.type ?? "");
  verifier(types.some((t) => t.startsWith("universitaire") || t.startsWith("presse universitaire")), `famille ${f.id} : aucune source universitaire`);
  verifier(types.some((t) => t.startsWith("ouvrage de référence")), `famille ${f.id} : aucun ouvrage de référence`);
  verifier(registre.includes(`## ${f.id} — `), `registre des sources : la famille ${f.id} n'y figure pas (relancer generer_doc_sources.py)`);
  const urls = new Set();
  for (const s of f.sources) {
    verifier(/^https?:\/\//.test(s.url ?? "") && !!s.constat && /^\d{4}-\d{2}-\d{2}$/.test(s.verifie ?? ""), `famille ${f.id} : source incomplète (${s.titre})`);
    verifier(!urls.has(s.url), `famille ${f.id} : lien en double (${s.url})`);
    urls.add(s.url);
    verifier(registre.includes(s.url), `registre des sources : lien absent (${s.url}) — relancer generer_doc_sources.py`);
    verifier(!/wikipedia\.org|wikidata\.org/.test(s.url), `famille ${f.id} : Wikipédia/Wikidata ne sont pas des preuves (${s.url})`);
  }
}

if (echecs > 0) {
  console.error(`\n✘ ${echecs} échec(s)`);
  process.exit(1);
}
console.log(`✔ couleurs : tout passe (${index.lignes.length} lignes, ${familles.length} familles actives, ${Object.keys(couleurs.couleurs).length} entrées de couleur)`);
