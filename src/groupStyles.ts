// ---------------------------------------------------------------------------
// Aspects du surlignage des organisations sur la carte (choix de Martin en cours de test).
// Logique pure + mémorisation du choix. Les styles eux-mêmes sont dans src/design/groups.css
// (sélecteur body[data-group-style="…"]).
// ---------------------------------------------------------------------------

export type GroupStyleId = "aplat" | "relief" | "papier" | "drapeaux";

export const GROUP_STYLES: { id: GroupStyleId; label: string; hint: string }[] = [
  { id: "aplat", label: "Aplat", hint: "Référence : pays pleins de couleur, le reste de la carte en gris" },
  { id: "relief", label: "Aplat relief", hint: "Pays pleins, avec un contour plus foncé de la même couleur" },
  { id: "papier", label: "Papier", hint: "Fond de carte façon atlas imprimé, pays en aplat de couleur" },
  { id: "drapeaux", label: "Drapeaux", hint: "Chaque pays est rempli par son propre drapeau" },
];

// Fond de carte au choix, pour les aspects qui grisent la carte (Aplat, Drapeaux) : utile pour les captures d'écran.
export type BackdropId = "sombre" | "moyen" | "classique";
export const BACKDROPS: { id: BackdropId; label: string }[] = [
  { id: "sombre", label: "Sombre" },
  { id: "moyen", label: "Intermédiaire" },
  { id: "classique", label: "Classique" },
];
const BACKDROP_STYLES: GroupStyleId[] = ["aplat", "drapeaux"];
const BACKDROP_KEY = "atlas-group-backdrop";

/** Les aspects qui proposent un choix de fond (les autres ont un fond imposé). */
export function hasBackdropChoice(style: GroupStyleId): boolean {
  return BACKDROP_STYLES.includes(style);
}

export function readBackdrop(): BackdropId {
  try {
    const v = localStorage.getItem(BACKDROP_KEY) as BackdropId | null;
    if (v && BACKDROPS.some((b) => b.id === v)) return v;
  } catch {
    /* stockage indisponible */
  }
  return "sombre";
}

export function applyBackdrop(id: BackdropId) {
  document.body.dataset.groupBackdrop = id;
  try {
    localStorage.setItem(BACKDROP_KEY, id);
  } catch {
    /* ignore */
  }
}

const KEY = "atlas-group-style";
const DEFAULT: GroupStyleId = "aplat";

export function readGroupStyle(): GroupStyleId {
  try {
    const v = localStorage.getItem(KEY) as GroupStyleId | null;
    if (v && GROUP_STYLES.some((s) => s.id === v)) return v;
  } catch {
    /* stockage indisponible : on prend le style par défaut */
  }
  return DEFAULT;
}

export function applyGroupStyle(id: GroupStyleId) {
  document.body.dataset.groupStyle = id;
  try {
    localStorage.setItem(KEY, id);
  } catch {
    /* ignore */
  }
}

/** Vrai quand au moins une organisation est surlignée : certains aspects éteignent alors le fond de carte. */
export function setGroupsActive(active: boolean) {
  document.body.classList.toggle("groups-active", active);
}

// Noms des organisations posés sur la carte (bandeau, src/groupBanner.ts) : activé par défaut pendant le test.
const LABELS_KEY = "atlas-group-labels";
export function readLabels(): boolean {
  try {
    return localStorage.getItem(LABELS_KEY) !== "0";
  } catch {
    return true;
  }
}
export function applyLabels(on: boolean) {
  try {
    localStorage.setItem(LABELS_KEY, on ? "1" : "0");
  } catch {
    /* ignore */
  }
}

const SVG_NS = "http://www.w3.org/2000/svg";

/** Motif de rayures d'une couleur (pays dans plusieurs organisations : les rayures sont celles de l'organisation suivante). */
export function ensureStripePattern(svg: SVGSVGElement | null, color: string): string | null {
  if (!svg) return null;
  const id = "gd-stripe-" + color.replace(/[^0-9a-z]/gi, "");
  if (!svg.querySelector("#" + CSS.escape(id))) {
    let defs = svg.querySelector("defs");
    if (!defs) {
      defs = document.createElementNS(SVG_NS, "defs");
      svg.insertBefore(defs, svg.firstChild);
    }
    const pat = document.createElementNS(SVG_NS, "pattern");
    pat.setAttribute("id", id);
    pat.setAttribute("patternUnits", "userSpaceOnUse");
    pat.setAttribute("width", "14");
    pat.setAttribute("height", "14");
    pat.setAttribute("patternTransform", "rotate(45)");
    const r = document.createElementNS(SVG_NS, "rect");
    r.setAttribute("width", "5");
    r.setAttribute("height", "14");
    r.setAttribute("fill", color);
    pat.appendChild(r);
    defs.appendChild(pat);
  }
  return "url(#" + id + ")";
}
