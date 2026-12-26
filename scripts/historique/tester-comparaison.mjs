#!/usr/bin/env node
// Teste la logique pure de l'outil de comparaison de deux cartes (src/historiqueComparaisonModel.ts) et la description d'un
// territoire (src/historiqueInfos.ts) sur les VRAIES données du dépôt (public/data/historique/).
// Lancer : node scripts/historique/tester-comparaison.mjs   (Node 22.18 ou plus récent, qui sait lire le TypeScript directement).
// Sortie 0 = tout passe, 1 = au moins un échec.
//
// Ce que ça garantit (demande de Martin, 2026-12-26 : « comparer des pays — un même pays aussi —, des régions géographiques ») :
//  - les cadres de région sont bien formés et placés au bon endroit du monde ;
//  - « même échelle réelle » = mêmes kilomètres par pixel, quelle que soit la latitude, et chaque zone demandée tient dans sa carte ;
//  - on retrouve un « pays » (famille, ensemble ou État) par son nom français OU d'origine, sans accents ni majuscules ;
//  - chaque territoire de la carte appartient à exactement une unité de couleur, et le cadrage d'une unité tombe sur son vrai territoire ;
//  - les étiquettes ne se chevauchent jamais et tiennent dans leur territoire ;
//  - la fiche d'un territoire cliqué ne dit que ce que les données disent.
import { readFileSync } from "node:fs";
import path from "node:path";
import * as M from "../../src/historiqueModel.ts";
import * as X from "../../src/historiqueComparaisonModel.ts";
import * as I from "../../src/historiqueInfos.ts";

const racine = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..", "..", "public", "data", "historique");
const index = JSON.parse(readFileSync(path.join(racine, "index.json"), "utf8"));
const couleurs = JSON.parse(readFileSync(path.join(racine, "couleurs.json"), "utf8"));
const nomsFr = JSON.parse(readFileSync(path.join(racine, "noms_fr.json"), "utf8"));
M.fixerEchelle(index);
const morceaux = index.morceaux.map((_, i) => JSON.parse(readFileSync(path.join(racine, `geo_${String(i).padStart(3, "0")}.json`), "utf8")));
const trace = (id) => {
  const m = M.morceauDeTrace(index, id);
  return morceaux[m][id - index.morceaux[m][0]];
};

let echecs = 0;
const verifier = (condition, message) => {
  if (!condition) {
    echecs++;
    if (echecs <= 40) console.error("  ✘ " + message);
  }
};
const proche = (a, b, tolerance = 1e-9) => Math.abs(a - b) <= tolerance;
const contient = (boite, [lat, lng]) => boite[0][0] <= lat && lat <= boite[1][0] && boite[0][1] <= lng && lng <= boite[1][1];

// ---- Zoom d'ajustement d'une boîte (sans arrondi) --------------------------------------------------------------------------
{
  // Le monde entier en longitude (360°) tient dans 512 px au zoom 1 ; un carré de 1° à l'équateur dans 256 px au zoom ≈ 8,49 (360/256 = 1,40625 → log2)
  verifier(proche(X.zoomPourBoite([[-1, -180], [1, 180]], 512, 4000), 1, 1e-9), "zoomPourBoite : le monde en longitude dans 512 px = zoom 1");
  verifier(proche(X.zoomPourBoite([[-0.5, -0.5], [0.5, 0.5]], 256, 256), Math.log2(360), 1e-3), "zoomPourBoite : 1° dans 256 px = zoom log2(360)");
  // Plus la marge est grande, plus le zoom est petit ; une boîte deux fois plus grande se zoome un niveau de moins
  verifier(X.zoomPourBoite([[40, 0], [50, 10]], 800, 600, 48) < X.zoomPourBoite([[40, 0], [50, 10]], 800, 600, 0), "zoomPourBoite : la marge réduit le zoom");
  verifier(proche(X.zoomPourBoite([[0, 0], [1, 1]], 800, 800) - X.zoomPourBoite([[0, 0], [2, 2]], 800, 800), 1, 0.001), "zoomPourBoite : une boîte deux fois plus large = un niveau de moins");
  // La dimension la plus contraignante décide : très large et peu haute → c'est la largeur ; très haute → la hauteur
  const large = X.zoomPourBoite([[0, 0], [1, 40]], 800, 800);
  verifier(proche(large, Math.log2(800 / (256 * (40 / 360))), 1e-9), "zoomPourBoite : boîte large → décidé par la largeur");
  const haute = X.zoomPourBoite([[0, 0], [40, 1]], 800, 800);
  verifier(haute < Math.log2(800 / (256 * (1 / 360))) - 1, "zoomPourBoite : boîte haute → décidé par la hauteur (donc plus petit)");
  // Résultats finis même pour des boîtes dégénérées ou près des pôles
  for (const b of [[[10, 10], [10, 10]], [[-90, -180], [90, 180]], [[84, 0], [89, 5]]]) verifier(Number.isFinite(X.zoomPourBoite(b, 700, 500, 48)), `zoomPourBoite fini pour ${JSON.stringify(b)}`);
}

