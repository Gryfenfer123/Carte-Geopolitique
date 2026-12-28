// Colonne en haut à gauche de la carte : tout ce qui décrit les couches affichées s'y empile, sans se recouvrir
// (« Affiché sur la carte », puis les légendes comme celle de l'UNESCO).
import "./colonneInfos.css";

export function colonneInfos(): HTMLElement {
  let colonne = document.getElementById("infos-carte");
  if (!colonne) {
    colonne = document.createElement("div");
    colonne.id = "infos-carte";
    document.body.appendChild(colonne);
  }
  return colonne;
}
