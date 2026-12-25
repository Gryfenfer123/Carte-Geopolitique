// ---------------------------------------------------------------------------
// Aspects du surlignage des organisations sur la carte (choix de Martin en cours de test).
// Logique pure + mémorisation du choix. Les styles eux-mêmes sont dans src/design/groups.css
// (sélecteur body[data-group-style="…"]).
// ---------------------------------------------------------------------------

export type GroupStyleId = "actuel" | "projecteur" | "decoupe" | "halo" | "aplat" | "hachures";

export const GROUP_STYLES: { id: GroupStyleId; label: string; hint: string }[] = [
  { id: "actuel", label: "Actuel", hint: "Teinte légère et contour de la couleur de l'organisation" },
  { id: "projecteur", label: "Projecteur", hint: "Le reste de la carte s'éteint, les pays de l'organisation restent éclairés" },
  { id: "decoupe", label: "Découpe", hint: "Les pays sont comme découpés dans du papier : liseré clair et ombre portée" },
  { id: "halo", label: "Halo", hint: "Contour lumineux de la couleur de l'organisation, sans remplissage" },
  { id: "aplat", label: "Aplat", hint: "Pays pleins de couleur, le reste en gris (carte thématique)" },
  { id: "hachures", label: "Hachures", hint: "Pays hachurés, comme sur une carte d'atlas imprimée" },
];

const KEY = "atlas-group-style";
const DEFAULT: GroupStyleId = "projecteur";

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

const SVG_NS = "http://www.w3.org/2000/svg";

/** Motif de hachures, défini une seule fois dans le SVG de la carte. */
export function ensureHatchPattern(svg: SVGSVGElement | null) {
  if (!svg || svg.querySelector("#gd-hatch")) return;
  let defs = svg.querySelector("defs");
  if (!defs) {
    defs = document.createElementNS(SVG_NS, "defs");
    svg.insertBefore(defs, svg.firstChild);
  }
  const pat = document.createElementNS(SVG_NS, "pattern");
  pat.setAttribute("id", "gd-hatch");
  pat.setAttribute("width", "7");
  pat.setAttribute("height", "7");
  pat.setAttribute("patternUnits", "userSpaceOnUse");
  pat.setAttribute("patternTransform", "rotate(45)");
  const line = document.createElementNS(SVG_NS, "line");
  line.setAttribute("x1", "0");
  line.setAttribute("y1", "0");
  line.setAttribute("x2", "0");
  line.setAttribute("y2", "7");
  line.setAttribute("stroke", "#ffffff");
  line.setAttribute("stroke-width", "2.4");
  line.setAttribute("stroke-opacity", "0.8");
  pat.appendChild(line);
  defs.appendChild(pat);
}
