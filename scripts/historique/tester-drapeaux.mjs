// Teste les drapeaux de la carte historique (public/data/historique/drapeaux.json + images) : « la priorité est l'exactitude historique ».
// Lancer : node --experimental-strip-types scripts/historique/tester-drapeaux.mjs   (fait partie de `npm run test:historique`)
//
//  - chaque période est cohérente (début ≤ fin), recoupe l'existence de l'État sur la carte, et les périodes d'un même État ne se chevauchent pas ;
//  - chaque image existe, est un SVG, pèse < 60 Ko, a une licence libre et une page Commons ;
//  - le choix du drapeau d'une année (drapeauPourAnnee) : jamais hors période, jamais de drapeau « par défaut », le changement appartient au nouveau drapeau ;
//  - chaque drapeau retenu figure dans le registre lisible docs/sources/historique_drapeaux.md ;
//  - aucun fichier image orphelin.
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { cleDrapeau, drapeauPourAnnee } from "../../src/historiqueDrapeauModel.ts";

const ici = path.dirname(new URL(import.meta.url).pathname);
const dossier = path.resolve(ici, "..", "..", "public", "data", "historique");
const index = JSON.parse(readFileSync(path.join(dossier, "index.json"), "utf8"));
const dr = JSON.parse(readFileSync(path.join(dossier, "drapeaux.json"), "utf8"));
const registre = readFileSync(path.resolve(ici, "..", "..", "docs", "sources", "historique_drapeaux.md"), "utf8");

let echecs = 0;
const verifier = (ok, msg) => {
  if (!ok) {
    echecs++;
    if (echecs <= 40) console.error("✘ " + msg);
  }
};

const existence = new Map(); // identifiant Wikidata -> [première, dernière année sur la carte]
const noms = new Map();
for (const l of index.lignes) {
  const q = cleDrapeau(index.meta[l[0]][2], index.noms[index.meta[l[0]][0]]);
  const e = existence.get(q) ?? [Infinity, -Infinity];
  existence.set(q, [Math.min(e[0], l[1]), Math.max(e[1], l[2])]);
  noms.set(q, index.noms[index.meta[l[0]][0]]);
}
const LICENCE_LIBRE = /^(libre \(hébergé sur Wikimedia Commons|public domain|pd\b|pd-|cc0|cc[- ]zero|cc[- ]by(-sa)?\b|attribution)/i;
let periodes = 0;
const fichiersUtiles = new Set();
for (const [q, liste] of Object.entries(dr.parQid)) {
  const nom = noms.get(q) ?? q;
  verifier(existence.has(q), `${q} : identifiant absent de la carte`);
  const tri = [...liste].sort((a, b) => a[0] - b[0]);
  tri.forEach((p, i) => {
    periodes++;
    const [debut, fin, fichier, licence, page, titre] = p;
    if (fichier) fichiersUtiles.add(fichier);
    verifier(Number.isInteger(debut) && (fin === null || (Number.isInteger(fin) && debut <= fin)), `${nom} : période incohérente ${debut}–${fin}`);
    const e = existence.get(q);
    if (e) verifier(debut <= e[1] && (fin === null || fin >= e[0]), `${nom} : période ${debut}–${fin} hors de l'existence sur la carte (${e[0]}–${e[1]})`);
    const f = path.join(dossier, "drapeaux", fichier);
    if (fichier) verifier(existsSync(f), `${nom} : image absente ${fichier}`);
    if (fichier && existsSync(f)) {
      const texteSvg = readFileSync(f, "utf8");
      const vraiSvg = /^\s*(<\?xml[^>]*\?>\s*)?(<!--[\s\S]*?-->\s*)*(<!DOCTYPE svg[\s\S]*?>\s*)?(<!--[\s\S]*?-->\s*)*<svg[\s>]/.test(texteSvg) && /<\/svg>\s*$/.test(texteSvg) && !/Wikimedia Error|<html/i.test(texteSvg.slice(0, 1500));
      verifier(fichier.endsWith(".svg") && vraiSvg, `${nom} : ${fichier} n'est pas un vrai fichier SVG (page d'erreur ou fichier tronqué ?)`);
      verifier(statSync(f).size <= 60_000, `${nom} : ${fichier} trop lourd`);
    }
    verifier(LICENCE_LIBRE.test(licence), `${nom} : licence non libre « ${licence} »`);
    // Dessin du projet (« Reconstitution … ») : la page est la source documentaire, pas une page Commons.
    verifier((/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/.test(page) || (/^Reconstitution_.*\.svg$/.test(fichier) && /^https:\/\/crwflags\.com\//.test(page))) && titre.length > 3, `${nom} : page de source ou titre manquant`);
    if (i > 0) {
      const prec = tri[i - 1];
      const finPrec = prec[1] ?? Infinity;
      verifier(debut >= finPrec - 1, `${nom} : les drapeaux ${prec[0]}–${prec[1]} et ${debut}–${fin} se chevauchent`);
    }
    verifier(registre.includes(`[${titre.replace(/\|/g, "\\|")}](${page})`), `${nom} : « ${titre} » absent du registre docs/sources/historique_drapeaux.md — relancer generer_doc_drapeaux.py`);
  });
}
// Le choix d'un drapeau pour une année
for (const [q, liste] of Object.entries(dr.parQid)) {
  const nom = noms.get(q) ?? q;
  const tri = [...liste].sort((a, b) => a[0] - b[0]);
  const premier = tri[0];
  verifier(drapeauPourAnnee(dr, q, premier[0] - 1) === null, `${nom} : un drapeau est montré l'année d'avant le premier (${premier[0] - 1})`);
  for (const p of tri) {
    const milieu = p[1] === null ? p[0] : Math.floor((p[0] + p[1]) / 2);
    const choisi = drapeauPourAnnee(dr, q, milieu);
    verifier(choisi !== null && choisi[0] <= milieu && (choisi[1] === null || milieu <= choisi[1]), `${nom} : drapeau hors période en ${milieu}`);
    const debutChoisi = drapeauPourAnnee(dr, q, p[0]);
    verifier(debutChoisi !== null && debutChoisi[0] === p[0], `${nom} : l'année ${p[0]} (début d'un drapeau) doit appartenir à ce drapeau`);
  }
  const dernier = tri[tri.length - 1];
  if (dernier[1] !== null) verifier(drapeauPourAnnee(dr, q, dernier[1] + 1) === null || tri.some((p) => p[0] === dernier[1] + 1), `${nom} : un drapeau est montré après le dernier (${dernier[1] + 1})`);
}
verifier(drapeauPourAnnee(null, "Q1", 1900) === null && drapeauPourAnnee(dr, "Q0000", 1900) === null, "sans données ou sans identifiant : aucun drapeau");
// images orphelines
const dossierImages = path.join(dossier, "drapeaux");
if (existsSync(dossierImages)) for (const f of readdirSync(dossierImages)) verifier(fichiersUtiles.has(f), `image orpheline : ${f}`);
verifier(periodes > 0, "aucun drapeau dans drapeaux.json");

if (echecs > 0) {
  console.error(`\n✘ ${echecs} échec(s)`);
  process.exit(1);
}
console.log(`✔ drapeaux : tout passe (${Object.keys(dr.parQid).length} États, ${periodes} périodes, ${fichiersUtiles.size} images)`);
