// Fiches des éléments de la carte (ports, détroits, pipelines…) — demande de Martin, 2026-12-27.
// Ce fichier : la STRUCTURE des fiches, sans écran. Quels champs pour quelle catégorie, et la forme du contenu sourcé
// (public/data/fiches/<categorie>.json). Règle : un champ sans contenu sourcé n'est jamais deviné, il est annoncé « pas encore documenté ».

export type Categorie = "port" | "detroit" | "pipeline" | "base" | "zone" | "cable" | "fleuve" | "lac" | "poi" | "metropole" | "capitale" | "territoire" | "antarctique" | "outremer" | "patrimoine" | "immateriel" | "operation" | "merveille" | "ressource" | "lancement";

export type Champ = [cle: string, libelle: string];
export type Section = { titre: string; champs: Champ[] };
export type InfoCategorie = {
  singulier: string;
  pluriel: string;
  /** Case à cocher de la légende qui affiche le calque. */
  calque: string | null;
  /** Jeton de couleur (tokens.css) du bandeau. */
  couleur: string;
  sections: Section[];
  /** Vrai si un fichier public/data/fiches/<categorie>.json existe. */
  contenu?: boolean;
};

const s = (titre: string, ...champs: Champ[]): Section => ({ titre, champs });

const sectionsVille: Section[] = [
  s("Identité", ["pays", "Pays"], ["region", "Région ou subdivision administrative"], ["politique", "Importance politique et administrative"]),
  s("Population (un périmètre par ligne)", ["urbaine", "Zone urbaine continue"], ["commune", "Ville-centre (commune)"], ["agglomeration", "Agglomération"], ["metropolitaine", "Aire métropolitaine"], ["evolution", "Évolution"], ["poids", "Poids démographique"]),
  s("Économie et échanges", ["economie", "Importance économique"], ["activites", "Principales activités"], ["echanges", "Rôle dans les échanges internationaux"]),
  s("Culture, géographie, histoire", ["culture", "Importance culturelle"], ["geographie", "Particularités géographiques"], ["histoire", "Éléments historiques essentiels"]),
];

