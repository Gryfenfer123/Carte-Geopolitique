// Disposition « arbre de famille par rangées » (demande de Martin, 2026-12-30 : « reprendre en profondeur » —
// priorité absolue à la LISIBILITÉ, la symétrie n'a pas d'importance). Logique pure, sans DOM.
//
// Pourquoi un nouveau calcul (le précédent, `genealogyFamily.ts`, ne rangeait que « un seul bloc-parent par bloc ») :
// dans les dynasties, on se marie entre cousins. Un enfant a donc deux familles de parents, parfois éloignées, et le
// calcul précédent laissait de très longs traits à travers tout l'arbre. Ici, TOUS les liens parent → enfant comptent
// pour placer les gens, comme dans un dessin de graphe en rangées :
//  1. Chaque couple (et ses éventuels autres conjoints) forme un bloc, conjoints toujours collés.
//  2. Une génération = une rangée.
//  3. L'ordre des blocs dans chaque rangée est amélioré par balayages (barycentre des voisins) : les familles liées se
//     retrouvent voisines, les croisements diminuent.
//  4. Les positions horizontales sont ensuite ajustées rangée par rangée (moindres carrés sous contrainte d'ordre et
//     d'espacement) : un couple se place au milieu de ses enfants, un enfant au milieu de ses parents.
//  5. Les personnes mariées plusieurs fois : les conjoints non voisins de la « personne de la lignée » sont signalés
//     (`arcs`) pour que le trait de mariage soit dessiné en arc au-dessus des cartes, jamais à travers.

import type { FNode, FRel, FOpts, FStats } from "./genealogyFamily";

export type LayeredResult = {
  pos: Map<string, { x: number; y: number }>;
  stats: FStats & { longEdges: number };
  /** paires de conjoints qui ne sont PAS voisins dans leur bloc (trait à dessiner en arc) */
  arcs: [string, string][];
};

type Unit = {
  id: number;
  members: string[];
  anchor: string;
  gen: number;
  width: number;
  x: number; // bord gauche
  par: Map<number, number>; // blocs parents → poids
  chi: Map<number, number>;
  order: number;
  comp: number;
};

/** Régression isotone pondérée (PAV) : y le plus proche de d (moindres carrés) avec y[i] <= y[i+1]. */
function isotonic(d: number[], w: number[]): number[] {
  const val: number[] = [];
  const wt: number[] = [];
  const cnt: number[] = [];
  for (let i = 0; i < d.length; i++) {
    val.push(d[i]);
    wt.push(w[i]);
    cnt.push(1);
    while (val.length > 1 && val[val.length - 2] > val[val.length - 1]) {
      const n = val.length;
      const tw = wt[n - 2] + wt[n - 1];
      val[n - 2] = (val[n - 2] * wt[n - 2] + val[n - 1] * wt[n - 1]) / tw;
      wt[n - 2] = tw;
      cnt[n - 2] += cnt[n - 1];
      val.pop();
      wt.pop();
      cnt.pop();
    }
  }
  const out: number[] = [];
  for (let k = 0; k < val.length; k++) for (let j = 0; j < cnt[k]; j++) out.push(val[k]);
  return out;
}

