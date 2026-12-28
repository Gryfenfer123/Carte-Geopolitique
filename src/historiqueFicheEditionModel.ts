// ---------------------------------------------------------------------------
// Carte historique — modification des fiches d'État (demande de Martin, 2026-12-28). Logique pure, sans écran.
// On réutilise l'éditeur commun des fiches (ficheEditionUi.ts) et sa table `carte_fiches` (design_v10) : aucune nouvelle table.
// Ici : seulement l'identité d'une fiche modifiée.
// ---------------------------------------------------------------------------

/** Catégorie des fiches d'État dans `carte_fiches` (les autres fiches du site ont la leur : ports, détroits…). */
export const CATEGORIE_ETAT = "etat-historique";

/**
 * Clé d'une fiche d'État modifiée : nom d'origine (Cliopatria) | identifiant Wikidata | première année d'existence.
 * Chaque État de la carte historique (chaque entité, à une période précise) a SA clé : deux États du même nom, ou deux régimes successifs
 * sur un même territoire, n'ont jamais la même fiche ; elle ne touche ni la fiche d'un pays actuel ni celle d'une autre période.
 * (Pas de numéro d'ordre des données : il peut changer à chaque mise à jour.)
 */
export function cleEtat(nomSource: string, qid: string, debut: number): string {
  return `${nomSource}|${qid}|${debut}`.slice(0, 200);
}
