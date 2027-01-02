// Menu du panneau « Indicateurs sur la carte » : remplace les deux listes déroulantes (Catégorie, Indicateur)
// par une recherche puis la planche de « timbres » des catégories (comme la carte du pays) : un clic sur un timbre
// déroule ses indicateurs, un second clic les replie.
//
// POURQUOI sans toucher à indicators.ts : on pilote le même état par la même interface (getSelected / selectIndicator /
// onSelectionChange). Les deux listes d'origine restent dans la page, simplement masquées : la légende, « Classement et
// évolution » et « Retirer de la carte » continuent de fonctionner comme avant.
import { blocDefinition } from "./definitionIndicateur";
import { ICONE_CATEGORIE, ICONE_CATEGORIE_DEFAUT, NOM_COURT_CATEGORIE } from "./cardIcons";
import type { IndicateursApi } from "./cardIndicators";
import { owidCategories } from "./owid";
import { filtrer } from "./rechercheIndicateursModel";
import "./panneauIndicateurs.css";

const TEINTES = ["--d-cat-1", "--d-cat-2", "--d-cat-3", "--d-cat-4", "--d-cat-5", "--d-cat-6"];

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
  const planche = el("div", "ci-planche");
  planche.setAttribute("role", "group");
  planche.setAttribute("aria-label", "Catégories d'indicateurs");
  menu.append(recherche, planche, actif, liste);
  selCat.before(menu);

  let ouverte: string | null = api.getSelected().cat;

  const timbres = cats.map((cat, i) => {
    const cadre = el("div", "ci-tabw");
    const t = el("button", "ci-tab d-perfo");
    t.type = "button";
    t.dataset.cat = cat.id;
    t.style.setProperty("--tab", `var(${TEINTES[i % TEINTES.length]})`);
    t.title = cat.indicators.length ? cat.label : `${cat.label} (bientôt)`;
    t.disabled = !cat.indicators.length;
    t.innerHTML = ICONE_CATEGORIE[cat.id] ?? ICONE_CATEGORIE_DEFAUT;
    t.append(el("span", "ci-tab-nom", NOM_COURT_CATEGORIE[cat.id] ?? cat.label));
    t.addEventListener("click", () => {
      recherche.value = "";
      ouverte = ouverte === cat.id ? null : cat.id;
      dessiner();
      if (ouverte) liste.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
    cadre.append(t);
    planche.append(cadre);
    return { cadre, t, id: cat.id };
  });

  function dessiner() {
    const s = api.getSelected();
    const cherche = recherche.value.trim() !== "";
    actif.hidden = !s.ind; // rien sur la carte : ni légende ni boutons
    definition.montrer(s.ind);
    planche.hidden = cherche; // pendant une recherche, seuls les résultats comptent
    for (const { cadre, t, id } of timbres) {
      t.setAttribute("aria-pressed", String(id === ouverte));
      t.setAttribute("aria-expanded", String(id === ouverte));
      cadre.toggleAttribute("data-courant", id === ouverte);
      t.toggleAttribute("data-carte", !!s.ind && s.cat === id);
    }
    const montrees = cherche ? filtrer(cats!, recherche.value) : cats!.filter((c) => c.id === ouverte);
    liste.replaceChildren();
    if (cherche && !montrees.length) liste.append(el("p", "pi-vide", "Aucun indicateur ne correspond."));
    for (const cat of montrees) {
      const entete = el("div", "ci-entete");
      entete.append(el("h4", "ci-titre", cat.label), el("span", "ci-compte", `${cat.indicators.length} indicateur${cat.indicators.length > 1 ? "s" : ""}`));
      liste.append(entete);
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
    const feuille = panneau!.querySelector(".timbre-feuille") ?? panneau!; // c'est la feuille du timbre qui défile
    const haut = feuille.scrollTop;
    dessiner();
    feuille.scrollTop = haut;
  });
  dessiner();
}
