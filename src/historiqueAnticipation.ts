// ---------------------------------------------------------------------------
// Carte historique — ouvrir plus vite : préparer les données avant le clic.
//
//  - au calme (quelques secondes après l'affichage du site) : les petits fichiers (index, noms français, couleurs : ≈ 0,2 Mo) ;
//  - sur ordinateur avec une bonne connexion, quelques secondes plus tard, une fois le reste chargé : aussi les tracés de
//    l'année de départ (≈ 2 Mo), sans attendre de clic (demande de Martin, 2026-12-26, voir docs/DECISIONS.md) ;
//  - ailleurs, seulement quand on approche du bouton (souris, clavier ou doigt) : les fichiers de tracés de l'année de départ (≈ 2 Mo).
// Rien du tout si le navigateur est en mode « économie de données ».
// ---------------------------------------------------------------------------

import { anticiperDonneesLegeres, anticiperOuverture } from "./historiqueData";
import { connexionConfortable } from "./memoireDonnees";

// Laisse d'abord passer la carte, le contenu et les bannières.
const APRES_LE_RESTE = 6_000;

type ConnexionEconome = { connection?: { saveData?: boolean } };

export function brancherAnticipation(): void {
  const bouton = document.getElementById("historical-toggle-btn");
  if (!bouton || bouton.dataset.anticipation) return;
  bouton.dataset.anticipation = "1";
  if ((navigator as ConnexionEconome).connection?.saveData === true) return;
  for (const evenement of ["pointerenter", "focus", "touchstart"]) {
    bouton.addEventListener(evenement, () => anticiperOuverture(), { once: true, passive: true });
  }
  const auCalme: (f: () => void) => void = "requestIdleCallback" in window ? (f) => window.requestIdleCallback(f) : (f) => window.setTimeout(f, 1500);
  auCalme(anticiperDonneesLegeres);
  if (connexionConfortable()) window.setTimeout(() => auCalme(() => anticiperOuverture()), APRES_LE_RESTE);
}
