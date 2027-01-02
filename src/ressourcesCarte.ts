// Couche « Ressources naturelles » (demande de Martin, 2026-12-28) : case de la légende, encadré de choix à droite
// (38 ressources, « Tout afficher » / « Tout masquer »), pictogrammes sur la carte, regroupement quand on dézoome,
// aperçu puis fiche. Données : public/data/raw/RESSOURCES.json (scripts/ressources/generer.py), chargées à la première activation.
import L from "leaflet";
import "./design/ressources.css";
import { montrerApercu } from "./apercu";
import { brancherEnergie } from "./energieCouches";
import type { CarteFiches } from "./ficheElement";
import type { ContenuFiche, ElementCarte } from "./ficheElementModel";
import { svgRessource } from "./ressourcesIcones";
import { GROUPES, PAR_DEFAUT, PARTIELLES, RESSOURCES, ZOOM_SANS_REGROUPEMENT, nomRessource, regrouper } from "./ressourcesModel";
import type { RessourceId, Site } from "./ressourcesModel";

export type OptionsRessources = {
  survol: (event: MouseEvent, texte: string) => void;
  finSurvol: () => void;
  volVers: (lonlat: [number, number], zoom: number) => void;
};

const CONSULTE = "2026-12-29";
const MAJ = "2027-01-02";
const SOURCES = [
  { titre: "USGS, Global Distribution of Selected Mines, Deposits, and Districts of Critical Minerals (Labay et al., 2017, domaine public) : nom, coordonnées approximatives, pays, type de gisement", url: "https://www.usgs.gov/data/global-distribution-selected-mines-deposits-and-districts-critical-minerals", consulte: CONSULTE },
  { titre: "USGS, Professional Paper 1802 : Critical mineral resources of the United States (rapport qui accompagne la base)", url: "https://doi.org/10.3133/pp1802", consulte: CONSULTE },
  { titre: "Global Energy Monitor, Global Coal Mine Tracker, August 2026 release (CC BY 4.0)", url: "https://globalenergymonitor.org/projects/global-coal-mine-tracker/", consulte: CONSULTE },
  { titre: "Global Energy Monitor, Global Iron Ore Mines Tracker, September 2026 (V1) release (CC BY 4.0)", url: "https://globalenergymonitor.org/projects/global-iron-ore-mines-tracker", consulte: CONSULTE },
  { titre: "Global Energy Monitor, Global Oil and Gas Extraction Tracker, March 2026 release (CC BY 4.0)", url: "https://globalenergymonitor.org/projects/global-oil-gas-extraction-tracker/", consulte: CONSULTE },
  { titre: "ICMM, Global Mining Dataset, Version 2 (novembre 2026, CC BY 4.0) : mines de grande taille ; données filtrées et traduites par nos soins", url: "https://www.icmm.com/en-gb/research/data/2025/global-mining-dataset", consulte: CONSULTE },
  { titre: "USGS, 2024 Minerals Yearbook, volume III, Area Reports — International : tableau des installations minières (CC0) : liste des mines, exploitant, statut 2024, capacité (sans coordonnées)", url: "https://doi.org/10.5066/P1KEQASH", consulte: CONSULTE },
  { titre: "USGS, Compilation of Geospatial Data (GIS) for the Mineral Industries … of Africa (2021), of the People's Republic of China (2023), of Select Countries in Southwest Asia (2022) (CC0) : positions des mines, rapprochées par le nom", url: "https://www.sciencebase.gov/catalog/item/607611a9d34e018b3201cbbf", consulte: CONSULTE },
  { titre: "AEN et AIEA, « Uranium 2026: Resources, Production and Demand » (Livre rouge) : centres de production en activité, exploitants", url: "https://nucleus.iaea.org/sites/connect/UPCpublic/Documents/Uranium%202026_%20Resources,%20Production%20and%20Demand.pdf", consulte: "2026-12-31" },
  { titre: "EIA (États-Unis), Domestic Uranium Production Report : installations en activité", url: "https://www.eia.gov/uranium/production/quarterly/qupdtable4.php", consulte: "2026-12-31" },
  { titre: "WISE Uranium Project, Niger : reprise d'activité à Arlit", url: "https://www.wise-uranium.org/umopne.html", consulte: "2026-12-31" },
  { titre: "OpenStreetMap (© les contributeurs d'OpenStreetMap, ODbL) : positions", url: "https://www.openstreetmap.org/copyright", consulte: "2026-12-31" },
  { titre: "WISE Uranium Project, propriété des mines au Kazakhstan : positions des gisements", url: "https://www.wise-uranium.org/uokz.html", consulte: "2026-12-31" },
  { titre: "USGS, données géographiques des industries minérales (CC0) : positions", url: "https://www.sciencebase.gov/catalog/item/607611a9d34e018b3201cbbf", consulte: "2026-12-31" },
  { titre: "ICMM, Global Mining Dataset v2 (CC BY 4.0) : positions", url: "https://www.icmm.com/en-gb/research/data/2025/global-mining-dataset", consulte: "2026-12-31" },
  { titre: "Mindat, Jaduguda : position", url: "https://www.mindat.org/locstrunz-54903.html", consulte: "2026-12-31" },
  { titre: "Gouvernement de l'Inde (autorisations environnementales) et UCIL : positions des mines du Jharkhand", url: "https://environmentclearance.nic.in/writereaddata/Online/TOR/10_Oct_2017_183552393JL2M1H50PFR.pdf", consulte: "2026-12-31" },
  { titre: "enCore Energy, rapport technique S-K 1300 d'Alta Mesa : position", url: "https://encoreuranium.com/wp-content/uploads/2025/03/Alta-Mesa-S-K-1300-Technical-Report-Summary_ROpt_2025.02.25.pdf", consulte: "2026-12-31" },
  { titre: "USGS, Potash — A Global Overview of Evaporite-Related Potash Resources, SIR 2010-5090-S, base des gisements (domaine public)", url: "https://pubs.usgs.gov/sir/2010/5090/s/", consulte: "2026-12-31" },
  { titre: "USGS, World Phosphate Mines, Deposits, and Occurrences, Open-File Report 02-156-B (Chernoff et Orris, 2002, domaine public)", url: "https://pubs.usgs.gov/of/2002/0156/", consulte: "2026-12-31" },
  { titre: "USGS MRDS, reproduit par Western Mining History : positions (Lost Creek, Sunday)", url: "https://westernmininghistory.com/mine-detail/10400355", consulte: "2026-12-31" },
  { titre: "Wikipédia, Moab Khotsong mine : position (10 km à l'est d'Orkney)", url: "https://en.wikipedia.org/wiki/Moab_Khotsong_mine", consulte: "2026-12-31" },
  { titre: "Kazakhstan, portail officiel des évaluations environnementales (ecoportal.kz) : coordonnées du gisement Zhalpak", url: "https://ecoportal.kz/Rubric/RubService/LoadFile/22724", consulte: "2027-01-01" },
  { titre: "Ministère chinois de l'Écologie (autorisation de la mine de Nalinggou) ; position : Global Energy Monitor, mine de charbon de Tarangaole située au-dessus du gisement", url: "https://www.mee.gov.cn/xxgk2018/xxgk/xxgk11/202307/t20230720_1036753.html", consulte: "2027-01-01" },
  { titre: "Ministère chinois de l'Écologie : autorisation de la mine de Bayanwula (Erenhot)", url: "https://www.mee.gov.cn/xxgk2018/xxgk/xxgk11/202510/t20251011_1129178.html", consulte: "2027-01-01" },
  { titre: "PorterGeo, Jaduguda : Bhatin à environ 4 km au nord-ouest", url: "https://portergeo.com.au/database/mineinfo.php?mineid=mn1375", consulte: "2027-01-01" },
  { titre: "ALROSA, actifs miniers en exploitation (en anglais)", url: "https://www.alrosa.ru/en/business/resources-and-assets/", consulte: "2027-01-01" },
  { titre: "USGS, Compilation of GIS Data for the Mineral Industries and Infrastructure in the Indo-Pacific (2024, CC0) : positions", url: "https://www.sciencebase.gov/catalog/item/65caa1aed34ef4b119cb3427", consulte: MAJ },
  { titre: "USGS, Compilation of GIS Data for the Mineral Industries of Latin America and the Caribbean (2016, CC0) : positions", url: "https://www.sciencebase.gov/catalog/item/5809354ee4b0f497e78f3f02", consulte: MAJ },
  { titre: "IIASA, Global dataset on phosphate mining and beneficiation, version 1.0.0 (2024, CC BY 4.0) : complexes miniers en activité ou en développement ; article dans Earth System Science Data, 2026", url: "https://zenodo.org/records/10676569", consulte: MAJ },
  { titre: "K+S, sites en Europe (site officiel) : mines et positions", url: "https://www.kpluss.com/en-us/about-ks/sites/europe/", consulte: MAJ },
  { titre: "K+S, sites dans le monde (site officiel) : Bethune", url: "https://www.kpluss.com/en-us/about-ks/sites/worldwide/", consulte: MAJ },
  { titre: "K+S, présentation de l'entreprise (décembre 2026) : fin de production à Sigmundshall", url: "https://www.kpluss.com/.downloads/ir/2026/kpluss-company-presentation-december-2026.pdf", consulte: MAJ },
  { titre: "K+S, Bergmannssegen-Hugo : fin de l'extraction en 1994", url: "https://www.kpluss.com/en-us/about-ks/sites/europe/bergmannssegen-hugo/", consulte: MAJ },
  { titre: "CBC, fermeture définitive de la mine de Penobsquis-Piccadilly (2018)", url: "https://www.cbc.ca/lite/story/1.4893625", consulte: MAJ },
  { titre: "CBC, Mosaic ferme les puits K1 et K2 d'Esterhazy (2021)", url: "https://amp.cbc.ca/news/canada/saskatchewan/mosaic-esterhazy-potash-shafts-closed-flood-risk-1.6054603", consulte: MAJ },
  { titre: "Intrepid Potash, rapport annuel 2016 (SEC) : arrêt d'Intrepid West", url: "https://www.sec.gov/Archives/edgar/data/0001421461/000142146117000007/ipi-12312016x10k.htm", consulte: MAJ },
  { titre: "Intrepid Potash, présentation des résultats (mars 2026) : sites en activité", url: "https://s28.q4cdn.com/607153883/files/doc_presentations/2026/Mar/09/_March-2026-Earnings-Deck_FINAL.pdf", consulte: MAJ },
  { titre: "Mosaic, annonce de la vente de la mine de Carlsbad (décembre 2025)", url: "https://investors.mosaicco.com/press-releases/news-details/2025/Mosaic-Announces-Agreement-to-Sell-Mosaic-Potash-Carlsbad-Inc-to-International-Minerals-Carlsbad-LLC/default.aspx", consulte: MAJ },
  { titre: "Mining Weekly, Kalium Lakes (Beyondie) placée sous administration (août 2023)", url: "https://www.miningweekly.com/article/kalium-lakes-goes-into-administration-2023-08-04", consulte: MAJ },
  { titre: "Mosaic, rapport technique d'Esterhazy (SEC) : position du puits K3", url: "https://www.sec.gov/Archives/edgar/data/0001285785/000161803422000004/finalesterhazysk1300tech.htm", consulte: MAJ },
  { titre: "Mosaic, résultats du 3e trimestre 2026 : Esterhazy, Colonsay et Belle Plaine en activité", url: "https://www.sec.gov/Archives/edgar/data/1285785/000128578526000139/pressreleaseq32026-ex991.htm", consulte: MAJ },
  { titre: "UEL, combinat de Gremyachinskoye (district de Kotelnikovo, en russe)", url: "https://uel.ru/about/objects/gok-po-dobyche-i-obogashcheniyu-kaliynykh-soley-gremyachinskogo-mestorozhdeniya/", consulte: MAJ },
  { titre: "EuroChem-VolgaKaliy, adresse à Kotelnikovo (en russe)", url: "https://xn--80aegj1b5e.xn--p1ai/factory/evrohim-volgakaliy", consulte: MAJ },
];
const SOURCES_PAR_BASE: Record<string, number[]> = { usgs2017: [0, 1], "gem-charbon": [2], "gem-fer": [3], "gem-goget": [4], icmm2026: [5], usgs2024: [6, 7], "usgs2024-icmm": [6, 5], "s26-icmm": [6, 5], "s26-usgs17": [6, 7], "s26-osm": [6, 11], "d26-osm": [6, 11, 26], "u26-osm": [8, 9, 10, 11], "u26-mee": [8, 9, 10, 11, 24], "u26-porter": [8, 9, 10, 11, 25], "u26-kz": [8, 9, 10, 22], "u26-gem": [8, 9, 10, 23], "u26-wise": [8, 9, 10, 12], "u26-usgs": [8, 9, 10, 13], "u26-icmm": [8, 9, 10, 14], "u26-mindat": [8, 9, 10, 15], "u26-inde": [8, 9, 10, 16], "u26-encore": [8, 9, 10, 17], "u26-mrds": [8, 9, 10, 20], "u26-wiki": [8, 9, 10, 21], "usgs-potasse": [18], "usgs-phosphate": [19], "a26-usgs": [6, 7, 27], "a26-lac": [6, 28], "p26-iiasa": [29, 19, 11], "p26-myb": [6, 18], "p26-kpluss": [30, 31], "p26-ks-ferme": [32, 33, 6], "p26-ca-ferme": [34, 35], "p26-intrepid-arret": [36], "p26-intrepid": [37, 18], "p26-mosaic": [38, 18], "p26-au-ferme": [39, 5], "p26-k3": [40, 41], "p26-osm": [6, 11], "p26-volga": [6, 42, 43, 11], "p26-nonconf": [6, 18] };
const ORIGINE: Record<string, string> = { "usgs-potasse": "USGS, base potasse (SIR 2010-5090-S)", "usgs-phosphate": "USGS, base phosphate (2002)", usgs2017: "USGS, état 2017", icmm2026: "ICMM, novembre 2026", usgs2024: "USGS, liste 2024 + positions USGS", "usgs2024-icmm": "USGS, liste 2024 + positions ICMM", "s26-icmm": "USGS, liste 2024 + positions ICMM", "s26-usgs17": "USGS, liste 2024 + position USGS 2017", "s26-osm": "USGS, liste 2024 ; position : OpenStreetMap", "d26-osm": "diamant 2026 ; position : OpenStreetMap", "a26-usgs": "USGS, liste 2024 + positions USGS", "a26-lac": "USGS, liste 2024 + positions USGS (2016)", "p26-iiasa": "IIASA, 2024", "p26-myb": "USGS, liste 2024 ; position : USGS (potasse)", "p26-kpluss": "K+S, site officiel", "p26-ks-ferme": "K+S", "p26-ca-ferme": "presse canadienne", "p26-intrepid-arret": "Intrepid Potash, 2016", "p26-intrepid": "Intrepid Potash, 2026", "p26-mosaic": "Mosaic, 2025", "p26-au-ferme": "Mining Weekly, 2023", "p26-k3": "Mosaic, 2026", "p26-osm": "USGS, liste 2024 ; position : OpenStreetMap", "p26-volga": "USGS, liste 2024 ; position : ville de Kotelnikovo", "p26-nonconf": "USGS (vers 2012), non confirmé", "u26-osm": "AEN/AIEA 2026 ; position : OpenStreetMap", "u26-mee": "AEN/AIEA 2026 ; position : OpenStreetMap", "u26-porter": "AEN/AIEA 2026 ; position : OpenStreetMap et PorterGeo", "u26-kz": "AEN/AIEA 2026 ; position : étude environnementale officielle du Kazakhstan", "u26-gem": "AEN/AIEA 2026 ; position : Global Energy Monitor", "u26-wise": "AEN/AIEA 2026 ; position : WISE Uranium", "u26-usgs": "AEN/AIEA 2026 ; position : USGS", "u26-icmm": "AEN/AIEA 2026 ; position : ICMM", "u26-mindat": "AEN/AIEA 2026 ; position : Mindat", "u26-inde": "AEN/AIEA 2026 ; position : documents officiels indiens", "u26-encore": "AEN/AIEA 2026 ; position : enCore Energy", "u26-mrds": "AEN/AIEA 2026 ; position : USGS (base MRDS)", "u26-wiki": "AEN/AIEA 2026 ; position : Wikipédia", "gem-charbon": "Global Energy Monitor, août 2026", "gem-fer": "Global Energy Monitor, septembre 2026", "gem-goget": "Global Energy Monitor, mars 2026" };

