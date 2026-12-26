// ---------------------------------------------------------------------------
// Aspect « Drapeaux » : chaque pays est rempli par son drapeau, UNE seule fois, calé sur le cadre
// (en pixels) de son plus grand morceau et déformé au besoin pour qu'on voie le drapeau entier.
// Les territoires éloignés (Guyane, Groenland…) restent neutres : un drapeau ne se répète jamais.
// Le dessin se fait par découpage (clip-path) du drapeau selon le contour du pays ; il se refait à
// chaque déplacement/zoom de la carte, avec le reste du surlignage.
// ---------------------------------------------------------------------------

import { flagSvgSpan } from "./countryNames";

const SVG_NS = "http://www.w3.org/2000/svg";

export type FlagEntry = {
  iso3: string;
  slug: string;
  iso2: string | null;
  /** Contour du pays, déjà projeté (attribut `d`). */
  d: string;
  /** Cadre en pixels du plus grand morceau du pays. */
  box: { x: number; y: number; w: number; h: number };
  /** Pays qui n'est pas membre (candidat, partenaire…) : drapeau plus pâle. */
  faded: boolean;
};

/** Calque des drapeaux, créé une fois juste avant le calque des contours (donc dessous). */
export function ensureFlagsLayer(outlines: SVGGElement): SVGGElement {
  const parent = outlines.parentNode as SVGElement;
  let layer = parent.querySelector<SVGGElement>(":scope > g.group-flags");
  if (!layer) {
    layer = document.createElementNS(SVG_NS, "g");
    layer.setAttribute("class", "group-flags");
    layer.style.pointerEvents = "none";
    parent.insertBefore(layer, outlines);
  }
  return layer;
}

function neutralFlag(box: FlagEntry["box"]): SVGRectElement {
  const r = document.createElementNS(SVG_NS, "rect");
  r.setAttribute("x", "-100000");
  r.setAttribute("y", "-100000");
  r.setAttribute("width", "200000");
  r.setAttribute("height", "200000");
  r.setAttribute("class", "gf-neutral");
  void box;
  return r;
}

/** Redessine tous les drapeaux ; renvoie les pays pour lesquels un drapeau a été posé. */
export function renderFlags(layer: SVGGElement, entries: FlagEntry[]): Set<string> {
  const done = new Set<string>();
  const wanted = new Set(entries.map((e) => e.iso3));
  layer.querySelectorAll<SVGGElement>(":scope > g.gf").forEach((g) => {
    if (!wanted.has(g.dataset.iso || "")) g.remove();
  });
  entries.forEach((e) => {
    let g = layer.querySelector<SVGGElement>(':scope > g.gf[data-iso="' + e.iso3 + '"]');
    if (!g) {
      const holder = flagSvgSpan(e.slug, e.iso2);
      const flag = holder?.querySelector("svg");
      if (!flag) return; // pas de drapeau pour ce pays : il garde seulement son contour
      if (!flag.getAttribute("viewBox")) {
        const w0 = parseFloat(flag.getAttribute("width") || "0");
        const h0 = parseFloat(flag.getAttribute("height") || "0");
        if (w0 > 0 && h0 > 0) flag.setAttribute("viewBox", `0 0 ${w0} ${h0}`);
      }
      flag.setAttribute("preserveAspectRatio", "none");
      g = document.createElementNS(SVG_NS, "g");
      g.setAttribute("class", "gf");
      g.dataset.iso = e.iso3;
      const clip = document.createElementNS(SVG_NS, "clipPath");
      clip.setAttribute("id", "gd-clip-" + e.iso3);
      clip.appendChild(document.createElementNS(SVG_NS, "path"));
      const inner = document.createElementNS(SVG_NS, "g");
      inner.setAttribute("clip-path", "url(#gd-clip-" + e.iso3 + ")");
      inner.appendChild(neutralFlag(e.box));
      inner.appendChild(flag);
      g.appendChild(clip);
      g.appendChild(inner);
      layer.appendChild(g);
    }
    g.querySelector("clipPath > path")!.setAttribute("d", e.d);
    const flag = g.querySelector<SVGSVGElement>("g > svg");
    if (flag) {
      flag.setAttribute("x", String(e.box.x));
      flag.setAttribute("y", String(e.box.y));
      flag.setAttribute("width", String(Math.max(1, e.box.w)));
      flag.setAttribute("height", String(Math.max(1, e.box.h)));
    }
    g.classList.toggle("faded", e.faded);
    done.add(e.iso3);
  });
  return done;
}

export function clearFlags(layer: SVGGElement | null) {
  layer?.querySelectorAll(":scope > g.gf").forEach((g) => g.remove());
}