export function computeLayeredLayout(nodes: FNode[], rels: FRel[], o: FOpts): LayeredResult {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const parents = new Map<string, string[]>();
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
    } else if (r.type === "spouse") addSp(r.a, r.b);
  }
  parents.forEach((ps) => {
    if (ps.length === 2) addSp(ps[0], ps[1]);
  });

  // --- générations (enfant sous ses parents, conjoints sur la même rangée) ; plafonné si les données bouclent
  const gen = new Map<string, number>(nodes.map((n) => [n.id, 0]));
  const cap = Math.min(nodes.length, 60);
  for (let it = 0; it < nodes.length + 5; it++) {
    let ch = false;
    parents.forEach((ps, c) => {
      for (const p of ps) if (gen.get(c)! < gen.get(p)! + 1 && gen.get(p)! < cap) { gen.set(c, gen.get(p)! + 1); ch = true; }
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

  // --- blocs de conjoints
  const birthKey = (id: string) => byId.get(id)!.birth ?? 99999;
  const isFemale = (id: string) => byId.get(id)!.female === true;
  const lineageCmp = (a: string, b: string) => Number(isFemale(a)) - Number(isFemale(b)) || birthKey(a) - birthKey(b) || (a < b ? -1 : 1);
  const unitOf = new Map<string, Unit>();
  const units: Unit[] = [];
  const arcs: [string, string][] = [];
  for (const n of nodes) {
    if (unitOf.has(n.id)) continue;
    const comp: string[] = [];
    const stack = [n.id];
    unitOf.set(n.id, null as unknown as Unit);
    while (stack.length) {
      const cur = stack.pop()!;
      comp.push(cur);
      spouseAdj.get(cur)?.forEach((s) => {
        if (!unitOf.has(s)) { unitOf.set(s, null as unknown as Unit); stack.push(s); }
      });
    }
    const withParents = comp.filter((m) => (parents.get(m) || []).length > 0);
    const anchor = (withParents.length ? withParents : comp).slice().sort(lineageCmp)[0];
    // ordre : la personne de la lignée au centre, ses conjoints (du plus ancien au plus récent) de part et d'autre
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
    const u: Unit = { id: units.length, members: order, anchor, gen: gen.get(anchor)!, width: order.length * o.cardW + (order.length - 1) * o.spouseGap, x: 0, par: new Map(), chi: new Map(), order: 0, comp: -1 };
    units.push(u);
    order.forEach((m) => unitOf.set(m, u));
    // conjoints qui ne se touchent pas dans l'ordre d'affichage
    for (let i = 0; i < order.length; i++) {
      spouseAdj.get(order[i])?.forEach((s) => {
        const j = order.indexOf(s);
        if (j > i + 1) arcs.push([order[i], s]);
      });
    }
  }

  // --- liens entre blocs (parent → enfant)
  let longEdges = 0;
  for (const [child, ps] of parents) {
    const cu = unitOf.get(child)!;
    for (const p of ps) {
      const pu = unitOf.get(p)!;
      if (pu === cu) continue;
      cu.par.set(pu.id, (cu.par.get(pu.id) || 0) + 1);
      pu.chi.set(cu.id, (pu.chi.get(cu.id) || 0) + 1);
      if (cu.gen - pu.gen > 1) longEdges++;
    }
  }
  // coupe les liens qui vont « vers le haut » (données incohérentes)
  for (const u of units) {
    for (const p of Array.from(u.par.keys())) {
      if (units[p].gen >= u.gen) { u.par.delete(p); units[p].chi.delete(u.id); }
    }
  }

  // --- composantes (arbres sans lien entre eux)
  let nComp = 0;
  const comps: Unit[][] = [];
  for (const u of units) {
    if (u.comp >= 0) continue;
    const list: Unit[] = [];
    const st = [u];
    u.comp = nComp;
    while (st.length) {
      const c = st.pop()!;
      list.push(c);
      for (const k of [...c.par.keys(), ...c.chi.keys()]) if (units[k].comp < 0) { units[k].comp = nComp; st.push(units[k]); }
    }
    comps.push(list);
    nComp++;
  }
  const isolated = comps.filter((c) => c.length === 1 && c[0].members.length === 1 && c[0].par.size === 0 && c[0].chi.size === 0).map((c) => c[0]);
  const family = comps.filter((c) => !(c.length === 1 && c[0].members.length === 1 && c[0].par.size === 0 && c[0].chi.size === 0));
  const unitBirth = (u: Unit) => birthKey(u.anchor);
  family.sort((a, b) => Math.min(...a.map(unitBirth)) - Math.min(...b.map(unitBirth)) || b.length - a.length);

  const pos = new Map<string, { x: number; y: number }>();
  let cursor = 0;
  let maxGen = 0;
  for (const n of nodes) maxGen = Math.max(maxGen, gen.get(n.id)!);

  for (const list of family) {
    // rangées
    const gens = Array.from(new Set(list.map((u) => u.gen))).sort((a, b) => a - b);
    const layers = new Map<number, Unit[]>(gens.map((g) => [g, []]));
    for (const u of list) layers.get(u.gen)!.push(u);
    // ordre initial : parcours en profondeur depuis les blocs sans parent, enfants par naissance
    let counter = 0;
    const visited = new Set<number>();
    const dfs = (u: Unit) => {
      if (visited.has(u.id)) return;
      visited.add(u.id);
      u.order = counter++;
      const ks = Array.from(u.chi.keys()).map((k) => units[k]).sort((a, b) => unitBirth(a) - unitBirth(b) || a.id - b.id);
      for (const k of ks) dfs(k);
    };
    const tops = list.filter((u) => u.par.size === 0).sort((a, b) => unitBirth(a) - unitBirth(b) || a.id - b.id);
    for (const t of tops) dfs(t);
    for (const u of list) if (!visited.has(u.id)) dfs(u);
    layers.forEach((l) => l.sort((a, b) => a.order - b.order));
    const reindex = () => layers.forEach((l) => l.forEach((u, i) => (u.order = i)));
    reindex();

    // balayages par barycentre (ordre)
    const bary = (u: Unit, useParents: boolean, useChildren: boolean): number => {
      let s = 0;
      let w = 0;
      if (useParents) u.par.forEach((wt, k) => { s += units[k].order * wt; w += wt; });
      if (useChildren) u.chi.forEach((wt, k) => { s += units[k].order * wt; w += wt; });
      return w ? s / w : u.order;
    };
    // les rangées sont de longueurs différentes : on normalise l'ordre en [0,1] pour comparer des rangées différentes
    const norm = (u: Unit) => (layers.get(u.gen)!.length > 1 ? u.order / (layers.get(u.gen)!.length - 1) : 0.5);
    const baryN = (u: Unit, up: boolean, down: boolean): number => {
      let s = 0;
      let w = 0;
      if (up) u.par.forEach((wt, k) => { s += norm(units[k]) * wt; w += wt; });
      if (down) u.chi.forEach((wt, k) => { s += norm(units[k]) * wt; w += wt; });
      return w ? s / w : norm(u);
    };
    void bary;
    for (let it = 0; it < 14; it++) {
      const downward = it % 2 === 0;
      const seq = downward ? gens : gens.slice().reverse();
      for (const g of seq) {
        const l = layers.get(g)!;
        const key = new Map(l.map((u) => [u.id, baryN(u, downward, !downward) + u.order * 1e-6]));
        l.sort((a, b) => key.get(a.id)! - key.get(b.id)!);
        l.forEach((u, i) => (u.order = i));
      }
    }

    // positions horizontales : empilement initial puis ajustements (moindres carrés sous contrainte d'ordre)
    for (const g of gens) {
      let x = 0;
      for (const u of layers.get(g)!) { u.x = x; x += u.width + o.siblingGap; }
    }
    const adjust = (g: number, fromParents: boolean, fromChildren: boolean) => {
      const l = layers.get(g)!;
      const d: number[] = [];
      const w: number[] = [];
      const off: number[] = [];
      let acc = 0;
      for (const u of l) {
        off.push(acc);
        acc += u.width + o.siblingGap;
        let s = 0;
        let wt = 0;
        if (fromParents) u.par.forEach((c, k) => { s += (units[k].x + units[k].width / 2) * c; wt += c; });
        if (fromChildren) u.chi.forEach((c, k) => { s += (units[k].x + units[k].width / 2) * c; wt += c; });
        d.push((wt ? s / wt : u.x + u.width / 2) - u.width / 2);
        w.push(wt || 0.05);
      }
      const y = isotonic(d.map((v, i) => v - off[i]), w);
      l.forEach((u, i) => (u.x = y[i] + off[i]));
    };
    for (let it = 0; it < 40; it++) {
      for (const g of gens) adjust(g, true, it > 10);
      for (const g of gens.slice().reverse()) adjust(g, it > 10, true);
    }
    for (const g of gens) adjust(g, true, true);
    for (const g of gens.slice().reverse()) adjust(g, false, true); // le couple finit centré sur ses enfants

    // cadre : bord gauche à 0 puis décalage
    let minX = Infinity;
    let maxX = -Infinity;
    for (const u of list) { minX = Math.min(minX, u.x); maxX = Math.max(maxX, u.x + u.width); }
    for (const u of list) u.members.forEach((m, i) => pos.set(m, { x: Math.round(cursor + (u.x - minX) + i * (o.cardW + o.spouseGap)), y: u.gen * o.rowGap }));
    cursor += maxX - minX + o.rootGap;
  }

  isolated.sort((a, b) => unitBirth(a) - unitBirth(b) || (a.anchor < b.anchor ? -1 : 1));
  const perRow = Math.max(4, Math.min(10, Math.ceil(Math.sqrt(isolated.length * 2))));
  isolated.forEach((u, i) => {
    pos.set(u.anchor, { x: (i % perRow) * (o.cardW + o.siblingGap), y: (maxGen + 1) * o.rowGap + Math.floor(i / perRow) * (o.cardH + 120) });
  });
  return { pos, arcs, stats: { blocks: units.length, extraLinks: 0, roots: family.length, isolated: isolated.length, maxGen, longEdges } };
}
