// Chargement « à la demande » des grands écrans (arbres, frises, carte historique).
// Leur code n'est téléchargé et exécuté qu'à la première ouverture (ou en tâche de fond,
// une fois le site affiché). Sans DOM ni dépendance.

/** Ne charge qu'une fois ; en cas d'échec, l'essai suivant recommence. */
export function uneSeuleFois<T>(charger: () => Promise<T>, enCasDEchec: () => void): () => Promise<T> {
  let promesse: Promise<T> | null = null;
  return () =>
    (promesse ??= charger().catch((erreur) => {
      promesse = null;
      enCasDEchec();
      throw erreur;
    }));
}
