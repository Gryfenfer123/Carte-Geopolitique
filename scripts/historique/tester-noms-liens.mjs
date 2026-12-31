#!/usr/bin/env node
// Teste les LIENS Wikipédia/Wikidata et les NOMS FRANÇAIS de la carte historique, avec la vraie logique du site
// (src/historiqueModel.ts) sur les vraies données du dépôt. Lancer : node scripts/historique/tester-noms-liens.mjs
// (Node 22.18 ou plus récent). Sortie 0 = tout passe, 1 = au moins un échec.
//
// POURQUOI (Martin, 2026-12-26 : « commence par régler les erreurs, fais plusieurs vérifications ») : Cliopatria rattache
// parfois à un État le lien d'un AUTRE sujet (identifiant Wikidata d'une dynastie homonyme, page d'une guerre, d'une ville…),
// et le nom français tiré de Wikidata en hérite (la fiche de la Yougoslavie de 1919 affichait « république fédérative
// socialiste de Yougoslavie »). Les corrections sont dans corrections_liens.json et corrections_noms_fr.json ; ce test garantit :
//  - les liens et noms retirés/corrigés ne reviennent pas (index.json ou noms_fr.json régénérés sans réappliquer les corrections) ;
//  - un lien vide ne fabrique AUCUN lien à l'écran, et un lien rempli est bien formé (pas d'espace parasite, identifiant Qnnn) ;
//  - un même identifiant Wikidata n'est pas donné à des États différents sans examen (liste « partages_qid_revus ») ;
//  - un lien dont les dates Wikidata ne recoupent pas la période de la carte (±60 ans) n'est pas gardé sans examen ;
//  - un même nom français n'est pas porté par des États différents sans examen (liste « partages_revus ») ;
//  - le registre lisible docs/sources/historique_liens_retires.md (généré) contient la raison de chaque retrait et de chaque correction.
// Quand un cas NOUVEAU apparaît, le test l'affiche en détail : il faut l'examiner (retrait dans corrections_liens.json /
// corrections_noms_fr.json, ou ajout à la liste des cas examinés avec la raison), pas faire taire le test.
import { readFileSync } from "node:fs";
import path from "node:path";
import * as M from "../../src/historiqueModel.ts";

const ici = path.dirname(new URL(import.meta.url).pathname);
const donnees = path.resolve(ici, "..", "..", "public", "data", "historique");
const lire = (p) => JSON.parse(readFileSync(p, "utf8"));
const index = lire(path.join(donnees, "index.json"));
const nomsFr = lire(path.join(donnees, "noms_fr.json"));
const corrLiens = lire(path.join(ici, "corrections_liens.json"));
const corrNoms = lire(path.join(ici, "corrections_noms_fr.json"));
const datesWikidata = lire(path.join(ici, "wikidata_dates_brut.json"));

let echecs = 0;
const verifier = (condition, message) => {
  if (!condition) {
    echecs++;
    if (echecs <= 60) console.error("  ✘ " + message);
  }
};

const noms = index.noms;
const meta = index.meta;
const nomDe = (m) => noms[m[0]];

// Période de chaque État sur la carte (toutes ses lignes)
const periode = new Map();
for (const l of index.lignes) {
  const n = nomDe(meta[l[0]]);
  const p = periode.get(n);
  periode.set(n, p ? [Math.min(p[0], l[1]), Math.max(p[1], l[2])] : [l[1], l[2]]);
}

// ---- 1. Les retraits de liens tiennent ------------------------------------------------------------
verifier(Array.isArray(corrLiens.retraits) && corrLiens.retraits.length > 0, "corrections_liens.json : liste « retraits » absente ou vide");
for (const r of corrLiens.retraits) {
  verifier(!!r.raison && !!r.cas && r.retirer?.length > 0, `retrait « ${r.nom} » : raison, cas ou champs manquants`);
  const lignesDeLEtat = meta.filter((m) => nomDe(m) === r.nom);
  verifier(lignesDeLEtat.length > 0, `retrait « ${r.nom} » : cet État n'existe plus dans l'index (liste périmée)`);
  for (const m of lignesDeLEtat) {
    if (r.retirer.includes("wikidata") && r.wikidata) {
      verifier(m[2] !== r.wikidata, `« ${r.nom} » : l'identifiant retiré ${r.wikidata} est revenu — relancer scripts/historique/appliquer_corrections_liens.py`);
    }
    if (r.retirer.includes("wikipedia") && r.wikipedia) {
      verifier(m[1].trim() !== r.wikipedia.trim(), `« ${r.nom} » : le titre Wikipédia retiré « ${r.wikipedia} » est revenu — relancer appliquer_corrections_liens.py`);
    }
  }
}

