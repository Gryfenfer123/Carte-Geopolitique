// ---------------------------------------------------------------------------
// Noms des organisations posés sur la carte (option, test demandé par Martin).
//
// Où poser le nom ? Pour une organisation compacte (Mercosur) : au centre de ses pays. Pour une organisation
// dispersée (OTAN : Amérique du Nord + Europe), un nom au milieu de l'Atlantique n'aurait pas de sens : on prend
// le groupe de pays voisins le plus « lourd » (par surface) et on pose le nom au centre de ce groupe.
// La décision (quel groupe, où) est pure et testée ; le dessin est à part.
// ---------------------------------------------------------------------------

export type Spot = { iso3: string; lon: number; lat: number; weight: number };

const R_KM = 6371;

/** Distance entre deux points (km), grand cercle. Pure. */
export function distanceKm(a: { lon: number; lat: number }, b: { lon: number; lat: number }): number {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLon = (b.lon - a.lon) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * R_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Rayon (km) en dessous duquel deux pays sont « voisins » pour le choix de l'endroit du nom. */
export const NEIGHBOUR_KM = 3500;

/**
 * Parmi les pays d'une organisation, renvoie les codes du groupe de voisins le plus lourd.
 * Pour chaque pays, on additionne le poids des pays situés à moins de NEIGHBOUR_KM ; le meilleur gagne.
 */
export function heaviestCluster(spots: Spot[]): string[] {
  if (spots.length <= 1) return spots.map((s) => s.iso3);
  let best: { score: number; isos: string[] } = { score: -1, isos: [] };
  spots.forEach((c) => {
    const near = spots.filter((o) => distanceKm(c, o) <= NEIGHBOUR_KM);
    const score = near.reduce((sum, o) => sum + o.weight, 0);
    if (score > best.score) best = { score, isos: near.map((o) => o.iso3) };
  });
  return best.isos;
}

export type LabelBox = { id: string; name: string; color: string; x: number; y: number; w: number };

/** Taille de police (px) selon la largeur occupée par le groupe de pays à l'écran et la longueur du nom. Pure. */
export function labelFontSize(widthPx: number, name: string): number {
  const fit = (widthPx * 0.9) / Math.max(4, name.length * 0.62);
  return Math.max(11, Math.min(30, fit));
}

/** Décale vers le bas les étiquettes qui se chevaucheraient. Pure ; renvoie les ordonnées corrigées dans le même ordre. */
export function spreadLabels(boxes: { x: number; y: number; size: number; width: number }[]): number[] {
  const order = boxes.map((_, i) => i).sort((a, b) => boxes[a].y - boxes[b].y);
  const placed: { x: number; y: number; size: number; width: number }[] = [];
  const ys = boxes.map((b) => b.y);
  order.forEach((i) => {
    const b = { ...boxes[i] };
    placed.forEach((p) => {
      const overlapX = Math.abs(p.x - b.x) < (p.width + b.width) / 2;
      if (overlapX && Math.abs(p.y - b.y) < (p.size + b.size) / 2 + 2) b.y = p.y + (p.size + b.size) / 2 + 2;
    });
    ys[i] = b.y;
    placed.push(b);
  });
  return ys;
}

const SVG_NS = "http://www.w3.org/2000/svg";

/** Calque des noms, créé une fois juste APRÈS le calque des contours (donc dessus). */
export function ensureLabelsLayer(outlines: SVGGElement): SVGGElement {
  const parent = outlines.parentNode as SVGElement;
  let layer = parent.querySelector<SVGGElement>(":scope > g.group-labels");
  if (!layer) {
    layer = document.createElementNS(SVG_NS, "g");
    layer.setAttribute("class", "group-labels");
    layer.style.pointerEvents = "none";
    outlines.after(layer);
  }
  return layer;
}

export function renderLabels(layer: SVGGElement, labels: LabelBox[]) {
  layer.replaceChildren();
  const metrics = labels.map((l) => ({ x: l.x, y: l.y, size: labelFontSize(l.w, l.name), width: l.name.length * 0.62 * labelFontSize(l.w, l.name) }));
  const ys = spreadLabels(metrics);
  labels.forEach((l, i) => {
    const t = document.createElementNS(SVG_NS, "text");
    t.setAttribute("x", String(l.x));
    t.setAttribute("y", String(ys[i]));
    t.setAttribute("text-anchor", "middle");
    t.setAttribute("dominant-baseline", "central");
    t.setAttribute("class", "group-label");
    t.style.fontSize = metrics[i].size + "px";
    t.style.setProperty("--gc", l.color);
    t.textContent = l.name;
    layer.appendChild(t);
  });
}
