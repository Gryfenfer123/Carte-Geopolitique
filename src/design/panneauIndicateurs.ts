// Menu du panneau « Indicateurs sur la carte » : remplace les deux listes déroulantes (Catégorie, Indicateur)
// par la même planche de « timbres » que la carte du pays (cardIndicators.ts), puis la liste des indicateurs de la catégorie.
//
// POURQUOI sans toucher à indicators.ts : on pilote le même état par la même interface (getSelected / selectIndicator /
// onSelectionChange). Les deux listes d'origine restent dans la page, simplement masquées : la légende, « Classement et
// évolution » et « Retirer de la carte » continuent de fonctionner comme avant.
import { ICONE_CATEGORIE, ICONE_CATEGORIE_DEFAUT, NOM_COURT_CATEGORIE } from "./cardIcons";
import type { IndicateursApi } from "./cardIndicators";
import { owidCategories, type OwidCategory } from "./owid";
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
  const planche = el("div", "ci-planche");
  planche.setAttribute("role", "group");
  planche.setAttribute("aria-label", "Catégories d'indicateurs");
  const liste = el("div", "pi-liste");
  // Légende et boutons de l'indicateur actif : déplacés ici (mêmes éléments, mêmes identifiants) pour rester visibles sous les timbres.
  const actif = el("div", "pi-actif");
  for (const id of ["indicator-legend", "indicator-ranking", "indicator-clear"]) {
    const n = document.getElementById(id);
    if (n) actif.appendChild(n);
  }
  menu.append(planche, actif, liste);
  selCat.before(menu);

  let courante = api.getSelected().cat ?? cats.find((c) => c.indicators.length)?.id ?? cats[0].id;
  const onglets = new Map<string, HTMLButtonElement>();

  cats.forEach((c: OwidCategory, i) => {
    const cadre = el("div", "ci-tabw");
    const b = el("button", "ci-tab d-perfo");
    b.type = "button";
    b.dataset.cat = c.id;
    b.style.setProperty("--tab", `var(${TEINTES[i % TEINTES.length]})`);
    b.title = c.indicators.length ? c.label : `${c.label} (bientôt)`;
    b.disabled = !c.indicators.length;
    b.innerHTML = (ICONE_CATEGORIE[c.id] ?? ICONE_CATEGORIE_DEFAUT) + '<span class="ci-tab-nom"></span>';
    (b.querySelector(".ci-tab-nom") as HTMLElement).textContent = NOM_COURT_CATEGORIE[c.id] ?? c.label;
    b.addEventListener("click", () => choisir(c.id));
    cadre.appendChild(b);
    planche.appendChild(cadre);
    onglets.set(c.id, b);
  });

  function synchroniser() {
    const s = api.getSelected();
    onglets.forEach((b, id) => {
      b.setAttribute("aria-pressed", String(id === courante));
      (b.parentElement as HTMLElement).toggleAttribute("data-courant", id === courante);
      b.toggleAttribute("data-carte", !!s.ind && s.cat === id);
    });
    liste.querySelectorAll<HTMLButtonElement>(".pi-row").forEach((r) => r.setAttribute("aria-pressed", String(!!s.ind && r.dataset.ind === s.ind)));
  }

  function choisir(id: string) {
    courante = id;
    const cat = cats!.find((c) => c.id === id);
    liste.replaceChildren();
    if (!cat) return synchroniser();
    const entete = el("div", "ci-entete");
    entete.append(el("h4", "ci-titre", cat.label), el("span", "ci-compte", `${cat.indicators.length} indicateur${cat.indicators.length > 1 ? "s" : ""}`));
    liste.append(entete, el("p", "ci-aide", "Cliquez sur un indicateur pour colorier la carte. Un second clic le retire."));
    const lignes = el("div", "ci-lignes");
    for (const ind of cat.indicators) {
      const b = el("button", "pi-row");
      b.type = "button";
      b.dataset.ind = ind.id;
      b.title = `Source : ${ind.source} (${ind.controle}).`;
      const nom = el("span", "pi-nom", ind.label);
      const sous = el("span", "pi-sous", ind.unit === "oui/non" ? `Oui / non · ${ind.source}` : `${ind.unit} · ${ind.source}`);
      b.append(nom, sous, el("span", "pi-coche", "✓"));
      b.addEventListener("click", () => api.selectIndicator(cat.id, api.getSelected().ind === ind.id ? null : ind.id));
      lignes.appendChild(b);
    }
    liste.appendChild(lignes);
    synchroniser();
  }

  api.onSelectionChange(() => {
    const s = api.getSelected();
    if (s.ind && s.cat && s.cat !== courante) courante = s.cat; // choix fait ailleurs (carte du pays) : on suit
    if (liste.dataset.cat !== courante) {
      liste.dataset.cat = courante;
      choisir(courante);
    } else synchroniser();
  });
  liste.dataset.cat = courante;
  choisir(courante);
}
