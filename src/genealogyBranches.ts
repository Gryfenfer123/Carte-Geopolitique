// Lisibilité des arbres (demande de Martin, 2026-12-27) : distinguer les
// GÉNÉRATIONS (bandes horizontales alternées, numérotées) et les BRANCHES
// (couleur des traits de descendance). Logique pure, sans DOM, testable seule.
//
// Génération = rangée de cartes : on regroupe les hauteurs (y) des cartes ;
// deux cartes dont les hauteurs diffèrent de moins d'une demi-carte sont sur la
// même rangée. Branche = lignée issue de chaque enfant d'un couple « racine »
// (membre sans parent connu dans l'arbre qui a des enfants), suivie par le père
// (ou, à défaut, par la mère) : tous les descendants d'un même fils/fille de la
// souche partagent donc la même couleur.

export type GenRow = { index: number; y0: number; y1: number; years: [number, number] | null; count: number };

/** Regroupe les cartes en rangées. `cards` : coin haut-gauche de chaque carte. */
export function computeGenerationRows(cards: { y: number; birth: number | null }[], cardH: number): GenRow[] {
  if (!cards.length) return [];
  const sorted = cards.slice().sort((a, b) => a.y - b.y);
  const groups: { y: number; birth: number | null }[][] = [];
  let last = -Infinity;
  for (const c of sorted) {
    if (c.y - last > cardH / 2) groups.push([]);
    groups[groups.length - 1].push(c);
    last = c.y;
  }
  return groups.map((g, i) => {
    const ys = g.map((c) => c.y);
    const births = g.map((c) => c.birth).filter((b): b is number => b != null);
    return {
      index: i + 1,
      y0: Math.min(...ys),
      y1: Math.max(...ys) + cardH,
      years: births.length ? [Math.min(...births), Math.max(...births)] : null,
      count: g.length,
    };
  });
}

export const BRANCH_PALETTE = ["#c2570c", "#1f6fd1", "#12804a", "#a8780a", "#b03a7a", "#d0342c", "#5b46c4", "#5d7d12"]; // assez foncées pour un fond crème

export type BranchInput = {
  ids: string[];
  parentsOf: Map<string, string[]>; // enfant -> parents (dans l'arbre affiché)
  birth: (id: string) => number | null;
  female: (id: string) => boolean | undefined;
};

/** Numéro de branche de chaque membre (absent = pas de branche : souche, conjoints venus d'ailleurs). */
export function computeBranches(inp: BranchInput): Map<string, number> {
  const out = new Map<string, number>();
  const kidsOf = new Map<string, string[]>();
  inp.parentsOf.forEach((ps, child) => ps.forEach((p) => kidsOf.set(p, [...(kidsOf.get(p) || []), child])));
  const hasParents = (id: string) => (inp.parentsOf.get(id) || []).length > 0;
  // Souche = sans parent connu, avec enfants, et dont aucun co-parent n'a de parents
  // (un conjoint venu d'ailleurs, marié à un descendant, n'ouvre pas de branche).
  const marriedIn = (id: string) =>
    (kidsOf.get(id) || []).some((k) => (inp.parentsOf.get(k) || []).some((p) => p !== id && hasParents(p)));
  const roots = inp.ids.filter((id) => !hasParents(id) && (kidsOf.get(id) || []).length > 0 && !marriedIn(id));
  // enfants directs des souches, dans l'ordre des naissances (stable)
  const firstGen: string[] = [];
  roots.forEach((r) => (kidsOf.get(r) || []).forEach((k) => { if (!firstGen.includes(k)) firstGen.push(k); }));
  firstGen.sort((a, b) => (inp.birth(a) ?? 0) - (inp.birth(b) ?? 0) || (a < b ? -1 : 1));
  firstGen.forEach((id, i) => out.set(id, i));
  // propagation : par le père en priorité, sinon par la mère, jusqu'à stabilité
  let changed = true;
  let guard = 0;
  while (changed && guard++ < 200) {
    changed = false;
    for (const id of inp.ids) {
      if (out.has(id)) continue;
      const ps = inp.parentsOf.get(id) || [];
      const ordered = [...ps.filter((p) => inp.female(p) !== true), ...ps.filter((p) => inp.female(p) === true)];
      const src = ordered.find((p) => out.has(p));
      if (src !== undefined) {
        out.set(id, out.get(src)!);
        changed = true;
      }
    }
  }
  return out;
}

export function branchColor(branch: number | undefined): string | null {
  return branch === undefined ? null : BRANCH_PALETTE[branch % BRANCH_PALETTE.length];
}
