//#region src/genealogyLayered.ts
/** Régression isotone pondérée (PAV) : y le plus proche de d (moindres carrés) avec y[i] <= y[i+1]. */
function isotonic(d, w) {
	const val = [];
	const wt = [];
	const cnt = [];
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
	const out = [];
	for (let k = 0; k < val.length; k++) for (let j = 0; j < cnt[k]; j++) out.push(val[k]);
	return out;
}
function computeLayeredLayout(nodes, rels, o) {
	const byId = new Map(nodes.map((n) => [n.id, n]));
	const parents = /* @__PURE__ */ new Map();
	const spouseAdj = /* @__PURE__ */ new Map();
	const addSp = (a, b) => {
		if (a === b) return;
		if (!spouseAdj.has(a)) spouseAdj.set(a, /* @__PURE__ */ new Set());
		if (!spouseAdj.has(b)) spouseAdj.set(b, /* @__PURE__ */ new Set());
		spouseAdj.get(a).add(b);
		spouseAdj.get(b).add(a);
	};
	for (const r of rels) {
		if (!byId.has(r.a) || !byId.has(r.b) || r.a === r.b) continue;
		if (r.type === "parent") {
			if (!(parents.get(r.b) || []).includes(r.a)) parents.set(r.b, [...parents.get(r.b) || [], r.a]);
		} else if (r.type === "spouse") addSp(r.a, r.b);
	}
	parents.forEach((ps) => {
		if (ps.length === 2) addSp(ps[0], ps[1]);
	});
	const gen = new Map(nodes.map((n) => [n.id, 0]));
	const cap = Math.min(nodes.length, 60);
	for (let it = 0; it < nodes.length + 5; it++) {
		let ch = false;
		parents.forEach((ps, c) => {
			for (const p of ps) if (gen.get(c) < gen.get(p) + 1 && gen.get(p) < cap) {
				gen.set(c, gen.get(p) + 1);
				ch = true;
			}
		});
		spouseAdj.forEach((set, a) => {
			set.forEach((b) => {
				const m = Math.max(gen.get(a), gen.get(b));
				if (gen.get(a) < m) {
					gen.set(a, m);
					ch = true;
				}
				if (gen.get(b) < m) {
					gen.set(b, m);
					ch = true;
				}
			});
		});
		if (!ch) break;
	}
	const birthKey = (id) => byId.get(id).birth ?? 99999;
	const isFemale = (id) => byId.get(id).female === true;
	const lineageCmp = (a, b) => Number(isFemale(a)) - Number(isFemale(b)) || birthKey(a) - birthKey(b) || (a < b ? -1 : 1);
	const unitOf = /* @__PURE__ */ new Map();
	const units = [];
	const arcs = [];
	for (const n of nodes) {
		if (unitOf.has(n.id)) continue;
		const comp = [];
		const stack = [n.id];
		unitOf.set(n.id, null);
		while (stack.length) {
			const cur = stack.pop();
			comp.push(cur);
			spouseAdj.get(cur)?.forEach((s) => {
				if (!unitOf.has(s)) {
					unitOf.set(s, null);
					stack.push(s);
				}
			});
		}
		const withParents = comp.filter((m) => (parents.get(m) || []).length > 0);
		const anchor = (withParents.length ? withParents : comp).slice().sort(lineageCmp)[0];
		const order = [anchor];
		const seen = new Set(order);
		const queue = [anchor];
		let right = true;
		while (queue.length) {
			const cur = queue.shift();
			const sp = Array.from(spouseAdj.get(cur) || []).filter((s) => !seen.has(s)).sort((a, b) => birthKey(a) - birthKey(b) || (a < b ? -1 : 1));
			for (const s of sp) {
				seen.add(s);
				if (right) order.push(s);
				else order.unshift(s);
				right = !right;
				queue.push(s);
			}
		}
		const u = {
			id: units.length,
			members: order,
			anchor,
			gen: gen.get(anchor),
			width: order.length * o.cardW + (order.length - 1) * o.spouseGap,
			x: 0,
			par: /* @__PURE__ */ new Map(),
			chi: /* @__PURE__ */ new Map(),
			order: 0,
			comp: -1
		};
		units.push(u);
		order.forEach((m) => unitOf.set(m, u));
		for (let i = 0; i < order.length; i++) spouseAdj.get(order[i])?.forEach((s) => {
			if (order.indexOf(s) > i + 1) arcs.push([order[i], s]);
		});
	}
	let longEdges = 0;
	for (const [child, ps] of parents) {
		const cu = unitOf.get(child);
		for (const p of ps) {
			const pu = unitOf.get(p);
			if (pu === cu) continue;
			cu.par.set(pu.id, (cu.par.get(pu.id) || 0) + 1);
			pu.chi.set(cu.id, (pu.chi.get(cu.id) || 0) + 1);
			if (cu.gen - pu.gen > 1) longEdges++;
		}
	}
	for (const u of units) for (const p of Array.from(u.par.keys())) if (units[p].gen >= u.gen) {
		u.par.delete(p);
		units[p].chi.delete(u.id);
	}
	let nComp = 0;
	const comps = [];
	for (const u of units) {
		if (u.comp >= 0) continue;
		const list = [];
		const st = [u];
		u.comp = nComp;
		while (st.length) {
			const c = st.pop();
			list.push(c);
			for (const k of [...c.par.keys(), ...c.chi.keys()]) if (units[k].comp < 0) {
				units[k].comp = nComp;
				st.push(units[k]);
			}
		}
		comps.push(list);
		nComp++;
	}
	const isolated = comps.filter((c) => c.length === 1 && c[0].members.length === 1 && c[0].par.size === 0 && c[0].chi.size === 0).map((c) => c[0]);
	const family = comps.filter((c) => !(c.length === 1 && c[0].members.length === 1 && c[0].par.size === 0 && c[0].chi.size === 0));
	const unitBirth = (u) => birthKey(u.anchor);
	family.sort((a, b) => Math.min(...a.map(unitBirth)) - Math.min(...b.map(unitBirth)) || b.length - a.length);
	const pos = /* @__PURE__ */ new Map();
	let cursor = 0;
	let maxGen = 0;
	for (const n of nodes) maxGen = Math.max(maxGen, gen.get(n.id));
	for (const list of family) {
		const gens = Array.from(new Set(list.map((u) => u.gen))).sort((a, b) => a - b);
		const layers = new Map(gens.map((g) => [g, []]));
		for (const u of list) layers.get(u.gen).push(u);
		let counter = 0;
		const visited = /* @__PURE__ */ new Set();
		const dfs = (u) => {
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
		const reindex = () => layers.forEach((l) => l.forEach((u, i) => u.order = i));
		reindex();
		const norm = (u) => layers.get(u.gen).length > 1 ? u.order / (layers.get(u.gen).length - 1) : .5;
		const baryN = (u, up, down) => {
			let s = 0;
			let w = 0;
			if (up) u.par.forEach((wt, k) => {
				s += norm(units[k]) * wt;
				w += wt;
			});
			if (down) u.chi.forEach((wt, k) => {
				s += norm(units[k]) * wt;
				w += wt;
			});
			return w ? s / w : norm(u);
		};
		for (let it = 0; it < 14; it++) {
			const downward = it % 2 === 0;
			const seq = downward ? gens : gens.slice().reverse();
			for (const g of seq) {
				const l = layers.get(g);
				const key = new Map(l.map((u) => [u.id, baryN(u, downward, !downward) + u.order * 1e-6]));
				l.sort((a, b) => key.get(a.id) - key.get(b.id));
				l.forEach((u, i) => u.order = i);
			}
		}
		for (const g of gens) {
			let x = 0;
			for (const u of layers.get(g)) {
				u.x = x;
				x += u.width + o.siblingGap;
			}
		}
		const adjust = (g, fromParents, fromChildren) => {
			const l = layers.get(g);
			const d = [];
			const w = [];
			const off = [];
			let acc = 0;
			for (const u of l) {
				off.push(acc);
				acc += u.width + o.siblingGap;
				let s = 0;
				let wt = 0;
				if (fromParents) u.par.forEach((c, k) => {
					s += (units[k].x + units[k].width / 2) * c;
					wt += c;
				});
				if (fromChildren) u.chi.forEach((c, k) => {
					s += (units[k].x + units[k].width / 2) * c;
					wt += c;
				});
				d.push((wt ? s / wt : u.x + u.width / 2) - u.width / 2);
				w.push(wt || .05);
			}
			const y = isotonic(d.map((v, i) => v - off[i]), w);
			l.forEach((u, i) => u.x = y[i] + off[i]);
		};
		for (let it = 0; it < 40; it++) {
			for (const g of gens) adjust(g, true, it > 10);
			for (const g of gens.slice().reverse()) adjust(g, it > 10, true);
		}
		for (const g of gens) adjust(g, true, true);
		for (const g of gens.slice().reverse()) adjust(g, false, true);
		let minX = Infinity;
		let maxX = -Infinity;
		for (const u of list) {
			minX = Math.min(minX, u.x);
			maxX = Math.max(maxX, u.x + u.width);
		}
		for (const u of list) u.members.forEach((m, i) => pos.set(m, {
			x: Math.round(cursor + (u.x - minX) + i * (o.cardW + o.spouseGap)),
			y: u.gen * o.rowGap
		}));
		cursor += maxX - minX + o.rootGap;
	}
	isolated.sort((a, b) => unitBirth(a) - unitBirth(b) || (a.anchor < b.anchor ? -1 : 1));
	const perRow = Math.max(4, Math.min(10, Math.ceil(Math.sqrt(isolated.length * 2))));
	isolated.forEach((u, i) => {
		pos.set(u.anchor, {
			x: i % perRow * (o.cardW + o.siblingGap),
			y: (maxGen + 1) * o.rowGap + Math.floor(i / perRow) * (o.cardH + 120)
		});
	});
	return {
		pos,
		arcs,
		stats: {
			blocks: units.length,
			extraLinks: 0,
			roots: family.length,
			isolated: isolated.length,
			maxGen,
			longEdges
		}
	};
}
//#endregion
//#region src/genealogyFamily.ts
const FAMILY_DEFAULTS = {
	cardW: 300,
	cardH: 340,
	rowGap: 640,
	spouseGap: 110,
	siblingGap: 110,
	rootGap: 360
};
//#endregion
//#region src/genealogyLayout.ts
const FEM_TITLE = /(trice|ine\b|esse\b|\breine\b|impératrice|princesse|duchesse|comtesse|dame\b|abbesse|électrice|épouse|régente)/i;
const FEM_NAME = /^(élisabeth|elisabeth|marguerite|anne|catherine|sophie|madeleine|marie|sabine|béatrice|hedwige|dorothée|louise|augusta|frédérique|christiane|cécilie|victoria|jutta|mathilde|agnès|sidonie|amélie|carola|constance|jeanne|isabelle|éléonore|charlotte|wilhelmine|claire|bertha|berthe|gisèle|judith|ingeborg|cunégonde|gertrude|adélaïde|agnes|hélène|juliane|ulrike|bona|barbara|marthe|sibylle|ursule|henriette|thérèse|alexandrine|auguste-victoria|élise|emma|eve|ève|hedwig|kunigunde|kunégonde|luitgarde|richilde|rixa|salomé|sigrid|théodora|zoé)(\b|-)/i;
function guessFemale(name, title) {
	if (title && FEM_TITLE.test(title)) return true;
	const n = (name || "").trim();
	if (FEM_NAME.test(n)) return true;
}
//#endregion
export { FAMILY_DEFAULTS, computeLayeredLayout, guessFemale };
