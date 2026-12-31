// Horloge d'une animation dessinée image par image : pause, reprise, et arrêt tout seul quand le dessin quitte la page.
export type Boucle = { enPause: () => boolean; regler: (pause: boolean) => void };

export function boucle(dessin: Element, avancer: (secondes: number) => void, surPause?: (pause: boolean) => void): Boucle {
  let pause = true;
  let image = 0;
  let avant = 0;
  let vu = false;
  const pas = (t: number): void => {
    image = 0;
    if (dessin.isConnected) vu = true;
    else if (vu) return; // l'écran ou la fiche est fermé
    // Le bouton du haut arrête tout ; une partie cachée n'est pas recalculée.
    const actif = dessin.isConnected && !dessin.closest(".bio-pause") && dessin.getClientRects().length > 0;
    if (actif && avant) avancer(Math.min(0.05, (t - avant) / 1000));
    avant = t;
    if (!pause && !image) image = requestAnimationFrame(pas);
  };
  const regler = (arret: boolean): void => {
    pause = arret;
    avant = 0;
    cancelAnimationFrame(image);
    image = arret ? 0 : requestAnimationFrame(pas);
    surPause?.(arret);
  };
  return { enPause: () => pause, regler };
}