// ---- 2. Un lien vide ne fait pas de lien ; un lien rempli est propre ----------------------------------
let avecWp = 0;
let avecQid = 0;
for (const m of meta) {
  const nom = nomDe(m);
  verifier(m[1] === m[1].trim(), `« ${nom} » : titre Wikipédia avec espace parasite (« ${m[1]} ») — relancer appliquer_corrections_liens.py`);
  verifier(m[2] === "" || /^Q\d+$/.test(m[2]), `« ${nom} » : identifiant Wikidata mal formé (« ${m[2]} »)`);
  const wp = M.lienWikipedia(m);
  const wd = M.lienWikidata(m);
  verifier((m[1] === "") === (wp === null), `« ${nom} » : lien Wikipédia incohérent avec le titre « ${m[1]} »`);
  verifier((m[2] === "") === (wd === null), `« ${nom} » : lien Wikidata incohérent avec l'identifiant « ${m[2]} »`);
  if (wp) {
    avecWp++;
    verifier(/^https:\/\/en\.wikipedia\.org\/wiki\/[^\s]+$/.test(wp) && !wp.endsWith("_"), `« ${nom} » : lien Wikipédia mal formé (${wp})`);
  }
  if (wd) avecQid++;
}

// ---- 3. Un identifiant Wikidata partagé par des États différents doit avoir été examiné -----------------
const parQid = new Map();
for (const m of meta) {
  if (!m[2]) continue;
  if (!parQid.has(m[2])) parQid.set(m[2], new Set());
  parQid.get(m[2]).add(nomDe(m));
}
const revusQid = corrLiens.partages_qid_revus ?? {};
let partagesTrouves = 0;
for (const [q, ensemble] of parQid) {
  if (ensemble.size < 2) continue;
  partagesTrouves++;
  const liste = [...ensemble].sort();
  const revu = revusQid[q];
  verifier(Array.isArray(revu) && JSON.stringify(revu) === JSON.stringify(liste),
    `identifiant ${q} donné à plusieurs États : ${liste.map((n) => `« ${n} » [${periode.get(n)?.join("→")}]`).join(" ; ")} — à examiner (même État ? alors l'ajouter à partages_qid_revus ; sinon le retirer dans corrections_liens.json)`);
}

// ---- 4. Dates Wikidata incompatibles avec la période de la carte -------------------------------------
function plageWikidata(q) {
  const d = datesWikidata[q];
  if (!d) return null;
  const valeurs = (props) => props.flatMap((p) => (d[p] ?? []).map((v) => v[0]));
  const naissances = valeurs(["P571", "P580"]);
  const fins = valeurs(["P576", "P582"]);
  if (naissances.length === 0 && fins.length === 0) return null;
  return [naissances.length ? Math.min(...naissances) : -1e6, fins.length ? Math.max(...fins) : 1e6];
}
const revusEcarts = corrLiens.ecarts_dates_revus ?? {};
const categories = corrLiens.avis_categories ?? {};
const vusEcarts = new Set();
for (const m of meta) {
  const nom = nomDe(m);
  const q = m[2];
  if (!q || !periode.has(nom)) continue;
  const w = plageWikidata(q);
  if (!w) continue;
  const p = periode.get(nom);
  const recouvre = p[0] - 60 <= w[1] && w[0] - 60 <= p[1];
  const cle = `${nom}|${q}`;
  if (recouvre || vusEcarts.has(cle)) continue;
  vusEcarts.add(cle);
  verifier(categories[revusEcarts[cle]] !== undefined,
    `« ${nom} » [${p.join("→")}] : l'identifiant ${q} est daté ${w.join("→")} par Wikidata, sans recouvrement avec la carte — à examiner (le retirer dans corrections_liens.json, ou l'ajouter à ecarts_dates_revus avec une catégorie)`);
}