// ---- Zones préréglées ----------------------------------------------------------------------------------------------------
verifier(X.ZONES.length >= 15, "au moins 15 cadres de région");
verifier(new Set(X.ZONES.map((z) => z.id)).size === X.ZONES.length, "identifiants de zones tous différents");
verifier(new Set(X.ZONES.map((z) => z.nom)).size === X.ZONES.length, "noms de zones tous différents");
for (const z of X.ZONES) {
  const [[s, o], [n, e]] = z.bornes;
  verifier(s < n && o < e, `zone ${z.id} : sud < nord et ouest < est`);
  verifier(s >= -85 && n <= 85 && o >= -180 && e <= 180, `zone ${z.id} : dans les limites de la carte`);
  verifier(X.zoneParId(z.id) === z, `zoneParId(${z.id})`);
}
verifier(X.zoneParId("nulle-part") === undefined, "zoneParId d'un identifiant inconnu");
// Chaque cadre contient des villes qui s'y trouvent vraiment (protège d'une latitude et d'une longitude inversées)
const villes = {
  monde: [[48.86, 2.35], [-33.87, 151.21], [35.68, 139.69], [-34.6, -58.38]],
  europe: [[48.86, 2.35], [41.9, 12.5], [59.33, 18.07], [52.52, 13.4]],
  "europe-ouest": [[48.86, 2.35], [40.42, -3.7]],
  "europe-est": [[52.23, 21.01], [55.75, 37.62]],
  "iles-britanniques": [[51.51, -0.13], [53.35, -6.26]],
  mediterranee: [[41.9, 12.5], [30.04, 31.24], [41.01, 28.98], [33.89, 35.5]],
  "moyen-orient": [[33.31, 44.37], [35.69, 51.39], [31.77, 35.21]],
  afrique: [[30.04, 31.24], [-33.92, 18.42], [6.52, 3.38], [-1.29, 36.82]],
  "afrique-nord": [[30.04, 31.24], [36.75, 3.06], [33.57, -7.59]],
  "afrique-sub": [[-33.92, 18.42], [-1.29, 36.82], [6.52, 3.38]],
  asie: [[28.61, 77.21], [39.9, 116.4], [13.75, 100.5]],
  "asie-centrale": [[39.65, 66.96], [41.3, 69.24]],
  "asie-sud": [[28.61, 77.21], [24.86, 67.0]],
  "asie-est": [[39.9, 116.4], [35.68, 139.69], [37.57, 126.98]],
  "asie-sud-est": [[13.75, 100.5], [-6.2, 106.85], [21.03, 105.85]],
  ameriques: [[19.43, -99.13], [-15.79, -47.93], [38.9, -77.04]],
  "amerique-nord": [[19.43, -99.13], [38.9, -77.04], [45.42, -75.7]],
  "amerique-centrale": [[19.43, -99.13], [18.47, -69.9], [9.93, -84.08]],
  "amerique-sud": [[-15.79, -47.93], [-34.6, -58.38], [4.71, -74.07]],
  oceanie: [[-33.87, 151.21], [-41.29, 174.78]],
};
for (const [id, liste] of Object.entries(villes)) {
  const z = X.zoneParId(id);
  verifier(!!z, `zone ${id} existe`);
  if (z) for (const v of liste) verifier(contient(z.bornes, v), `zone ${id} doit contenir ${v.join(", ")}`);
}
verifier(!contient(X.zoneParId("europe").bornes, [-33.92, 18.42]), "l'Europe ne contient pas Le Cap");

