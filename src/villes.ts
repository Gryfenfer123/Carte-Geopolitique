// Grandes métropoles sur la carte (demande de Martin, 2026-12-27) : points discrets, plus nombreux quand on zoome.
import L from "leaflet";
import { lignesVille, lireVille, rayonVille, villeVisible } from "./villesModel";
import type { LigneVille, Ville } from "./villesModel";

export type OptionsVilles = {
  nomPays: (iso: string) => string;
  survol: (event: MouseEvent, nom: string) => void;
  finSurvol: () => void;
  fiche: (nom: string, lignes: [string, string][], sources: { titre: string; url: string }[]) => void;
};

const SOURCES = [
  { titre: "Nations unies, World Urbanization Prospects 2025 (fichier F21, CC BY 3.0 IGO)", url: "https://population.un.org/wup/downloads" },
  { titre: "Natural Earth, lieux habités (noms français)", url: "https://www.naturalearthdata.com/downloads/10m-cultural-vectors/" },
];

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
    for (const v of villes) {
      if (!villeVisible(v, zoom) || !vue.contains([v.lat, v.lon])) continue;
      const point = L.circleMarker([v.lat, v.lon], { renderer: rendu, radius: rayonVille(v, zoom), className: "metropole" });
      point.on("mouseover mousemove", (e) => o.survol((e as L.LeafletMouseEvent).originalEvent, v.nom));
      point.on("mouseout", o.finSurvol);
      point.on("click", (e) => {
        L.DomEvent.stopPropagation(e.originalEvent);
        o.fiche(v.nom, lignesVille(v, o.nomPays(v.iso)), SOURCES);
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
