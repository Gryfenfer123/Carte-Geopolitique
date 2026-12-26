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

/** Motif « drapeau » d'un pays (id gd-flag-ISO3), créé une fois dans le SVG de la carte. Retourne false s'il n'y a pas de drapeau. */
export function ensureFlagPattern(svg: SVGSVGElement | null, iso3: string, slug: string, iso2: string | null): boolean {
  if (!svg) return false;
  const id = "gd-flag-" + iso3;
  if (svg.querySelector("#" + CSS.escape(id))) return true;
  const holder = flagSvgSpan(slug, iso2);
  const flag = holder?.querySelector("svg");
  if (!flag) return false;
  let defs = svg.querySelector("defs");
  if (!defs) {
    defs = document.createElementNS(SVG_NS, "defs");
    svg.insertBefore(defs, svg.firstChild);
  }
  const pat = document.createElementNS(SVG_NS, "pattern");
  pat.setAttribute("id", id);
  pat.setAttribute("patternContentUnits", "objectBoundingBox");
  pat.setAttribute("width", "1");
  pat.setAttribute("height", "1");
  flag.setAttribute("x", "0");
  flag.setAttribute("y", "0");
  flag.setAttribute("width", "1");
  flag.setAttribute("height", "1");
  flag.setAttribute("preserveAspectRatio", "xMidYMid slice");
  pat.appendChild(flag);
  defs.appendChild(pat);
  return true;
}
