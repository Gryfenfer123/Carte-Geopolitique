import { flagSvgSpan } from "./countryNames";

// ---------------------------------------------------------------------------
// Aspects du surlignage des organisations sur la carte (choix de Martin en cours de test).
// Logique pure + mémorisation du choix. Les styles eux-mêmes sont dans src/design/groups.css
// (sélecteur body[data-group-style="…"]).
// ---------------------------------------------------------------------------

export type GroupStyleId = "aplat" | "couleurs" | "relief" | "lavis" | "papier" | "claire" | "sombre" | "duotone" | "drapeaux";

export const GROUP_STYLES: { id: GroupStyleId; label: string; hint: string }[] = [
  { id: "aplat", label: "Aplat", hint: "Référence : pays pleins de couleur, le reste de la carte en gris" },
  { id: "couleurs", label: "Aplat en couleurs", hint: "Pays pleins de couleur, le fond satellite garde ses couleurs" },
  { id: "relief", label: "Aplat relief", hint: "Pays pleins, avec un contour plus foncé de la même couleur" },
  { id: "lavis", label: "Lavis", hint: "Couleur translucide : on devine le relief du terrain à travers" },
  { id: "papier", label: "Papier", hint: "Fond de carte façon atlas imprimé, pays en aplat de couleur" },
  { id: "claire", label: "Carte claire", hint: "Comme les cartes de situation de Wikipédia ou de la presse : fond presque blanc, pays en couleur franche" },
  { id: "sombre", label: "Carte sombre", hint: "Comme les tableaux de bord : fond presque noir, pays en couleur vive" },
  { id: "duotone", label: "Duotone", hint: "Comme une affiche à deux encres : le fond prend la teinte de l'organisation" },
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

/** Teinte (0-360) d'une couleur « #rrggbb » : sert à teinter le fond de carte (aspect Duotone). */
export function hueOf(hex: string): number {
  const m = /^#?([0-9a-f]{6})$/i.exec((hex || "").trim());
  if (!m) return 38;
  const n = parseInt(m[1], 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  if (d === 0) return 38;
  let h: number;
  if (max === r) h = ((g - b) / d) % 6;
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  h *= 60;
  return h < 0 ? h + 360 : h;
}

const SVG_NS = "http://www.w3.org/2000/svg";

/**
 * Motif « drapeau » d'un pays (id gd-flag-ISO3), créé une fois dans le SVG de la carte puis recalé à chaque dessin
 * sur le cadre (en pixels) du plus grand morceau du pays : le drapeau entier tient dans ce cadre, déformé si besoin,
 * au lieu d'être étiré sur tout le territoire (la France métropolitaine ne se retrouvait pas réduite à sa bande blanche
 * à cause de la Guyane et de la Réunion). Retourne false s'il n'y a pas de drapeau pour ce pays.
 */
export function ensureFlagPattern(
  svg: SVGSVGElement | null,
  iso3: string,
  slug: string,
  iso2: string | null,
  box: { x: number; y: number; w: number; h: number },
): boolean {
  if (!svg) return false;
  const id = "gd-flag-" + iso3;
  let pat = svg.querySelector<SVGPatternElement>("#" + CSS.escape(id));
  if (!pat) {
    const holder = flagSvgSpan(slug, iso2);
    const flag = holder?.querySelector("svg");
    if (!flag) return false;
    let defs = svg.querySelector("defs");
    if (!defs) {
      defs = document.createElementNS(SVG_NS, "defs");
      svg.insertBefore(defs, svg.firstChild);
    }
    pat = document.createElementNS(SVG_NS, "pattern");
    pat.setAttribute("id", id);
    pat.setAttribute("patternUnits", "userSpaceOnUse");
    if (!flag.getAttribute("viewBox")) {
      const w0 = parseFloat(flag.getAttribute("width") || "0");
      const h0 = parseFloat(flag.getAttribute("height") || "0");
      if (w0 > 0 && h0 > 0) flag.setAttribute("viewBox", `0 0 ${w0} ${h0}`);
    }
    flag.setAttribute("x", "0");
    flag.setAttribute("y", "0");
    flag.setAttribute("preserveAspectRatio", "none");
    pat.appendChild(flag);
    defs.appendChild(pat);
  }
  const w = Math.max(1, box.w);
  const h = Math.max(1, box.h);
  pat.setAttribute("x", String(box.x));
  pat.setAttribute("y", String(box.y));
  pat.setAttribute("width", String(w));
  pat.setAttribute("height", String(h));
  const flag = pat.firstElementChild;
  if (flag) {
    flag.setAttribute("width", String(w));
    flag.setAttribute("height", String(h));
  }
  return true;
}
