//#region ../../../src/genealogyRouting.ts
function containsStrict(r, p) {
	return p.x > r.x + .5 && p.x < r.x + r.w - .5 && p.y > r.y + .5 && p.y < r.y + r.h - .5;
}
function hitT(a, b, r) {
	const eps = .5;
	const x0 = r.x + eps;
	const x1 = r.x + r.w - eps;
	const y0 = r.y + eps;
	const y1 = r.y + r.h - eps;
	const dx = b.x - a.x;
	const dy = b.y - a.y;
	let t0 = 0;
	let t1 = 1;
	const clip = (p, q) => {
		if (p === 0) return q >= 0;
		const t = q / p;
		if (p < 0) {
			if (t > t1) return false;
			if (t > t0) t0 = t;
		} else {
			if (t < t0) return false;
			if (t < t1) t1 = t;
		}
		return true;
	};
	if (clip(-dx, a.x - x0) && clip(dx, x1 - a.x) && clip(-dy, a.y - y0) && clip(dy, y1 - a.y)) return t1 - t0 > 1e-6 ? t0 : -1;
	return -1;
}
/** Nombre de cartes réellement traversées par une ligne brisée (pour les tests). */
function countCrossings(path, cards) {
	let n = 0;
	for (const r of cards) {
		if (containsStrict(r, path[0]) || containsStrict(r, path[path.length - 1])) continue;
		for (let i = 1; i < path.length; i++) if (hitT(path[i - 1], path[i], r) >= 0) {
			n++;
			break;
		}
	}
	return n;
}
//#endregion
//#region ../../../src/genealogyBus.ts
/**
* Renvoie, pour chaque lien dont le tracé en peigne est valable, sa ligne
* brisée. Les liens absents du résultat (trop longs, ou qui traverseraient une
* carte) sont à tracer autrement par l'appelant.
*/
function planBuses(edges, o) {
	const out = /* @__PURE__ */ new Map();
	const bars = /* @__PURE__ */ new Map();
	for (const e of edges) {
		if (e.end.y - e.start.y < 60) continue;
		const key = e.group + "@" + Math.round(e.end.y);
		let b = bars.get(key);
		if (!b) {
			b = {
				key,
				endY: e.end.y,
				x0: e.start.x,
				x1: e.start.x,
				edges: [],
				lane: 0
			};
			bars.set(key, b);
		}
		b.edges.push(e);
		b.x0 = Math.min(b.x0, e.start.x, e.end.x);
		b.x1 = Math.max(b.x1, e.start.x, e.end.x);
	}
	const byRow = /* @__PURE__ */ new Map();
	bars.forEach((b) => {
		const l = byRow.get(Math.round(b.endY)) || [];
		l.push(b);
		byRow.set(Math.round(b.endY), l);
	});
	byRow.forEach((list) => {
		list.sort((a, b) => a.x0 - b.x0 || a.x1 - b.x1);
		const laneEnd = [];
		for (const b of list) {
			let lane = laneEnd.findIndex((x) => x < b.x0 - 24);
			if (lane < 0) {
				lane = laneEnd.length;
				laneEnd.push(b.x1);
			} else laneEnd[lane] = b.x1;
			b.lane = Math.min(lane, o.maxLanes - 1);
		}
	});
	bars.forEach((b) => {
		const busY = b.endY - o.above - b.lane * o.lane;
		for (const e of b.edges) {
			if (busY <= e.start.y + 10) continue;
			const raw = Math.abs(e.start.x - e.end.x) < 4 ? [e.start, {
				x: e.start.x,
				y: e.end.y
			}] : [
				e.start,
				{
					x: e.start.x,
					y: busY
				},
				{
					x: e.end.x,
					y: busY
				},
				e.end
			];
			const pts = raw.filter((p, i) => i === 0 || Math.abs(p.x - raw[i - 1].x) > .5 || Math.abs(p.y - raw[i - 1].y) > .5);
			if (countCrossings(pts, o.cards.filter((r) => !(e.start.x > r.x + 1 && e.start.x < r.x + r.w - 1 && e.start.y > r.y + 1 && e.start.y < r.y + r.h - 1)).filter((r) => !(e.end.x > r.x && e.end.x < r.x + r.w && e.end.y >= r.y && e.end.y <= r.y + r.h + 1))) > 0) continue;
			out.set(e.id, pts);
		}
	});
	return out;
}
//#endregion
//#region ../../../src/genealogyLayers.ts
function pav(y, w) {
	const bs = [];
	for (let i = 0; i < y.length; i++) {
		bs.push({
			sum: y[i] * w[i],
			w: w[i],
			n: 1
		});
		while (bs.length > 1 && bs[bs.length - 2].sum / bs[bs.length - 2].w > bs[bs.length - 1].sum / bs[bs.length - 1].w) {
			const b = bs.pop();
			const a = bs.pop();
			bs.push({
				sum: a.sum + b.sum,
				w: a.w + b.w,
				n: a.n + b.n
			});
		}
	}
	const out = [];
	for (const b of bs) {
		const v = b.sum / b.w;
		for (let k = 0; k < b.n; k++) out.push(v);
	}
	return out;
}
function computeLayersLayout(nodes, rels, o) {
	const CW = o.cardW;
	const P = CW + o.spouseGap;
	const rowH = o.rowYears * o.pxPerYear;
	const byId = new Map(nodes.map((n) => [n.id, n]));
	const parentsOf = /* @__PURE__ */ new Map();
	const childrenOf = /* @__PURE__ */ new Map();
	const spouses = /* @__PURE__ */ new Map();
	const push = (m, k, v) => {
		const l = m.get(k) || [];
		if (!l.includes(v)) l.push(v);
		m.set(k, l);
	};
	rels.forEach((r) => {
		if (!byId.has(r.a) || !byId.has(r.b) || r.a === r.b) return;
		if (r.type === "parent") {
			push(childrenOf, r.a, r.b);
			push(parentsOf, r.b, r.a);
		} else if (r.type === "spouse") {
			push(spouses, r.a, r.b);
			push(spouses, r.b, r.a);
		}
	});
	const birth = (id) => byId.get(id)?.birth ?? null;
	const nameOf = (id) => byId.get(id)?.name || "";
	const comp = /* @__PURE__ */ new Map();
	const comps = [];
	for (const n of nodes) {
		if (comp.has(n.id)) continue;
		const stack = [n.id];
		const list = [];
		comp.set(n.id, comps.length);
		while (stack.length) {
			const c = stack.pop();
			list.push(c);
			for (const q of [
				...parentsOf.get(c) || [],
				...childrenOf.get(c) || [],
				...spouses.get(c) || []
			]) if (!comp.has(q)) {
				comp.set(q, comps.length);
				stack.push(q);
			}
		}
		comps.push(list);
	}
	const budget = o.budgetMs ?? 2500;
	const t00 = Date.now();
	function layoutComp(ids, budgetMs) {
		const tStart = Date.now();
		const inC = new Set(ids);
		const par = (id) => (parentsOf.get(id) || []).filter((q) => inC.has(q));
		const kids = (id) => (childrenOf.get(id) || []).filter((q) => inC.has(q));
		const spo = (id) => (spouses.get(id) || []).filter((q) => inC.has(q));
		const unitOf = /* @__PURE__ */ new Map();
		const units = [];
		for (const id of ids) {
			if (unitOf.has(id)) continue;
			const u = {
				id: units.length,
				members: [],
				order: [],
				row: 0,
				year: null
			};
			const st = [id];
			unitOf.set(id, u);
			while (st.length) {
				const c = st.pop();
				u.members.push(c);
				for (const q of spo(c)) if (!unitOf.has(q)) {
					unitOf.set(q, u);
					st.push(q);
				}
			}
			units.push(u);
		}
		function chain(u) {
			if (u.members.length === 1) return [u.members[0]];
			const hub = u.members.slice().sort((a, b) => spo(b).length - spo(a).length || (birth(a) ?? 1e9) - (birth(b) ?? 1e9))[0];
			const seen = /* @__PURE__ */ new Set([hub]);
			const left = [];
			const right = [];
			spo(hub).sort((a, b) => (birth(a) ?? 1e9) - (birth(b) ?? 1e9) || nameOf(a).localeCompare(nameOf(b))).forEach((s, i) => {
				seen.add(s);
				(i % 2 === 0 ? left : right).push(s);
			});
			const ext = (side, dir) => {
				for (let i = 0; i < side.length; i++) for (const q of spo(side[i])) if (!seen.has(q)) {
					seen.add(q);
					if (dir === "l") side.splice(i, 0, q);
					else side.splice(i + 1, 0, q);
				}
			};
			ext(left, "l");
			ext(right, "r");
			u.members.forEach((m) => {
				if (!seen.has(m)) right.push(m);
			});
			return [
				...left,
				hub,
				...right
			];
		}
		units.forEach((u) => u.order = chain(u));
		const uW = (u) => (u.order.length - 1) * P + CW;
		const offOf = (u, id) => (u.order.indexOf(id) - (u.order.length - 1) / 2) * P;
		const isBlood = (id) => par(id).length > 0;
		for (const u of units) {
			const blood = u.members.filter(isBlood).map(birth).filter((v) => v != null);
			const all = u.members.map(birth).filter((v) => v != null);
			const src = blood.length ? blood : all;
			u.year = src.length ? src.reduce((s, v) => s + v, 0) / src.length : null;
		}
		const parentUnits = (u) => {
			const s = /* @__PURE__ */ new Set();
			u.members.forEach((m) => par(m).forEach((p) => {
				const pu = unitOf.get(p);
				if (pu !== u) s.add(pu);
			}));
			return Array.from(s);
		};
		const childUnits = (u) => {
			const s = /* @__PURE__ */ new Set();
			u.members.forEach((m) => kids(m).forEach((c) => {
				const cu = unitOf.get(c);
				if (cu !== u) s.add(cu);
			}));
			return Array.from(s);
		};
		const sibMean = (id) => {
			const ps = par(id);
			if (!ps.length) return birth(id);
			const sibs = /* @__PURE__ */ new Set([id]);
			ps.forEach((p) => kids(p).forEach((c) => {
				if (par(c).some((q) => ps.includes(q))) sibs.add(c);
			}));
			const ys = Array.from(sibs).map(birth).filter((v) => v != null);
			return ys.length ? ys.reduce((a, b) => a + b, 0) / ys.length : null;
		};
		const rowRaw = /* @__PURE__ */ new Map();
		units.forEach((u) => {
			const blood = u.members.filter(isBlood).map(sibMean).filter((v) => v != null);
			const y = blood.length ? Math.max(...blood) : u.year;
			rowRaw.set(u, y == null ? null : Math.round((y - o.originYear) / o.rowYears));
		});
		const rowv = new Map(rowRaw);
		const relax = () => {
			for (let g = 0; g < 120; g++) {
				let ch = false;
				for (const u of units) {
					const ps = parentUnits(u).map((p) => rowv.get(p)).filter((v) => v != null);
					if (!ps.length) continue;
					const need = Math.max(...ps) + 1;
					const cur = rowv.get(u);
					if (cur == null || cur < need) {
						rowv.set(u, need);
						ch = true;
					}
				}
				if (!ch) break;
			}
		};
		relax();
		for (let g = 0; g < 10; g++) {
			let ch = false;
			for (const u of units) {
				if (rowv.get(u) != null) continue;
				const cs = childUnits(u).map((c) => rowv.get(c)).filter((v) => v != null);
				if (cs.length) {
					rowv.set(u, Math.min(...cs) - 1);
					ch = true;
				}
			}
			if (!ch) break;
		}
		const known = Array.from(rowv.values()).filter((v) => v != null);
		const fallback = known.length ? Math.min(...known) : 0;
		units.forEach((u) => {
			if (rowv.get(u) == null) rowv.set(u, fallback);
		});
		relax();
		units.forEach((u) => u.row = rowv.get(u));
		const edges = [];
		const rowOfP = (id) => unitOf.get(id).row;
		for (const c of ids) {
			const ps = par(c).filter((p) => unitOf.get(p) !== unitOf.get(c));
			if (!ps.length) continue;
			const pRow = Math.max(...ps.map(rowOfP));
			const cRow = rowOfP(c);
			const e = {
				child: c,
				parents: ps,
				dummies: [],
				pRow,
				cRow
			};
			for (let r = pRow + 1; r < cRow; r++) e.dummies.push({
				kind: "d",
				e,
				w: 36,
				x: 0,
				t: 0,
				wt: 0
			});
			edges.push(e);
		}
		const rowsMap = /* @__PURE__ */ new Map();
		const itemOfUnit = /* @__PURE__ */ new Map();
		const addItem = (r, it) => {
			const l = rowsMap.get(r) || [];
			l.push(it);
			rowsMap.set(r, l);
		};
		units.forEach((u) => {
			const it = {
				kind: "u",
				u,
				w: uW(u),
				x: 0,
				t: 0,
				wt: 0
			};
			itemOfUnit.set(u, it);
			addItem(u.row, it);
		});
		edges.forEach((e) => e.dummies.forEach((d, i) => addItem(e.pRow + 1 + i, d)));
		const rowsArr = Array.from(rowsMap.keys()).sort((a, b) => a - b).map((k) => rowsMap.get(k));
		const rowIndexOfItem = /* @__PURE__ */ new Map();
		rowsArr.forEach((l, i) => l.forEach((it) => rowIndexOfItem.set(it, i)));
		const edgesOfChild = /* @__PURE__ */ new Map();
		edges.forEach((e) => edgesOfChild.set(e.child, e));
		const edgesOfParent = /* @__PURE__ */ new Map();
		edges.forEach((e) => e.parents.forEach((p) => {
			const l = edgesOfParent.get(p) || [];
			l.push(e);
			edgesOfParent.set(p, l);
		}));
		const cardX = (id) => {
			const u = unitOf.get(id);
			return itemOfUnit.get(u).x + offOf(u, id);
		};
		const sepOf = (a, b) => (a.w + b.w) / 2 + (a.kind === "d" || b.kind === "d" ? 44 : o.gapX);
		const parentPoint = (e) => e.parents.reduce((s, p) => s + cardX(p), 0) / e.parents.length;
		const aboveX = (e, i) => i === 0 ? parentPoint(e) : e.dummies[i - 1].x;
		const belowX = (e, i) => i === e.dummies.length - 1 ? cardX(e.child) : e.dummies[i + 1].x;
		const only = (e) => {
			const sibs = /* @__PURE__ */ new Set();
			e.parents.forEach((p) => kids(p).forEach((c) => {
				if (par(c).length === e.parents.length && par(c).every((q) => e.parents.includes(q))) sibs.add(c);
			}));
			return sibs.size <= 1;
		};
		function pullsOf(it) {
			const out = [];
			if (it.kind === "d") {
				const e = it.e;
				const i = e.dummies.indexOf(it);
				out.push({
					v: aboveX(e, i),
					w: 2
				}, {
					v: belowX(e, i),
					w: 2
				});
				return out;
			}
			const u = it.u;
			for (const m of u.order) {
				const e = edgesOfChild.get(m);
				if (e) {
					const a = e.dummies.length ? e.dummies[e.dummies.length - 1].x : parentPoint(e);
					out.push({
						v: a - offOf(u, m),
						w: only(e) ? 5 : 1.2
					});
				}
				for (const ed of edgesOfParent.get(m) || []) {
					const b = ed.dummies.length ? ed.dummies[0].x : cardX(ed.child);
					const mine = ed.parents.filter((p) => unitOf.get(p) === u);
					const mo = mine.reduce((s, p) => s + offOf(u, p), 0) / mine.length;
					let v = b - mo;
					if (mine.length < ed.parents.length) {
						const others = ed.parents.filter((p) => unitOf.get(p) !== u);
						const ox = others.reduce((s, p) => s + cardX(p), 0) / others.length;
						v = (b * ed.parents.length - ox * others.length) / mine.length - mo;
						v = .5 * v + .5 * (b - mo);
					}
					out.push({
						v,
						w: only(ed) ? 5 : 1
					});
				}
			}
			return out;
		}
		function orientCost(it, flip) {
			const u = it.u;
			const n = u.order.length;
			let c = 0;
			for (const m of u.order) {
				const e = edgesOfChild.get(m);
				if (!e) continue;
				const idx = u.order.indexOf(m);
				const off = ((flip ? n - 1 - idx : idx) - (n - 1) / 2) * P;
				const a = e.dummies.length ? e.dummies[e.dummies.length - 1].x : parentPoint(e);
				c += Math.abs(a - (it.x + off));
			}
			return c;
		}
		const spouseEdges = [];
		ids.forEach((a) => spo(a).forEach((q) => {
			if (a < q) spouseEdges.push([a, q]);
		}));
		const segX = (a, b) => {
			const d = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
			const d1 = d(b.slice(0, 2), b.slice(2), a.slice(0, 2));
			const d2 = d(b.slice(0, 2), b.slice(2), a.slice(2));
			const d3 = d(a.slice(0, 2), a.slice(2), b.slice(0, 2));
			const d4 = d(a.slice(0, 2), a.slice(2), b.slice(2));
			const E = .001;
			return (d1 > E && d2 < -.001 || d1 < -.001 && d2 > E) && (d3 > E && d4 < -.001 || d3 < -.001 && d4 > E);
		};
		function evaluate() {
			let len = 0;
			const longE = [];
			const bus = [];
			const top = (id) => unitOf.get(id).row * rowH;
			for (const e of edges) {
				const c = e.child;
				const ex = cardX(c);
				const ey = top(c);
				const ps = e.parents;
				if (ps.length === 2 && spo(ps[0]).includes(ps[1])) {
					const mx = (cardX(ps[0]) + cardX(ps[1])) / 2;
					bus.push({
						id: "M" + c,
						start: {
							x: mx,
							y: top(ps[0]) + o.cardH / 2
						},
						end: {
							x: ex,
							y: ey
						},
						group: "M" + ps.slice().sort().join("|")
					});
				} else ps.forEach((p) => bus.push({
					id: "P" + p + ">" + c,
					start: {
						x: cardX(p),
						y: top(p) + o.cardH
					},
					end: {
						x: ex,
						y: ey
					},
					group: "P" + p
				}));
				const dx = Math.abs(parentPoint(e) - ex);
				len += dx;
				if (dx > 1500) {
					longE.push([ps[0], c]);
					len += (dx - 1500) * 3;
				}
			}
			const cards = [];
			units.forEach((u) => u.order.forEach((m) => cards.push({
				x: cardX(m) - CW / 2,
				y: u.row * rowH,
				w: CW,
				h: o.cardH
			})));
			const paths = planBuses(bus, {
				cards,
				above: 70,
				lane: 26,
				maxLanes: 6
			});
			let hits = 0;
			const polys = [];
			for (const b of bus) {
				const pts = paths.get(b.id);
				if (!pts) {
					hits++;
					polys.push({
						pts: [b.start, b.end],
						group: b.group,
						end: b.id
					});
				} else polys.push({
					pts,
					group: b.group,
					end: b.id
				});
			}
			const segs = [];
			polys.forEach((pl, gi) => {
				for (let i = 0; i + 1 < pl.pts.length; i++) segs.push({
					x1: pl.pts[i].x,
					y1: pl.pts[i].y,
					x2: pl.pts[i + 1].x,
					y2: pl.pts[i + 1].y,
					g: gi
				});
			});
			let cross = 0;
			for (let i = 0; i < segs.length; i++) {
				const A = segs[i];
				for (let j = i + 1; j < segs.length; j++) {
					const B = segs[j];
					if (A.g === B.g || polys[A.g].group === polys[B.g].group) continue;
					if (segX([
						A.x1,
						A.y1,
						A.x2,
						A.y2
					], [
						B.x1,
						B.y1,
						B.x2,
						B.y2
					])) cross++;
				}
			}
			for (const [a, b] of spouseEdges) {
				const L = [
					cardX(a),
					top(a) + o.cardH / 2,
					cardX(b),
					top(b) + o.cardH / 2
				];
				const ga = "M" + [a, b].sort().join("|");
				for (const sg of segs) {
					if (polys[sg.g].group === ga) continue;
					if (segX(L, [
						sg.x1,
						sg.y1,
						sg.x2,
						sg.y2
					])) cross++;
				}
			}
			return {
				cost: len + cross * 1500 + hits * 6e3,
				cross,
				len,
				longE,
				hits
			};
		}
		function pack(l) {
			let x = 0;
			l.forEach((it, i) => {
				if (i > 0) x += sepOf(l[i - 1], it);
				it.x = x;
			});
			const mid = (l[0].x + l[l.length - 1].x) / 2;
			l.forEach((it) => it.x -= mid);
		}
		function solveRow(l, damp) {
			const n = l.length;
			const cum = [0];
			for (let i = 1; i < n; i++) cum.push(cum[i - 1] + sepOf(l[i - 1], l[i]));
			const z = pav(l.map((it, i) => it.t - cum[i]), l.map((it) => Math.max(it.wt, .02)));
			l.forEach((it, i) => {
				it.x = it.x + damp * (z[i] + cum[i] - it.x);
			});
		}
		function applyOrient() {
			for (const it of itemOfUnit.values()) {
				const u = it.u;
				if (u.order.length < 2) continue;
				const a = orientCost(it, false);
				if (orientCost(it, true) + 1 < a) u.order = u.order.slice().reverse();
			}
		}
		const snap = (ev) => {
			const xs = /* @__PURE__ */ new Map();
			rowsArr.forEach((l) => l.forEach((it) => xs.set(it, it.x)));
			const uo = /* @__PURE__ */ new Map();
			units.forEach((u) => uo.set(u, u.order.slice()));
			return {
				orders: rowsArr.map((l) => l.slice()),
				xs,
				uo,
				...ev
			};
		};
		const restore = (s) => {
			s.orders.forEach((l, i) => {
				rowsArr[i].length = 0;
				l.forEach((it) => rowsArr[i].push(it));
			});
			s.xs.forEach((x, it) => it.x = x);
			s.uo.forEach((ord, u) => u.order = ord.slice());
		};
		let seed = 987654321;
		const rnd = () => {
			seed = (seed * 1664525 + 1013904223) % 4294967296;
			return seed / 4294967296;
		};
		let best = null;
		const initKey = (it, noise) => {
			const pl = pullsOf(it);
			return (pl.length ? pl.reduce((s, p) => s + p.v * p.w, 0) / pl.reduce((s, p) => s + p.w, 0) : it.x) + (rnd() - .5) * noise;
		};
		const total = Math.max(1e3, budgetMs);
		for (let attempt = 0; attempt < 1; attempt++) {
			const noise = attempt === 0 ? 0 : 400 + attempt % 12 * 120;
			rowsArr.forEach((l, ri) => {
				if (attempt === 0 || ri === 0) l.sort((a, b) => {
					return (a.kind === "u" ? a.u.year ?? 1e9 : 1e9) - (b.kind === "u" ? b.u.year ?? 1e9 : 1e9) || nameOf(a.u?.order[0] || "").localeCompare(nameOf(b.u?.order[0] || ""));
				});
				else {
					l.forEach((it) => it.t = initKey(it, noise));
					l.sort((a, b) => a.t - b.t);
				}
				pack(l);
				if (ri > 0) {
					l.forEach((it) => {
						const pl = pullsOf(it);
						it.t = pl.length ? pl.reduce((s, p) => s + p.v * p.w, 0) / pl.reduce((s, p) => s + p.w, 0) : it.x;
					});
					l.sort((a, b) => a.t - b.t);
					pack(l);
					l.forEach((it) => {
						const pl = pullsOf(it);
						it.t = pl.length ? pl.reduce((s, p) => s + p.v * p.w, 0) / pl.reduce((s, p) => s + p.w, 0) : it.x;
						it.wt = 1;
					});
					solveRow(l, 1);
				}
			});
			const sweeps = 46;
			const reorderUntil = 22;
			for (let k = 0; k < sweeps; k++) {
				const down = k % 2 === 0;
				const idxs = rowsArr.map((_l, i) => i);
				if (!down) idxs.reverse();
				for (const ri of idxs) {
					const l = rowsArr[ri];
					for (const it of l) {
						const pl = pullsOf(it);
						const sw = pl.reduce((s, p) => s + p.w, 0);
						it.t = sw ? pl.reduce((s, p) => s + p.v * p.w, 0) / sw : it.x;
						it.wt = sw;
					}
					if (k < reorderUntil) {
						const nz = noise * .15 * (1 - k / reorderUntil);
						const keys = new Map(l.map((it) => [it, it.t + (nz ? (rnd() - .5) * nz : 0)]));
						l.sort((a, b) => keys.get(a) - keys.get(b));
					}
					solveRow(l, k < reorderUntil ? .75 : .5);
					if (k < 44) {}
				}
				applyOrient();
				if (k >= 21 && k % 2 === 1) {
					const ev = evaluate();
					if (!best || ev.cost < best.cost) best = snap(ev);
				}
			}
			if (Date.now() - tStart > total * .3) break;
			if (best && best.cross === 0 && best.hits === 0 && best.longE.length === 0 && attempt >= 1) break;
		}
		if (best) restore(best);
		{
			const pairSegs = rowsArr.map(() => []);
			const endOf = (it, mem) => ({
				it,
				mem
			});
			for (const e of edges) {
				const c = e.child;
				const ps = e.parents.filter((p) => rowOfP(p) === e.pRow);
				if (!ps.length) continue;
				const startMem = ps.length === 2 && spo(ps[0]).includes(ps[1]) ? [ps[0], ps[1]] : ps;
				const startItem = itemOfUnit.get(unitOf.get(ps[0]));
				const chain = [
					endOf(startItem, startMem),
					...e.dummies.map((d) => endOf(d, [])),
					endOf(itemOfUnit.get(unitOf.get(c)), [c])
				];
				const r0 = rowIndexOfItem.get(startItem);
				for (let i = 0; i + 1 < chain.length; i++) {
					if (rowIndexOfItem.get(chain[i + 1].it) !== r0 + i + 1) break;
					pairSegs[r0 + i].push({
						top: chain[i],
						bot: chain[i + 1]
					});
				}
				if (startMem.length === 1 && ps.length > 1) for (const p of ps.slice(1)) {
					const pi = itemOfUnit.get(unitOf.get(p));
					if (rowIndexOfItem.get(chain[1].it) === rowIndexOfItem.get(pi) + 1) pairSegs[rowIndexOfItem.get(pi)].push({
						top: endOf(pi, [p]),
						bot: chain[1]
					});
				}
			}
			const rowIdx = /* @__PURE__ */ new Map();
			const reindex = (ri) => rowsArr[ri].forEach((it, i) => rowIdx.set(it, i));
			rowsArr.forEach((_l, ri) => reindex(ri));
			const KEY = 2e3;
			const slotOf = (en) => {
				if (!en.mem.length || en.it.kind !== "u") return 0;
				const u = en.it.u;
				const n = u.order.length;
				return en.mem.reduce((s0, m) => s0 + u.order.indexOf(m), 0) / en.mem.length - (n - 1) / 2;
			};
			const keyOf = (en, ri) => (rowIdx.get(en.it) - (rowsArr[ri].length - 1) / 2) * KEY + slotOf(en) * (KEY * .22);
			const pairCost = (ri) => {
				if (ri < 0 || ri >= pairSegs.length) return 0;
				const ss = pairSegs[ri];
				const m = ss.length;
				if (!m) return 0;
				const tk = new Array(m);
				const bk = new Array(m);
				let len = 0;
				for (let i = 0; i < m; i++) {
					tk[i] = keyOf(ss[i].top, ri);
					bk[i] = keyOf(ss[i].bot, ri + 1);
					len += Math.abs(tk[i] - bk[i]);
				}
				let x = 0;
				for (let i = 0; i < m; i++) for (let j = i + 1; j < m; j++) if ((tk[i] - tk[j]) * (bk[i] - bk[j]) < 0) x++;
				return x * 100 + len * .004;
			};
			const pc = rowsArr.map((_l, ri) => pairCost(ri));
			let curC = pc.reduce((a, b) => a + b, 0);
			const movable = rowsArr.map((_l, ri) => ri).filter((ri) => rowsArr[ri].length > 1 || rowsArr[ri].some((it) => it.kind === "u" && it.u.order.length > 1));
			let bestC = curC;
			let bestSnap = snap(evaluate());
			const CYCLES = 4;
			const perCycle = total * .55 / CYCLES;
			for (let cycle = 0; cycle < CYCLES; cycle++) {
				if (cycle > 0) {
					restore(bestSnap);
					rowsArr.forEach((_l, ri) => reindex(ri));
					for (let ri = 0; ri < pc.length; ri++) pc[ri] = pairCost(ri);
					curC = pc.reduce((a, b) => a + b, 0);
				}
				const saEnd = Date.now() + perCycle;
				const T0 = cycle === 0 ? 60 : 25;
				let iter = 0;
				const maxIter = 6e5;
				const t1 = Date.now();
				while (movable.length && Date.now() < saEnd && iter < maxIter) {
					iter++;
					const frac = Math.min(1, (Date.now() - t1) / Math.max(1, saEnd - t1));
					const T = T0 * Math.pow(1 - frac, 2) + .5;
					const ri = movable[Math.floor(rnd() * movable.length)];
					const l = rowsArr[ri];
					const mv = rnd();
					let undo;
					if (mv < .12 && l.some((it) => it.kind === "u" && it.u.order.length > 1)) {
						const cands = l.filter((it) => it.kind === "u" && it.u.order.length > 1);
						const it = cands[Math.floor(rnd() * cands.length)];
						it.u.order.reverse();
						undo = () => it.u.order.reverse();
					} else if (l.length > 1) {
						const i = Math.floor(rnd() * l.length);
						let j;
						if (mv < .35) j = Math.min(l.length - 1, Math.max(0, i + (rnd() < .5 ? -1 : 1)));
						else if (mv < .85) j = Math.min(l.length - 1, Math.max(0, i + Math.round((rnd() - .5) * 16)));
						else j = Math.floor(rnd() * l.length);
						if (j === i) continue;
						const moved = l.splice(i, 1)[0];
						l.splice(j, 0, moved);
						reindex(ri);
						undo = () => {
							const x2 = l.splice(j, 1)[0];
							l.splice(i, 0, x2);
							reindex(ri);
						};
					} else continue;
					const a = pairCost(ri - 1);
					const b = pairCost(ri);
					const delta = a + b - (ri > 0 ? pc[ri - 1] : 0) - pc[ri];
					if (delta <= 0 || rnd() < Math.exp(-delta / T)) {
						if (ri > 0) pc[ri - 1] = a;
						pc[ri] = b;
						curC += delta;
						if (curC < bestC - 1e-9) {
							bestC = curC;
							bestSnap = snap({
								cost: 0,
								cross: 0,
								len: 0,
								longE: [],
								hits: 0
							});
						}
					} else undo();
				}
			}
			restore(bestSnap);
		}
		const clampTo = (l, i, want) => {
			const it = l[i];
			const lo = i > 0 ? l[i - 1].x + sepOf(l[i - 1], it) : -Infinity;
			const hi = i + 1 < l.length ? l[i + 1].x - sepOf(it, l[i + 1]) : Infinity;
			it.x = Math.min(hi, Math.max(lo, want));
		};
		const align = (reps) => {
			for (let rep = 0; rep < reps; rep++) {
				for (let ri = rowsArr.length - 1; ri >= 0; ri--) {
					const l = rowsArr[ri];
					for (let i = 0; i < l.length; i++) {
						const it = l[i];
						if (it.kind !== "u") continue;
						const u = it.u;
						const mine = /* @__PURE__ */ new Set();
						u.order.forEach((m) => (edgesOfParent.get(m) || []).forEach((ed) => mine.add(ed)));
						if (mine.size !== 1) continue;
						const ed = Array.from(mine)[0];
						if (ed.dummies.length || !only(ed) || !ed.parents.every((q) => unitOf.get(q) === u)) continue;
						const pointOff = ed.parents.reduce((sum, q) => sum + offOf(u, q), 0) / ed.parents.length;
						clampTo(l, i, cardX(ed.child) - pointOff);
					}
				}
				for (const l of rowsArr) for (let i = 0; i < l.length; i++) {
					const it = l[i];
					if (it.kind !== "u") continue;
					const u = it.u;
					const bloods = u.order.filter((m) => edgesOfChild.has(m));
					if (bloods.length !== 1) continue;
					const e = edgesOfChild.get(bloods[0]);
					if (e.dummies.length || !only(e)) continue;
					clampTo(l, i, parentPoint(e) - offOf(u, bloods[0]));
				}
			}
		};
		const settle = (n) => {
			for (let k = 0; k < n; k++) {
				const down = k % 2 === 0;
				const idxs = rowsArr.map((_l, i) => i);
				if (!down) idxs.reverse();
				for (const ri of idxs) {
					const l = rowsArr[ri];
					for (const it of l) {
						const pl = pullsOf(it);
						const sw = pl.reduce((s, p) => s + p.w, 0);
						it.t = sw ? pl.reduce((s, p) => s + p.v * p.w, 0) / sw : it.x;
						it.wt = sw;
					}
					solveRow(l, .6);
				}
			}
			align(2);
		};
		settle(12);
		{
			let cur = snap(evaluate());
			const deadline = tStart + total;
			let improved = true;
			for (let pass = 0; pass < 30 && improved && Date.now() < deadline; pass++) {
				improved = false;
				for (let ri = 0; ri < rowsArr.length && Date.now() < deadline; ri++) {
					const l = rowsArr[ri];
					for (let i = 0; i < l.length; i++) for (let d = -6; d <= 6; d++) {
						const j = i + d;
						if (d === 0 || j < 0 || j >= l.length) continue;
						const it = l.splice(i, 1)[0];
						l.splice(j, 0, it);
						pack(l);
						settle(4);
						const ev2 = evaluate();
						if (ev2.cost < cur.cost - 1) {
							cur = snap(ev2);
							improved = true;
							break;
						}
						restore(cur);
					}
					for (const it of l) {
						if (it.kind !== "u" || it.u.order.length < 2) continue;
						it.u.order.reverse();
						settle(6);
						const ev2 = evaluate();
						if (ev2.cost < cur.cost - 1) {
							cur = snap(ev2);
							improved = true;
						} else restore(cur);
					}
				}
			}
			restore(cur);
		}
		settle(80);
		align(6);
		const ev = evaluate();
		const cx = /* @__PURE__ */ new Map();
		const row = /* @__PURE__ */ new Map();
		units.forEach((u) => u.order.forEach((m) => {
			cx.set(m, cardX(m));
			row.set(m, u.row);
		}));
		return {
			cx,
			row,
			cross: ev.cross,
			hits: ev.hits,
			edges: edges.length,
			len: ev.len,
			longE: ev.longE
		};
	}
	const order = comps.map((ids, i) => ({
		ids,
		i,
		y: Math.min(...ids.map((id) => birth(id) ?? 1e9))
	})).sort((a, b) => b.ids.length - a.ids.length || a.y - b.y);
	const outs = [];
	order.forEach((c) => {
		const left = Math.max(300, budget - (Date.now() - t00));
		const share = c.ids.length > 6 ? left * Math.min(1, c.ids.length / Math.max(1, nodes.length)) + 400 : 200;
		outs.push({
			out: layoutComp(c.ids, share),
			ids: c.ids
		});
	});
	const pos = /* @__PURE__ */ new Map();
	let cursor = 0;
	let cross = 0;
	let hitsN = 0;
	let edgesN = 0;
	let len = 0;
	const longAll = [];
	let minRow = Infinity;
	outs.forEach(({ out }) => out.row.forEach((r) => {
		minRow = Math.min(minRow, r);
	}));
	outs.forEach(({ out, ids }) => {
		const xs = ids.map((id) => out.cx.get(id));
		const lo = Math.min(...xs) - CW / 2;
		const hi = Math.max(...xs) + CW / 2;
		const shift = cursor - lo;
		ids.forEach((id) => pos.set(id, {
			x: Math.round(out.cx.get(id) + shift - CW / 2),
			y: Math.round((out.row.get(id) - minRow) * rowH)
		}));
		cursor += hi - lo + 700;
		cross += out.cross;
		hitsN += out.hits;
		edgesN += out.edges;
		len += out.len;
		longAll.push(...out.longE);
	});
	const rowSet = /* @__PURE__ */ new Set();
	outs.forEach(({ out }) => out.row.forEach((r) => rowSet.add(r)));
	return {
		pos,
		stats: {
			crossings: cross,
			cardHits: hitsN,
			longEdges: longAll.length,
			edges: edgesN,
			totalLen: Math.round(len),
			rows: rowSet.size
		},
		longEdgeIds: longAll
	};
}
//#endregion
export { computeLayersLayout, planBuses };
