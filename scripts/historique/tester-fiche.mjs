#!/usr/bin/env node
// Teste la logique pure de la « fiche d'État » (src/historiqueFicheModel.ts) sur les VRAIES données du dépôt (public/data/historique/).
// Lancer : node scripts/historique/tester-fiche.mjs   (Node 22.18 ou plus récent, qui sait lire le TypeScript directement).
// Sortie 0 = tout passe, 1 = au moins un échec.
//
// Ce que ça garantit (demande de Martin, 2026-11-12 puis 2026-12-26 : « notre propre page » pour un État, qui relie tout) :
//  - TOUS les États de la carte (1 896 entités) ont une fiche, sans exception ni valeur absurde ;
//  - la superficie année par année est exactement la somme des morceaux dessinés cette année-là (recalculée ici autrement, année par année) ;
//  - les intervalles ne se chevauchent pas, ne couvrent que les années où quelque chose est dessiné, et deux intervalles qui se touchent diffèrent ;
//  - la couleur de la fiche est celle de la carte (même fonction, même morceau principal) ;
//  - la lignée de couleurs est exactement celle de couleurs.json, chaque membre y est une fois, l'État de la fiche est marqué ;
//  - les États du même nom (« Qi ») se retrouvent les uns les autres, et le bon est choisi selon l'année ;
//  - les sources affichées dans la fiche : toutes les lignées actives en ont, ≥ 1 universitaire et ≥ 1 ouvrage de référence, liens http(s) ;
//  - la copie publique des sources reflète familles.json (sinon elle est périmée : relancer exporter_sources_publiques.py) ;
//  - les nombres (superficie arrondie, années de l'axe) ne montrent pas plus de précision que les données n'en ont.
import { readFileSync } from "node:fs";
import path from "node:path";
import * as M from "../../src/historiqueModel.ts";
import * as C from "../../src/historiqueCouleurs.ts";
import * as F from "../../src/historiqueFicheModel.ts";
import * as X from "../../src/historiqueComparaisonModel.ts";

const racine = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..", "..", "public", "data", "historique");
const index = JSON.parse(readFileSync(path.join(racine, "index.json"), "utf8"));
const couleurs = JSON.parse(readFileSync(path.join(racine, "couleurs.json"), "utf8"));
const nomsFr = JSON.parse(readFileSync(path.join(racine, "noms_fr.json"), "utf8"));
const sources = JSON.parse(readFileSync(path.join(racine, "familles_sources.json"), "utf8"));
M.fixerEchelle(index);

let echecs = 0;
const verifier = (condition, message) => {
  if (!condition) {
    echecs++;
    if (echecs <= 40) console.error("  ✘ " + message);
  }
};

const nomsDistincts = [...new Set(index.lignes.map((l) => M.nomDeLigne(index, l)))];
const unitesComparaison = new Set(X.listerUnites(couleurs, nomsFr).map((u) => u.cle));
const metas = [...new Set(index.lignes.map((l) => l[0]))].sort((a, b) => a - b);
const lignesDeMeta = new Map();
for (const l of index.lignes) (lignesDeMeta.get(l[0]) ?? lignesDeMeta.set(l[0], []).get(l[0])).push(l);