// ---- Boîtes --------------------------------------------------------------------------------------------------------------
const b1 = [[10, 20], [30, 40]];
const b2 = [[-5, 35], [15, 60]];
verifier(JSON.stringify(X.boiteUnion([b1, b2])) === JSON.stringify([[-5, 20], [30, 60]]), "boiteUnion de deux boîtes");
verifier(X.boiteUnion([]) === null, "boiteUnion de rien");
verifier(JSON.stringify(X.boiteUnion([b1])) === JSON.stringify(b1), "boiteUnion d'une seule boîte");
const e1 = X.elargirBoite(b1, 0.1);
verifier(proche(e1[0][0], 8) && proche(e1[1][0], 32) && proche(e1[0][1], 18) && proche(e1[1][1], 42), "elargirBoite : 10 % de chaque côté");
const ePoint = X.elargirBoite([[48, 2], [48, 2]], 0.1);
verifier(proche(ePoint[0][0], 47.5) && proche(ePoint[1][0], 48.5) && proche(ePoint[0][1], 1.5) && proche(ePoint[1][1], 2.5), "elargirBoite : un point reçoit une marge d'un demi-degré");
const eBord = X.elargirBoite([[80, 170], [84, 179.9]], 0.5);
verifier(eBord[1][0] <= 85 && eBord[1][1] <= 180 && eBord[0][0] >= -85, "elargirBoite ne dépasse pas les limites de la carte");
verifier(JSON.stringify(X.bornerBoite([[-90, -200], [90, 200]])) === JSON.stringify([[-85, -180], [85, 180]]), "bornerBoite");
verifier(JSON.stringify(X.bornerBoite(b1)) === JSON.stringify(b1), "bornerBoite laisse intacte une boîte valide");
verifier(JSON.stringify(X.centreBoite(b1)) === JSON.stringify([20, 30]), "centreBoite");
verifier(X.boiteTresEtendue([[0, 0], [10, 101]]) && X.boiteTresEtendue([[0, 0], [56, 10]]) && !X.boiteTresEtendue([[0, 0], [55, 100]]), "boiteTresEtendue : plus de 100° de long ou plus de 55° de haut");

// ---- Échelle réelle ------------------------------------------------------------------------------------------------------
// Distance réelle couverte par un pixel de la carte Mercator (tuiles de 256 px) : 156543,03392 · cos(latitude) / 2^zoom mètres.
const metresParPixel = (zoom, lat) => (156543.03392 * Math.cos((lat * Math.PI) / 180)) / 2 ** zoom;
verifier(proche(X.zoomEquateur(5, 0), 5), "zoomEquateur à l'équateur = le zoom");
verifier(proche(X.zoomEquateur(5, 60), 6), "zoomEquateur à 60° : cos = 1/2, donc +1");
verifier(proche(X.zoomLocal(6, 60), 5), "zoomLocal à 60°");
for (const lat of [0, 12.5, 35, 48.86, 59.33, -34.6, 70, -70]) {
  for (const zoom of [2, 3.7, 6, 8.25]) {
    verifier(proche(X.zoomLocal(X.zoomEquateur(zoom, lat), lat), zoom), `zoomLocal ∘ zoomEquateur = identité (${zoom}, ${lat}°)`);
  }
}
// Deux cartes à la même échelle réelle couvrent la même distance par pixel
{
  const cotes = [{ zoom: 6.3, latitude: 58.8 }, { zoom: 6.7, latitude: 44.9 }];
  const zooms = X.zoomsMemeEchelle(cotes);
  verifier(zooms.length === 2, "zoomsMemeEchelle rend un zoom par carte");
  verifier(proche(metresParPixel(zooms[0], cotes[0].latitude), metresParPixel(zooms[1], cotes[1].latitude), 1e-6), "même échelle : même nombre de mètres par pixel");
  verifier(zooms[0] <= cotes[0].zoom + 1e-9 && zooms[1] <= cotes[1].zoom + 1e-9, "chaque zone demandée tient dans sa carte (zoom jamais plus fort que le zoom d'ajustement)");
  verifier(proche(zooms[0], cotes[0].zoom) || proche(zooms[1], cotes[1].zoom), "l'une des deux cartes garde exactement son zoom d'ajustement (l'échelle la plus large l'emporte)");
  verifier(proche(X.zoomEquateurCommun(cotes), Math.min(X.zoomEquateur(6.3, 58.8), X.zoomEquateur(6.7, 44.9))), "zoomEquateurCommun = le plus petit zoom ramené à l'équateur");
}
verifier(X.zoomsMemeEchelle([]).length === 0, "zoomsMemeEchelle de rien");
{
  const seul = X.zoomsMemeEchelle([{ zoom: 4.2, latitude: 50 }]);
  verifier(seul.length === 1 && proche(seul[0], 4.2), "une seule carte garde son zoom");
}
// Une latitude extrême ne fait pas exploser le calcul
verifier(Number.isFinite(X.zoomEquateur(3, 89.9)) && Number.isFinite(X.zoomLocal(3, -89.9)), "latitudes extrêmes bornées");