// ---- 5. Les noms français corrigés le restent ---------------------------------------------------------
for (const c of corrNoms.corrections) {
  const actuel = nomsFr.fr[c.nom] ?? null;
  verifier(actuel === (c.apres ?? null), `« ${c.nom} » : libellé français ${JSON.stringify(actuel)} au lieu de ${JSON.stringify(c.apres ?? null)} — relancer scripts/historique/appliquer_corrections_noms.py`);
  verifier(!!c.raison, `correction de nom « ${c.nom} » sans raison`);
  verifier(c.apres === null || nomsFr.traduits.includes(c.nom), `« ${c.nom} » : une traduction proposée doit figurer dans « traduits » (à confirmer)`);
  verifier(c.apres !== null || !nomsFr.traduits.includes(c.nom), `« ${c.nom} » : un libellé retiré ne doit plus figurer dans « traduits »`);
}
// Chaque traduction annoncée « à confirmer » a bien un libellé, et inversement le nom affiché vient bien du bon fichier
for (const n of nomsFr.traduits) verifier(typeof nomsFr.fr[n] === "string", `« ${n} » figure dans « traduits » sans libellé`);
verifier(M.nomAffiche(nomsFr, "Yugoslavia") === "Yougoslavie", "le royaume de Yougoslavie (1919) doit s'appeler « Yougoslavie », pas « république fédérative socialiste »");
verifier(M.nomAffiche(nomsFr, "Great Yuan") === "Great Yuan", "« Great Yuan » (Ferghana) ne doit pas prendre le nom de la dynastie Yuan de Chine");

// ---- 6. Un même nom français porté par des États différents doit avoir été examiné ---------------------
const parLibelle = new Map();
for (const n of new Set(meta.map(nomDe))) {
  const f = nomsFr.fr[n];
  if (!f) continue;
  const cle = f.toLowerCase();
  if (!parLibelle.has(cle)) parLibelle.set(cle, []);
  parLibelle.get(cle).push(n);
}
const revusLibelles = corrNoms.partages_revus ?? {};
let libellesPartages = 0;
for (const [libelle, liste] of parLibelle) {
  if (liste.length < 2) continue;
  libellesPartages++;
  const triee = [...liste].sort();
  const revu = revusLibelles[libelle];
  verifier(Array.isArray(revu) && JSON.stringify(revu) === JSON.stringify(triee),
    `libellé français « ${libelle} » porté par plusieurs États : ${triee.map((n) => `« ${n} » [${periode.get(n)?.join("→")}]`).join(" ; ")} — à examiner (même État à deux phases ? l'ajouter à partages_revus ; sinon corriger le nom dans corrections_noms_fr.json)`);
}

// ---- 6 bis. Noms qui changent avec l'année -------------------------------------------------------------------------
verifier(M.nomAffiche(nomsFr, "Kingdom of Great Britain", 1800) === "Grande-Bretagne", "en 1800 : « Grande-Bretagne »");
verifier(M.nomAffiche(nomsFr, "Kingdom of Great Britain", 1801) === "Royaume-Uni", "à partir de 1801 : « Royaume-Uni »");
verifier(M.nomAffiche(nomsFr, "Estado Novo", 1930) === "Portugal", "avant 1933 : « Portugal »");
verifier(M.nomAffiche(nomsFr, "Estado Novo", 1950) === "Portugal (Estado Novo)", "1933-1974 : « Portugal (Estado Novo) »");
verifier(M.nomAffiche(nomsFr, "Netherlands Antilles", 2024) === "Îles néerlandaises des Caraïbes", "après 2010, plus d'« Antilles néerlandaises »");

// ---- 7. Le registre lisible des retraits (généré) est à jour : « rien n'est pris s'il n'est pas sourcé » -----------
const registre = readFileSync(path.resolve(ici, "..", "..", "docs", "sources", "historique_liens_retires.md"), "utf8");
for (const r of corrLiens.retraits) {
  verifier(registre.includes(r.raison), `registre docs/sources/historique_liens_retires.md : la raison du retrait « ${r.nom} » manque — relancer scripts/historique/generer_doc_liens_retires.py`);
}
for (const c of corrNoms.corrections) {
  verifier(registre.includes(c.raison), `registre docs/sources/historique_liens_retires.md : la raison de la correction de nom « ${c.nom} » manque — relancer generer_doc_liens_retires.py`);
}

if (echecs > 0) {
  console.error(`\n✘ ${echecs} échec(s)`);
  process.exit(1);
}
console.log(`✔ noms et liens : tout passe (${meta.length} lignes de métadonnées, ${avecWp} liens Wikipédia, ${avecQid} liens Wikidata, ` +
  `${corrLiens.retraits.length} retraits tenus, ${partagesTrouves} identifiants partagés examinés, ${vusEcarts.size} écarts de dates examinés, ` +
  `${corrNoms.corrections.length} noms corrigés, ${libellesPartages} libellés partagés examinés)`);