// ---- Chaque État de la carte a une fiche cohérente --------------------------------------------------------------------------
let segmentsTotal = 0;
let anneesControlees = 0;
for (const meta of metas) {
  const lignes = lignesDeMeta.get(meta);
  const nomSource = M.nomDeLigne(index, lignes[0]);
  const debut = Math.min(...lignes.map((l) => l[1]));
  const fin = Math.max(...lignes.map((l) => l[2]));
  const e = F.construireEtat(index, nomsFr, couleurs, meta, 0);
  if (!e) {
    verifier(false, `État ${meta} (${nomSource}) : pas de fiche`);
    continue;
  }
  const id = `${nomSource} (meta ${meta})`;
  verifier(e.meta === meta && e.nomSource === nomSource, `${id} : identité`);
  verifier(e.nom === M.nomAffiche(nomsFr, nomSource, e.anneeReference) && e.nom.length > 0, `${id} : nom français`);
  verifier(e.existence.debut === debut && e.existence.fin === fin, `${id} : existence ${e.existence.debut}–${e.existence.fin} ≠ ${debut}–${fin}`);
  verifier(e.anneeReference >= debut && e.anneeReference <= fin, `${id} : année de référence dans l'existence`);
  verifier(e.segments.length >= 1, `${id} : au moins un intervalle`);
  segmentsTotal += e.segments.length;

  // Intervalles : ordonnés, sans chevauchement, dans l'existence ; deux intervalles qui se touchent diffèrent
  let precedent = null;
  for (const s of e.segments) {
    verifier(Number.isInteger(s.debut) && Number.isInteger(s.fin) && s.debut <= s.fin, `${id} : intervalle ${s.debut}–${s.fin} mal formé`);
    verifier(s.debut >= debut && s.fin <= fin, `${id} : intervalle ${s.debut}–${s.fin} hors de l'existence`);
    verifier(s.aire >= 0 && Number.isFinite(s.aire) && s.morceaux >= 1, `${id} : aire ${s.aire} / morceaux ${s.morceaux}`);
    verifier(/^#[0-9a-f]{6}$/i.test(s.couleur) && /^#[0-9a-f]{6}$/i.test(s.contour), `${id} : couleurs ${s.couleur} ${s.contour}`);
    if (precedent) {
      verifier(precedent.fin < s.debut, `${id} : intervalles ${precedent.debut}–${precedent.fin} et ${s.debut}–${s.fin} se chevauchent`);
      if (precedent.fin + 1 === s.debut) {
        verifier(precedent.aire !== s.aire || precedent.morceaux !== s.morceaux || precedent.couleur !== s.couleur || precedent.ensemble !== s.ensemble, `${id} : deux intervalles identiques à la suite en ${s.debut}`);
      }
    }
    precedent = s;
  }

  // Recalcul indépendant, année par année : ce qui est dessiné cette année-là = la somme des aires des morceaux valides cette année-là
  const annees = new Set([debut, fin]);
  for (const l of lignes) for (const a of [l[1] - 1, l[1], l[1] + 1, l[2] - 1, l[2], l[2] + 1]) if (a >= debut - 1 && a <= fin + 1) annees.add(a);
  for (const s of e.segments) for (const a of [s.debut, s.fin, Math.floor((s.debut + s.fin) / 2)]) annees.add(a);
  for (const a of annees) {
    const actives = lignes.filter((l) => l[1] <= a && a <= l[2]);
    const couvrants = e.segments.filter((s) => s.debut <= a && a <= s.fin);
    anneesControlees++;
    if (actives.length === 0) {
      verifier(couvrants.length === 0, `${id} : rien n'est dessiné en ${a} mais un intervalle le couvre`);
      continue;
    }
    verifier(couvrants.length === 1, `${id} : ${couvrants.length} intervalles couvrent ${a}`);
    const s = couvrants[0];
    if (!s) continue;
    const somme = actives.reduce((t, l) => t + l[5], 0);
    verifier(s.aire === somme, `${id} : aire ${s.aire} ≠ somme des morceaux ${somme} en ${a}`);
    verifier(s.morceaux === actives.length, `${id} : ${s.morceaux} morceaux ≠ ${actives.length} en ${a}`);
    const plus = actives.reduce((p, l) => (l[5] > p[5] ? l : p), actives[0]);
    const c = C.couleurEntite(couleurs, nomSource, M.groupeDeLigne(index, plus), C.ensembleDeLigne(index, plus));
    verifier(s.couleur === c.remplissage && s.contour === c.contour, `${id} : couleur ${s.couleur} ≠ couleur de la carte ${c.remplissage} en ${a}`);
    verifier(s.ensemble === C.ensembleDeLigne(index, plus), `${id} : ensemble ${s.ensemble} ≠ celui du plus grand morceau en ${a}`);
  }

  // Plus grande et plus petite superficie
  const aires = e.segments.map((s) => s.aire);
  verifier(e.aireMax.aire === Math.max(...aires) && e.aireMin.aire === Math.min(...aires), `${id} : aireMax / aireMin`);
  verifier(e.segments.some((s) => s.debut === e.aireMax.annee && s.aire === e.aireMax.aire), `${id} : l'année de aireMax est celle d'un intervalle`);
  verifier(e.segments.some((s) => s.debut === e.aireMin.annee && s.aire === e.aireMin.aire), `${id} : l'année de aireMin est celle d'un intervalle`);

  // Appartenances (ensembles de Cliopatria) : bien formées, sans chevauchement pour un même ensemble, jamais l'État lui-même
  const parEnsemble = new Map();
  for (const a of e.appartenances) {
    verifier(a.debut >= debut && a.fin <= fin && a.debut <= a.fin, `${id} : appartenance ${a.ensemble} ${a.debut}–${a.fin} hors existence`);
    verifier(M.nomSansParentheses(a.ensemble) !== nomSource, `${id} : appartient à un ensemble de son propre nom`);
    verifier(a.nom === M.nomAffiche(nomsFr, a.ensemble) && a.nom.length > 0, `${id} : nom de l'ensemble ${a.ensemble}`);
    (parEnsemble.get(a.ensemble) ?? parEnsemble.set(a.ensemble, []).get(a.ensemble)).push(a);
  }
  for (const [ens, liste] of parEnsemble) {
    liste.sort((x, y) => x.debut - y.debut);
    for (let i = 1; i < liste.length; i++) verifier(liste[i - 1].fin + 1 < liste[i].debut || liste[i - 1].fin < liste[i].debut - 1 || false, `${id} : périodes de ${ens} qui se touchent sans être fusionnées`);
  }
  // …et chaque année où l'État a un ensemble (autre que lui-même) est couverte par une appartenance
  for (const l of lignes) {
    for (const morceau of C.ensembleDeLigne(index, l).split(";")) {
      const ens = morceau.trim();
      if (!ens || M.nomSansParentheses(ens) === nomSource) continue;
      verifier((parEnsemble.get(ens) ?? []).some((a) => a.debut <= l[1] && l[2] <= a.fin), `${id} : ensemble ${ens} ${l[1]}–${l[2]} absent des appartenances`);
    }
  }

  // Lignée de couleurs : exactement celle de couleurs.json
  const cle = couleurs.unite_de[nomSource];
  if (cle && cle.startsWith("f:")) {
    verifier(e.lignee && e.lignee.cle === cle, `${id} : lignée ${e.lignee?.cle} ≠ ${cle}`);
    if (e.lignee) {
      const attendus = Object.entries(couleurs.unite_de).filter(([n, u]) => u === cle && !n.includes("|") && nomsDistincts.includes(n)).map(([n]) => n);
      const obtenus = e.lignee.membres.map((m) => m.nomSource);
      verifier(obtenus.length === new Set(obtenus).size, `${id} : un membre de la lignée apparaît deux fois`);
      verifier(attendus.length === obtenus.length && attendus.every((n) => obtenus.includes(n)), `${id} : membres de la lignée ${cle} (${obtenus.length}) ≠ couleurs.json (${attendus.length})`);
      verifier(e.lignee.membres.filter((m) => m.courant).map((m) => m.nomSource).join() === nomSource, `${id} : le membre « courant » est l'État de la fiche`);
      verifier(e.lignee.libelle === couleurs.unites[cle], `${id} : libellé de la lignée`);
      for (let i = 1; i < e.lignee.membres.length; i++) verifier(e.lignee.membres[i - 1].debut <= e.lignee.membres[i].debut, `${id} : membres de la lignée pas dans l'ordre d'apparition`);
      for (const m of e.lignee.membres) {
        const lm = index.lignes.filter((l) => M.nomDeLigne(index, l) === m.nomSource);
        verifier(m.debut === Math.min(...lm.map((l) => l[1])) && m.fin === Math.max(...lm.map((l) => l[2])), `${id} : période du membre ${m.nomSource}`);
        verifier(m.nom === M.nomAffiche(nomsFr, m.nomSource) && /^#[0-9a-f]{6}$/i.test(m.couleur), `${id} : nom/couleur du membre ${m.nomSource}`);
      }
      const { principaux, autres } = F.separerMembres(e.lignee.membres, sources.familles[cle]?.principaux ?? []);
      verifier(principaux.length + autres.length === e.lignee.membres.length, `${id} : séparation des membres de ${cle}`);
    }
  } else {
    verifier(e.lignee === null, `${id} : n'est dans aucune lignée mais en reçoit une`);
  }

  // Couleur : lignée, ensemble ou couleur propre — jamais deux à la fois
  const uni = couleurs.unite_de[nomSource];
  verifier(!(e.lignee && e.ensembleCouleur), `${id} : à la fois dans une lignée et dans un ensemble de couleurs`);
  verifier((e.ensembleCouleur !== null) === !!uni?.startsWith("g:"), `${id} : ensembleCouleur ${e.ensembleCouleur} pour l'unité ${uni}`);
  const cadrage = F.uniteDeCadrage(couleurs, nomSource);
  verifier(cadrage === (uni?.startsWith("e:") ? uni : "s:" + nomSource), `${id} : clé de cadrage ${cadrage}`);
  verifier(unitesComparaison.has(cadrage), `${id} : la comparaison ne connaît pas la clé de cadrage ${cadrage}`);

  // Liens de référence
  const m = index.meta[meta];
  verifier(e.wikipedia === M.lienWikipedia(m) && e.wikidata === M.lienWikidata(m), `${id} : liens Wikipédia/Wikidata`);
  if (e.wikipedia) verifier(F.lienAcceptable(e.wikipedia), `${id} : lien Wikipédia refusé`);
  if (e.wikidata) verifier(F.lienAcceptable(e.wikidata), `${id} : lien Wikidata refusé`);

  // Homonymes : réciproques, même nom, jamais soi-même
  for (const h of e.homonymes) {
    verifier(h.meta !== meta && M.nomDeLigne(index, lignesDeMeta.get(h.meta)[0]) === nomSource, `${id} : homonyme ${h.meta}`);
    const retour = F.construireEtat(index, nomsFr, couleurs, h.meta, 0);
    verifier(retour && retour.homonymes.some((x) => x.meta === meta), `${id} : l'homonyme ${h.meta} ne retrouve pas ${meta}`);
  }
}

// ---- Choisir l'État qu'on veut dire en écrivant un nom -----------------------------------------------------------------------
for (const nom of nomsDistincts) {
  const metasDuNom = [...new Set(index.lignes.filter((l) => M.nomDeLigne(index, l) === nom).map((l) => l[0]))];
  for (const meta of metasDuNom) {
    const lignes = lignesDeMeta.get(meta);
    const a = Math.min(...lignes.map((l) => l[1]));
    const choisi = F.choisirMeta(index, nom, a);
    verifier(choisi !== null && M.nomDeLigne(index, lignesDeMeta.get(choisi)[0]) === nom, `choisirMeta(${nom}, ${a}) : mauvais nom`);
    // Si exactement un État de ce nom existe cette année-là, c'est celui-là
    const existants = metasDuNom.filter((x) => lignesDeMeta.get(x).some((l) => l[1] <= a && a <= l[2]));
    if (existants.length === 1) verifier(choisi === existants[0], `choisirMeta(${nom}, ${a}) : devrait choisir ${existants[0]}, pas ${choisi}`);
  }
}
verifier(F.choisirMeta(index, "Nulle Part", 1900) === null, "choisirMeta d'un nom inconnu");
{
  const qi = nomsDistincts.includes("Qi") ? F.choisirMeta(index, "Qi", -500) : null;
  const qi2 = F.choisirMeta(index, "Qi", 479);
  verifier(qi !== null && qi2 !== null && qi !== qi2, "« Qi » : l'État de -500 n'est pas celui de 479");
  const f = F.construireEtat(index, nomsFr, couleurs, qi, -500);
  verifier(f && f.homonymes.length >= 2 && f.homonymes.some((h) => h.meta === qi2), "« Qi » : retrouve ses homonymes");
}

// ---- Faits connus (histoire, pas des valeurs de la base) ---------------------------------------------------------------------
{
  const m3 = F.choisirMeta(index, "French Third Republic", 1900);
  const e = F.construireEtat(index, nomsFr, couleurs, m3, 1900);
  verifier(e.existence.debut >= 1869 && e.existence.debut <= 1871, `Troisième République : début ${e.existence.debut}`);
  verifier(e.existence.fin >= 1939 && e.existence.fin <= 1941, `Troisième République : fin ${e.existence.fin}`);
  verifier(e.anneeReference === 1900, "année de référence 1900");
  verifier(e.lignee?.cle === "f:france", "Troisième République : lignée f:france");
  const noms = e.lignee.membres.map((x) => x.nomSource);
  const pos = (n) => noms.indexOf(n);
  verifier(pos("Kingdom of France") >= 0 && pos("Kingdom of France") < pos("French Third Republic") && pos("French Third Republic") < pos("French Fifth Republic"), "France : royaume → IIIe → Ve République, dans cet ordre");
  verifier(e.segments.some((s) => s.debut <= 1900 && 1900 <= s.fin && s.aire > 400000 && s.aire < 3000000), "Troisième République : superficie de 1900 plausible (400 000 km² à 3 millions)");
  const { principaux, autres } = F.separerMembres(e.lignee.membres, sources.familles["f:france"].principaux);
  verifier(principaux.length === sources.familles["f:france"].principaux.length, "France : tous les régimes nommés sont des États de la carte");
  verifier(autres.length > 0, "France : il y a aussi des États rangés avec elle");
  verifier(principaux.every((x, i) => i === 0 || principaux[i - 1].debut <= x.debut), "France : régimes nommés dans l'ordre d'apparition");
  const rome = F.exclusionDe(sources, "Roman Kingdom");
  verifier(rome && rome.cle === "f:rome" && rome.raison.length > 10, "Royauté romaine : écartée de la lignée de Rome, avec la raison");
  verifier(F.exclusionDe(sources, "French Third Republic") === null && F.exclusionDe(null, "Roman Kingdom") === null, "exclusionDe : cas ordinaires");
}

// ---- Sources affichées dans la fiche ------------------------------------------------------------------------------------------
{
  const actives = Object.keys(couleurs.unites).filter((k) => k.startsWith("f:"));
  verifier(sources.version === 1 && typeof sources.avertissement === "string" && sources.avertissement.includes("convention"), "familles_sources.json : version et avertissement");
  verifier(actives.length === Object.keys(sources.familles).length && actives.every((k) => sources.familles[k]), "familles_sources.json : exactement les lignées actives de couleurs.json");
  for (const [cle, f] of Object.entries(sources.familles)) {
    verifier(f.nom === couleurs.unites[cle], `${cle} : nom identique à couleurs.json`);
    verifier(f.sources.some((s) => s.type === "universitaire"), `${cle} : aucune source universitaire`);
    verifier(f.sources.some((s) => s.type === "ouvrage de référence"), `${cle} : aucun ouvrage de référence`);
    for (const s of f.sources) {
      verifier(F.lienAcceptable(s.url), `${cle} : lien refusé ${s.url}`);
      verifier(s.titre.length > 5 && s.constat.length > 20 && /^\d{4}-\d{2}-\d{2}$/.test(s.verifie), `${cle} : source incomplète ${s.titre}`);
      verifier(s.type === "universitaire" || s.type === "ouvrage de référence", `${cle} : type ${s.type}`);
    }
    for (const n of f.principaux) verifier(couleurs.unite_de[n] === cle && nomsDistincts.includes(n), `${cle} : le régime « ${n} » n'est pas un État de cette lignée sur la carte`);
    for (const x of f.exclus) verifier(nomsDistincts.includes(x.nom) && x.raison.length > 10, `${cle} : exclu « ${x.nom} » inconnu ou sans raison`);
    for (const x of f.exclus) verifier(couleurs.unite_de[x.nom] !== cle, `${cle} : « ${x.nom} » est à la fois exclu et dans la lignée`);
  }
  // La copie publique est GÉNÉRÉE depuis familles.json (une seule vérité) : elle doit en être le reflet exact. Sinon la fiche afficherait
  // des sources périmées → relancer `python3 -I scripts/historique/familles/exporter_sources_publiques.py`.
  {
    const brut = JSON.parse(readFileSync(path.join(racine, "..", "..", "..", "scripts", "historique", "familles", "familles.json"), "utf8")).familles;
    const typePublic = (t) => (t.startsWith("universitaire") || t.startsWith("presse universitaire") ? "universitaire" : "ouvrage de référence");
    const consigne = " — relancer exporter_sources_publiques.py";
    const actifs = brut.filter((f) => f.statut === "source");
    verifier(actifs.length === Object.keys(sources.familles).length, `familles_sources.json : ${Object.keys(sources.familles).length} familles, familles.json en a ${actifs.length} d'actives${consigne}`);
    for (const f of actifs) {
      const p = sources.familles["f:" + f.id];
      verifier(!!p, `familles_sources.json : famille ${f.id} absente${consigne}`);
      if (!p) continue;
      verifier(p.nom === f.nom, `${f.id} : nom périmé${consigne}`);
      verifier(JSON.stringify(p.principaux) === JSON.stringify(f.membres.map((m) => m.replace(/^=+/, ""))), `${f.id} : membres périmés${consigne}`);
      verifier(JSON.stringify(p.exclus.map((x) => [x.nom, x.raison])) === JSON.stringify((f.retires ?? []).map((r) => [r.nom, r.raison])), `${f.id} : États exclus périmés${consigne}`);
      verifier((p.note ?? "") === (f.note ?? ""), `${f.id} : note périmée${consigne}`);
      verifier(p.sources.length === f.sources.length, `${f.id} : ${p.sources.length} sources publiées, ${f.sources.length} dans familles.json${consigne}`);
      f.sources.forEach((brutS, i) => {
        const q = p.sources[i];
        const ok = q && q.titre === brutS.titre && q.url === brutS.url && q.type === typePublic(brutS.type) && q.constat === brutS.constat && q.verifie === brutS.verifie;
        verifier(ok, `${f.id} : source n° ${i + 1} (${brutS.titre}) périmée${consigne}`);
      });
      verifier(!("note_technique" in p), `${f.id} : la note technique interne ne doit pas être publiée`);
    }
  }
  for (const mauvais of ["javascript:alert(1)", "data:text/html,x", "ftp://exemple.org/x", "//exemple.org/x", "https://exemple.org/a b", "https://", ""]) {
    verifier(!F.lienAcceptable(mauvais), `lienAcceptable devrait refuser ${JSON.stringify(mauvais)}`);
  }
  for (const bon of ["https://fr.wikipedia.org/wiki/France", "http://afe.easia.columbia.edu/timelines/japan_modern_timeline.htm"]) verifier(F.lienAcceptable(bon), `lienAcceptable devrait accepter ${bon}`);
}

// ---- Nombres et axe du temps ---------------------------------------------------------------------------------------------------
{
  const attendus = new Map([[628712, 629000], [1188, 1190], [99, 99], [12345678, 12300000], [999999, 1000000], [1, 1], [0, 0], [-5, 0], [NaN, 0], [150, 150], [1234, 1230], [100000, 100000]]);
  for (const [entree, sortie] of attendus) verifier(F.arrondirAire(entree) === sortie, `arrondirAire(${entree}) = ${F.arrondirAire(entree)} ≠ ${sortie}`);
  for (const l of index.lignes) {
    const r = F.arrondirAire(l[5]);
    verifier(F.arrondirAire(r) === r, `arrondirAire pas idempotent pour ${l[5]}`);
    verifier(l[5] === 0 || Math.abs(r - l[5]) / l[5] <= 0.0051 || l[5] < 100, `arrondirAire(${l[5]}) = ${r} trop loin`);
  }
  for (const a of [1, 99, 1188, 628712, 12345678]) verifier(/^\d{1,3}(\u202f\d{3})*\u00a0km²$/.test(F.formaterAire(a)), `formaterAire(${a}) = ${JSON.stringify(F.formaterAire(a))}`);
  verifier(F.formaterAire(628712) === "629\u202f000\u00a0km²", "formaterAire(628712)");
  for (const max of [0, 1, 99, 1188, 28000, 628712, 674927, 12345678, 17000000]) {
    const e = F.echelleAires(max);
    verifier(e.ticks.length >= 2 && e.ticks.length <= 6, `echelleAires(${max}) : ${e.ticks.length} graduations`);
    verifier(e.ticks[0] === 0 && e.ticks[e.ticks.length - 1] === e.haut && e.haut >= max, `echelleAires(${max}) : de 0 à ${e.haut} (${e.ticks.join()})`);
    verifier(e.ticks.every((v, i) => i === 0 || v > e.ticks[i - 1]), `echelleAires(${max}) : graduations pas croissantes`);
    const pas = e.ticks.map((v, i) => v - (e.ticks[i - 1] ?? 0)).slice(1);
    verifier(pas.every((x) => x === pas[0]), `echelleAires(${max}) : pas irréguliers ${e.ticks.join()}`);
  }
  for (const [d, f] of [[-700, 2024], [1870, 1940], [-500, -200], [1900, 1901], [-5, 5], [1990, 1990], [-700, -690], [476, 1453]]) {
    const t = F.ticksAnnees(d, f);
    verifier(t.length <= 8, `ticksAnnees(${d}, ${f}) : ${t.length} graduations`);
    verifier(t.every((a, i) => a >= d && a <= f && a !== 0 && (i === 0 || a > t[i - 1])), `ticksAnnees(${d}, ${f}) : ${t.join()}`);
    if (f - d >= 20) verifier(t.length >= 2, `ticksAnnees(${d}, ${f}) : trop peu de graduations (${t.join()})`);
    const pas = t.slice(1).map((a, i) => a - t[i]).filter((x) => x > 0);
    verifier(pas.every((x) => x === pas[0] || t.includes(-x) || t.some((a, i) => i > 0 && t[i - 1] < 0 && a > 0)), `ticksAnnees(${d}, ${f}) : pas irréguliers ${t.join()}`);
  }
}

if (echecs > 0) {
  console.error(`\n${echecs} échec(s)`);
  process.exit(1);
}
console.log(`✔ fiche : tout passe (${metas.length} États, ${segmentsTotal} intervalles, ${anneesControlees} années recalculées, ${Object.keys(sources.familles).length} lignées sourcées)`);
