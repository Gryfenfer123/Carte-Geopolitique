// Vues « types », « éruptions », « dangers » et « essentiel » : cartes illustrées qui ouvrent une fiche, et tableau
// comparatif construit à partir des fiches elles-mêmes (une fiche modifiée change aussi le tableau).
import type { Contexte } from "../outilScientifique";
import { DESSINS } from "./dessins";

function el<K extends keyof HTMLElementTagNameMap>(balise: K, classe: string, texte = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(balise);
  e.className = classe;
  if (texte) e.textContent = texte;
  return e;
}

function cartes({ fiches, ouvrir }: Contexte, cles: string[]): HTMLElement {
  const grille = el("div", "volc-cartes");
  for (const cle of cles) {
    if (!fiches[cle]) continue;
    const b = el("button", "volc-carte");
    b.type = "button";
    b.dataset.entree = cle;
    b.setAttribute("aria-pressed", "false");
    b.innerHTML = DESSINS[cle] ?? ""; // dessin constant du code
    b.append(el("strong", "", fiches[cle].titre), el("span", "", fiches[cle].sections[0]?.lignes[0]?.t ?? ""));
    b.addEventListener("click", () => ouvrir(cle, b));
    grille.append(b);
  }
  return grille;
}

/** Deux fiches côte à côte, ligne par ligne, sur les libellés de leur première rubrique. */
function comparateur({ fiches }: Contexte, titre: string, cles: string[], choisis: [string, string]): HTMLElement {
  const bloc = el("section", "sci-comparateur");
  bloc.append(el("h2", "", titre));
  const sortie = el("div", "sci-table");
  const listes = ["Premier choix", "Second choix"].map((libelle, i) => {
    const l = el("label", "", libelle);
    const s = el("select", "");
    for (const cle of cles) if (fiches[cle]) s.add(new Option(fiches[cle].titre, cle));
    s.value = choisis[i];
    s.addEventListener("change", () => {
      choisis[i] = s.value;
      dessiner();
    });
    l.append(s);
    bloc.append(l);
    return s;
  });
  const dessiner = (): void => {
    const paires = listes.map((s) => fiches[s.value]);
    const table = el("table", "");
    const tete = table.createTHead().insertRow();
    tete.append(el("td", ""));
    for (const [i, f] of paires.entries()) {
      const th = el("th", "");
      th.scope = "col";
      const dessin = el("div", "volc-mini");
      dessin.innerHTML = DESSINS[listes[i].value] ?? "";
      th.append(dessin, f.titre);
      tete.append(th);
    }
    const corps = table.createTBody();
    const libelles = [...new Set(paires.flatMap((f) => (f.sections[0]?.lignes ?? []).map((l) => l.l)))];
    for (const libelle of libelles) {
      const rang = corps.insertRow();
      const th = el("th", "", libelle);
      th.scope = "row";
      rang.append(th, ...paires.map((f) => el("td", "", f.sections[0]?.lignes.find((l) => l.l === libelle)?.t ?? "")));
    }
    sortie.replaceChildren(table);
  };
  bloc.append(sortie);
  dessiner();
  return bloc;
}

export type Panneau = { intro: string; cles: string[]; comparer?: { titre: string; choisis: [string, string] } };

/** Le contenu d'une vue ; `redessiner` est appelé après une modification de fiche. */
export function creerPanneau(contexte: Contexte, panneau: Panneau): { element: HTMLElement; redessiner: () => void } {
  const element = el("section", "volc-vue");
  const redessiner = (): void => {
    element.replaceChildren(el("p", "volc-intro", panneau.intro), cartes(contexte, panneau.cles));
    if (panneau.comparer) element.append(comparateur(contexte, panneau.comparer.titre, panneau.cles, panneau.comparer.choisis));
  };
  redessiner();
  return { element, redessiner };
}