const sites = new Map<RessourceId, Site[]>();
const enCours = new Map<RessourceId, Promise<Site[]>>();
let compte: Record<string, number> = {};
const base = (): string => import.meta.env.BASE_URL + "data/raw/ressources/";
function charger(id: RessourceId): Promise<Site[]> {
  const deja = sites.get(id);
  if (deja) return Promise.resolve(deja);
  let p = enCours.get(id);
  if (!p) {
    p = fetch(base() + id + ".json").then(async (r) => {
      if (!r.ok) throw new Error("HTTP " + r.status);
      const l = (await r.json()) as Site[];
      sites.set(id, l);
      return l;
    });
    p.catch(() => enCours.delete(id));
    enCours.set(id, p);
  }
  return p;
};
const idDepuisCle = (k: string): RessourceId => k.slice(0, k.indexOf("-")) as RessourceId;

let options: OptionsRessources | null = null;
const surtitre = (s: Site): string => `${nomRessource(s.r)} · ${s.type.split(",")[0] || "gisement, mine ou district"}`;
const coords = (s: Site): string => `${Math.abs(s.ll[0]).toFixed(2)}° ${s.ll[0] >= 0 ? "N" : "S"}, ${Math.abs(s.ll[1]).toFixed(2)}° ${s.ll[1] >= 0 ? "E" : "O"}`;
const autres = (s: Site): string => s.autres.map(nomRessource).join(", ");

