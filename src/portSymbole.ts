// Symbole des ports : une ancre marine bleue (demande de Martin, 2026-12-29). Un seul tracé, utilisé par la carte ET par
// la légende, pour que les deux soient exactement identiques. Couleur : --port (styles/carte.css).

/** Tracé plein, centré sur (0, 0), de -8 à 8 : anneau, tige, barre et bras à deux pointes. */
export const ANCRE =
  "M0,-8A2.6,2.6,0,1,1,0,-2.8A2.6,2.6,0,1,1,0,-8ZM0,-6.5A1.1,1.1,0,1,0,0,-4.3A1.1,1.1,0,1,0,0,-6.5Z" +
  "M-1.1,-3.2H1.1V5.6H-1.1Z" +
  "M-4,-1.8H4V0.1H-4Z" +
  "M-7.4,0.6L-3.6,2.3L-5,3C-4.2,4.5,-2.6,5.4,-1,5.6L1,5.6C2.6,5.4,4.2,4.5,5,3L3.6,2.3L7.4,0.6L7.6,4.9L6.4,4.1C5.2,6.6,2.6,7.8,0,8.2C-2.6,7.8,-5.2,6.6,-6.4,4.1L-7.6,4.9Z";

/** La même ancre pour la légende. */
export const ANCRE_LEGENDE = `<svg class="ancre-legende" viewBox="-9 -9 18 18" aria-hidden="true"><path class="port" d="${ANCRE}"/></svg>`;
