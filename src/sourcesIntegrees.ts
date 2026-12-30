// Sources de données « intégrées au code » (pas saisies dans un dossier) : elles ne s'écrivent plus dans les fiches ni les panneaux,
// elles sont regroupées dans la page « Sources » (demande de Martin, 2026-12-29). Logique pure, sans DOM.
// Règle générale : toute nouvelle source de ce genre s'ajoute ICI, et nulle part ailleurs à l'écran.

export type SourceIntegree = { titre: string; url: string; usage: string };

export const SOURCES_INTEGREES: SourceIntegree[] = [
  { titre: "Natural Earth 5.1.2, rivières et axes de lacs 1:10m, dont le complément Europe (domaine public)", url: "https://www.naturalearthdata.com/downloads/10m-physical-vectors/", usage: "Carte : cours d'eau d'Europe" },
  { titre: "OpenStreetMap, © les contributeurs (licence ODbL), lu le 2026-12-30", url: "https://www.openstreetmap.org/copyright", usage: "Carte : Orne, Oise, Isère, Sambre, Havel, Mersey, Tyne, Clyde, Liffey, Tagliamento, Vardar" },
  { titre: "USGS, Global Distribution of Selected Mines, Deposits, and Districts of Critical Minerals (Labay et al., 2017, domaine public)", url: "https://www.usgs.gov/data/global-distribution-selected-mines-deposits-and-districts-critical-minerals", usage: "Ressources naturelles : cobalt, graphite, lithium, manganèse (état 2017)" },
  { titre: "USGS, Professional Paper 1802 : Critical mineral resources of the United States", url: "https://doi.org/10.3133/pp1802", usage: "Ressources naturelles (rapport qui accompagne la base)" },
  { titre: "Frankfurter (taux de banques centrales et d'organismes officiels, moyenne quotidienne)", url: "https://frankfurter.dev/", usage: "Convertisseur de monnaies" },
  { titre: "UNESCO, Liste du patrimoine mondial (whc001, licence CC BY-SA 4.0)", url: "https://data.unesco.org/explore/dataset/whc001/", usage: "Biens du patrimoine mondial" },
  { titre: "UNESCO, Liste du patrimoine culturel immatériel (ich001, licence CC BY-SA 4.0)", url: "https://data.unesco.org/explore/dataset/ich001/", usage: "Éléments du patrimoine culturel immatériel" },
  { titre: "Cliopatria v0.2.1, Seshat Global History Databank (Bennett et al., Scientific Data, 2025), licence CC BY 4.0", url: "https://github.com/Seshat-Global-History-Databank/cliopatria", usage: "Carte historique : contours, noms et dates des États (article : https://doi.org/10.1038/s41597-025-04516-9). Couleurs regroupées par convention (docs/sources/historique_familles.md)" },
  { titre: "GSHHG 2.3.7 (LGPL v3)", url: "https://www.soest.hawaii.edu/pwessel/gshhg/", usage: "Carte historique : calage des contours sur le trait de côte et les grands lacs" },
  { titre: "Wikidata (CC0) et Wikipédia", url: "https://www.wikidata.org", usage: "Carte historique : noms français, dates de naissance et de fin d'États lorsqu'elles sont connues (pistes de lecture, jamais preuve)" },
  { titre: "GOV.UK, « UK bank holidays » et « Designated days for flying the Union Flag » (Open Government Licence v3.0)", url: "https://www.gov.uk/bank-holidays", usage: "Royaume-Uni : dates et statut férié des fêtes des quatre nations" },
];