const element = (s: Site): ElementCarte => ({
  categorie: "ressource",
  slug: s.k,
  nom: s.n,
  surtitre: surtitre(s),
  donnees: [],
  lon: s.ll[1],
  lat: s.ll[0],
  zoom: 8,
});

function contenu(s: Site): ContenuFiche {
  const champs: ContenuFiche["champs"] = {};
  const ajoute = (cle: string, texte: string) => void (texte && (champs[cle] = { texte, s: [0, 1] }));
  ajoute("nom", s.n);
  ajoute("ressource", [nomRessource(s.r), ...s.autres.map(nomRessource)].join(", "));
  ajoute("pays", s.pays);
  ajoute("region", s.reg);
  const usgs = s.src === "usgs2017";
  ajoute("localisation", `${coords(s)} (position ${usgs ? "approximative donnée par l'USGS" : s.prec ?? "non précisée"})`);
  ajoute("type", s.type ? (usgs ? `${s.type} (intitulé de l'USGS, en anglais)` : s.type) : "");
  ajoute("etat", s.st ?? (s.src === "icmm2026" ? "Non précisé : l'ICMM recense des mines de grande taille (sites sans activité ni trace visible exclus), sans indiquer leur statut exact." : usgs ? "Non précisé : la base de l'USGS recense des mines, gisements et districts (état 2017) sans indiquer s'ils sont en activité." : "Non précisé par les sources de cette fiche."));
  ajoute("exploitants", s.ex ?? "");
  ajoute("donnees", (s.don ?? []).join(" ; "));
  const refs = SOURCES_PAR_BASE[s.src] ?? [];
  for (const c of Object.values(champs)) c.s = refs;
  return {
    avertissement: usgs
      ? "Données de l'USGS arrêtées en 2017 : un site peut avoir fermé ou changé depuis. Aucune donnée de production ou de réserves n'est affichée tant qu'elle n'est pas sourcée."
      : s.src.startsWith("p26-")
        ? "Phosphate et potasse mis à jour en 2027 (IIASA 2024, liste USGS 2024, producteurs) ; la ligne « État » dit ce qui est sûr et la mention « Source » d'où cela vient. La position vient parfois d'une base plus ancienne. Liste incomplète."
      : s.src.startsWith("a26-")
        ? "Mine « active » dans la liste de l'USGS pour 2024 (activité présumée par l'USGS). La position vient d'une base indiquée ci-dessus, rapprochée par le nom de la mine. Couverture partielle : seules les mines dont la position est sourcée sont affichées."
      : s.src === "usgs-potasse"
        ? "Sites notés en production dans la base mondiale de la potasse de l'USGS ; les statuts datent au plus tard du début des années 2010. Liste incomplète."
      : s.src === "usgs-phosphate"
        ? "Sites notés en activité dans la base mondiale du phosphate de l'USGS (2002) ; les informations datent de 1980 à 2001 : un site a pu fermer, et les plus récents manquent."
      : s.src.startsWith("u26-")
        ? "Mine en activité d'après le Livre rouge AEN/AIEA 2026 (situation de 2025), complété par l'EIA pour les États-Unis et par WISE pour Arlit. La position vient d'une source séparée ; « précise », « approximative » ou « indicative » dit sa qualité. Une mine en activité reste sans point, faute de position sourcée : Mohuldih (Inde)."
      : s.src === "d26-osm"
        ? "Mine ajoutée à partir de la liste de l'USGS (2024), de la page des actifs d'ALROSA ou de la presse spécialisée ; la ligne « État » dit ce qui est sûr. Position : OpenStreetMap."
      : s.src.startsWith("s26-")
        ? "Mine citée par l'USGS (liste 2024) comme produisant cette ressource, parfois comme produit secondaire. La position vient d'une autre base indiquée ci-dessus."
      : s.src.startsWith("usgs2024")
        ? "Liste, statut et exploitant : USGS (Minerals Yearbook 2024). Position : base de positions de l'USGS ou ICMM (selon la mention « Source »), rapprochée par le nom de la mine ; approximative (« exacte » seulement si l'USGS l'indique). Couverture partielle : seules les mines nommées dont la position est sourcée sont affichées (pas les sites artisanaux ni génériques)."
        : s.src === "icmm2026"
        ? "Données de l'ICMM, version 2 de novembre 2026 (licence CC BY 4.0), filtrées et traduites par nos soins : mines de grande taille, sites de confiance « très faible » écartés. L'exploitation artisanale ou à petite échelle est largement absente. Aucune donnée de production ou de réserves."
        : "Données de Global Energy Monitor (licence CC BY 4.0). Les chiffres de production et de réserves sont ceux de la source, avec leur année quand elle la donne ; ils ne sont pas vérifiés par nos soins.",
    sources: refs.map((i) => SOURCES[i]!),
    champs,
  };
}

