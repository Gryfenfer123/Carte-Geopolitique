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

export type FormeTimbre = "cote" | "plein";

/**
 * Met l'habillage timbre : « cote » = panneau à droite (fiche d'un pays, d'un détroit…), « plein » = grande fiche
 * qui occupe l'écran avec les mêmes marges de chaque côté. Les écrans qui passent de l'un à l'autre rappellent la fonction.
 */
export function habillerTimbre(panneau: HTMLElement, forme: FormeTimbre = "cote"): HTMLElement {
  const feuille = feuilleTimbre(panneau);
  panneau.classList.toggle("timbre-lateral", forme === "cote");
  panneau.classList.toggle("timbre-plein", forme === "plein");
  feuille.classList.add("d-perfo");
  return feuille;
}
