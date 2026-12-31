// Commun aux schémas scientifiques (séisme, volcan) : zoom, recentrage, déplacement au doigt ou à la souris, et
// affichage des annotations. Marche sur n'importe quel <svg> de la scène, même remplacé en cours de route :
// seul le cadrage (viewBox) change, le dessin et ses zones cliquables ne bougent pas.
import "./outilScientifiqueZoom.css";

export type Vue = { zoomer: (z: number) => void; recentrer: () => void; montrer: (cle: string) => void };
type Cadre = { x: number; y: number; l: number; h: number };
const MAX = 5;
const etroit = (): boolean => window.innerWidth < 700;

/** Pose la barre d'outils au-dessus de `scene`. Les annotations sont les éléments de classe `oz-nom` ou `bio-etiquette`. */
export function installerZoom(scene: HTMLElement, options: { annotations?: boolean } = {}): Vue {
  let svg: SVGSVGElement | null = null;
  let base: Cadre = { x: 0, y: 0, l: 1, h: 1 };
  let zoom = 1;
  let cx = 0;
  let cy = 0;

  const barre = document.createElement("div");
  barre.className = "oz-barre";
  barre.setAttribute("role", "group");
  barre.setAttribute("aria-label", "Affichage du schéma");
  const bouton = (texte: string, nom: string, clic: () => void): HTMLButtonElement => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn-small";
    b.textContent = texte;
    if (nom) b.setAttribute("aria-label", nom);
    b.addEventListener("click", clic);
    barre.append(b);
    return b;
  };
  bouton("−", "Réduire le schéma", () => zoomer(zoom / 1.4)).classList.add("oz-signe");
  const niveau = document.createElement("output");
  barre.append(niveau);
  bouton("+", "Agrandir le schéma", () => zoomer(zoom * 1.4)).classList.add("oz-signe");
  bouton("Recentrer", "", () => recentrer());
  if (options.annotations !== false) {
    const b = bouton("Masquer les annotations", "", () => {
      b.textContent = scene.classList.toggle("oz-sans-noms") ? "Afficher les annotations" : "Masquer les annotations";
    });
  }

  const bornes = (): DOMRect => svg!.getBoundingClientRect();
  /** Pixels par unité du dessin quand il tient en entier dans le cadre. */
  const ajuste = (r: DOMRect): number => Math.min(r.width / base.l, r.height / base.h) || 1;
  const cadrer = (): void => {
    if (!svg) return;
    const r = bornes();
    if (!r.width || !r.height) return;
    const e = ajuste(r) * zoom;
    const l = r.width / e;
    const h = r.height / e;
    // Jamais au-delà des bords ; si tout le dessin tient, il reste au milieu.
    const tenir = (c: number, debut: number, taille: number, vue: number): number =>
      vue >= taille ? debut + taille / 2 : Math.min(debut + taille - vue / 2, Math.max(debut + vue / 2, c));
    cx = tenir(cx, base.x, base.l, l);
    cy = tenir(cy, base.y, base.h, h);
    svg.setAttribute("viewBox", `${cx - l / 2} ${cy - h / 2} ${l} ${h}`);
    niveau.textContent = `${Math.round(zoom * 100)} %`;
    scene.classList.toggle("oz-agrandi", zoom > 1.01);
  };
  const zoomer = (z: number): void => {
    zoom = Math.min(MAX, Math.max(1, z));
    cadrer();
  };
  /** Petit écran : on part du dessin agrandi à la hauteur du cadre, sinon il serait illisible. */
  const recentrer = (): void => {
    if (!svg) return;
    const r = bornes();
    cx = base.x + base.l / 2;
    cy = base.y + base.h / 2;
    zoomer(etroit() && r.height ? r.height / base.h / ajuste(r) : 1);
  };
  const adopter = (): void => {
    const neuf = scene.querySelector("svg");
    if (!neuf || neuf === svg) return;
    svg = neuf;
    const [x, y, l, h] = (neuf.getAttribute("viewBox") ?? "0 0 100 100").split(/[\s,]+/).map(Number);
    base = { x, y, l, h };
    neuf.classList.add("oz-svg");
    neuf.style.setProperty("--oz-forme", `${l} / ${h}`);
    taille.disconnect();
    taille.observe(neuf);
    recentrer();
  };
  let largeur = 0;
  const taille = new ResizeObserver(() => {
    const l = svg ? bornes().width : 0;
    if (!largeur) recentrer(); // premier affichage : la taille réelle n'était pas encore connue
    else cadrer();
    largeur = l;
  });

  // --- Déplacement et pincement ---
  const doigts = new Map<number, { x: number; y: number }>();
  let glisse = false;
  const ecart = (): number => {
    const [a, b] = [...doigts.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  scene.addEventListener("pointerdown", (e) => {
    if (e.button || !svg?.contains(e.target as Node)) return;
    if (!doigts.size) glisse = false;
    doigts.set(e.pointerId, { x: e.clientX, y: e.clientY });
  });
  const bouger = (e: PointerEvent): void => {
    const avant = doigts.get(e.pointerId);
    if (!avant || !svg) return;
    if (!scene.isConnected) return oublier();
    const dx = e.clientX - avant.x;
    const dy = e.clientY - avant.y;
    if (!glisse && doigts.size < 2 && Math.hypot(dx, dy) < 6) return;
    if (doigts.size < 2 && zoom <= 1.01) return;
    glisse = true;
    const large = doigts.size === 2 ? ecart() : 0;
    doigts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (doigts.size === 2) return zoomer((zoom * ecart()) / (large || 1));
    const pas = ajuste(bornes()) * zoom;
    cx -= dx / pas;
    cy -= dy / pas;
    cadrer();
  };
  const lever = (e: PointerEvent): void => void doigts.delete(e.pointerId);
  const oublier = (): void => {
    window.removeEventListener("pointermove", bouger);
    window.removeEventListener("pointerup", lever);
    window.removeEventListener("pointercancel", lever);
  };
  window.addEventListener("pointermove", bouger);
  window.addEventListener("pointerup", lever);
  window.addEventListener("pointercancel", lever);
  // Un déplacement ne doit pas ouvrir la fiche qui se trouve sous le doigt.
  scene.addEventListener("click", (e) => {
    if (!glisse) return;
    glisse = false;
    e.stopImmediatePropagation();
    e.preventDefault();
  }, true);
  scene.addEventListener("wheel", (e) => {
    if (!e.ctrlKey) return; // la molette seule fait défiler la page
    e.preventDefault();
    zoomer(zoom * (e.deltaY < 0 ? 1.15 : 1 / 1.15));
  }, { passive: false });

  scene.before(barre);
  adopter();
  new MutationObserver(adopter).observe(scene, { childList: true, subtree: true });
  return {
    zoomer,
    recentrer,
    /** Amène la partie demandée au milieu, sans changer le zoom. */
    montrer: (cle) => {
      const zone = svg?.querySelector<SVGGraphicsElement>(`[data-fiche="${CSS.escape(cle)}"]`);
      if (!svg || !zone) return;
      const r = zone.getBoundingClientRect();
      const s = bornes();
      const e = ajuste(s) * zoom;
      cx += (r.left + r.width / 2 - s.left - s.width / 2) / e;
      cy += (r.top + r.height / 2 - s.top - s.height / 2) / e;
      cadrer();
    },
  };
}
