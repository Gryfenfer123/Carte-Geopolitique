// Éléments d'écran communs au dossier et à la fiche pays. Tout passe par textContent : aucun HTML saisi n'est interprété.
import { lienSur } from "../liensSurs";
import { dateLisible, type Actu } from "./modele";

export function el<K extends keyof HTMLElementTagNameMap>(balise: K, classe = "", texte = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(balise);
  if (classe) e.className = classe;
  if (texte) e.textContent = texte;
  return e;
}

/** Une actualité : titre cliquable (site du média, nouvel onglet), puis média et date. */
export function ligne(a: Actu): HTMLLIElement {
  const li = el("li", "actu-ligne");
  const lien = el("a", "actu-titre", a.titre);
  lien.href = lienSur(a.url);
  lien.target = "_blank";
  lien.rel = "noopener noreferrer";
  li.append(lien, el("span", "actu-meta", [a.source, dateLisible(a.publie_le)].filter(Boolean).join(" · ")));
  return li;
}
