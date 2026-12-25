// Surbrillance des pays sur la carte (direction artistique « Poste de l'Atlas »).
//
// POURQUOI un module à part : la couleur de survol venait d'une variable lue UNE seule fois au chargement
// (ACCENT dans main.ts). Avec deux thèmes, elle doit suivre Jour/Nuit ; et le pays cliqué n'avait AUCUNE
// marque visible. Ici : (1) la couleur de survol relue à chaque changement de thème,
// (2) une couche « découpe de papier » : le pays sélectionné est soulevé, cerné de blanc (Jour) ou d'or (Nuit)
// avec une ombre portée, sans gros point posé dessus.
import type { Selection } from "d3";
import { onThemeChange } from "./theme";

type G = Selection<SVGGElement, unknown, null, undefined>;
type Feature = GeoJSON.Feature<GeoJSON.Geometry, Record<string, unknown>>;

let cache: { hover: string } | null = null;
onThemeChange(() => {
  cache = null;
});

/** Couleur du contour d'un pays survolé (suit le thème). */
export function hoverStroke(): string {
  if (!cache) {
    const v = getComputedStyle(document.documentElement).getPropertyValue("--map-hover-stroke").trim();
    cache = { hover: v || "#ffffff" };
  }
  return cache.hover;
}

export interface SelectionLayer {
  /** Soulève le pays donné (ou rien si null). */
  select(f: Feature | null): void;
  /** À rappeler après chaque déplacement/zoom : les tracés sont recalculés. */
  redraw(): void;
}

export function createSelectionLayer(parent: G, geoPath: (f: GeoJSON.GeoJSON) => string | null): SelectionLayer {
  // Le groupe porte l'ombre : un seul filtre pour tout le pays (même s'il a plusieurs îles).
  const g = parent.append("g").attr("id", "country-selection").style("pointer-events", "none");
  let current: Feature | null = null;
  let observer: MutationObserver | null = null;

  const redraw = () => {
    const sel = g.selectAll<SVGPathElement, Feature>("path").data(current ? [current] : []);
    sel.exit().remove();
    sel
      .enter()
      .append("path")
      .attr("class", "country-lift")
      .merge(sel)
      .attr("d", (d) => geoPath(d as unknown as GeoJSON.GeoJSON) || "");
  };

  // Quand la petite carte du pays se ferme (croix, autre panneau, Échap…), la découpe retombe.
  const surveillerCarte = () => {
    if (observer) return;
    const carte = document.getElementById("fiche-panel");
    if (!carte) return;
    observer = new MutationObserver(() => {
      if (!carte.classList.contains("open") && current) {
        current = null;
        redraw();
      }
    });
    observer.observe(carte, { attributes: true, attributeFilter: ["class"] });
  };

  return {
    select(f) {
      current = f;
      redraw();
      if (f) surveillerCarte();
    },
    redraw,
  };
}
