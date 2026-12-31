// Menu du panneau « Indicateurs sur la carte » : remplace les deux listes déroulantes (Catégorie, Indicateur)
// par une recherche puis la liste compacte des catégories, qui se déplient.
//
// POURQUOI sans toucher à indicators.ts : on pilote le même état par la même interface (getSelected / selectIndicator /
// onSelectionChange). Les deux listes d'origine restent dans la page, simplement masquées : la légende, « Classement et
// évolution » et « Retirer de la carte » continuent de fonctionner comme avant.
import { blocDefinition } from "./definitionIndicateur";
import { ICONE_CATEGORIE, ICONE_CATEGORIE_DEFAUT } from "./cardIcons";
import type { IndicateursApi } from "./cardIndicators";
import { owidCategories } from "./owid";
import { filtrer } from "./rechercheIndicateursModel";
import "./panneauIndicateurs.css";

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, texte?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  if (texte !== undefined) e.textContent = texte;
  return e;
}

export async function installerMenuIndicateurs(api: IndicateursApi): Promise<void> {
  const panneau = document.getElementById("indicators-panel");
  const selCat = document.getElementById("indicator-category-select");
  const selInd = document.getElementById("indicator-select");
  if (!panneau || !selCat || !selInd || panneau.querySelector(".pi-menu")) return;
  const cats = await owidCategories();
  if (!cats?.length) return; // pas de données : on garde les listes d'origine, rien n'est cassé

  // Masque les deux listes et leurs intitulés (les 2 éléments <label> juste avant chacune).
  [selCat, selInd].forEach((s) => {
    s.classList.add("pi-cache");
    if (s.previousElementSibling?.tagName === "LABEL") s.previousElementSibling.classList.add("pi-cache");
  });

  const menu = el("div", "pi-menu");
  const recherche = el("input", "pi-recherche");
  recherche.type = "search";
  recherche.placeholder = "Chercher un indicateur";
  recherche.setAttribute("aria-label", "Chercher un indicateur");
  const liste = el("div", "pi-liste");
  // Légende et boutons de l'indicateur actif : déplacés ici (mêmes éléments, mêmes identifiants) pour rester en tête.
  const actif = el("div", "pi-actif");
  for (const id of ["indicator-legend", "indicator-ranking", "indicator-clear"]) {
    const n = document.getElementById(id);
    if (n) actif.appendChild(n);
  }
  const definition = blocDefinition();
  actif.querySelector("#indicator-legend")?.after(definition.element); // « actif » n'est pas encore dans la page
  menu.append(actif, recherche, liste);
  selCat.before(menu);

  let ouverte: string | null = api.getSelected().cat;

  function dessiner() {
    const s = api.getSelected();
    const cherche = recherche.value.trim() !== "";
    const trouvees = filtrer(cats!, recherche.value);
    actif.hidden = !s.ind; // rien sur la carte : ni légende ni boutons
    definition.montrer(s.ind);
    liste.replaceChildren();
    if (!trouvees.length) liste.append(el("p", "pi-vide", "Aucun indicateur ne correspond."));
    for (const cat of trouvees) {
      const deplie = cherche || cat.id === ouverte;
      const tete = el("button", "pi-cat");
      tete.type = "button";
      tete.dataset.cat = cat.id;
      tete.setAttribute("aria-expanded", String(deplie));
      tete.disabled = !cat.indicators.length;
      tete.innerHTML = ICONE_CATEGORIE[cat.id] ?? ICONE_CATEGORIE_DEFAUT;
      tete.append(el("span", "pi-cat-nom", cat.label), el("span", "pi-compte", cat.indicators.length ? String(cat.indicators.length) : "bientôt"));
      tete.toggleAttribute("data-carte", !!s.ind && s.cat === cat.id);
      tete.addEventListener("click", () => {
        if (cherche) return;
        ouverte = deplie ? null : cat.id;
        dessiner();
        liste.querySelector<HTMLButtonElement>(`.pi-cat[data-cat="${cat.id}"]`)?.focus();
      });
      liste.append(tete);
      if (!deplie) continue;
      for (const ind of cat.indicators) {
        const b = el("button", "pi-row");
        b.type = "button";
        b.dataset.ind = ind.id;
        b.setAttribute("aria-pressed", String(s.ind === ind.id));
        b.title = s.ind === ind.id ? "Retirer de la carte" : "Afficher sur la carte";
        b.append(el("span", "pi-nom", ind.label), el("span", "pi-sous", ind.unit === "oui/non" ? "Oui / non" : ind.unit), el("span", "pi-coche", "✓"));
        b.addEventListener("click", () => api.selectIndicator(cat.id, api.getSelected().ind === ind.id ? null : ind.id));
        liste.append(b);
      }
    }
  }

  recherche.addEventListener("input", dessiner);
  let precedent = api.getSelected().ind;
  api.onSelectionChange(() => {
    const s = api.getSelected();
    if (s.ind && s.ind !== precedent) ouverte = s.cat; // choix fait ailleurs (carte du pays) : on suit
    precedent = s.ind;
    const haut = panneau!.scrollTop;
    dessiner();
    panneau!.scrollTop = haut;
  });
  dessiner();
}