// ---- Dates ---------------------------------------------------------------------------------------------------------------
verifier(X.anneeParDefautDeB(1500) === 1600, "B par défaut : A + 100 (1500 → 1600)");
verifier(X.anneeParDefautDeB(1924) === 2024, "B par défaut : jusqu'à la dernière année (1924 → 2024)");
verifier(X.anneeParDefautDeB(1925) === 1825, "B par défaut : A − 100 quand A + 100 dépasse la fin (1925 → 1825)");
verifier(X.anneeParDefautDeB(1950) === 1850, "B par défaut (1950 → 1850)");
verifier(X.anneeParDefautDeB(2024) === 1924, "B par défaut (2024 → 1924)");
verifier(X.anneeParDefautDeB(M.ANNEE_MIN) === M.ANNEE_MIN + 100, "B par défaut à la première année");
verifier(X.anneeParDefautDeB(99999) === 1924, "B par défaut : année absurde ramenée dans les bornes");

// ---- Recherche d'un « pays » ----------------------------------------------------------------------------------------------
verifier(X.normaliser("Œuvres d'été — Æthelred") === "oeuvres d ete aethelred", "normaliser : œ, æ, accents, ponctuation");
verifier(X.normaliser("  Côte d'Ivoire ") === "cote d ivoire", "normaliser : espaces et apostrophe");
verifier(X.genreDeCle("f:france") === "famille" && X.genreDeCle("g:Holy Roman Empire") === "ensemble" && X.genreDeCle("e:Kingdom of Prussia") === "etat", "genreDeCle");

