// Disposition « arbre de famille » (demande de Martin, 2026-12-27 : « mari, femme, enfants en dessous,
// sans suivre un trait d'un bout à l'autre »). Logique pure, sans DOM.
//
// Principe, volontairement simple et lisible :
//  1. Chaque couple (ou personne avec ses conjoints) forme un BLOC : les conjoints sont toujours collés.
//     Deux parents d'un même enfant sont traités comme un couple même sans lien « mariage » enregistré.
//  2. Chaque bloc a un seul bloc-parent : celui des parents de son « membre de la lignée » (celui qui a des
//     parents dans l'arbre ; à égalité, l'homme puis le plus âgé). Les enfants sont rangés sous leurs parents,
//     par ordre de naissance, et le couple est centré au-dessus de ses enfants → aucun croisement entre ces liens.
//  3. Une génération = une rangée (hauteur fixe), les conjoints sont toujours sur la même rangée.
//  4. Les liens qui ne rentrent pas dans cet arbre (second ensemble de parents, mariages entre cousins…)
//     sont comptés : ce sont les seuls liens qui peuvent se croiser.

export type FNode = { id: string; birth: number | null; name?: string; female?: boolean };
export type FRel = { a: string; b: string; type: string };
export type FOpts = {
  cardW: number;
  cardH: number;
  rowGap: number; // distance verticale entre deux générations (haut de carte à haut de carte)
  spouseGap: number; // espace entre deux conjoints
  siblingGap: number; // espace entre deux familles voisines
  rootGap: number; // espace entre deux arbres sans lien
};
export type FStats = { blocks: number; extraLinks: number; roots: number; isolated: number; maxGen: number };
export const FAMILY_DEFAULTS: FOpts = { cardW: 300, cardH: 340, rowGap: 640, spouseGap: 110, siblingGap: 110, rootGap: 360 };

type Block = {
  id: number;
  members: string[]; // ordre d'affichage de gauche à droite
  anchor: string;
  parentBlock: number | null;
  kids: Block[];
  width: number; // largeur du bloc seul
  sub: number; // largeur de tout le sous-arbre
  x: number; // bord gauche du bloc
};

