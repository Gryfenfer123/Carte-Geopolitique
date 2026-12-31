// Recherche d'un indicateur (panneau Indicateurs) : sans DOM, pour être testée seule.
export type CategorieCherchable<I extends { label: string } = { label: string }> = { id: string; label: string; indicators: I[] };

export const simplifier = (t: string) =>
  t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/['’]/g, " ").toLowerCase().trim();

/** Catégories qui contiennent au moins un indicateur dont le nom (ou la catégorie) a tous les mots tapés. */
export function filtrer<I extends { label: string }>(cats: CategorieCherchable<I>[], requete: string): CategorieCherchable<I>[] {
  const mots = simplifier(requete).split(/\s+/).filter(Boolean);
  if (!mots.length) return cats;
  return cats
    .map((c) => ({ ...c, indicators: c.indicators.filter((i) => mots.every((m) => simplifier(`${i.label} ${c.label}`).includes(m))) }))
    .filter((c) => c.indicators.length);
}
