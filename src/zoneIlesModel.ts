// Zones de clic invisibles des petites îles : quel pays vise-t-on quand on touche la mer près d'une île ?
// Logique pure (pixels à l'écran), sans carte ni DOM.

/** Rectangle d'une île à l'écran. */
export type Ile = { pays: string; x1: number; y1: number; x2: number; y2: number };

/** Au-delà de cette taille à l'écran, une île se clique toute seule : pas de zone autour. */
export const TAILLE_MAX_PX = 40;
/** Deux pays à moins de cet écart du doigt sont « à égalité » : on demande lequel. */
export const HESITATION_PX = 8;

/**
 * Pays visés, du plus proche au moins proche : [] = pleine mer ; un seul = sans ambiguïté ;
 * plusieurs = les zones se chevauchent et aucun n'est nettement plus près.
 * La zone de chaque île s'arrête à mi-chemin de sa voisine, puisque le plus proche l'emporte.
 */
export function paysVises(iles: Iterable<Ile>, x: number, y: number, rayon: number): string[] {
  const distances = new Map<string, number>();
  for (const i of iles) {
    if (Math.max(i.x2 - i.x1, i.y2 - i.y1) > TAILLE_MAX_PX) continue;
    const d = Math.hypot(Math.max(i.x1 - x, 0, x - i.x2), Math.max(i.y1 - y, 0, y - i.y2));
    if (d <= rayon && d < (distances.get(i.pays) ?? Infinity)) distances.set(i.pays, d);
  }
  const tries = [...distances].sort((a, b) => a[1] - b[1]);
  return tries.filter(([, d]) => d - tries[0][1] < HESITATION_PX).map(([p]) => p);
}
