//#region ../../../src/genealogyBranches.ts
/** Regroupe les cartes en rangées. `cards` : coin haut-gauche de chaque carte. */
function computeGenerationRows(cards, cardH) {
	if (!cards.length) return [];
	const sorted = cards.slice().sort((a, b) => a.y - b.y);
	const groups = [];
	let last = -Infinity;
	for (const c of sorted) {
		if (c.y - last > cardH / 2) groups.push([]);
		groups[groups.length - 1].push(c);
		last = c.y;
	}
	return groups.map((g, i) => {
		const ys = g.map((c) => c.y);
		const births = g.map((c) => c.birth).filter((b) => b != null);
		return {
			index: i + 1,
			y0: Math.min(...ys),
			y1: Math.max(...ys) + cardH,
			years: births.length ? [Math.min(...births), Math.max(...births)] : null,
			count: g.length
		};
	});
}
const BRANCH_PALETTE = [
	"#e69f00",
	"#56b4e9",
	"#3fbf8f",
	"#e8d44d",
	"#d98cb3",
	"#e0683a",
	"#8f9bff",
	"#b5d96b"
];
/** Numéro de branche de chaque membre (absent = pas de branche : souche, conjoints venus d'ailleurs). */
function computeBranches(inp) {
	const out = /* @__PURE__ */ new Map();
	const kidsOf = /* @__PURE__ */ new Map();
	inp.parentsOf.forEach((ps, child) => ps.forEach((p) => kidsOf.set(p, [...kidsOf.get(p) || [], child])));
	const hasParents = (id) => (inp.parentsOf.get(id) || []).length > 0;
	const marriedIn = (id) => (kidsOf.get(id) || []).some((k) => (inp.parentsOf.get(k) || []).some((p) => p !== id && hasParents(p)));
	const roots = inp.ids.filter((id) => !hasParents(id) && (kidsOf.get(id) || []).length > 0 && !marriedIn(id));
	const firstGen = [];
	roots.forEach((r) => (kidsOf.get(r) || []).forEach((k) => {
		if (!firstGen.includes(k)) firstGen.push(k);
	}));
	firstGen.sort((a, b) => (inp.birth(a) ?? 0) - (inp.birth(b) ?? 0) || (a < b ? -1 : 1));
	firstGen.forEach((id, i) => out.set(id, i));
	let changed = true;
	let guard = 0;
	while (changed && guard++ < 200) {
		changed = false;
		for (const id of inp.ids) {
			if (out.has(id)) continue;
			const ps = inp.parentsOf.get(id) || [];
			const src = [...ps.filter((p) => inp.female(p) !== true), ...ps.filter((p) => inp.female(p) === true)].find((p) => out.has(p));
			if (src !== void 0) {
				out.set(id, out.get(src));
				changed = true;
			}
		}
	}
	return out;
}
function branchColor(branch) {
	return branch === void 0 ? null : BRANCH_PALETTE[branch % BRANCH_PALETTE.length];
}
//#endregion
export { BRANCH_PALETTE, branchColor, computeBranches, computeGenerationRows };
