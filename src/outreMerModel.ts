// Placement des noms d'outre-mers sans chevauchement (logique pure, sans écran).

export type Etiquette = { x: number; y: number; texte: string };

/** Rectangle approximatif d'un nom posé à droite de son point (police 11 px). */
const boite = (e: Etiquette) => ({ x1: e.x + 5, y1: e.y - 8, x2: e.x + 9 + e.texte.length * 6.3, y2: e.y + 8 });

/** Indices des noms affichables, dans l'ordre de priorité de la liste : un nom qui en recouvre un autre attend le zoom. */
export function nomsSansChevauchement(liste: Etiquette[]): Set<number> {
  const pris: ReturnType<typeof boite>[] = [];
  const gardes = new Set<number>();
  liste.forEach((e, i) => {
    const b = boite(e);
    if (pris.some((p) => b.x1 < p.x2 && b.x2 > p.x1 && b.y1 < p.y2 && b.y2 > p.y1)) return;
    pris.push(b);
    gardes.add(i);
  });
  return gardes;
}
