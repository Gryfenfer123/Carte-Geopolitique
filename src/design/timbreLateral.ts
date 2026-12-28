// Composant commun des fiches latérales « timbre » : bord dentelé, ombre, largeur et marges identiques à la fiche d'un pays.
// Le bord dentelé est un masque, qui coupe aussi l'ombre : l'ombre est donc portée par le panneau (extérieur) et le masque
// par une « feuille » intérieure qui contient tout le contenu. Style : src/design/timbre.css.

/** Renvoie la feuille intérieure du panneau, en la créant (et en y rangeant le contenu actuel) au premier appel. */
export function feuilleTimbre(panneau: HTMLElement): HTMLElement {
  const existante = panneau.querySelector<HTMLElement>(":scope > .timbre-feuille");
  if (existante) return existante;
  const feuille = document.createElement("div");
  feuille.className = "timbre-feuille";
  feuille.append(...Array.from(panneau.childNodes));
  panneau.append(feuille);
  return feuille;
}

/** Met l'habillage timbre sur un panneau latéral (fiche d'un pays, aperçu d'un élément, fiche de groupe). */
export function habillerTimbre(panneau: HTMLElement): HTMLElement {
  const feuille = feuilleTimbre(panneau);
  panneau.classList.add("timbre-lateral");
  feuille.classList.add("d-perfo");
  return feuille;
}
