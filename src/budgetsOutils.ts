// Petites briques communes aux vues de l'outil « Budgets » (src/niveauVie.ts).
/** Un pays affiché : le premier est celui qu'on étudie, le second (facultatif) sert de point de comparaison. */
export type PaysAffiche = { iso: string; nom: string };

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = "", texte = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (texte) e.textContent = texte;
  return e;
}

export const nombre = (v: number, d = 0) => v.toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });

export const rang = (n: number) => (n === 1 ? "1er" : `${n}e`);

export function champ(texte: string, saisie: HTMLElement, cls = "") {
  const l = el("label", `bdg-champ ${cls}`);
  l.append(el("span", "", texte), saisie);
  return l;
}

/** Une section de la fiche : titre, contenu, et les phrases de méthode en petit. */
export function section(id: string, titre: string, ...contenu: (Node | string)[]) {
  const s = el("section", "bdg-section");
  s.id = `bdg-${id}`;
  s.appendChild(el("h3", "", titre));
  for (const c of contenu) s.append(typeof c === "string" ? el("p", "bdg-note", c) : c);
  return s;
}

/** Cellule chiffrée avec sa barre ; le rang du pays dans le tableau donne la teinte (0 : étudié, 1 : comparé). */
export function cellule(v: number | null, max: number, j: number, texte: (v: number) => string) {
  const td = el("td", `bdg-val p${j}`);
  td.appendChild(el("span", v === null ? "bdg-vide" : "bdg-chiffre", v === null ? "pas de chiffre" : texte(v)));
  const piste = el("span", "bdg-piste");
  if (v !== null && v > 0 && max > 0) {
    const i = el("i");
    i.style.width = `${Math.min(100, (v / max) * 100)}%`;
    piste.appendChild(i);
  }
  td.appendChild(piste);
  return td;
}

export function tableau(titre: string, colonnes: string[]) {
  const table = el("table", "bdg-table");
  const tete = table.createTHead().insertRow();
  for (const [i, t] of [titre, ...colonnes].entries()) {
    const th = el("th", "", t);
    th.scope = "col";
    if (i) th.className = "bdg-col";
    tete.appendChild(th);
  }
  return { table, corps: table.createTBody() };
}
