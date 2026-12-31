// Dessin de l'arbre (SVG) : déplacement, zoom, pliage des branches, mise en évidence d'une parenté.
import { BOITE, chemin, disposer, REPLIES_AU_DEPART, type Index, type Noeud, type Place } from "./arbreModele";

const NS = "http://www.w3.org/2000/svg";
function s(balise: string, attributs: Record<string, string | number> = {}, texte = ""): SVGElement {
  const e = document.createElementNS(NS, balise);
  for (const [k, v] of Object.entries(attributs)) e.setAttribute(k, String(v));
  if (texte) e.textContent = texte;
  return e;
}
/** Couleur par grande lignée. */
const FAMILLES: [string, string][] = [["animaux", "#c2562f"], ["champignons", "#8b5a9f"], ["plantes", "#2f8f4e"], ["eucaryotes", "#1273b8"], ["archees", "#b08900"], ["bacteries", "#6b7280"]];

export function creerVue(i: Index, ouvrir: (id: string) => void) {
  const replies = new Set(REPLIES_AU_DEPART);
  const svg = s("svg", { class: "av-svg", role: "group", "aria-label": "Arbre de parenté du vivant" }) as SVGSVGElement;
  const monde = s("g");
  svg.append(monde);
  let places: Place[] = [];
  let vu = { x: 20, y: 20, k: 1 };
  let choisi: string | null = null;
  let eclaires: Set<string> | null = null;

  const appliquer = () => monde.setAttribute("transform", `translate(${vu.x} ${vu.y}) scale(${vu.k})`);
  const couleur = (n: Noeud) => {
    const ids = new Set(chemin(i, n.id).map((a) => a.id));
    return FAMILLES.find(([id]) => ids.has(id))?.[1] ?? "#334155";
  };

  function dessiner(): void {
    places = disposer(i, replies).places;
    const par = new Map(places.map((p) => [p.noeud.id, p]));
    const parente = new Set(choisi ? chemin(i, choisi).map((n) => n.id) : []);
    const liens = s("g"), boites = s("g");
    for (const p of places) {
      const c = couleur(p.noeud);
      const parent = p.noeud.parent ? par.get(p.noeud.parent) : undefined;
      if (parent) {
        const mx = parent.x + BOITE + 11;
        const lien = s("path", { d: `M${parent.x + BOITE} ${parent.y}H${mx}V${p.y}H${p.x}`, class: "av-lien", stroke: c });
        if (parente.has(p.noeud.id)) lien.classList.add("av-parente");
        if (p.noeud.repere) lien.setAttribute("stroke-dasharray", "4 4");
        liens.append(lien);
      }
      const g = s("g", { class: "av-noeud", transform: `translate(${p.x} ${p.y})`, "data-id": p.noeud.id });
      if (parente.has(p.noeud.id)) g.classList.add("av-parente");
      if (p.noeud.id === choisi) g.classList.add("av-choisi");
      if (eclaires && !eclaires.has(p.noeud.id)) g.classList.add("av-pale");
      const fiche = s("g", { class: "av-fiche", role: "button", tabindex: 0, "aria-label": `Fiche : ${p.noeud.nom}` });
      const nom = p.noeud.nom.length > 31 ? p.noeud.nom.slice(0, 30) + "…" : p.noeud.nom;
      fiche.append(s("title", {}, p.noeud.nom), s("rect", { x: 0, y: -17, width: BOITE, height: 34, rx: 8, stroke: c }), s("text", { x: 10, y: 4 }, nom));
      g.append(fiche);
      if (p.aEnfants) {
        const b = s("g", { class: "av-pli", role: "button", tabindex: 0, "aria-expanded": String(!p.replie), "aria-label": `${p.replie ? "Déplier" : "Replier"} : ${p.noeud.nom}` });
        b.append(s("circle", { cx: BOITE, cy: 0, r: 10, fill: c }), s("text", { x: BOITE, y: 5 }, p.replie ? "+" : "−"));
        g.append(b);
      }
      boites.append(g);
    }
    monde.replaceChildren(liens, boites);
    appliquer();
  }

  function zoomer(facteur: number, cx = svg.clientWidth / 2, cy = svg.clientHeight / 2): void {
    const k = Math.min(2.5, Math.max(0.15, vu.k * facteur));
    vu = { k, x: cx - ((cx - vu.x) * k) / vu.k, y: cy - ((cy - vu.y) * k) / vu.k };
    appliquer();
  }
  /** Montre tout ce qui est déplié, sans rendre le texte illisible (au-delà, on se déplace). */
  function recentrer(): void {
    const d = disposer(i, replies);
    const k = Math.max(0.55, Math.min(1, (svg.clientWidth - 30) / d.largeur, (svg.clientHeight - 30) / d.hauteur));
    const racine = d.places.find((p) => !p.noeud.parent)!;
    vu = { k, x: 15, y: d.hauteur * k + 30 <= svg.clientHeight ? (svg.clientHeight - d.hauteur * k) / 2 + 17 * k : svg.clientHeight / 2 - racine.y * k };
    appliquer();
  }
  function montrer(id: string): void {
    for (const n of chemin(i, id).slice(1)) replies.delete(n.id);
    choisi = id;
    eclaires = null;
    dessiner();
    const p = places.find((x) => x.noeud.id === id)!;
    const k = Math.max(vu.k, 0.85);
    vu = { k, x: svg.clientWidth / 2 - (p.x + BOITE / 2) * k, y: svg.clientHeight / 2 - p.y * k };
    appliquer();
  }
  /** Laisse en couleur les seuls groupes donnés (et le chemin qui y mène) ; `null` : tout revient. */
  function eclairer(ids: string[] | null): void {
    eclaires = ids && new Set(ids);
    choisi = null;
    if (ids) for (const id of ids) for (const n of chemin(i, id).slice(1)) replies.delete(n.id);
    dessiner();
    recentrer();
  }

  function deplier(id: string): void {
    const avant = places.find((p) => p.noeud.id === id)!;
    const ecran = { x: avant.x * vu.k + vu.x, y: avant.y * vu.k + vu.y };
    if (!replies.delete(id)) replies.add(id);
    dessiner();
    const apres = places.find((p) => p.noeud.id === id)!; // la branche cliquée reste sous le doigt
    vu = { ...vu, x: ecran.x - apres.x * vu.k, y: ecran.y - apres.y * vu.k };
    appliquer();
    monde.querySelector<SVGElement>(`[data-id="${id}"] .av-pli`)?.focus({ preventScroll: true });
  }
  const activer = (cible: EventTarget | null): boolean => {
    const el = cible as Element | null;
    const id = el?.closest<SVGElement>("[data-id]")?.dataset.id;
    if (!id) return false;
    if (el!.closest(".av-pli")) deplier(id);
    else if (el!.closest(".av-fiche")) {
      choisi = id;
      dessiner();
      ouvrir(id);
    } else return false;
    return true;
  };

  const doigts = new Map<number, { x: number; y: number }>();
  let glisse = 0, cible: EventTarget | null = null;
  const ici = (e: PointerEvent | WheelEvent) => {
    const r = svg.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  svg.addEventListener("pointerdown", (e) => {
    if (e.button > 0) return;
    if (!doigts.size) (glisse = 0), (cible = e.target);
    else glisse = 99;
    doigts.set(e.pointerId, ici(e));
    svg.setPointerCapture(e.pointerId);
  });
  svg.addEventListener("pointermove", (e) => {
    const avant = doigts.get(e.pointerId);
    if (!avant) return;
    const p = ici(e);
    if (doigts.size === 2) {
      const autre = [...doigts.entries()].find(([k]) => k !== e.pointerId)![1];
      const d0 = Math.hypot(avant.x - autre.x, avant.y - autre.y), d1 = Math.hypot(p.x - autre.x, p.y - autre.y);
      if (d0 > 0) zoomer(d1 / d0, (p.x + autre.x) / 2, (p.y + autre.y) / 2);
    } else {
      glisse += Math.abs(p.x - avant.x) + Math.abs(p.y - avant.y);
      vu = { ...vu, x: vu.x + p.x - avant.x, y: vu.y + p.y - avant.y };
      appliquer();
    }
    doigts.set(e.pointerId, p);
  });
  const lacher = (e: PointerEvent) => {
    if (!doigts.delete(e.pointerId) || doigts.size) return;
    if (e.type === "pointerup" && glisse < 8) activer(cible);
  };
  svg.addEventListener("pointerup", lacher);
  svg.addEventListener("pointercancel", lacher);
  svg.addEventListener("wheel", (e) => {
    e.preventDefault();
    const p = ici(e);
    zoomer(e.deltaY < 0 ? 1.12 : 1 / 1.12, p.x, p.y);
  }, { passive: false });
  svg.addEventListener("keydown", (e) => {
    const fleches: Record<string, [number, number]> = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] };
    const f = fleches[e.key];
    if (f) (vu = { ...vu, x: vu.x + f[0], y: vu.y + f[1] }), appliquer(), e.preventDefault();
    else if ((e.key === "Enter" || e.key === " ") && activer(e.target)) e.preventDefault();
  });

  return {
    svg, dessiner, recentrer, zoomer, montrer, eclairer,
    toutDeplier: () => (replies.clear(), dessiner(), recentrer()),
    toutReplier: () => {
      replies.clear();
      for (const id of REPLIES_AU_DEPART) replies.add(id);
      choisi = null;
      eclaires = null;
      dessiner();
      recentrer();
    },
  };
}
