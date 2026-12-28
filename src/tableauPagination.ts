// Découpage du tableau « Favoris » en pages pour l'export PDF. Logique pure (sans DOM), testée par test:tableau.
// Règle : aucun élément n'est coupé. On forme des bandes de haut en bas, puis des pages de gauche à droite.

export type Boite = { id: string; x: number; y: number; w: number; h: number };
export type PageExport = { ids: string[]; x: number; y: number; w: number; h: number };

export function englober(boites: { x: number; y: number; w: number; h: number }[]): { x: number; y: number; w: number; h: number } {
  const x = Math.min(...boites.map((b) => b.x)), y = Math.min(...boites.map((b) => b.y));
  return { x, y, w: Math.max(...boites.map((b) => b.x + b.w)) - x, h: Math.max(...boites.map((b) => b.y + b.h)) - y };
}

/** `largeur` × `hauteur` : surface utile d'une page, en unités du tableau. Un élément plus grand a sa propre page. */
export function paginer(boites: Boite[], largeur: number, hauteur: number): PageExport[] {
  const pages: PageExport[] = [];
  const ajouter = (groupe: Boite[]) => pages.push({ ids: groupe.map((b) => b.id), ...englober(groupe) });
  let reste = [...boites].sort((a, b) => a.y - b.y || a.x - b.x);
  while (reste.length) {
    const haut = reste[0];
    let bande = haut.h > hauteur ? [haut] : reste.filter((b) => b.y + b.h <= haut.y + hauteur);
    const pris = new Set(bande.map((b) => b.id));
    reste = reste.filter((b) => !pris.has(b.id));
    bande = bande.sort((a, b) => a.x - b.x || a.y - b.y);
    while (bande.length) {
      const gauche = bande[0];
      const groupe = gauche.w > largeur ? [gauche] : bande.filter((b) => b.x + b.w <= gauche.x + largeur);
      ajouter(groupe);
      bande = bande.filter((b) => !groupe.includes(b));
    }
  }
  return pages;
}