const unites = X.listerUnites(couleurs, nomsFr);
const etatsDeLignees = Object.entries(couleurs.unite_de).filter(([nom, unite]) => (unite.startsWith("f:") || unite.startsWith("g:")) && !nom.includes("|")).map(([nom]) => nom);
verifier(unites.length === Object.keys(couleurs.unites).length + etatsDeLignees.length, "listerUnites : une entrée par unité de couleurs.json + une par État rangé dans une lignée ou un ensemble");
verifier(etatsDeLignees.length > 400, `il y a bien des États rangés dans des lignées ou des ensembles (${etatsDeLignees.length})`);
for (const nom of etatsDeLignees) verifier(unites.some((u) => u.cle === "s:" + nom && (u.lignee || u.ensemble)), `l'État ${nom} est cherchable avec sa lignée ou son ensemble`);
verifier(new Set(unites.map((u) => u.cle)).size === unites.length, "clés d'unités toutes différentes");
verifier(X.listerUnites(null, nomsFr).length === 0, "listerUnites sans données");
for (const u of unites) {
  verifier(u.libelle.length > 0, `unité ${u.cle} : libellé non vide`);
  verifier(u.recherche.length > 0, `unité ${u.cle} : texte de recherche non vide`);
  if (u.genre === "famille") verifier(u.secondaire.length > 0, `famille ${u.cle} : noms de ses États pour la recherche de second rang`);
}
verifier(X.detailUnite({ genre: "famille", libelle: "France", source: "France" }, "462 – 2024") === "lignée d'États · 462 – 2024", "detailUnite d'une lignée");
verifier(X.detailUnite({ genre: "etat", lignee: "France", libelle: "Troisième République", source: "French Third Republic" }, "1873 – 1940") === "État de la lignée « France » · 1873 – 1940 · French Third Republic", "detailUnite d'un État de lignée : période et nom d'origine");
verifier(X.detailUnite({ genre: "etat", libelle: "Osroène", source: "Osroène" }, null) === "État", "detailUnite d'un État sans période ni nom différent");
verifier(X.detailUnite({ genre: "etat", ensemble: "Royaumes combattants", libelle: "Chu", source: "Chu" }, "1042 av. J.-C. – 223 av. J.-C.") === "État de l'ensemble « Royaumes combattants » · 1042 av. J.-C. – 223 av. J.-C.", "detailUnite d'un État d'un ensemble de couleurs");
verifier(X.detailUnite({ genre: "ensemble", libelle: "Saint-Empire", source: "Holy Roman Empire" }, "962 – 1806") === "ensemble · 962 – 1806", "detailUnite d'un ensemble");
const premier = (q) => X.chercherUnites(unites, q, 5)[0]?.cle;
verifier(premier("france") === "f:france", "« france » → la famille France en premier");
verifier(premier("FRANCE") === "f:france" && premier("  france ") === "f:france", "recherche insensible à la casse et aux espaces");
verifier(premier("suède") === "f:suede" && premier("suede") === "f:suede", "« suède » avec ou sans accent");
verifier(premier("italie") === "f:italie", "« italie » → la famille Italie");
verifier(premier("saint empire") === "f:saint-empire" && premier("Saint-Empire") === "f:saint-empire", "« Saint-Empire » avec tiret ou espace");
verifier(premier("Kingdom of Prussia") === "s:Kingdom of Prussia", "un nom d'État d'origine (anglais) retrouve cet État en premier");
verifier(premier("Royaume de Prusse") === "s:Kingdom of Prussia", "un nom d'État français retrouve cet État en premier");
verifier(X.chercherUnites(unites, "Kingdom of Prussia", 5).some((u) => u.cle === "f:allemagne"), "… et sa lignée juste après");
verifier(premier("prusse") === "f:allemagne", "« prusse » → la lignée « Prusse et Allemagne » avant les États qui contiennent ce mot");
verifier(premier("troisieme republique") === "s:French Third Republic", "« troisième république » → la Troisième République française (un État de la lignée France)");
verifier(premier("bresil") === "f:bresil", "« bresil » → la famille Brésil");
verifier(X.chercherUnites(unites, "a").length === 0 && X.chercherUnites(unites, "").length === 0, "une requête d'une lettre ne cherche rien");
verifier(X.chercherUnites(unites, "zzzqqq").length === 0, "requête sans résultat");
verifier(X.chercherUnites(unites, "ro", 3).length === 3, "le nombre de résultats est borné");
{
  const res = X.chercherUnites(unites, "suede", 12);
  verifier(res.findIndex((u) => u.cle === "f:suede") === 0 && res.some((u) => u.cle === "s:Kingdom of Sweden") && res.some((u) => u.cle === "e:United Kingdoms of Sweden and Norway"), "Suède : la lignée d'abord, puis son État, puis Suède-Norvège");
  const e = X.chercherUnites(unites, "chine", 12);
  verifier(e.some((u) => u.cle === "f:chine") && e.findIndex((u) => u.cle === "f:chine") < e.findIndex((u) => u.genre === "etat" && u.recherche !== "chine"), "Chine : les familles passent avant les États à égalité de rang");
}

