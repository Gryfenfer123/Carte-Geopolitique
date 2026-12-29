// Mention du bas d'une fiche : « Fiche créée le 12 janvier 2026 · Modifiée le 6 octobre 2026 ».
// La partie « Modifiée » n'apparaît que si la fiche a réellement été modifiée après sa création (jamais de date artificielle).
// Logique pure, sans DOM. La date de modification vient de la base (déclencheur design_v13 : posée par le serveur, seulement quand le contenu change).

/** Écart minimal (secondes) entre création et dernière modification pour parler de « modification » (les fiches créées par script ont des horloges quasi égales). */
export const ECART_MODIFICATION_S = 5;

export type Formateur = (iso: string) => string;

export function modifieeApresCreation(creee: string | null | undefined, modifiee: string | null | undefined): boolean {
  if (!creee || !modifiee) return false;
  const c = Date.parse(creee), m = Date.parse(modifiee);
  return Number.isFinite(c) && Number.isFinite(m) && m - c > ECART_MODIFICATION_S * 1000;
}

/** Texte de la mention ; vide (donc masquée) si la date de création est inconnue. */
export function mentionDates(creee: string | null | undefined, modifiee: string | null | undefined, formater: Formateur): string {
  const c = creee ? formater(creee) : "";
  if (!c) return "";
  const m = modifieeApresCreation(creee, modifiee) ? formater(modifiee as string) : "";
  return "Fiche créée le " + c + (m ? " · Modifiée le " + m : "");
}