export function computeFamilyLayout(nodes: FNode[], rels: FRel[], o: FOpts = FAMILY_DEFAULTS): { pos: Map<string, { x: number; y: number }>; stats: FStats } {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const parents = new Map<string, string[]>();
  const kids = new Map<string, string[]>();
  const spouseAdj = new Map<string, Set<string>>();
  const addSp = (a: string, b: string) => {
    if (a === b) return;
    if (!spouseAdj.has(a)) spouseAdj.set(a, new Set());
    if (!spouseAdj.has(b)) spouseAdj.set(b, new Set());
    spouseAdj.get(a)!.add(b);
    spouseAdj.get(b)!.add(a);
  };
  for (const r of rels) {
    if (!byId.has(r.a) || !byId.has(r.b) || r.a === r.b) continue;
    if (r.type === "parent") {
      if (!(parents.get(r.b) || []).includes(r.a)) parents.set(r.b, [...(parents.get(r.b) || []), r.a]);
      if (!(kids.get(r.a) || []).includes(r.b)) kids.set(r.a, [...(kids.get(r.a) || []), r.b]);
    } else if (r.type === "spouse") addSp(r.a, r.b);
  }
  // deux parents d'un même enfant = un couple
  parents.forEach((ps) => {
    if (ps.length === 2) addSp(ps[0], ps[1]);
  });

  // --- générations : enfant sous ses parents, conjoints sur la même rangée
  const gen = new Map<string, number>(nodes.map((n) => [n.id, 0]));
  for (let it = 0; it < nodes.length + 5; it++) {
    let ch = false;
    parents.forEach((ps, c) => {
      for (const p of ps) if (gen.get(c)! < gen.get(p)! + 1) { gen.set(c, gen.get(p)! + 1); ch = true; }
    });
    spouseAdj.forEach((set, a) => {
      set.forEach((b) => {
        const m = Math.max(gen.get(a)!, gen.get(b)!);
        if (gen.get(a)! < m) { gen.set(a, m); ch = true; }
        if (gen.get(b)! < m) { gen.set(b, m); ch = true; }
      });
    });
    if (!ch) break;
  }

  // --- blocs de conjoints (composantes connexes du mariage)
  const blockOf = new Map<string, Block>();
  const blocks: Block[] = [];
  const birthKey = (id: string) => byId.get(id)!.birth ?? 99999;
  const isFemale = (id: string) => byId.get(id)!.female === true;
  const lineageCmp = (a: string, b: string) => Number(isFemale(a)) - Number(isFemale(b)) || birthKey(a) - birthKey(b) || (a < b ? -1 : 1);
  for (const n of nodes) {
    if (blockOf.has(n.id)) continue;
    const comp: string[] = [];
    const stack = [n.id];
    blockOf.set(n.id, null as unknown as Block);
    while (stack.length) {
      const cur = stack.pop()!;
      comp.push(cur);
      spouseAdj.get(cur)?.forEach((s) => {
        if (!blockOf.has(s)) { blockOf.set(s, null as unknown as Block); stack.push(s); }
      });
    }
    const withParents = comp.filter((m) => (parents.get(m) || []).length > 0);
    const anchor = (withParents.length ? withParents : comp).slice().sort(lineageCmp)[0];
    // ordre d'affichage : le membre de la lignée au centre, ses conjoints alternativement à droite puis à gauche
    const order: string[] = [anchor];
    const seen = new Set(order);
    const queue = [anchor];
    let right = true;
    while (queue.length) {
      const cur = queue.shift()!;
      const sp = Array.from(spouseAdj.get(cur) || []).filter((s) => !seen.has(s)).sort((a, b) => birthKey(a) - birthKey(b) || (a < b ? -1 : 1));
      for (const s of sp) {
        seen.add(s);
        if (right) order.push(s); else order.unshift(s);
        right = !right;
        queue.push(s);
      }
    }
    const b: Block = { id: blocks.length, members: order, anchor, parentBlock: null, kids: [], width: order.length * o.cardW + (order.length - 1) * o.spouseGap, sub: 0, x: 0 };
    blocks.push(b);
    order.forEach((m) => blockOf.set(m, b));
  }

  // --- bloc-parent de chaque bloc (par les parents de la personne de la lignée)
  let extraLinks = 0;
  for (const b of blocks) {
    const ps = (parents.get(b.anchor) || []).slice().sort(lineageCmp);
    if (ps.length) b.parentBlock = blockOf.get(ps[0])!.id;
    // liens de parenté qui ne servent pas à placer le bloc
    for (const m of b.members) for (const p of parents.get(m) || []) if (!(m === b.anchor && blockOf.get(p)!.id === b.parentBlock)) extraLinks++;
  }
  // coupe les boucles (données incohérentes) : un bloc ne peut pas descendre de lui-même
  for (const b of blocks) {
    const seen = new Set<number>();
    let cur: Block | null = b;
    while (cur && cur.parentBlock !== null) {
      if (seen.has(cur.id)) { cur.parentBlock = null; break; }
      seen.add(cur.id);
      cur = blocks[cur.parentBlock];
    }
  }
  // même un bloc qui est son propre parent
  for (const b of blocks) if (b.parentBlock === b.id) b.parentBlock = null;
  for (const b of blocks) if (b.parentBlock !== null) blocks[b.parentBlock].kids.push(b);
  // ordre des enfants : d'abord selon le conjoint dont ils descendent (position dans le bloc parent), puis naissance
  for (const p of blocks) {
    // position moyenne des parents (dans le bloc) : les enfants de chaque mariage restent groupés,
    // ceux du mariage de gauche à gauche, ceux du mariage de droite à droite
    const side = (k: Block) => {
      const idx = (parents.get(k.anchor) || []).map((x) => p.members.indexOf(x)).filter((i) => i >= 0);
      return idx.length ? idx.reduce((s, i) => s + i, 0) / idx.length : 0;
    };
    p.kids.sort((a, b) => side(a) - side(b) || birthKey(a.anchor) - birthKey(b.anchor) || (a.anchor < b.anchor ? -1 : 1));
  }

  // --- positions : chaque sous-arbre est calculé dans son propre repère, puis posé.
  // Le couple est centré sur le MILIEU DE SES ENFANTS (premier et dernier), pas sur la largeur de leurs descendants.
  const rel = new Map<number, number>(); // bord gauche du bloc dans le repère de son sous-arbre
  const off = new Map<number, number[]>(); // décalage de chaque enfant dans ce repère
  const measure = (b: Block): number => {
    if (!b.kids.length) {
      rel.set(b.id, 0);
      b.sub = b.width;
      return b.sub;
    }
    const offs: number[] = [];
    let cur = 0;
    const centers: number[] = [];
    for (const k of b.kids) {
      measure(k);
      offs.push(cur);
      centers.push(cur + rel.get(k.id)! + k.width / 2);
      cur += k.sub + o.siblingGap;
    }
    const kidsEnd = cur - o.siblingGap;
    const mid = (centers[0] + centers[centers.length - 1]) / 2;
    let left = mid - b.width / 2;
    if (left < 0) {
      for (let i = 0; i < offs.length; i++) offs[i] -= left;
      left = 0;
      b.sub = Math.max(b.width, kidsEnd - (offs[0] - 0) + offs[0]);
    }
    const kidsRight = offs[offs.length - 1] + b.kids[b.kids.length - 1].sub;
    rel.set(b.id, left);
    off.set(b.id, offs);
    b.sub = Math.max(left + b.width, kidsRight);
    return b.sub;
  };
  const place = (b: Block, origin: number) => {
    b.x = origin + rel.get(b.id)!;
    const offs = off.get(b.id) || [];
    b.kids.forEach((k, i) => place(k, origin + offs[i]));
  };
  const roots = blocks.filter((b) => b.parentBlock === null);
  const family = roots.filter((b) => b.kids.length > 0 || b.members.length > 1);
  const isolated = roots.filter((b) => b.kids.length === 0 && b.members.length === 1);
  const rootKey = (b: Block) => birthKey(b.anchor);
  family.sort((a, b) => rootKey(a) - rootKey(b) || (a.anchor < b.anchor ? -1 : 1));
  let cursor = 0;
  for (const r of family) {
    measure(r);
    place(r, cursor);
    cursor += r.sub + o.rootGap;
  }
  // personnes sans aucun lien : rangée à part, sous l'arbre
  const pos = new Map<string, { x: number; y: number }>();
  let maxGen = 0;
  nodes.forEach((n) => (maxGen = Math.max(maxGen, gen.get(n.id)!)));
  for (const b of blocks) {
    if (isolated.includes(b)) continue;
    b.members.forEach((m, i) => pos.set(m, { x: Math.round(b.x + i * (o.cardW + o.spouseGap)), y: gen.get(m)! * o.rowGap }));
  }
  isolated.sort((a, b) => rootKey(a) - rootKey(b) || (a.anchor < b.anchor ? -1 : 1));
  const perRow = Math.max(4, Math.min(10, Math.ceil(Math.sqrt(isolated.length * 2))));
  isolated.forEach((b, i) => {
    pos.set(b.anchor, { x: (i % perRow) * (o.cardW + o.siblingGap), y: (maxGen + 1) * o.rowGap + Math.floor(i / perRow) * (o.cardH + 120) });
  });
  return { pos, stats: { blocks: blocks.length, extraLinks, roots: family.length, isolated: isolated.length, maxGen } };
}

/**
 * Couples « implicites » : deux personnes qui ont un enfant ensemble sont affichées côte à côte comme un couple,
 * même si aucun lien de mariage n'est enregistré (l'arbre de la famille impériale romaine, par exemple, n'en a pas).
 * Renvoie les paires [a, b] qui n'ont PAS déjà un lien « mariage ».
 */
export function impliedCouples(rels: FRel[]): [string, string][] {
  const parentsOf = new Map<string, string[]>();
  const married = new Set<string>();
  const key = (a: string, b: string) => (a < b ? a + "|" + b : b + "|" + a);
  for (const r of rels) {
    if (r.type === "parent") parentsOf.set(r.b, [...(parentsOf.get(r.b) || []), r.a]);
    else if (r.type === "spouse") married.add(key(r.a, r.b));
  }
  const out = new Map<string, [string, string]>();
  parentsOf.forEach((ps) => {
    const u = Array.from(new Set(ps));
    if (u.length !== 2) return;
    const k = key(u[0], u[1]);
    if (!married.has(k)) out.set(k, [u[0], u[1]]);
  });
  return Array.from(out.values());
}
