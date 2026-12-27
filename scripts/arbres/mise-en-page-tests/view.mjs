//#region ../../../src/genealogyView.ts
function boundsOf(pts, cardW, cardH) {
	if (!pts.length) return null;
	let minX = Infinity;
	let minY = Infinity;
	let maxX = -Infinity;
	let maxY = -Infinity;
	for (const p of pts) {
		minX = Math.min(minX, p.x);
		minY = Math.min(minY, p.y);
		maxX = Math.max(maxX, p.x + cardW);
		maxY = Math.max(maxY, p.y + cardH);
	}
	return {
		minX,
		minY,
		maxX,
		maxY
	};
}
/**
* Zoom = largeur de l'arbre dans la fenêtre, mais jamais plus de 1 ni moins de `minReadable`.
* Position : arbre centré à l'horizontale s'il est plus étroit que la fenêtre, sinon centré sur `focusX` (la souche) ;
* toujours calé sur le haut (première génération).
*/
function initialView(b, wrapW, wrapH, focusX, minReadable = .2, margin = 60) {
	const w = b.maxX - b.minX;
	const h = b.maxY - b.minY;
	const fitAll = Math.min((wrapW - 2 * margin) / w, (wrapH - 2 * margin) / h);
	const fitWidth = (wrapW - 2 * margin) / w;
	const k = Math.min(1, fitAll >= minReadable ? fitAll : Math.max(minReadable, fitWidth));
	return {
		k,
		x: w * k + 2 * margin <= wrapW ? (wrapW - w * k) / 2 - b.minX * k : focusX !== void 0 ? wrapW / 2 - focusX * k : margin - b.minX * k,
		y: h * k + 2 * margin <= wrapH ? (wrapH - h * k) / 2 - b.minY * k : margin - b.minY * k
	};
}
/** Abscisse moyenne (centre des cartes) de la première rangée : là où commence l'arbre. */
function topRowCenterX(pts, cardW, cardH) {
	if (!pts.length) return void 0;
	const top = Math.min(...pts.map((p) => p.y));
	const row = pts.filter((p) => p.y < top + cardH / 2);
	return row.reduce((s, p) => s + p.x + cardW / 2, 0) / row.length;
}
//#endregion
export { boundsOf, initialView, topRowCenterX };