export const CATEGORIES: Record<Categorie, InfoCategorie> = {
  port: {
    singulier: "Port",
    pluriel: "Ports",
    calque: "toggle-ports",
    couleur: "var(--d-cat-1)",
    sections: [
      s("Présentation", ["localisation", "Pays et localisation"], ["type", "Type de port"], ["histoire", "Création et histoire"]),
      s("Commerce", ["economie", "Importance économique et commerciale"], ["marchandises", "Principales marchandises"], ["infrastructures", "Infrastructures et caractéristiques"]),
      s("Enjeux", ["strategie", "Importance stratégique"], ["evolutions", "Évolutions historiques"]),
    ],
  },
  detroit: {
    singulier: "Détroit ou canal",
    pluriel: "Détroits et canaux",
    calque: "toggle-straits",
    couleur: "var(--d-cat-2)",
    contenu: true,
    sections: [
      s("Géographie", ["localisation", "Localisation"], ["riverains", "Pays riverains"], ["dimensions", "Dimensions et caractéristiques"]),
      s("Trafic", ["commerce", "Importance commerciale"], ["flux", "Flux maritimes"], ["alternatives", "Routes de remplacement"]),
      s("Enjeux et histoire", ["geopolitique", "Importance géopolitique et stratégique"], ["evenements", "Principaux événements"]),
    ],
  },
  pipeline: {
    singulier: "Pipeline",
    pluriel: "Pipelines",
    calque: "toggle-pipelines",
    couleur: "var(--d-cat-3)",
    sections: [
      s("Tracé", ["pays", "Pays traversés"], ["extremites", "Point de départ et d'arrivée"], ["longueur", "Longueur"]),
      s("Exploitation", ["ressource", "Ressource transportée"], ["capacite", "Capacité"], ["mise_en_service", "Mise en service"], ["exploitants", "Exploitants"]),
      s("Enjeux", ["importance", "Importance énergétique et géopolitique"]),
    ],
  },
  base: {
    singulier: "Base militaire étrangère",
    pluriel: "Bases militaires étrangères",
    calque: "toggle-bases",
    couleur: "var(--d-cat-4)",
    sections: [
      s("Présentation", ["hote", "Pays d'accueil"], ["puissance", "Puissance présente"], ["localisation", "Localisation"], ["etablissement", "Date d'établissement"]),
      s("Cadre et mission", ["statut", "Statut juridique et accords"], ["fonction", "Fonction stratégique"], ["presence", "Présence militaire documentée"]),
    ],
  },
  zone: {
    singulier: "Zone naturelle",
    pluriel: "Zones naturelles",
    calque: "toggle-natural",
    couleur: "var(--d-cat-3)",
    sections: [
      s("Géographie", ["localisation", "Localisation"], ["superficie", "Superficie"]),
      s("Nature", ["ecosystemes", "Écosystèmes"], ["especes", "Espèces remarquables"]),
      s("Protection", ["protection", "Statut de protection"], ["classement", "Date de classement"], ["importance", "Importance environnementale"]),
    ],
  },
  cable: {
    singulier: "Câble sous-marin",
    pluriel: "Câbles sous-marins",
    calque: "toggle-cables",
    couleur: "var(--d-cat-1)",
    sections: [
      s("Réseau", ["relies", "Pays et territoires reliés"], ["longueur", "Longueur"], ["mise_en_service", "Mise en service"]),
      s("Exploitation", ["operateurs", "Opérateurs"], ["capacite", "Capacité de transmission"]),
      s("Enjeux", ["importance", "Importance pour les communications internationales"]),
    ],
  },
  fleuve: {
    singulier: "Fleuve ou rivière",
    pluriel: "Fleuves et rivières",
    calque: "toggle-rivers-lakes",
    couleur: "var(--d-cat-2)",
    sections: [
      s("Géographie", ["pays", "Pays traversés"], ["source", "Source"], ["embouchure", "Embouchure"], ["longueur", "Longueur"], ["bassin", "Bassin hydrographique"]),
      s("Enjeux", ["economie", "Importance économique"], ["ecologie", "Importance écologique"], ["histoire", "Importance historique"]),
    ],
  },
  lac: {
    singulier: "Lac",
    pluriel: "Lacs",
    calque: "toggle-rivers-lakes",
    couleur: "var(--d-cat-2)",
    sections: [
      s("Géographie", ["pays", "Pays riverains"], ["superficie", "Superficie"], ["bassin", "Bassin hydrographique"]),
      s("Enjeux", ["economie", "Importance économique"], ["ecologie", "Importance écologique"], ["histoire", "Importance historique"]),
    ],
  },
  metropole: { singulier: "Métropole", pluriel: "Grandes métropoles", calque: "toggle-metropoles", couleur: "#ffd23f", sections: sectionsVille },
  capitale: { singulier: "Capitale", pluriel: "Capitales", calque: "toggle-cities", couleur: "#e0202b", sections: sectionsVille },
  territoire: {
    singulier: "Territoire contesté",
    pluriel: "Territoires contestés",
    calque: "toggle-disputed",
    couleur: "var(--d-cat-4)",
    sections: [
      s("Souveraineté et contrôle", ["souverainete", "Souveraineté revendiquée"], ["controle", "Contrôle ou administration effective"], ["reconnaissance", "Reconnaissance internationale"], ["juridique", "Statut juridique international"]),
      s("Informations générales", ["localisation", "Localisation"], ["superficie", "Superficie"], ["population", "Population (année de référence)"], ["villes", "Principales villes"], ["geographie", "Géographie physique"]),
      s("Le différend", ["origine", "Apparition du différend"], ["etapes", "Principales étapes"], ["actuelle", "Situation actuelle"]),
      s("Enjeux géopolitiques", ["strategie", "Importance stratégique"], ["ressources", "Ressources et économie"], ["militaire", "Enjeux militaires"], ["frontieres", "Enjeux maritimes ou frontaliers"], ["organisations", "Positions des organisations internationales"], ["evenements", "Événements récents"]),
    ],
  },
  antarctique: {
    singulier: "Continent à statut particulier",
    pluriel: "Antarctique",
    calque: "",
    couleur: "#7fb8d8",
    sections: [
      s("Situation politique et juridique", ["statut", "Statut juridique"], ["souverainete", "Souveraineté"], ["traite", "Le Traité sur l'Antarctique"], ["dates", "Signature et entrée en vigueur"], ["parties", "États parties"], ["revendications", "Revendications historiques"], ["gel", "Les revendications depuis le Traité"], ["fonctionnement", "Fonctionnement du système du Traité"]),
      s("Informations générales", ["superficie", "Superficie"], ["localisation", "Localisation"], ["physique", "Caractéristiques physiques"], ["regions", "Principales régions"], ["reliefs", "Montagnes et reliefs"], ["climat", "Climat"], ["faune", "Faune et flore"], ["calotte", "Calotte glaciaire"]),
      s("Présence humaine et activités", ["stations", "Stations scientifiques permanentes"], ["etats", "Principaux États présents"], ["recherche", "Recherche scientifique"], ["saisons", "Activités saisonnières"], ["tourisme", "Tourisme"], ["environnement", "Enjeux environnementaux"]),
      s("Enjeux géopolitiques et environnementaux", ["ressources", "Ressources naturelles potentielles"], ["strategie", "Enjeux stratégiques"], ["rechauffement", "Réchauffement climatique"], ["fonte", "Fonte des glaces"], ["biodiversite", "Protection de la biodiversité"], ["science", "Enjeux scientifiques internationaux"]),
    ],
  },
  outremer: {
    singulier: "Territoire ultramarin",
    pluriel: "Outre-mers et territoires autonomes",
    calque: null, // pas de case : l'affichage se commande depuis la fiche du pays (outreMerFiche.ts) ou « Voir sur la carte » (carteOutreMer.voir)
    couleur: "#5fd0c0",
    sections: [
      s("Statut et rattachement", ["statut", "Statut"], ["rattachement", "Rattachement politique et juridique"], ["administration", "Administration"], ["capitale", "Chef-lieu ou capitale"]),
      s("Population et géographie", ["population", "Population"], ["superficie", "Superficie"], ["geographie", "Géographie"]),
      s("Économie", ["economie", "Économie"]),
      s("Histoire", ["histoire", "Repères historiques"], ["particularites", "Particularités"]),
    ],
  },
  patrimoine: {
    singulier: "Bien du patrimoine mondial",
    pluriel: "Biens du patrimoine mondial",
    calque: null, // calque piloté depuis le dossier UNESCO (unescoEtat.ts)
    couleur: "#e08a1e",
    sections: [
      s("Identité", ["nom", "Nom officiel"], ["pays", "Pays concernés"], ["inscription", "Date d'inscription"], ["categorie", "Catégorie"], ["criteres", "Critères d'inscription"], ["composition", "Composition du bien"], ["superficie", "Superficie"]),
      s("Présentation historique et géographique", ["presentation", "Présentation (texte officiel de l'UNESCO)"]),
      s("Valeur patrimoniale", ["synthese", "Valeur universelle exceptionnelle : synthèse (texte officiel, en anglais)"], ["justification", "Justification des critères (texte officiel, en anglais)"], ["integrite", "Intégrité (texte officiel, en anglais)"], ["authenticite", "Authenticité (texte officiel, en anglais)"]),
      s("État de conservation et menaces", ["peril", "Liste du patrimoine mondial en péril"]),
      s("Protection et gestion", ["protection", "Exigences de protection et de gestion (texte officiel, en anglais)"]),
    ],
  },
  immateriel: {
    singulier: "Élément du patrimoine culturel immatériel",
    pluriel: "Éléments du patrimoine culturel immatériel",
    calque: null,
    couleur: "#d9534f",
    sections: [
      s("Identité", ["liste", "Liste d'inscription"], ["pays", "Pays ou communautés d'origine"], ["annee", "Année d'inscription"], ["domaines", "Domaines"], ["page", "Page officielle de l'UNESCO"]),
      s("Pratique, transmission et importance culturelle", ["description", "Description (texte officiel de l'UNESCO)"]),
      s("Lien avec le patrimoine mondial", ["whc", "Biens du patrimoine mondial liés"]),
    ],
  },
  operation: {
    singulier: "Opération de maintien de la paix",
    pluriel: "Opérations de maintien de la paix",
    calque: null, // calque piloté depuis le dossier de l'ONU (onuEtat.ts)
    couleur: "#418fde",
    sections: [
      s("Identité", ["nom", "Nom officiel"], ["sigle", "Sigle"], ["lieu", "Lieu d'intervention"], ["creation", "Date de création"], ["fin", "Date de fin"], ["statut", "Statut actuel"]),
      s("Mandat et objectifs", ["mandat", "Mandat"], ["objectifs", "Objectifs"]),
      s("Contexte historique et politique", ["contexte", "Contexte"]),
      s("Principales étapes", ["etapes", "Évolution"]),
    ],
  },
  ressource: {
    singulier: "Gisement ou zone de ressource naturelle",
    pluriel: "Gisements et zones de ressources naturelles",
    calque: "toggle-ressources",
    couleur: "#8e5bd0",
    sections: [
      s("Identité", ["nom", "Nom du gisement ou de la zone"], ["ressource", "Ressource(s) concernée(s)"], ["pays", "Pays"], ["region", "Région"], ["localisation", "Localisation géographique"], ["type", "Type de gisement"]),
      s("Exploitation", ["etat", "État d'exploitation"], ["exploitants", "Principales entreprises exploitantes"], ["donnees", "Production ou réserves (année et source)"]),
      s("Importance", ["importance", "Importance économique et stratégique"]),
    ],
  },
  merveille: {
    singulier: "Merveille du monde",
    pluriel: "Merveilles du monde",
    calque: null, // pas de case dans la légende : le dossier « Merveilles du monde » commande l'affichage
    couleur: "#e8b21e",
    contenu: true,
    sections: [
      s("Identité", ["nom", "Nom"], ["localisation", "Localisation"], ["pays", "Pays"], ["categorie", "Catégorie"], ["date", "Construction ou formation"]),
      s("Présentation", ["presentation", "Présentation générale"], ["histoire", "Histoire"], ["caracteristiques", "Caractéristiques"]),
      s("Patrimoine", ["importance", "Importance culturelle et patrimoniale"], ["conservation", "État de conservation"], ["unesco", "Classement UNESCO"]),
      s("Ce qui reste discuté", ["incertitudes", "Incertitudes historiques et scientifiques"]),
    ],
  },
  lancement: {
    singulier: "Base de lancement spatial",
    pluriel: "Bases de lancement spatial",
    calque: "toggle-lancement",
    couleur: "#4b57c8",
    contenu: true,
    sections: [
      s("Identité", ["nom", "Nom officiel"], ["pays", "Pays"], ["localisation", "Localisation"], ["date", "Création ou mise en service"], ["organismes", "Organismes responsables"]),
      s("Présentation", ["presentation", "Présentation générale"], ["histoire", "Histoire"], ["role", "Fonction et rôle"], ["lanceurs", "Principaux lanceurs et programmes"]),
      s("Importance", ["importance_sci", "Scientifique"], ["importance_eco", "Économique"], ["importance_geo", "Géopolitique"]),
    ],
  },
  poi: {
    singulier: "Point d'intérêt",
    pluriel: "Points d'intérêt",
    calque: "toggle-pois",
    couleur: "var(--d-cat-4)",
    sections: [
      s("Présentation", ["localisation", "Localisation"], ["categorie", "Catégorie"], ["description", "Description"], ["histoire", "Histoire"]),
      s("Enjeux", ["importance", "Importance culturelle, historique, économique ou stratégique"]),
    ],
  },
};

export type SourceFiche = { titre: string; url: string; consulte: string };
export type ContenuFiche = {
  /** Précision sur la date des chiffres, affichée en tête. */
  avertissement?: string;
  sources: SourceFiche[];
  champs: Record<string, { texte: string; s: number[] }>;
};
export type ContenuCategorie = Record<string, ContenuFiche>;

/** Ce que la carte sait d'un élément (indépendamment du contenu sourcé). */
export type ElementCarte = {
  categorie: Categorie;
  slug: string;
  nom: string;
  /** Qualification propre à cet élément, affichée à la place du nom de la catégorie. */
  surtitre?: string;
  donnees: Champ[]; // [libellé, valeur]
  note?: string | null;
  lon: number | null;
  lat: number | null;
  zoom: number;
};
