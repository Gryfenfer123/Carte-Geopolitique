// Petites briques communes aux vues de l'outil « Où va l'argent ? » (src/niveauVie.ts).
/** Un pays affiché : le premier est celui qu'on étudie, le second (facultatif) sert de point de comparaison.
 *  `brut` est le salaire brut mensuel (monnaie du pays) sur lequel on fait les calculs. */
export type PaysAffiche = { iso: string; nom: string; brut: number };

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = "", texte = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (texte) e.textContent = texte;
  return e;
}

export const nombre = (v: number, d = 0) => v.toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });

export const rang = (n: number) => (n === 1 ? "1er" : `${n}e`);

/** Choix unique présenté en pastilles (à la place d'une liste déroulante). */
export function pastilles<T extends string>(titre: string, options: [T, string][], actif: T, choisir: (v: T) => void) {
  const g = el("div", "bdg-pastilles");
  g.setAttribute("role", "group");
  g.setAttribute("aria-label", titre);
  for (const [v, texte] of options) {
    const b = el("button", v === actif ? "actif" : "", texte);
    b.type = "button";
    b.setAttribute("aria-pressed", String(v === actif));
    b.addEventListener("click", () => choisir(v));
    g.appendChild(b);
  }
  return g;
}

/** La « feuille » d'un chapitre : titre, contenu ; une chaîne devient une phrase d'explication en petit. */
export function feuille(titre: string, ...contenu: (Node | string)[]) {
  const s = el("section", "bdg-feuille");
  s.appendChild(el("h3", "", titre));
  for (const c of contenu) s.append(typeof c === "string" ? el("p", "bdg-note", c) : c);
  return s;
}

/** La méthode et les sources, repliées : utiles, mais pas à lire à chaque fois. */
export function methode(...phrases: (string | false | null | undefined)[]) {
  const d = el("details", "bdg-methode");
  d.appendChild(el("summary", "", "D'où viennent ces chiffres ?"));
  for (const p of phrases) if (p) d.appendChild(el("p", "bdg-note", p));
  return d;
}

/** Barre horizontale proportionnelle ; `cls` choisit la couleur. */
export function barre(v: number | null, max: number, cls = "") {
  const piste = el("span", `bdg-piste ${cls}`);
  if (v !== null && v > 0 && max > 0) {
    const i = el("i");
    i.style.width = `${Math.min(100, (v / max) * 100)}%`;
    piste.appendChild(i);
  }
  return piste;
}

/** Timbre : papier à bords perforés posé sur une ombre (l'ombre est sur l'enveloppe, le masque la couperait). */
export function timbre(cls: string, dedans: HTMLElement) {
  const t = el("span", `bdg-timbre ${cls}`);
  dedans.classList.add("d-perfo");
  t.appendChild(dedans);
  return t;
}
