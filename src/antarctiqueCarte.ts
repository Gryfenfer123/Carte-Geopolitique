// L'Antarctique est cliquable comme un pays, mais n'en est pas un : il a son propre contour (Natural Earth)
// et sa propre fiche (demande de Martin, 2026-12-28). Les autres calques restent au-dessus.
import L from "leaflet";

export type OptionsAntarctique = {
  survol: (event: MouseEvent, nom: string) => void;
  finSurvol: () => void;
  occupe: () => boolean;
  ouvrir: () => void;
};

const AU_REPOS: L.PathOptions = { fillColor: "#7fb8d8", fillOpacity: 0, color: "#7fb8d8", weight: 0 };
const AU_SURVOL: L.PathOptions = { fillOpacity: 0.3, weight: 1.5 };

export function brancherAntarctique(map: L.Map, o: OptionsAntarctique): void {
  const pane = map.createPane("antarctique");
  pane.style.zIndex = "350"; // sous le calque des pays et des éléments (400)
  const renderer = L.svg({ pane: "antarctique", padding: 0.3 });
  void fetch(import.meta.env.BASE_URL + "data/raw/ANTARCTIQUE.json")
    .then((r) => (r.ok ? (r.json() as Promise<GeoJSON.Feature>) : Promise.reject(new Error("HTTP " + r.status))))
    .then((contour) => {
      const couche = L.geoJSON(contour, { style: () => ({ ...AU_REPOS, renderer, pane: "antarctique", className: "antarctique" }) });
      couche.on("mouseover mousemove", (e) => {
        couche.setStyle(AU_SURVOL);
        o.survol((e as L.LeafletMouseEvent).originalEvent, "Antarctique");
      });
      couche.on("mouseout", () => {
        couche.setStyle(AU_REPOS);
        o.finSurvol();
      });
      couche.on("click", (e) => {
        if (o.occupe()) return;
        L.DomEvent.stopPropagation((e as L.LeafletMouseEvent).originalEvent);
        o.finSurvol();
        o.ouvrir();
      });
      couche.addTo(map);
    })
    .catch((e) => console.error("Contour de l'Antarctique : chargement impossible", e));
}
