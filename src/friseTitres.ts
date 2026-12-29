// ---------------------------------------------------------------------------
// Frises — taille des cartes d'événements selon la longueur du titre.
// Logique pure (aucun accès au DOM) : on lui passe une fonction qui mesure un texte en pixels.
// Règle : jamais de titre coupé. Si le titre est long, la carte s'élargit jusqu'à une largeur
// maximale, puis le titre passe à la ligne (la carte s'agrandit en hauteur).
// ---------------------------------------------------------------------------

export type Mesure = (texte: string) => number;

/** Nombre de lignes nécessaires pour écrire `texte` dans `largeur` pixels (retour à la ligne par mots). */
export function nombreDeLignes(texte: string, largeur: number, mesure: Mesure): number {
  const mots = texte.split(/\s+/).filter(Boolean);
  if (!mots.length) return 1;
  let lignes = 1;
  let courante = "";
  for (const mot of mots) {
    const essai = courante ? courante + " " + mot : mot;
    if (courante && mesure(essai) > largeur) {
      lignes++;
      courante = mot;
    } else {
      courante = essai;
    }
    // Un mot plus long qu'une ligne est coupé par le navigateur (overflow-wrap) : on compte ses lignes en plus.
    const w = mesure(courante);
    if (w > largeur) lignes += Math.floor(w / largeur);
  }
  return lignes;
}

/** Largeur de carte : assez large pour le titre sur une ligne, bornée entre `min` et `max`. */
export function largeurCarte(texte: string, mesure: Mesure, marges: number, min: number, max: number): number {
  const voulue = Math.ceil(mesure(texte) * 1.06) + marges; // 6 % de sécurité : les polices varient d'un écran à l'autre
  return Math.max(min, Math.min(max, voulue));
}
