// ---------------------------------------------------------------------------
// Carte historique — modification des fiches d'État (écran) : relie la fiche d'État à l'éditeur commun des fiches (ficheEditionUi.ts)
// et à la table `carte_fiches`. Rien d'autre n'est créé : mêmes droits (modérateurs), même format, même comportement que les autres fiches.
// Tout texte passe par textContent : jamais interprété comme du HTML.
// ---------------------------------------------------------------------------

import { chargerFiche, enregistrerFiche, retablirFiche } from "./ficheEditionStore";
import { editeurFiche } from "./ficheEditionUi";
import type { SectionEd } from "./ficheEditionModel";
import { CATEGORIE_ETAT } from "./historiqueFicheEditionModel";

function el<K extends keyof HTMLElementTagNameMap>(tag: K, classe: string | null, ...enfants: (string | Node | null)[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  for (const c of enfants) if (c !== null) e.append(c);
  return e;
}

/** La fiche modifiée de cet État (null = jamais modifiée). Peut échouer (réseau) : l'appelant le dit. */
export const chargerFicheEtat = (cle: string): Promise<SectionEd[] | null> => chargerFiche(CATEGORIE_ETAT, cle);

/** Point de départ de la modification : les repères que la fiche montre (les lignes du tableau « en bref »), en texte. */
export function sectionsDepartEtat(bref: HTMLElement): SectionEd[] {
  const lignes: SectionEd["lignes"] = [];
  const dts = [...bref.querySelectorAll("dt")];
  for (const dt of dts) {
    const dd = dt.nextElementSibling;
    if (!dd) continue;
    const items = [...dd.querySelectorAll("li")].map((li) => (li.textContent ?? "").trim()).filter(Boolean);
    const texte = items.length > 0 ? items.join(" ; ") : (dd.textContent ?? "").trim();
    if (texte) lignes.push({ l: (dt.textContent ?? "").trim(), t: texte });
  }
  return lignes.length > 0 ? [{ titre: "Repères de l'État", lignes }] : [];
}

/** Affichage d'une rubrique modifiée (même présentation que « en bref »). */
export function sectionModifiee(sec: SectionEd): HTMLElement {
  const dl = el("dl", "fe-bref");
  for (const lg of sec.lignes) {
    const renvois = lg.s?.length ? el("sup", "fe-renvoi", lg.s.map((i) => `[${i + 1}]`).join("")) : null;
    dl.append(el("dt", null, lg.l), el("dd", "fe-ed-lecture", lg.t, renvois ? " " : null, renvois));
  }
  return el("section", "fe-section", el("h3", null, sec.titre), dl);
}

export type OptionsEdition = {
  cle: string;
  depart: SectionEd[];
  modifiee: boolean;
  /** Après un enregistrement réussi (les sections relues dans la base) ; ou après « revenir à l'origine » (null). */
  termine: (apres: SectionEd[] | null) => void;
  annuler: () => void;
  surChangement: (nonEnregistre: boolean) => void;
};

/** L'éditeur commun, branché sur la fiche de CET État. */
export function editeurEtat(o: OptionsEdition): HTMLElement {
  return editeurFiche({
    sections: o.depart,
    modifiee: o.modifiee,
    libelleEnregistrer: "Enregistrer les modifications",
    enregistrer: async (sections) => o.termine(await enregistrerFiche(CATEGORIE_ETAT, o.cle, sections)),
    retablir: async () => {
      await retablirFiche(CATEGORIE_ETAT, o.cle);
      o.termine(null);
    },
    annuler: o.annuler,
    surChangement: o.surChangement,
  });
}

let garde: ((e: BeforeUnloadEvent) => void) | null = null;
/** Tant que des modifications ne sont pas enregistrées, le navigateur demande confirmation avant de quitter ou d'actualiser la page. */
export function protegerSortie(actif: boolean): void {
  if (actif && !garde) {
    garde = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", garde);
  } else if (!actif && garde) {
    window.removeEventListener("beforeunload", garde);
    garde = null;
  }
}
