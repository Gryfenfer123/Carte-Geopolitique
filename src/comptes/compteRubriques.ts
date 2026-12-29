// « Mon compte » : sommaire latéral et pages, avec les mêmes classes (set-*) que la fenêtre « Paramètres », donc le même
// habillage (design/parametres.css). Ne fait que ranger des blocs déjà construits : aucune logique de compte ici.

export type Rubrique = { id: string; titre: string; noeuds: Node[] };

let active = "profil"; // gardée quand l'écran est redessiné (changement de thème, demande envoyée…)

function el<K extends keyof HTMLElementTagNameMap>(tag: K, classe?: string, texte?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texte !== undefined) e.textContent = texte;
  return e;
}

/** Une partie de page : titre, explication facultative, contenu. */
export function section(titre: string, aide: string | null, ...noeuds: Node[]): HTMLElement {
  const s = el("section", "set-section");
  s.append(el("h3", undefined, titre), ...(aide ? [el("p", "set-help", aide)] : []), ...noeuds);
  return s;
}

/** `dessus` reste visible quelle que soit la rubrique (messages) ; `dessous` termine la colonne de droite. */
export function cadreRubriques(rubriques: Rubrique[], dessus: Node[], dessous: Node[]): HTMLElement {
  if (!rubriques.some((r) => r.id === active)) active = rubriques[0].id;
  const cadre = el("div", "set-cadre");
  const nav = el("div", "set-nav");
  nav.setAttribute("role", "tablist");
  nav.setAttribute("aria-label", "Rubriques du compte");
  const contenu = el("div", "set-contenu");
  contenu.append(...dessus);
  const onglets: HTMLButtonElement[] = [];
  const pages: HTMLElement[] = [];
  const choisir = (id: string) => {
    active = id;
    rubriques.forEach((r, i) => {
      const oui = r.id === id;
      pages[i].hidden = !oui;
      onglets[i].classList.toggle("actif", oui);
      onglets[i].setAttribute("aria-selected", String(oui));
      onglets[i].tabIndex = oui ? 0 : -1;
    });
  };
  for (const r of rubriques) {
    const o = el("button", "set-onglet", r.titre);
    o.type = "button";
    o.id = `cpt-onglet-${r.id}`;
    o.setAttribute("role", "tab");
    o.setAttribute("aria-controls", `cpt-page-${r.id}`);
    o.addEventListener("click", () => {
      choisir(r.id);
      contenu.scrollTop = 0;
    });
    onglets.push(o);
    const p = el("div", "set-page");
    p.id = `cpt-page-${r.id}`;
    p.setAttribute("role", "tabpanel");
    p.setAttribute("aria-labelledby", o.id);
    p.append(...r.noeuds);
    pages.push(p);
  }
  nav.addEventListener("keydown", (e) => {
    const sens = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!sens) return;
    const i = (rubriques.findIndex((r) => r.id === active) + sens + rubriques.length) % rubriques.length;
    choisir(rubriques[i].id);
    onglets[i].focus();
    e.preventDefault();
  });
  nav.append(...onglets);
  contenu.append(...pages, ...dessous);
  cadre.append(nav, contenu);
  choisir(active);
  return cadre;
}