export const carteRessources: CarteFiches = {
  trouver: (_c, slug) => {
    const s = sites.get(idDepuisCle(slug))?.find((x) => x.k === slug);
    return s ? element(s) : null;
  },
  lister: () => [],
  voir: (e) => {
    const box = document.getElementById("toggle-ressources") as HTMLInputElement | null;
    afficherRessource(idDepuisCle(e.slug));
    if (box && !box.checked) {
      box.checked = true;
      box.dispatchEvent(new Event("change"));
    }
    options!.volVers([e.lon ?? 0, e.lat ?? 0], 8);
  },
  contenu: async (_c, slug) => {
    const s = (await charger(idDepuisCle(slug))).find((x) => x.k === slug);
    return s ? contenu(s) : undefined;
  },
};

const choisies = new Set<RessourceId>(PAR_DEFAUT);
let redessiner: () => void = () => {};
let actualiserPanneau: () => void = () => {};
function afficherRessource(id: RessourceId): void {
  choisies.add(id);
  actualiserPanneau();
  void charger(id).then(() => redessiner());
}

function apercuSite(s: Site): void {
  const lignes: [string, string][] = [["Ressource", nomRessource(s.r)], ["Pays", s.pays || "non précisé"]];
  if (s.reg) lignes.push(["Région", s.reg]);
  if (s.st) lignes.push(["État", s.st]);
  if (s.ex) lignes.push(["Exploitant", s.ex.length > 90 ? s.ex.slice(0, 88) + "…" : s.ex]);
  if (s.don?.[0]) lignes.push(["Donnée", s.don[0]]);
  if (s.autres.length) lignes.push(["Aussi", autres(s)]);
  if (s.type) lignes.push(["Type de gisement", s.type]);
  lignes.push(["Position", `${coords(s)} (${s.prec ?? "approximative"})`]);
  montrerApercu({
    categorie: "ressource",
    slug: s.k,
    nom: s.n,
    type: surtitre(s),
    lignes,
    note: `Source : ${ORIGINE[s.src] ?? s.src}.${s.st ? "" : " L'état d'exploitation n'est pas précisé."}`,
    carte: carteRessources,
  });
}

