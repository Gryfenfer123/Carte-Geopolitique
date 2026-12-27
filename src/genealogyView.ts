// Vue initiale d'un arbre à l'ouverture (demande de Martin, 2026-12-27 : arbres grands mais lisibles).
// Logique pure, sans DOM. Avant, la vue était centrée près de l'origine (0,0) : un arbre dont les cartes
// sont ailleurs semblait vide. On cadre maintenant la largeur de l'arbre, en partant de la première
// génération (le haut), sans descendre sous un zoom où les noms restent lisibles.

export type Bounds = { minX: number; minY: number; maxX: number; maxY: number };
export type ViewTransform = { k: number; x: number; y: number };

export function boundsOf(pts: { x: number; y: number }[], cardW: number, cardH: number): Bounds | null {
  if (!pts.length) return null;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const p of pts) {
    minX = Math.min(minX, p.x);
    minY = Math.min(minY, p.y);
    maxX = Math.max(maxX, p.x + cardW);
    maxY = Math.max(maxY, p.y + cardH);
  }
  return { minX, minY, maxX, maxY };
}

/**
 * Zoom = largeur de l'arbre dans la fenêtre, mais jamais plus de 1 ni moins de `minReadable`.
 * Position : arbre centré à l'horizontale s'il est plus étroit que la fenêtre, sinon centré sur `focusX` (la souche) ;
 * toujours calé sur le haut (première génération).
 */
export function initialView(b: Bounds, wrapW: number, wrapH: number, focusX?: number, minReadable = 0.2, margin = 60): ViewTransform {
  const w = b.maxX - b.minX;
  const h = b.maxY - b.minY;
  const fitAll = Math.min((wrapW - 2 * margin) / w, (wrapH - 2 * margin) / h);
  const fitWidth = (wrapW - 2 * margin) / w;
  // petit arbre : tout voir d'un coup ; grand arbre : largeur, plancher de lisibilité
  const k = Math.min(1, fitAll >= minReadable ? fitAll : Math.max(minReadable, fitWidth));
  // arbre plus large que la fenêtre : on centre sur la souche (première génération), pas sur le bord gauche
  const x = w * k + 2 * margin <= wrapW ? (wrapW - w * k) / 2 - b.minX * k : focusX !== undefined ? wrapW / 2 - focusX * k : margin - b.minX * k;
  const y = h * k + 2 * margin <= wrapH ? (wrapH - h * k) / 2 - b.minY * k : margin - b.minY * k;
  return { k, x, y };
}

/** Abscisse moyenne (centre des cartes) de la première rangée : là où commence l'arbre. */
export function topRowCenterX(pts: { x: number; y: number }[], cardW: number, cardH: number): number | undefined {
  if (!pts.length) return undefined;
  const top = Math.min(...pts.map((p) => p.y));
  const row = pts.filter((p) => p.y < top + cardH / 2);
  return row.reduce((s, p) => s + p.x + cardW / 2, 0) / row.length;
}
