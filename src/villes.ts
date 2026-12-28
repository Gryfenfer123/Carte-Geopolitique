// Grandes métropoles sur la carte (demande de Martin, 2026-12-27) : points discrets, plus nombreux quand on zoome.
import L from "leaflet";
import { lireVille, rayonVille, slugVille, villeDeLaCapitale, villeVisible } from "./villesModel";
import type { LigneVille, Ville } from "./villesModel";
import { ouvrirFicheLieu } from "./fichesLieux";
import type { Capitale } from "./fichesLieux";

export type OptionsVilles = {
  /** Capitales de la carte : elles ont leur propre calque et ne sont pas répétées ici. */
  capitales: () => Capitale[];
  survol: (event: MouseEvent, nom: string) => void;
  finSurvol: () => void;
};

export function brancherVilles(map: L.Map, caseACocher: HTMLInputElement, o: OptionsVilles): void {
  const pane = map.createPane("villes");
  pane.style.zIndex = "450";
  const rendu = L.svg({ pane: "villes", padding: 0.3 });
  const calque = L.layerGroup();
  let villes: Ville[] | null = null;

  function dessiner() {
    calque.clearLayers();
    if (!caseACocher.checked || !villes) return;
    const zoom = map.getZoom();
    const vue = map.getBounds().pad(0.3);
    const capitales = new Set(o.capitales().map((c) => villeDeLaCapitale(c, villes!)));
    for (const v of villes) {
      if (capitales.has(v) || !villeVisible(v, zoom) || !vue.contains([v.lat, v.lon])) continue;
      const point = L.circleMarker([v.lat, v.lon], { renderer: rendu, radius: rayonVille(v, zoom), className: "metropole" });
      point.on("mouseover mousemove", (e) => o.survol((e as L.LeafletMouseEvent).originalEvent, v.nom));
      point.on("mouseout", o.finSurvol);
      point.on("click", (e) => {
        L.DomEvent.stopPropagation(e.originalEvent);
        o.finSurvol();
        ouvrirFicheLieu("metropole", slugVille(v));
      });
      calque.addLayer(point);
    }
  }

  caseACocher.addEventListener("change", async () => {
    if (caseACocher.checked) {
      calque.addTo(map);
      if (!villes) {
        try {
          const r = await fetch(import.meta.env.BASE_URL + "data/raw/VILLES.json");
          if (!r.ok) throw new Error("HTTP " + r.status);
          villes = ((await r.json()) as LigneVille[]).map(lireVille);
        } catch (err) {
          console.error("Métropoles non chargées :", err);
        }
      }
    } else calque.remove();
    dessiner();
  });
  map.on("moveend", dessiner);
}
