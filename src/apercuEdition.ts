// Modification des encadrés d'aperçu qui ne représentent pas une fiche à part entière : zones économiques exclusives et subdivisions
// administratives (demande de Martin, 2026-12-29). On réutilise le système d'édition des fiches de la carte : même éditeur
// (ficheEditionUi), même table (carte_fiches, droits modérateur / administrateur), même format « rubrique › libellé / texte ».
// Clé d'enregistrement = identifiant STABLE de l'élément (zone ZEE, subdivision) : modifier ne crée jamais de doublon et ne
// touche ni le pays, ni les tracés, ni les liens ; sans version modifiée, l'encadré d'origine s'affiche.
import { editeurFiche } from "./ficheEditionUi";
import { chargerFiche, enregistrerFiche, retablirFiche } from "./ficheEditionStore";
import type { SectionEd } from "./ficheEditionModel";
import { sectionsDepartEncadre } from "./apercuEditionModel";

export type EditionEncadre = {
  /** Famille d'éléments : « zee », « subdivision »… */
  categorie: string;
  /** Identifiant stable de l'élément dans sa famille. */
  cle: string;
  /** Intitulés proposés vides à la modification (à compléter), propres au type d'élément. */
  complements: string[];
  /** Libellés à afficher autrement, y compris dans les versions déjà enregistrées (les valeurs ne changent pas). */
  renommer?: Record<string, string>;
};

const versions = new Map<string, SectionEd[] | null>();
const id = (e: EditionEncadre) => e.categorie + "|" + e.cle;

/** Version modifiée déjà connue (`null` : aucune, l'original reste ; `undefined` : pas encore chargée). */
export const versionConnue = (e: EditionEncadre): SectionEd[] | null | undefined => versions.get(id(e));

/** Charge la version modifiée ; en cas d'échec réseau, l'encadré d'origine reste affiché. */
export async function chargerVersion(e: EditionEncadre): Promise<SectionEd[] | null> {
  const connue = versions.get(id(e));
  if (connue !== undefined) return connue;
  try {
    const v = (await chargerFiche(e.categorie, e.cle))?.map((s) => ({ ...s, lignes: s.lignes.map((l) => ({ ...l, l: e.renommer?.[l.l] ?? l.l })) })) ?? null;
    versions.set(id(e), v);
    return v;
  } catch (err) {
    console.error("Encadré : version modifiée non chargée", err);
    return null;
  }
}

function noeud<K extends keyof HTMLElementTagNameMap>(balise: K, classe: string, texte = ""): HTMLElementTagNameMap[K] {
  const n = document.createElement(balise);
  n.className = classe;
  n.textContent = texte;
  return n;
}

/** Rubriques de la version modifiée, dans le même style que les lignes de l'encadré d'origine. */
export function afficherVersion(sections: SectionEd[]): HTMLElement {
  const racine = noeud("div", "ap-version");
  for (const sec of sections) {
    racine.append(noeud("h4", "ap-rubrique", sec.titre));
    const dl = noeud("dl", "ap-lignes");
    for (const lg of sec.lignes) dl.append(noeud("dt", "", lg.l), noeud("dd", "", lg.t));
    racine.append(dl);
  }
  return racine;
}

/** Éditeur dans l'encadré. `fin` est appelé après enregistrement, retour à l'original ou annulation. */
export function editerEncadre(e: EditionEncadre, lignes: [string, string][], fin: () => void): HTMLElement {
  const actuelle = versions.get(id(e)) ?? null;
  return editeurFiche({
    sections: actuelle ?? sectionsDepartEncadre(lignes, e.complements),
    modifiee: !!actuelle,
    enregistrer: async (sections) => {
      versions.set(id(e), await enregistrerFiche(e.categorie, e.cle, sections)); // relue dans la base : on affiche ce qui est gardé
      fin();
    },
    retablir: async () => {
      await retablirFiche(e.categorie, e.cle);
      versions.set(id(e), null);
      fin();
    },
    annuler: fin,
  });
}
