// Noms des océans sur la carte : option « Océans » de la légende. Indépendante des autres calques.
// Le dessin suit le zoom et le déplacement ; le choix des positions est dans oceansModel.ts.

import * as d3 from "d3";
import type * as L from "leaflet";
import { placerOceans, type Obstacle } from "./oceansModel";

type LonLat = [number, number];
export type OptionsOceans = {
  map: L.Map;
  groupe: d3.Selection<SVGGElement, unknown, HTMLElement | null, unknown>;
  projeter: (lonlat: LonLat) => [number, number]; // position dans le calque SVG
  /** Autres éléments de la carte actuellement visibles, à ne pas recouvrir. */
  obstacles: () => { lonlat: LonLat; w: number; h: number; dx?: number; dy?: number }[];
};

export function creerOceans(o: OptionsOceans) {
  let actif = false;
  const dessiner = () => {
    if (!actif) return;
    const taille = o.map.getSize();
    const px = (ll: LonLat) => {
      const p = o.map.latLngToContainerPoint([ll[1], ll[0]]);
      return [p.x, p.y] as [number, number];
    };
    const obstacles: Obstacle[] = o.obstacles().map((b) => {
      const [x, y] = px(b.lonlat);
      return { x: x + (b.dx ?? -b.w / 2), y: y + (b.dy ?? -b.h / 2), w: b.w, h: b.h };
    });
    const placements = placerOceans(
      o.map.getZoom(),
      { largeur: taille.x, hauteur: taille.y, marges: { haut: 70, bas: 130, gauche: 120, droite: 60 } },
      px,
      obstacles,
    );
    o.groupe
      .selectAll<SVGTextElement, (typeof placements)[number]>("text.ocean-label")
      .data(placements, (d) => d.id)
      .join("text")
      .attr("class", "ocean-label")
      .attr("data-ocean", (d) => d.id)
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "central")
      .style("font-size", (d) => d.taille + "px")
      .style("letter-spacing", (d) => d.taille * 0.12 + "px")
      .attr("x", (d) => o.projeter(d.lonlat)[0])
      .attr("y", (d) => o.projeter(d.lonlat)[1])
      .text((d) => d.nom);
  };
  o.map.on("moveend zoomend", dessiner);
  return {
    afficher(oui: boolean) {
      actif = oui;
      if (oui) o.groupe.style("display", null);
      else o.groupe.style("display", "none");
      if (oui) dessiner();
      else o.groupe.selectAll("text.ocean-label").remove();
    },
    redessiner: dessiner,
  };
}
