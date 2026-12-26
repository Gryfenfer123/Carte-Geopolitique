// Couleurs des États par FAMILLE (lignée d'États), voir docs/DECISIONS.md et scripts/historique/construire_familles.py.
// Logique pure (sans DOM) : le fichier couleurs.json est produit par le script ; ici on ne fait que le lire.
// (extension .ts écrite en toutes lettres : permet à scripts/historique/tester-couleurs.mjs de lancer ce fichier tel quel avec Node)
import { couleurDuGroupe, nomSansParentheses } from "./historiqueModel.ts";
import type { HistoriqueIndex, Ligne } from "./historiqueModel.ts";

// Les trois tables ont une entrée par État (« Kingdom of France ») et, SEULEMENT quand la couleur change selon l'ensemble
// auquel Cliopatria rattache l'État à ce moment-là, une entrée « État|ensemble » (ex. « Swiss Confederation|(Holy Roman Empire) »).
export type CouleursFamilles = {
  version: number;
  unites: Record<string, string>; // unité de couleur → libellé (ex. "f:rome" → "Rome et Byzance")
  couleurs: Record<string, [string, string]>; // clé → [remplissage, contour]
  unite_de: Record<string, string>; // clé → unité
};

/** L'ensemble de la ligne tel qu'écrit dans la source (ex. « (Holy Roman Empire) »), « » si elle n'en a pas. */
export function ensembleDeLigne(index: HistoriqueIndex, ligne: Ligne): string {
  return ligne[4] >= 0 ? index.noms[ligne[4]] : "";
}

/** L'entrée du tableau pour cet État À CE MOMENT : l'exception « État|ensemble » si elle existe, sinon celle de l'État. */
function entree<T>(table: Record<string, T> | undefined, nomEntite: string, ensemble: string): T | undefined {
  const sans = nomSansParentheses(nomEntite);
  return (ensemble ? table?.[sans + "|" + ensemble] : undefined) ?? table?.[sans];
}

/** Couleur d'une ligne : celle du fichier si on la connaît, sinon l'ancienne couleur tirée du nom. */
export function couleurEntite(c: CouleursFamilles | null, nomEntite: string, groupe: string, ensemble = ""): { remplissage: string; contour: string } {
  const v = entree(c?.couleurs, nomEntite, ensemble);
  return v ? { remplissage: v[0], contour: v[1] } : couleurDuGroupe(groupe);
}

/** Clé de surbrillance : l'unité de couleur (famille, ensemble…) si connue, sinon le groupe. */
export function cleUnite(c: CouleursFamilles | null, nomEntite: string, groupe: string, ensemble = ""): string {
  return entree(c?.unite_de, nomEntite, ensemble) ?? groupe;
}

/** Libellé de la famille si la ligne appartient à une famille de couleurs (convention), sinon null. */
export function familleDe(c: CouleursFamilles | null, nomEntite: string, ensemble = ""): string | null {
  const u = entree(c?.unite_de, nomEntite, ensemble);
  return u && u.startsWith("f:") ? c!.unites[u] ?? null : null;
}
