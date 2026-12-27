// Fiches des éléments de la carte (ports, détroits, pipelines…) — demande de Martin, 2026-12-27.
// Ce fichier : la STRUCTURE des fiches, sans écran. Quels champs pour quelle catégorie, et la forme du contenu sourcé
// (public/data/fiches/<categorie>.json). Règle : un champ sans contenu sourcé n'est jamais deviné, il est annoncé « pas encore documenté ».

export type Categorie = "port" | "detroit" | "pipeline" | "base" | "zone" | "cable" | "fleuve" | "lac" | "poi";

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
  donnees: Champ[]; // [libellé, valeur]
  note?: string | null;
  lon: number | null;
  lat: number | null;
  zoom: number;
};