function apercuGroupe(membres: Site[]): void {
  montrerApercu({
    categorie: "ressource",
    slug: "groupe",
    nom: `${membres.length} sites au même endroit`,
    type: "Ressources naturelles",
    sansFiche: true,
    carte: carteRessources,
    liste: membres.map((s) => ({ libelle: s.n, sous: `${nomRessource(s.r)} · ${s.pays}`, ouvrir: () => apercuSite(s) })),
  });
}

export function brancherRessourcesCarte(map: L.Map, hote: Element, o: OptionsRessources): void {
  options = o;
  const pane = map.createPane("ressources");
  pane.style.zIndex = "630";
  const calque = L.layerGroup().addTo(map);
  const energie = brancherEnergie(map, { survol: o.survol, finSurvol: o.finSurvol, carte: carteRessources });
  const caseLegende = document.getElementById("toggle-ressources") as HTMLInputElement;

  const panneau = document.createElement("aside");
  panneau.className = "res-panneau";
  panneau.hidden = true;
  panneau.setAttribute("aria-label", "Choix des ressources et des couches énergie");
  hote.append(panneau);

  function dessinerPanneau(): void {
    panneau.replaceChildren();
    const h = document.createElement("h3");
    h.textContent = "Ressources et énergie";
    const actions = document.createElement("div");
    actions.className = "res-actions";
    for (const [texte, tout] of [["Tout afficher", true], ["Tout masquer", false]] as const) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = texte;
      b.addEventListener("click", () => {
        if (tout) RESSOURCES.forEach((r) => choisies.add(r.id));
        else choisies.clear();
        if (tout) energie.toutAfficher();
        else energie.toutMasquer();
        dessinerPanneau();
        chargerChoisies();
      });
      actions.append(b);
    }
    panneau.append(h, actions);
    for (const [g, titreGroupe] of GROUPES) {
      const t = document.createElement("h4");
      t.textContent = titreGroupe;
      const ul = document.createElement("ul");
      for (const r of RESSOURCES.filter((x) => x.groupe === g)) {
        const li = document.createElement("li");
        const lab = document.createElement("label");
        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.checked = choisies.has(r.id);
        cb.addEventListener("change", () => {
          if (cb.checked) choisies.add(r.id);
          else choisies.delete(r.id);
          chargerChoisies();
        });
        const ico = document.createElement("span");
        ico.className = "res-ico";
        ico.innerHTML = svgRessource(r.id, 22);
        const nom = document.createElement("span");
        nom.className = "res-nom";
        nom.textContent = r.nom;
        const nb = document.createElement("span");
        nb.className = "res-nb";
        const c = compte[r.id];
        nb.textContent = Object.keys(compte).length ? (c ? String(c) + (PARTIELLES.has(r.id) ? " · partiel" : "") : "bientôt") : "";
        if (c && PARTIELLES.has(r.id)) nb.title = "Couverture incomplète : des mines importantes manquent faute de position sourcée (voir la note en bas du panneau).";
        lab.append(cb, ico, nom, nb);
        li.append(lab);
        ul.append(li);
      }
      panneau.append(t, ul);
    }
    energie.remplirPanneau(panneau, dessinerPanneau);
    const note = document.createElement("p");
    note.className = "res-note";
    note.textContent =
      "Sources : Global Energy Monitor (2026) pour charbon, pétrole, gaz et fer ; USGS (2017, gisements choisis, pas forcément exploités) pour cobalt, graphite, lithium, manganèse et les métaux rares et minéraux industriels (sauf les trois suivants) ; ICMM (novembre 2026, grandes mines) pour or, argent, cuivre, zinc, nickel, chrome, bauxite, plomb, molybdène et tungstène ; USGS pour potasse (vers 2012) et phosphate (2002, activité non revérifiée), en couverture PARTIELLE ; diamant : mines en activité connues (USGS 2024, mis à jour en 2026), couverture PARTIELLE ; uranium : mines en activité selon le Livre rouge AEN/AIEA 2026 (sans point, faute de position sourcée : Mohuldih, en Inde). Symbole pâle = site pas (ou plus) en activité. Gazoducs et oléoducs : Global Energy Monitor (2026), tracés allégés ; trait plein = en service, tirets = en construction, pointillés = projet, pâle = à l'arrêt. Pictogramme + nombre = plusieurs sites regroupés : clique pour zoomer. « Bientôt » : source en cours de recherche, aucun point n'est inventé. Pictogrammes : MDI (Apache 2.0), OpenMoji (CC BY-SA 4.0), Fluent Emoji (MIT), Streamline (CC BY 4.0, recoloré) ; roche Noto (Apache 2.0) recolorée pour cobalt, chrome, nickel, zinc, lithium, graphite ; le reste dessiné pour ce projet.";
    panneau.append(note);
  }

  function dessiner(): void {
    calque.clearLayers();
    if (!caseLegende.checked) return;
    const zoom = map.getZoom();
    const zone = map.getBounds().pad(0.3);
    // Regroupement fait ressource par ressource : un regroupement porte toujours le pictogramme d'une seule ressource.
    for (const [id, l] of sites) {
      if (!choisies.has(id)) continue;
      const pts = l
        .filter((s) => zone.contains(s.ll))
        .map((s) => {
          const p = map.project(s.ll, zoom);
          return { x: p.x, y: p.y, v: s };
        });
      for (const g of regrouper(pts, zoom >= ZOOM_SANS_REGROUPEMENT ? 20 : zoom >= 4 ? 46 : 66)) {
        const centre = map.unproject([g.x, g.y], zoom);
        if (g.membres.length === 1) {
          const s = g.membres[0]!;
          const icone = L.divIcon({ html: svgRessource(s.r, 24), iconSize: [24, 24], className: s.act === false ? "res-marque res-inactif" : "res-marque" });
          const mk = L.marker(centre, { icon: icone, pane: "ressources" });
          const texte = `${s.n} — ${nomRessource(s.r)} (${s.pays})`;
          mk.on("mouseover mousemove", (e) => o.survol((e as L.LeafletMouseEvent).originalEvent, texte));
          mk.on("mouseout", o.finSurvol);
          mk.on("click", (e) => {
            L.DomEvent.stopPropagation((e as L.LeafletMouseEvent).originalEvent);
            o.finSurvol();
            apercuSite(s);
          });
          calque.addLayer(mk);
          mk.getElement()?.setAttribute("aria-label", texte);
        } else {
          // Regroupement : le pictogramme de la ressource + un petit nombre, comme un site isolé.
          const icone = L.divIcon({
            className: "res-groupe",
            html: `<span class="res-groupe-corps"><span class="res-groupe-ico">${svgRessource(id, 26)}</span><span class="res-groupe-n">${g.membres.length}</span></span>`,
            iconSize: [46, 30],
            iconAnchor: [14, 15],
          });
          const mk = L.marker(centre, { icon: icone, pane: "ressources" });
          const texte = `${g.membres.length} sites de ${nomRessource(id).toLowerCase()} dans cette zone : clique pour zoomer`;
          mk.on("mouseover mousemove", (e) => o.survol((e as L.LeafletMouseEvent).originalEvent, texte));
          mk.on("mouseout", o.finSurvol);
          mk.on("click", (e) => {
            L.DomEvent.stopPropagation((e as L.LeafletMouseEvent).originalEvent);
            o.finSurvol();
            if (zoom < ZOOM_SANS_REGROUPEMENT) o.volVers([centre.lng, centre.lat], Math.min(zoom + 2, ZOOM_SANS_REGROUPEMENT));
            else apercuGroupe(g.membres);
          });
          calque.addLayer(mk);
          mk.getElement()?.setAttribute("aria-label", texte);
        }
      }
    }
  }
  function chargerChoisies(): void {
    dessiner();
    for (const id of choisies) {
      if (!sites.has(id)) void charger(id).then(() => (dessinerPanneau(), dessiner())).catch((err) => console.error("Ressource non chargée :", id, err));
    }
  }
  redessiner = dessiner;
  actualiserPanneau = dessinerPanneau;

  caseLegende.addEventListener("change", () => {
    panneau.hidden = !caseLegende.checked;
    energie.montrer(caseLegende.checked);
    if (!caseLegende.checked) {
      calque.clearLayers();
      return;
    }
    dessinerPanneau();
    if (!Object.keys(compte).length) {
      fetch(base() + "index.json")
        .then((r) => r.json())
        .then((c: Record<string, number>) => ((compte = c), dessinerPanneau()))
        .catch((err) => console.error("Index des ressources non chargé :", err));
    }
    chargerChoisies();
  });
  map.on("zoomend moveend", dessiner);
}
