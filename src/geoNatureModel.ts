// Encyclopédie › Géographie : classement par pays des fiches de la carte (demande de Martin, 2026-12-30). Logique pure.
// Rien n'est copié : un élément est la référence (catégorie + identifiant) de la fiche que la carte ouvre déjà.
export type ElementGeo = { c: "ressource" | "fleuve" | "lac"; s: string; n: string; p: string[]; groupe: string };

export const SANS_PAYS = "Pays non précisé";

/** Pays → ses éléments (un élément partagé figure sous chacun de ses pays), pays triés, « non précisé » à la fin. */
export function parPays(elements: readonly ElementGeo[]): [string, ElementGeo[]][] {
  const m = new Map<string, ElementGeo[]>();
  for (const e of elements)
    for (const p of e.p.length ? e.p : [SANS_PAYS]) {
      const liste = m.get(p);
      if (liste) liste.push(e);
      else m.set(p, [e]);
    }
  return [...m].sort(([a], [b]) => Number(a === SANS_PAYS) - Number(b === SANS_PAYS) || a.localeCompare(b, "fr"));
}

const simple = (s: string): string => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
/** Recherche sans accents ni majuscules. */
export const correspond = (nom: string, saisie: string): boolean => simple(nom).includes(simple(saisie.trim()));
