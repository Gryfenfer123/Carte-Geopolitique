// Tutoriels : forme d'une visite et calcul de la place de la carte explicative. Sans DOM.

export type Etape = {
  titre: string;
  texte: string;
  /** Éléments à entourer : le premier visible l'emporte ; aucun visible → la carte s'affiche seule. */
  cibles?: string[];
  /** Endroit du site où se passe l'étape : il est ouvert au besoin avant de l'afficher. */
  lieu?: "carte" | "favoris";
};

export type Tutoriel = { id: string; titre: string; resume: string; etapes: Etape[] };

export type Rect = { x: number; y: number; w: number; h: number };
type Taille = { w: number; h: number };

const borner = (v: number, min: number, max: number) => Math.max(min, Math.min(v, Math.max(min, max)));

/** Place la carte à côté de l'élément entouré sans le recouvrir ; sinon (pas d'élément, ou trop grand) en bas à droite. */
export function placer(cible: Rect | null, carte: Taille, fenetre: Taille, marge = 16): { x: number; y: number } {
  const coin = { x: fenetre.w - carte.w - marge, y: fenetre.h - carte.h - marge };
  if (!cible) return coin;
  const y = borner(cible.y, marge, coin.y);
  const x = borner(cible.x, marge, coin.x);
  if (cible.x + cible.w + marge + carte.w <= coin.x + carte.w) return { x: cible.x + cible.w + marge, y };
  if (cible.x - marge - carte.w >= marge) return { x: cible.x - marge - carte.w, y };
  if (cible.y + cible.h + marge + carte.h <= coin.y + carte.h) return { x, y: cible.y + cible.h + marge };
  if (cible.y - marge - carte.h >= marge) return { x, y: cible.y - marge - carte.h };
  return coin;
}
