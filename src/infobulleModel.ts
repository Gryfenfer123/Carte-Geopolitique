// Placement de l'infobulle de survol de la carte (#tooltip) — logique pure, sans DOM.
// Elle reste ENTIÈRE dans la zone de la carte : décalée horizontalement près des bords, passée sous le curseur si elle ne tient pas au-dessus.
export interface PlaceInfobulle {
  left: number;
  top: number;
  dessous: boolean;
}

/**
 * @param w,h taille mesurée de l'infobulle (texte déjà posé, retours à la ligne compris)
 * @param x,y position du curseur dans la zone de la carte
 * @param zoneL,zoneH taille de la zone de la carte
 */
export function placerInfobulle(w: number, h: number, x: number, y: number, zoneL: number, zoneH: number, marge = 8, ecart = 12): PlaceInfobulle {
  const maxLeft = Math.max(marge, zoneL - w - marge);
  const left = Math.min(Math.max(x - w / 2, marge), maxLeft);
  const auDessus = y - ecart - h;
  const dessous = auDessus < marge;
  let top = dessous ? y + ecart + 12 : auDessus; // sous le curseur : on dégage la pointe de la flèche
  top = Math.min(Math.max(top, marge), Math.max(marge, zoneH - h - marge));
  return { left, top, dessous };
}