// ---- Unités et territoires -----------------------------------------------------------------------------------------------
const infosCouleurs = X.indexerUnites(index, couleurs);
const infosEtats = X.indexerEtatsRanges(index, couleurs);
const infos = new Map([...infosCouleurs, ...infosEtats]);
{
  // Les États rangés dans une lignée : une entrée chacun, avec seulement ses propres lignes
  verifier(infosEtats.size === etatsDeLignees.length, `un index par État de lignée (${infosEtats.size} / ${etatsDeLignees.length})`);
  for (const [cle, info] of infosEtats) {
    const nom = cle.slice(2);
    verifier(info.propres.length > 0 && info.propres.length === info.toutes.length, `${cle} : propres = toutes, et au moins une ligne`);
    for (const l of info.propres) verifier(M.nomDeLigne(index, l) === nom, `${cle} : toutes les lignes portent le nom de l'État`);
  }
  verifier(X.indexerEtatsRanges(index, null).size === 0, "indexerEtatsRanges sans données");
}
{
  const vues = new Set();
  let somme = 0;
  for (const info of infosCouleurs.values()) {
    somme += info.toutes.length;
    for (const l of info.toutes) {
      verifier(!vues.has(l), "une ligne appartient à une seule unité");
      vues.add(l);
    }
    const toutes = new Set(info.toutes);
    for (const l of info.propres) verifier(toutes.has(l), `unité ${info.cle} : « propres » ⊆ « toutes »`);
    const cadre = X.lignesDeCadrage(info);
    verifier(cadre === (info.propres.length > 0 ? info.propres : info.toutes), `unité ${info.cle} : lignes de cadrage`);
  }
  verifier(somme === index.lignes.length, `chaque ligne de la carte est dans une unité (${somme} / ${index.lignes.length})`);
  for (const u of unites) verifier(infos.has(u.cle), `l'unité ${u.cle} a au moins un territoire`);
}
// Cadrer une unité tombe sur son vrai territoire
const boiteCadrage = (cle, annee) => {
  const lignes = X.lignesDeCadrage(infos.get(cle));
  const cible = X.anneeLaPlusProche(lignes, annee);
  const presentes = X.lignesPrincipales(X.lignesALAnneeParmi(lignes, cible));
  return { cible, presentes, boite: X.boiteUnion(presentes.map((l) => M.decoderTrace(trace(l[3])).boite)) };
};
{
  const f = boiteCadrage("f:france", 1500);
  verifier(f.cible === 1500 && f.boite && contient(f.boite, [48.86, 2.35]), "la France en 1500 est cadrée sur Paris");
  const s1 = boiteCadrage("f:suede", 1700);
  verifier(s1.boite && contient(s1.boite, [59.33, 18.07]) && contient(s1.boite, [60.17, 24.94]), "la Suède en 1700 couvre Stockholm et Helsinki");
  const s2 = boiteCadrage("f:suede", 1200);
  verifier(s2.boite && contient(s2.boite, [59.33, 18.07]) && !contient(s2.boite, [48.86, 2.35]), "la Suède en 1200 est cadrée en Scandinavie, pas en Europe centrale");
  verifier(s2.boite && s2.boite[0][0] > 50, "la Suède en 1200 : le sud du cadre reste au nord du 50e parallèle");
  // Une lignée d'empire : le cadre couvre tout (métropole et colonies) ; l'État précis cadre sur la métropole
  const f1900 = boiteCadrage("f:france", 1900);
  verifier(f1900.boite && X.boiteTresEtendue(f1900.boite), "la lignée France en 1900 (colonies comprises) a un cadre très étendu");
  verifier(new Set(f1900.presentes.map((l) => M.nomDeLigne(index, l))).size >= 2, "… avec plusieurs États présents (donc le conseil « cherche un État » a un sens)");
  const t1900 = boiteCadrage("s:French Third Republic", 1900);
  verifier(t1900.boite && contient(t1900.boite, [48.86, 2.35]) && !X.boiteTresEtendue(t1900.boite) && t1900.boite[1][1] < 30, "la Troisième République en 1900 est cadrée sur la métropole seule");
  const t1500 = boiteCadrage("s:French Third Republic", 1500);
  verifier(t1500.cible >= 1870 && t1500.cible <= 1940, `un État qui n'existe pas à la date est cadré à l'année la plus proche où il existe (${t1500.cible})`);
  const russie = boiteCadrage("f:russie", 1800);
  verifier(new Set(russie.presentes.map((l) => M.nomDeLigne(index, l))).size === 1, "la Russie en 1800 est un seul État : pas de conseil à donner");
  const i = boiteCadrage("f:italie", 1900);
  verifier(i.boite && contient(i.boite, [41.9, 12.5]), "l'Italie en 1900 couvre Rome");
  const m = boiteCadrage("f:maroc", 1600);
  verifier(m.boite && contient(m.boite, [34.02, -6.84]), "le Maroc en 1600 couvre Rabat");
}

