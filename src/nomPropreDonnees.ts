// Données du filtre des liens automatiques : dictionnaire des mots communs et noms de lieux connus. Chargées une seule fois.
import { decoderMots, normaliser, type Vocabulaire } from "./nomPropre";

let vocabulaire: Vocabulaire | null = null;
let attente: Promise<void> | null = null;
export const vocabulaireCharge = (): Vocabulaire | null => vocabulaire;

const lire = (f: string) => fetch(import.meta.env.BASE_URL + "data/" + f).then((r) => (r.ok ? r : Promise.reject(new Error(f))));

export function chargerVocabulaire(): Promise<void> {
  if (vocabulaire) return Promise.resolve();
  attente ??= Promise.all([
    lire("raw/MOTS_COMMUNS_FR.txt").then((r) => r.text()),
    lire("raw/CITIES.json").then((r) => r.json() as Promise<{ n: string }[]>),
    lire("fiches/noms_fleuves.json").then((r) => r.json() as Promise<Record<string, string>>),
    lire("fiches/noms_lacs.json").then((r) => r.json() as Promise<Record<string, string>>),
    lire("raw/FR_NAMES.json").then((r) => r.json() as Promise<Record<string, string>>),
  ])
    .then(([mots, villes, fleuves, lacs, pays]) => {
      // Lieux dont le nom est aussi un mot du dictionnaire (Paris, Orange, la Somme…).
      const noms = [...villes.map((c) => c.n), ...Object.values(fleuves), ...Object.values(lacs), ...Object.values(pays), "Écosse", "Somme", "Seine", "Lot", "Orne", "Aube", "Eure"];
      vocabulaire = { mots: decoderMots(mots), noms: new Set(noms.map(normaliser)) };
    })
    .catch((e) => {
      console.error("Liens automatiques : dictionnaire non chargé", e);
      attente = null;
    });
  return attente;
}
