// Fenêtre explicative au centre de l'arbre (une seule à la fois), modifiable par les modérateurs (table carte_fiches).
import { chargerFiche, enregistrerFiche, retablirFiche } from "../ficheEditionStore";
import { editeurFiche } from "../ficheEditionUi";
import type { SectionEd } from "../ficheEditionModel";
import { confirmerSuppression } from "../confirmerSuppression";

const CATEGORIE = "biologie-arbre";

export function el<K extends keyof HTMLElementTagNameMap>(balise: K, classe: string, texte = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(balise);
  e.className = classe;
  if (texte) e.textContent = texte;
  return e;
}
export function bouton(texte: string, classe: string, clic: () => void): HTMLButtonElement {
  const b = el("button", classe, texte);
  b.type = "button";
  b.addEventListener("click", clic);
  return b;
}

/** `cle` absente : fenêtre non modifiable (lignées, résultats composés). `avant` / `apres` : éléments calculés, non modifiables. */
export type Fiche = { titre: string; cle?: string; sections: SectionEd[]; avant?: Node[]; apres?: Node[] };

export function creerFenetre() {
  const voile = el("div", "bio-voile");
  voile.hidden = true;
  let tour = 0;
  let nonEnregistre = false;
  let origine: Element | null = null;

  const fermer = async (): Promise<boolean> => {
    if (nonEnregistre && !(await confirmerSuppression({ titre: "Abandonner vos modifications ?", details: "Le texte saisi n'est pas enregistré." }))) return false;
    nonEnregistre = false;
    tour++;
    if (!voile.hidden) (origine as HTMLElement | null)?.focus?.({ preventScroll: true });
    voile.hidden = true;
    voile.replaceChildren();
    return true;
  };

  const montrer = async (f: Fiche, edition = false): Promise<void> => {
    if (voile.hidden) origine = document.activeElement;
    const mon = ++tour;
    nonEnregistre = false;
    const fenetre = el("div", "bio-fenetre");
    const tete = el("div", "bio-tete");
    const croix = bouton("Fermer", "btn-small bio-fermer", () => void fermer());
    tete.append(el("h2", "bio-titre", f.titre), croix);
    const corps = el("div", "bio-corps", "Chargement…");
    fenetre.append(tete, corps);
    voile.replaceChildren(fenetre);
    voile.hidden = false;
    croix.focus({ preventScroll: true });

    let perso: SectionEd[] | null = null;
    let echec = false;
    if (f.cle) {
      try {
        perso = await chargerFiche(CATEGORIE, f.cle);
      } catch {
        echec = true;
      }
    }
    if (mon !== tour) return;
    corps.replaceChildren();
    if (edition && f.cle && !echec) {
      const cle = f.cle;
      corps.append(
        editeurFiche({
          sections: perso ?? f.sections,
          modifiee: !!perso,
          surChangement: (v) => (nonEnregistre = v),
          enregistrer: async (s) => void (await enregistrerFiche(CATEGORIE, cle, s), await montrer(f)),
          retablir: async () => void (await retablirFiche(CATEGORIE, cle), await montrer(f)),
          annuler: () => void montrer(f),
        }),
      );
      return;
    }
    if (echec) corps.append(el("p", "bio-alerte", "La version modifiée n'a pas pu être chargée (connexion ?). Texte d'origine affiché."));
    corps.append(...(f.avant ?? []));
    for (const s of perso ?? f.sections) {
      const bloc = el("section", "bio-rubrique");
      bloc.append(el("h3", "", s.titre));
      for (const lg of s.lignes) bloc.append(el("h4", "", lg.l), el("p", "", lg.t));
      corps.append(bloc);
    }
    corps.append(...(f.apres ?? []));
    if (f.cle && !echec) corps.append(bouton("Modifier", "btn-small edit-control", () => void montrer(f, true)));
  };

  voile.addEventListener("click", (e) => {
    if (e.target === voile) void fermer();
  });
  return { voile, montrer, fermer };
}