// Années : « existe-t-elle à la date ? », sinon l'année d'existence la plus proche
const fake = (debut, fin, aire = 100) => [0, debut, fin, 0, -1, aire];
{
  const lignes = [fake(1000, 1100), fake(1300, 1400)];
  verifier(X.anneeLaPlusProche(lignes, 1050) === 1050, "anneeLaPlusProche : l'année demandée si une ligne existe");
  verifier(X.anneeLaPlusProche(lignes, 1100) === 1100 && X.anneeLaPlusProche(lignes, 1300) === 1300, "anneeLaPlusProche : bornes incluses");
  verifier(X.anneeLaPlusProche(lignes, 1120) === 1100, "anneeLaPlusProche : plus proche = fin de la première période");
  verifier(X.anneeLaPlusProche(lignes, 1290) === 1300, "anneeLaPlusProche : plus proche = début de la seconde période");
  verifier(X.anneeLaPlusProche(lignes, 500) === 1000 && X.anneeLaPlusProche(lignes, 1800) === 1400, "anneeLaPlusProche : avant et après tout");
  verifier(X.anneeLaPlusProche([], 1500) === null, "anneeLaPlusProche sans ligne");
  verifier(JSON.stringify(X.bornesDeLignes(lignes)) === JSON.stringify({ debut: 1000, fin: 1400 }), "bornesDeLignes");
  verifier(X.bornesDeLignes([]) === null, "bornesDeLignes sans ligne");
  verifier(X.lignesALAnneeParmi(lignes, 1050).length === 1 && X.lignesALAnneeParmi(lignes, 1200).length === 0, "lignesALAnneeParmi");
  const gros = [fake(1, 2, 1000), fake(1, 2, 60), fake(1, 2, 49), fake(1, 2, 1)];
  verifier(X.lignesPrincipales(gros).length === 2, "lignesPrincipales écarte ce qui fait moins de 5 % du plus grand");
  verifier(X.lignesPrincipales([]).length === 0, "lignesPrincipales sans ligne");
}

// ---- Étiquettes ----------------------------------------------------------------------------------------------------------
{
  const l = (nom) => X.largeurEstimeeNom(nom);
  verifier(l("Suède") > l("Ro") && l("Ro") > 0, "largeurEstimeeNom croît avec la longueur du nom");
  const candidats = [
    { cx: 100, cy: 100, largeurTexte: 60, largeurTerritoire: 200, hauteurTerritoire: 100 }, // posée
    { cx: 120, cy: 105, largeurTexte: 60, largeurTerritoire: 200, hauteurTerritoire: 100 }, // chevauche la première
    { cx: 400, cy: 100, largeurTexte: 60, largeurTerritoire: 40, hauteurTerritoire: 100 }, // territoire trop étroit
    { cx: 500, cy: 100, largeurTexte: 60, largeurTerritoire: 200, hauteurTerritoire: 10 }, // territoire trop bas
    { cx: 100, cy: 160, largeurTexte: 60, largeurTerritoire: 200, hauteurTerritoire: 100 }, // posée (assez loin)
  ];
  const choix = X.choisirEtiquettes(candidats);
  verifier(JSON.stringify(choix) === JSON.stringify([0, 4]), `choisirEtiquettes : seules 0 et 4 sont posées (obtenu ${JSON.stringify(choix)})`);
  verifier(X.choisirEtiquettes([]).length === 0, "choisirEtiquettes sans candidat");
  // sur de vraies données : aucune paire d'étiquettes ne se chevauche
  const vrais = M.lignesALAnnee(index, 1500).slice(0, 60).map((ligne, i) => ({ cx: 40 + (i % 10) * 70, cy: 40 + Math.floor(i / 10) * 25, largeurTexte: X.largeurEstimeeNom(M.nomAffiche(nomsFr, M.nomDeLigne(index, ligne))), largeurTerritoire: 400, hauteurTerritoire: 400 }));
  const pris = X.choisirEtiquettes(vrais);
  for (let a = 0; a < pris.length; a++) {
    for (let b = a + 1; b < pris.length; b++) {
      const p = vrais[pris[a]];
      const q = vrais[pris[b]];
      const chevauche = Math.abs(p.cx - q.cx) < (p.largeurTexte + q.largeurTexte) / 2 && Math.abs(p.cy - q.cy) < X.HAUTEUR_ETIQUETTE;
      verifier(!chevauche, `étiquettes ${pris[a]} et ${pris[b]} ne doivent pas se chevaucher`);
    }
  }
  verifier(pris.length >= 10, "sur une grille généreuse, au moins 10 étiquettes sont posées");
}

