// Légende des calques UNESCO : encadré sur la carte, visible seulement quand un calque est affiché.
import { colonneInfos } from "./colonneInfos";
import { chargerBiens, chargerElements } from "./unescoDonnees";
import { changerUnesco, surChangementUnesco } from "./unescoEtat";
import type { EtatUnesco } from "./unescoEtat";
import { COULEUR_CAT, COULEUR_LISTE, NOM_CAT_PLURIEL, NOM_LISTE } from "./unescoModel";
import type { CatBien, ListePCI } from "./unescoModel";

const noeud = <K extends keyof HTMLElementTagNameMap>(b: K, classe: string, texte = ""): HTMLElementTagNameMap[K] => {
  const e = document.createElement(b);
  e.className = classe;
  if (texte) e.textContent = texte;
  return e;
};
function ligne(couleur: string, texte: string, nombre?: number): HTMLElement {
  const l = noeud("li", "ul-ligne");
  const puce = noeud("span", "ul-puce");
  puce.style.background = couleur;
  l.append(puce, noeud("span", "ul-texte", texte));
  if (nombre !== undefined) l.append(noeud("span", "ul-nb", (globalThis.atlasFormats?.nombre(nombre) ?? nombre.toLocaleString("fr-FR"))));
  return l;
}

export function brancherLegendeUnesco(): void {
  const boite = noeud("aside", "unesco-legende");
  boite.hidden = true;
  boite.setAttribute("aria-label", "Légende UNESCO");
  colonneInfos().append(boite);
  const comptes: { biens?: Record<CatBien, number>; listes?: Record<ListePCI, number> } = {};

  const dessiner = (e: EtatUnesco): void => {
    boite.replaceChildren();
    boite.hidden = !e.biens && !e.pci;
    if (boite.hidden) return;
    const masquer = noeud("button", "ul-fermer", "Masquer");
    masquer.type = "button";
    masquer.addEventListener("click", () => changerUnesco({ biens: null, pci: null }));
    if (e.biens) {
      boite.append(noeud("h3", "ul-titre", "Patrimoine mondial"));
      const ul = noeud("ul", "ul-liste");
      for (const c of ["C", "N", "M"] as CatBien[]) {
        if (e.biens === "tous" || e.biens === c) ul.append(ligne(COULEUR_CAT[c], NOM_CAT_PLURIEL[c], comptes.biens?.[c]));
      }
      boite.append(ul, noeud("p", "ul-note", "Un point par composante d'un bien en série ou transfrontalier. Les disques numérotés regroupent des biens proches : cliquer pour zoomer. Contour rouge : bien en péril."));
    }
    if (e.pci) {
      boite.append(noeud("h3", "ul-titre", "Patrimoine immatériel"));
      const ul = noeud("ul", "ul-liste");
      for (const l of ["RL", "USL", "Art18"] as ListePCI[]) {
        if (e.pci === "toutes" || e.pci === l) ul.append(ligne(COULEUR_LISTE[l], NOM_LISTE[l], comptes.listes?.[l]));
      }
      boite.append(ul, noeud("p", "ul-note", "Les données de l'UNESCO n'ont pas de position précise : une bulle par pays, avec le nombre d'éléments ; cliquer pour les lister."));
    }
    boite.append(masquer);
  };

  surChangementUnesco((e) => {
    dessiner(e);
    if (e.biens && !comptes.biens)
      void chargerBiens().then((b) => {
        comptes.biens = { C: b.filter((x) => x.c === "C").length, N: b.filter((x) => x.c === "N").length, M: b.filter((x) => x.c === "M").length };
        dessiner(e);
      });
    if (e.pci && !comptes.listes)
      void chargerElements().then((x) => {
        comptes.listes = { RL: x.filter((y) => y.l === "RL").length, USL: x.filter((y) => y.l === "USL").length, Art18: x.filter((y) => y.l === "Art18").length };
        dessiner(e);
      });
  });
}
