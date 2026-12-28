// Retour à la lecture : pile des « endroits de lecture » quittés en cliquant sur un lien interne. Logique pure, sans DOM.
// Chaque lien cliqué EMPILE l'endroit où l'on était (fiche, passage, défilement) ; « Retour » DÉPILE le dernier.
// Exemple : texte A → (lien) frise B → fiche C → (lien) arbre D : la pile est [A, C] ; deux retours ramènent à C puis à A.

export type Reprise<T = unknown> = {
  /** Identifie l'endroit (dossier + page + fiche lue) : deux reprises de même clé sont le même endroit. */
  cle: string;
  /** Texte affiché sur le bouton (« Titre de la fiche — Dossier »). */
  titre: string;
  /** Tout ce qu'il faut pour revenir exactement (défilement compris). */
  donnees: T;
};

export const PILE_MAX = 30;

/** Ajoute un endroit. Même endroit que le dernier (lien cliqué deux fois depuis la même page) : on remplace, sans doublon. */
export function empiler<T>(pile: readonly Reprise<T>[], r: Reprise<T>, max: number = PILE_MAX): Reprise<T>[] {
  const base = pile.length && pile[pile.length - 1].cle === r.cle ? pile.slice(0, -1) : pile.slice();
  base.push(r);
  return base.length > max ? base.slice(base.length - max) : base;
}

/** Retire le dernier endroit : `reprise` est celui où revenir (null si la pile est vide). */
export function depiler<T>(pile: readonly Reprise<T>[]): { reprise: Reprise<T> | null; pile: Reprise<T>[] } {
  if (!pile.length) return { reprise: null, pile: [] };
  return { reprise: pile[pile.length - 1], pile: pile.slice(0, -1) };
}

/** Clé d'un endroit de lecture du dossier. */
export const cleLecture = (p: { type: string; id: string; mode: string; categorie: string; chemin: readonly string[]; entree: string | null }): string =>
  [p.type, p.id, p.mode, p.categorie, p.chemin.join(">"), p.entree ?? ""].join("|");

/** Texte du bouton : « Retour à la lecture » + où l'on revient ; plusieurs niveaux possibles = nombre ajouté. */
export function libelleRetour(pile: readonly Reprise[]): { principal: string; detail: string } {
  const haut = pile[pile.length - 1];
  if (!haut) return { principal: "", detail: "" };
  return { principal: "Retour à la lecture", detail: haut.titre + (pile.length > 1 ? " (" + pile.length + " retours possibles)" : "") };
}
