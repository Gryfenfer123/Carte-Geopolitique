// Pile des « couches » ouvertes au-dessus de la carte — logique pure, sans DOM (la partie qui touche la page est navHistory.ts).
//
// Une couche = ce qui s'ouvre par-dessus la carte : la fiche d'un pays, un panneau, un niveau du dossier, l'arbre, la frise…
// On les garde dans l'ordre où elles sont apparues : la dernière de la liste est celle que « Retour » doit fermer.

/** Nom d'une couche ouverte. Exemples : "panneau:fiche-panel", "dossier:1", "dossier:2", "arbre", "frise", "historique". */
export type Cle = string;

/**
 * Met la pile à jour : on garde, dans leur ordre, les couches qui sont toujours ouvertes, puis on ajoute les nouvelles
 * (dans l'ordre où `ouvertes` les donne — c'est-à-dire en cas d'apparition simultanée, l'ordre du site : panneaux, dossier, arbre, frise).
 */
export function actualiserPile(pile: readonly Cle[], ouvertes: readonly Cle[]): Cle[] {
  const encoreOuvertes = new Set(ouvertes);
  const resultat = pile.filter((c) => encoreOuvertes.has(c));
  const presentes = new Set(resultat);
  for (const c of ouvertes) {
    if (!presentes.has(c)) {
      resultat.push(c);
      presentes.add(c);
    }
  }
  return resultat;
}

/** Combien d'entrées d'historique ajouter (positif) ou retirer (négatif) pour que l'historique ait la hauteur de la pile. */
export function ecartHistorique(hauteurHistorique: number, hauteurPile: number): number {
  return hauteurPile - hauteurHistorique;
}

/** Ce que l'on peut lire dans la page à propos du dossier d'un pays. */
export type EtatDossier = {
  /** Le dossier est ouvert (plein écran). */
  ouvert: boolean;
  /** La page d'une catégorie (ou « Toutes les entrées ») est affichée. */
  categorie: boolean;
  /** Le texte d'une entrée est affiché. */
  lecture: boolean;
  /** Titre de la page de catégorie, par exemple « Économie › Commerce › Routes » (une flèche « › » par niveau de plus). */
  titre: string;
};

/**
 * Nombre de niveaux ouverts dans le dossier : 0 = fermé, 1 = sommaire, puis un de plus pour la catégorie,
 * un par sous-catégorie, et un pour le texte d'une entrée. Chaque niveau est une « page » où « Retour » remonte d'un cran.
 */
export function niveauxDossier(e: EtatDossier): number {
  if (!e.ouvert) return 0;
  let n = 1; // le sommaire
  if (e.categorie || e.lecture) {
    // Quand on lit une entrée, la page de catégorie est cachée mais son titre est resté : c'est elle qu'on retrouvera en remontant.
    const morceaux = e.titre.split("›").map((s) => s.trim()).filter(Boolean);
    n += Math.max(1, morceaux.length);
  }
  if (e.lecture) n += 1;
  return n;
}

/** Les noms des couches d'un dossier à `n` niveaux : "dossier:1" … "dossier:n". */
export function clesDossier(n: number): Cle[] {
  return Array.from({ length: n }, (_, i) => "dossier:" + (i + 1));
}
