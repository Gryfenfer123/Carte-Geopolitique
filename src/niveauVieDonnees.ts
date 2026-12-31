// Chargement des fichiers de l'outil « Niveau de vie » (un seul téléchargement, à la première utilisation).
import type { DonneesDetail, DonneesMonde } from "./niveauVieModel";

const memoire = new Map<string, Promise<unknown>>();
function lire<T>(nom: string): Promise<T | null> {
  let p = memoire.get(nom) as Promise<T | null> | undefined;
  if (!p) {
    p = fetch(`${import.meta.env.BASE_URL}data/comparateur/${nom}`)
      .then((r) => (r.ok ? (r.json() as Promise<T>) : null))
      .catch(() => null);
    memoire.set(nom, p);
    // Un échec (réseau coupé) ne doit pas rester mémorisé : on réessaiera à la prochaine ouverture.
    void p.then((d) => d || memoire.delete(nom));
  }
  return p;
}

export const chargerDetail = () => lire<DonneesDetail>("detail.json");
export const chargerMonde = () => lire<DonneesMonde>("monde.json");
