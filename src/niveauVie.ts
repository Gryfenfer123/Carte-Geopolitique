// Outil « Niveau de vie » (demande de Martin, 2026-12-31) : trois vues sur les mêmes pays, « Mon salaire »,
// « Budget des États » et « Tous les pays ». Chargé seulement à la première ouverture (voir main.ts).
import { frenchCountryName } from "./countryNames";
import type { CompareCountry } from "./comparateur";
import { charger, creerComparaisonSalaire, type PaysCompare } from "./comparaisonSalaire";
import { creerBudgetEtats } from "./budgetEtats";
import { creerNiveauMonde } from "./niveauMonde";
import { chargerMonde } from "./niveauVieDonnees";
import "./niveauVie.css";

const LETTRES = ["A", "B", "C", "D"];

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = "", texte = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (texte) e.textContent = texte;
  return e;
}

export function creerNiveauVie(pays: () => CompareCountry[]) {
  const nom = (iso: string) => {
    const c = pays().find((x) => x.isoA3 === iso);
    return c ? frenchCountryName(c.name) : iso;
  };
  const ecran = el("div");
  ecran.id = "niveau-panel";
  ecran.setAttribute("role", "dialog");
  ecran.setAttribute("aria-label", "Niveau de vie et budgets des États");

  const salaire = creerComparaisonSalaire();
  const budget = creerBudgetEtats(nom);
  const monde = creerNiveauMonde(nom, (iso) => nom(iso) !== iso);
  const vues = [
    { titre: "Mon salaire", vue: salaire },
    { titre: "Budget des États", vue: budget },
    { titre: "Tous les pays", vue: monde },
  ];
  let courante = 0;

  const tete = el("div", "niv-tete");
  const onglets = el("div", "niv-onglets");
  const boutons = vues.map((v, i) => {
    const b = el("button", "", v.titre);
    b.type = "button";
    b.addEventListener("click", () => {
      courante = i;
      dessiner();
    });
    onglets.appendChild(b);
    return b;
  });
  const fermer = el("button", "close-x", "×");
  fermer.type = "button";
  fermer.setAttribute("aria-label", "Fermer");
  tete.append(el("h2", "", "Niveau de vie"), onglets, fermer);

  const choix = el("div", "niv-choix");
  const ajouter = el("select");
  ajouter.setAttribute("aria-label", "Ajouter un pays");
  ecran.append(tete, choix, salaire.element, budget.element, monde.element);
  document.body.appendChild(ecran);

  // Quatre places : chaque pays garde sa couleur tant qu'il est affiché.
  const places: (string | null)[] = ["FRA", "USA", null, null];
  let couverts: string[] = [];

  const choisis = (): PaysCompare[] => places.flatMap((iso, place) => (iso ? [{ iso, nom: nom(iso), place }] : []));

  function dessiner() {
    boutons.forEach((b, i) => b.classList.toggle("actif", i === courante));
    vues.forEach((v, i) => (v.vue.element.hidden = i !== courante));
    choix.replaceChildren();
    for (const p of choisis()) {
      const puce = el("span", `niv-puce cmpt-c${p.place}`);
      const retirer = el("button", "", "×");
      retirer.type = "button";
      retirer.setAttribute("aria-label", `Retirer ${p.nom}`);
      retirer.addEventListener("click", () => {
        places[p.place] = null;
        dessiner();
      });
      puce.append(el("span", "cmpt-lettre", LETTRES[p.place]), p.nom, retirer);
      choix.appendChild(puce);
    }
    if (places.includes(null)) {
      ajouter.replaceChildren(new Option("+ Ajouter un pays", ""));
      for (const iso of couverts.filter((i) => !places.includes(i))) ajouter.add(new Option(nom(iso), iso));
      choix.appendChild(ajouter);
    }
    vues[courante].vue.afficher(choisis());
  }
  ajouter.addEventListener("change", () => {
    const libre = places.indexOf(null);
    if (!ajouter.value || libre < 0) return;
    places[libre] = ajouter.value;
    dessiner();
  });

  const fermerEcran = () => ecran.classList.remove("open");
  fermer.addEventListener("click", fermerEcran);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") fermerEcran();
  });

  return {
    ouvrir() {
      ecran.classList.add("open");
      dessiner();
      void Promise.all([charger(), chargerMonde()]).then(([d, m]) => {
        if (!d && !m) return;
        const tous = new Set([...Object.keys(d?.pays ?? {}), ...Object.keys(m?.pays ?? {}).filter((i) => nom(i) !== i)]);
        couverts = [...tous].sort((a, b) => nom(a).localeCompare(nom(b), "fr"));
        dessiner();
      });
    },
  };
}