// ---- Description d'un territoire cliqué ----------------------------------------------------------------------------------
{
  const france1600 = M.lignesALAnnee(index, 1600).find((l) => M.nomDeLigne(index, l) === "Kingdom of France");
  verifier(!!france1600, "le Royaume de France existe en 1600");
  if (france1600) {
    const d = I.decrireLigne(index, nomsFr, couleurs, france1600);
    verifier(d.nomSource === "Kingdom of France", "decrireLigne : nom d'origine");
    verifier(d.nom === "Royaume de France", `decrireLigne : nom français (« ${d.nom} »)`);
    verifier(d.unite === "f:france", "decrireLigne : unité de couleur = famille France");
    verifier(typeof d.famille === "string" && d.famille.startsWith("France"), `decrireLigne : libellé de la famille (« ${d.famille} »)`);
    verifier(d.existenceDebut <= 1600 && 1600 <= d.existenceFin, "decrireLigne : l'existence couvre 1600");
    verifier(d.contourDebut <= 1600 && 1600 <= d.contourFin, "decrireLigne : le contour couvre 1600");
    verifier(d.contourDebut >= d.existenceDebut && d.contourFin <= d.existenceFin, "decrireLigne : le contour est inclus dans l'existence");
    verifier(d.aire > 100000 && d.aire < 2000000, `decrireLigne : superficie plausible (${d.aire} km²)`);
    verifier(d.wikidata === null || /^Q\d+$/.test(d.wikidata), "decrireLigne : identifiant Wikidata bien formé ou absent");
    verifier(I.titreSurvol(d) === d.nom, "titreSurvol : le nom seul quand il n'y a pas d'ensemble");
    const texte = I.lignesDeTexte(d);
    verifier(texte.some((t) => t.startsWith("Famille de couleurs (convention d'affichage) : France")), "lignesDeTexte : famille de couleurs");
    verifier(texte.some((t) => t.startsWith("Nom d'origine (source, anglais) : Kingdom of France")), "lignesDeTexte : nom d'origine");
    verifier(texte.some((t) => t.startsWith("Existe sur la carte : ")) && texte.some((t) => t.startsWith("Ce contour (cette forme) vaut pour : ")), "lignesDeTexte : existence et contour");
    verifier(texte.some((t) => t.startsWith("Superficie d'après le tracé : environ ")), "lignesDeTexte : superficie");
    verifier(!texte.some((t) => /undefined|NaN|null/.test(t)), "lignesDeTexte : aucun « undefined », « NaN » ou « null »");
  }
  // Un membre du Saint-Empire : le titre d'info-bulle dit de quel ensemble il est membre
  const membre = M.lignesALAnnee(index, 1550).find((l) => M.groupeDeLigne(index, l) === "Holy Roman Empire" && M.nomDeLigne(index, l) !== "Holy Roman Empire");
  verifier(!!membre, "un membre du Saint-Empire existe en 1550");
  if (membre) {
    const d = I.decrireLigne(index, nomsFr, couleurs, membre);
    verifier(d.groupeAffiche !== d.nom && I.titreSurvol(d) === `${d.nom} — ${d.groupeAffiche}`, `titreSurvol : « ${I.titreSurvol(d)} »`);
    verifier(I.lignesDeTexte(d)[0] === `Membre de : ${d.groupeAffiche}`, "lignesDeTexte : « Membre de » en premier");
  }
  // Toutes les lignes de la carte se décrivent sans erreur et sans valeur absurde
  let nb = 0;
  for (const l of index.lignes) {
    const d = I.decrireLigne(index, nomsFr, couleurs, l);
    nb++;
    if (!(d.nom.length > 0 && d.nomSource.length > 0 && d.unite.length > 0 && d.aire >= 0 && d.existenceDebut <= d.existenceFin && d.contourDebut <= d.contourFin)) verifier(false, `description incohérente : ${d.nomSource} (${l[1]}–${l[2]})`);
    if (d.unite.startsWith("f:") !== (d.famille !== null)) verifier(false, `famille et unité incohérentes : ${d.nomSource}`);
  }
  verifier(nb === index.lignes.length, "toutes les lignes sont décrites");
}

if (echecs > 0) {
  console.error(`\n✘ ${echecs} vérification(s) en échec`);
  process.exit(1);
}
console.log(`✔ comparaison : tout passe (${X.ZONES.length} zones, ${unites.length} unités, ${index.lignes.length} lignes décrites)`);
