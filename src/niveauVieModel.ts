// Outil « Budgets » : détail des budgets, dépenses des ménages et indicateurs mondiaux (calculs seuls,
// aucun accès à la page). Données produites par scripts/comparateur/detail.mjs, voir docs/sources/comparateur.md.

export type DonneesDetail = {
  releve: string;
  /** Par pays : part (%) de chaque sous-poste COFOG (GF0101…) dans son poste, 2023. */
  budgets: Record<string, Record<string, number>>;
  /** Par pays : parts (%) des 12 divisions COICOP dans la consommation des ménages. */
  menages: Record<string, { annee: number; parts: number[] }>;
};

export type CleMonde = "revenu" | "inflation" | "prix" | "sante" | "ecole" | "armee";
export type DonneesMonde = { releve: string; pays: Record<string, Partial<Record<CleMonde, [number, number]>>> };

/** Sous-postes de chacune des 10 fonctions, dans l'ordre de la nomenclature (GF01 → GF10). */
export const SOUS_POSTES: string[][] = [
  ["Gouvernement, finances, affaires étrangères", "Aide au développement", "Services généraux de l'administration", "Recherche fondamentale", "Recherche sur les services généraux", "Autres services généraux", "Intérêts et frais de la dette", "Transferts entre administrations"],
  ["Défense militaire", "Défense civile", "Aide militaire à des pays étrangers", "Recherche pour la défense", "Autres dépenses de défense"],
  ["Police", "Pompiers", "Tribunaux", "Prisons", "Recherche (ordre et sécurité)", "Autres (ordre et sécurité)"],
  ["Économie générale, commerce et emploi", "Agriculture, forêts, pêche", "Énergie et combustibles", "Mines, industrie, construction", "Transports", "Communications", "Commerce, tourisme et autres branches", "Recherche économique", "Autres affaires économiques"],
  ["Déchets", "Eaux usées", "Lutte contre la pollution", "Nature et biodiversité", "Recherche sur l'environnement", "Autres (environnement)"],
  ["Logement", "Équipements collectifs", "Eau potable", "Éclairage public", "Recherche (logement)", "Autres (logement)"],
  ["Médicaments et matériel médical", "Soins hors hôpital (médecins, dentistes…)", "Hôpitaux", "Prévention et santé publique", "Recherche médicale", "Autres (santé)"],
  ["Sports et loisirs", "Culture", "Radio, télévision, édition", "Cultes et vie associative", "Recherche (culture)", "Autres (culture)"],
  ["Maternelle et primaire", "Collège et lycée", "Après le bac, hors université", "Université et supérieur", "Formation sans niveau défini", "Cantines, transports scolaires", "Recherche sur l'éducation", "Autres (éducation)"],
  ["Maladie et invalidité", "Retraites", "Pensions de réversion (veuvage)", "Famille et enfants", "Chômage", "Aides au logement", "Exclusion sociale (minima)", "Recherche sociale", "Autres (protection sociale)"],
];

export const codeSousPoste = (poste: number, sous: number) =>
  `GF${String(poste + 1).padStart(2, "0")}${String(sous + 1).padStart(2, "0")}`;

/** Valeur d'un sous-poste dans l'unité du poste (sur 100 ou % du PIB) : sa part appliquée au poste. */
export function sousValeur(valeurPoste: number | null, part: number | undefined): number | null {
  return valeurPoste === null || part === undefined ? null : (valeurPoste * part) / 100;
}

export const CONSOMMATION = [
  "Nourriture et boissons sans alcool",
  "Alcool et tabac",
  "Vêtements et chaussures",
  "Logement, eau, électricité, chauffage (dont loyers)",
  "Meubles, équipement et entretien de la maison",
  "Santé",
  "Transports",
  "Communications",
  "Loisirs et culture",
  "Enseignement",
  "Restaurants et hôtels",
  "Autres (assurances, banque, soins personnels…)",
];

export const INDICATEURS: { cle: CleMonde; titre: string; unite: string; explication: string }[] = [
  { cle: "revenu", titre: "Richesse par habitant", unite: "$", explication: "Richesse produite par habitant (PIB), corrigée des différences de prix entre pays, en dollars internationaux. Ce n'est pas un salaire." },
  { cle: "inflation", titre: "Inflation sur un an", unite: "%", explication: "Hausse des prix à la consommation sur la dernière année publiée." },
  { cle: "prix", titre: "Hausse des prix depuis 2015", unite: "%", explication: "De combien les prix à la consommation ont augmenté depuis 2015." },
  { cle: "sante", titre: "Santé payée par l'État", unite: "% du PIB", explication: "Dépenses de santé des administrations publiques et des assurances obligatoires publiques, en part de la richesse produite." },
  { cle: "ecole", titre: "Éducation payée par l'État", unite: "% du PIB", explication: "Dépenses publiques d'éducation, en part de la richesse produite." },
  { cle: "armee", titre: "Dépenses militaires", unite: "% du PIB", explication: "Dépenses militaires en part de la richesse produite." },
];

export function classementMonde(d: DonneesMonde, cle: CleMonde): { iso: string; v: number; annee: number }[] {
  return Object.entries(d.pays)
    .flatMap(([iso, p]) => {
      const x = p[cle];
      return x ? [{ iso, v: x[0], annee: x[1] }] : [];
    })
    .sort((a, b) => b.v - a.v);
}

/** Ce que gagne un individu : le salaire minimum légal annuel, monnaie du pays (moyens.json). */
export type DonneesMoyens = { releve: string; annees: { smic: number }; smic: Record<string, number>; tva: Record<string, number> };

/** Salaire brut mensuel proposé : le salaire moyen du pays, à la hauteur choisie (67, 100 ou 167 %). 1 000 à défaut. */
export function salaireParDefaut(annuel: number | null | undefined, niveau: "67" | "100" | "167"): number {
  return annuel ? Math.round((annuel / 12) * (Number(niveau) / 100)) : 1000;
}
