// ---------------------------------------------------------------------------
// Carte historique — drapeau d'un État à une année donnée (logique pure, sans écran).
//
// Les données (drapeaux.json) sont construites par scripts/historique/preparer_drapeaux.py : un drapeau n'y figure que si Wikidata et
// le nom du fichier sur Wikimedia Commons donnent la même période. Ici on ne fait que choisir, pour une année, la période qui la contient.
// Jamais de drapeau « par défaut » ni de drapeau actuel : sans période qui contienne l'année, il n'y a pas de drapeau.
// ---------------------------------------------------------------------------

/** [début, fin (null = jusqu'à la fin de l'État), fichier image, licence, page Commons, titre du fichier] */
export type PeriodeDrapeau = [debut: number, fin: number | null, fichier: string, licence: string, page: string, titre: string, nature?: NatureEmbleme | null, confiance?: "unique"];
/** Nature de l'image quand elle n'est pas un drapeau daté : « associe » = drapeau associé à l'État ; sinon la nature exacte de l'emblème. */
export type NatureEmbleme = "associe" | "banniere" | "etendard" | "blason" | "embleme" | "sceau" | "reconstitution";
/** Mots affichés : nom (« Blason »), et article + nom (« le blason »). */
export const NATURES: Record<NatureEmbleme | "drapeau", { nom: string; genre: "m" | "f" }> = {
  drapeau: { nom: "drapeau", genre: "m" },
  associe: { nom: "drapeau", genre: "m" },
  banniere: { nom: "bannière", genre: "f" },
  etendard: { nom: "étendard", genre: "m" },
  blason: { nom: "blason", genre: "m" },
  embleme: { nom: "emblème", genre: "m" },
  sceau: { nom: "sceau", genre: "m" },
  reconstitution: { nom: "reconstitution moderne", genre: "f" },
};
/** Clé d'un État dans drapeaux.json : son identifiant Wikidata, ou « nom:… » quand la carte n'en donne pas. */
export function cleDrapeau(qid: string | null | undefined, nomSource: string): string {
  return qid || "nom:" + nomSource;
}

// nature « associe » : drapeau associé à l'État sans date établie (usage traditionnel ou reconstitué) ; absent = drapeau daté et confirmé.
export type Drapeaux = { version: string; parQid: Record<string, PeriodeDrapeau[]> };

/**
 * Le drapeau en vigueur pour cet État cette année, ou null.
 * Les bornes sont comprises. L'année d'un changement (fin d'un drapeau = début du suivant) appartient au NOUVEAU drapeau :
 * c'est l'année où il est adopté ; on ne peut pas être plus précis avec des années entières.
 */
export function drapeauPourAnnee(d: Drapeaux | null, qid: string, annee: number): PeriodeDrapeau | null {
  const liste = d?.parQid[qid];
  if (!liste) return null;
  let choisi: PeriodeDrapeau | null = null;
  for (const p of liste) {
    if (annee < p[0] || (p[1] !== null && annee > p[1])) continue;
    if (!choisi || p[0] > choisi[0]) choisi = p;
  }
  return choisi;
}
