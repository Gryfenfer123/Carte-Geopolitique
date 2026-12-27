//#region ../../../src/genealogyFamily.ts
const FAMILY_DEFAULTS = {
	cardW: 300,
	cardH: 340,
	rowGap: 640,
	spouseGap: 110,
	siblingGap: 110,
	rootGap: 360
};
function computeFamilyLayout(nodes, rels, o = FAMILY_DEFAULTS) {
	const byId = new Map(nodes.map((n) => [n.id, n]));
	const parents = /* @__PURE__ */ new Map();
	const kids = /* @__PURE__ */ new Map();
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
			if (!(kids.get(r.a) || []).includes(r.b)) kids.set(r.a, [...kids.get(r.a) || [], r.b]);
		} else if (r.type === "spouse") addSp(r.a, r.b);
	}
	parents.forEach((ps) => {
		if (ps.length === 2) addSp(ps[0], ps[1]);
	});
	const gen = new Map(nodes.map((n) => [n.id, 0]));
	for (let it = 0; it < nodes.length + 5; it++) {
		let ch = false;
		parents.forEach((ps, c) => {
			for (const p of ps) if (gen.get(c) < gen.get(p) + 1) {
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
	const blockOf = /* @__PURE__ */ new Map();
	const blocks = [];
	const birthKey = (id) => byId.get(id).birth ?? 99999;
	const isFemale = (id) => byId.get(id).female === true;
	const lineageCmp = (a, b) => Number(isFemale(a)) - Number(isFemale(b)) || birthKey(a) - birthKey(b) || (a < b ? -1 : 1);
	for (const n of nodes) {
		if (blockOf.has(n.id)) continue;
		const comp = [];
		const stack = [n.id];
		blockOf.set(n.id, null);
		while (stack.length) {
			const cur = stack.pop();
			comp.push(cur);
			spouseAdj.get(cur)?.forEach((s) => {
				if (!blockOf.has(s)) {
					blockOf.set(s, null);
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
		const b = {
			id: blocks.length,
			members: order,
			anchor,
			parentBlock: null,
			kids: [],
			width: order.length * o.cardW + (order.length - 1) * o.spouseGap,
			sub: 0,
			x: 0
		};
		blocks.push(b);
		order.forEach((m) => blockOf.set(m, b));
	}
	let extraLinks = 0;
	for (const b of blocks) {
		const ps = (parents.get(b.anchor) || []).slice().sort(lineageCmp);
		if (ps.length) b.parentBlock = blockOf.get(ps[0]).id;
		for (const m of b.members) for (const p of parents.get(m) || []) if (!(m === b.anchor && blockOf.get(p).id === b.parentBlock)) extraLinks++;
	}
	for (const b of blocks) {
		const seen = /* @__PURE__ */ new Set();
		let cur = b;
		while (cur && cur.parentBlock !== null) {
			if (seen.has(cur.id)) {
				cur.parentBlock = null;
				break;
			}
			seen.add(cur.id);
			cur = blocks[cur.parentBlock];
		}
	}
	for (const b of blocks) if (b.parentBlock === b.id) b.parentBlock = null;
	for (const b of blocks) if (b.parentBlock !== null) blocks[b.parentBlock].kids.push(b);
	for (const p of blocks) {
		const side = (k) => {
			const idx = (parents.get(k.anchor) || []).map((x) => p.members.indexOf(x)).filter((i) => i >= 0);
			return idx.length ? idx.reduce((s, i) => s + i, 0) / idx.length : 0;
		};
		p.kids.sort((a, b) => side(a) - side(b) || birthKey(a.anchor) - birthKey(b.anchor) || (a.anchor < b.anchor ? -1 : 1));
	}
	const rel = /* @__PURE__ */ new Map();
	const off = /* @__PURE__ */ new Map();
	const measure = (b) => {
		if (!b.kids.length) {
			rel.set(b.id, 0);
			b.sub = b.width;
			return b.sub;
		}
		const offs = [];
		let cur = 0;
		const centers = [];
		for (const k of b.kids) {
			measure(k);
			offs.push(cur);
			centers.push(cur + rel.get(k.id) + k.width / 2);
			cur += k.sub + o.siblingGap;
		}
		const kidsEnd = cur - o.siblingGap;
		let left = (centers[0] + centers[centers.length - 1]) / 2 - b.width / 2;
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
	const place = (b, origin) => {
		b.x = origin + rel.get(b.id);
		const offs = off.get(b.id) || [];
		b.kids.forEach((k, i) => place(k, origin + offs[i]));
	};
	const roots = blocks.filter((b) => b.parentBlock === null);
	const family = roots.filter((b) => b.kids.length > 0 || b.members.length > 1);
	const isolated = roots.filter((b) => b.kids.length === 0 && b.members.length === 1);
	const rootKey = (b) => birthKey(b.anchor);
	family.sort((a, b) => rootKey(a) - rootKey(b) || (a.anchor < b.anchor ? -1 : 1));
	let cursor = 0;
	for (const r of family) {
		measure(r);
		place(r, cursor);
		cursor += r.sub + o.rootGap;
	}
	const pos = /* @__PURE__ */ new Map();
	let maxGen = 0;
	nodes.forEach((n) => maxGen = Math.max(maxGen, gen.get(n.id)));
	for (const b of blocks) {
		if (isolated.includes(b)) continue;
		b.members.forEach((m, i) => pos.set(m, {
			x: Math.round(b.x + i * (o.cardW + o.spouseGap)),
			y: gen.get(m) * o.rowGap
		}));
	}
	isolated.sort((a, b) => rootKey(a) - rootKey(b) || (a.anchor < b.anchor ? -1 : 1));
	const perRow = Math.max(4, Math.min(10, Math.ceil(Math.sqrt(isolated.length * 2))));
	isolated.forEach((b, i) => {
		pos.set(b.anchor, {
			x: i % perRow * (o.cardW + o.siblingGap),
			y: (maxGen + 1) * o.rowGap + Math.floor(i / perRow) * (o.cardH + 120)
		});
	});
	return {
		pos,
		stats: {
			blocks: blocks.length,
			extraLinks,
			roots: family.length,
			isolated: isolated.length,
			maxGen
		}
	};
}
/**
* Couples « implicites » : deux personnes qui ont un enfant ensemble sont affichées côte à côte comme un couple,
* même si aucun lien de mariage n'est enregistré (l'arbre de la famille impériale romaine, par exemple, n'en a pas).
* Renvoie les paires [a, b] qui n'ont PAS déjà un lien « mariage ».
*/
function impliedCouples(rels) {
	const parentsOf = /* @__PURE__ */ new Map();
	const married = /* @__PURE__ */ new Set();
	const key = (a, b) => a < b ? a + "|" + b : b + "|" + a;
	for (const r of rels) if (r.type === "parent") parentsOf.set(r.b, [...parentsOf.get(r.b) || [], r.a]);
	else if (r.type === "spouse") married.add(key(r.a, r.b));
	const out = /* @__PURE__ */ new Map();
	parentsOf.forEach((ps) => {
		const u = Array.from(new Set(ps));
		if (u.length !== 2) return;
		const k = key(u[0], u[1]);
		if (!married.has(k)) out.set(k, [u[0], u[1]]);
	});
	return Array.from(out.values());
}
//#endregion
//#region ../../../src/genealogyLayout.ts
const FEM_TITLE = /(trice|ine\b|esse\b|\breine\b|impératrice|princesse|duchesse|comtesse|dame\b|abbesse|électrice|épouse|régente)/i;
const FEM_NAME = /^(élisabeth|elisabeth|marguerite|anne|catherine|sophie|madeleine|marie|sabine|béatrice|hedwige|dorothée|louise|augusta|frédérique|christiane|cécilie|victoria|jutta|mathilde|agnès|sidonie|amélie|carola|constance|jeanne|isabelle|éléonore|charlotte|wilhelmine|claire|bertha|berthe|gisèle|judith|ingeborg|cunégonde|gertrude|adélaïde|agnes|hélène|juliane|ulrike|bona|barbara|marthe|sibylle|ursule|henriette|thérèse|alexandrine|auguste-victoria|élise|emma|eve|ève|hedwig|kunigunde|kunégonde|luitgarde|richilde|rixa|salomé|sigrid|théodora|zoé)(\b|-)/i;
function guessFemale(name, title) {
	if (title && FEM_TITLE.test(title)) return true;
	const n = (name || "").trim();
	if (FEM_NAME.test(n)) return true;
}
//#endregion
export { FAMILY_DEFAULTS, computeFamilyLayout, guessFemale, impliedCouples };
