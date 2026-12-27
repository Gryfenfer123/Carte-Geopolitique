// Guerres et batailles sur la carte (demande de Martin, 2026-12-27) : symbole d'explosion, zones, regroupement.
// Le bouton « Afficher sur la carte » des fiches passe par boutonCarteConflit().
import L from "leaflet";
import { CONFLITS, conflitDeLaFiche, regrouper, sansDoublons } from "./conflitsModel";
import type { Conflit, Marque } from "./conflitsModel";

export type OptionsConflits = {
  survol: (event: MouseEvent, nom: string) => void;
  finSurvol: () => void;
  ouvrirFiche: (conflit: Conflit) => void;
};

let afficher: ((c: Conflit) => Promise<void>) | null = null;

export function boutonCarteConflit(entryId: string): HTMLButtonElement | null {
  const c = conflitDeLaFiche(entryId);
  if (!c) return null;
  const b = document.createElement("button");
  b.type = "button";
  b.className = "bouton-carte-conflit";
  b.textContent = "Afficher sur la carte";
  b.addEventListener("click", () => void afficher?.(c));
  return b;
}

const ECLAT = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 1l2.4 6.2L20 3.8l-1.9 6.3 5.4 1.9-5.4 2.3 2.4 5.9-6-2.9L12 23l-2.5-5.7-6 2.9 2.4-5.9L.5 12l5.4-1.9L4 3.8l5.6 3.4z"/></svg>';

export function brancherConflits(map: L.Map, caseACocher: HTMLInputElement, o: OptionsConflits): void {
  const pane = map.createPane("conflits");
  pane.style.zIndex = "460";
  const rendu = L.svg({ pane: "conflits" });
  const calque = L.layerGroup().addTo(map);
  let choisi: Conflit | null = null;

  function symbole(liste: Marque[]): L.Marker {
    const n = liste.length;
    const premier = liste[0];
    const marque = L.marker([premier.lat, premier.lon], {
      pane: "conflits",
      icon: L.divIcon({ className: "symbole-conflit", html: ECLAT + (n > 1 ? "<b>" + n + "</b>" : ""), iconSize: [22, 22] }),
    });
    const libelle = n > 1
      ? [...new Set(liste.map((m) => m.conflit.nom))].slice(0, 4).join(" · ") + (n > 4 ? "…" : "")
      : premier.conflit.nom + " (" + premier.conflit.date + ")" + (premier.conflit.points.length > 1 ? " : " + premier.lieu : "");
    marque.on("mouseover mousemove", (e) => o.survol((e as L.LeafletMouseEvent).originalEvent, libelle));
    marque.on("mouseout", o.finSurvol);
    marque.on("click", () => {
      o.finSurvol();
      if (n === 1) return o.ouvrirFiche(premier.conflit);
      // Zoomer pour séparer les symboles ; au plus près, un menu liste les événements.
      if (map.getZoom() < 9) map.flyToBounds(L.latLngBounds(liste.map((m) => [m.lat, m.lon])), { maxZoom: map.getZoom() + 3, padding: [60, 60] });
      else {
        const menu = document.createElement("div");
        for (const m of liste) {
          const b = document.createElement("button");
          b.type = "button"; b.className = "bouton-carte-conflit"; b.textContent = m.conflit.nom;
          b.addEventListener("click", () => o.ouvrirFiche(m.conflit));
          menu.append(b);
        }
        L.popup().setLatLng([premier.lat, premier.lon]).setContent(menu).openOn(map);
      }
    });
    return marque;
  }

  // Contours Natural Earth (les Malouines) : chargés seulement au premier conflit à zone affiché.
  let contours: Promise<GeoJSON.Feature[]> | null = null;
  const zonePays = async (nom: string) => {
    contours ??= fetch(import.meta.env.BASE_URL + "data/countries.geojson")
      .then((r) => r.json())
      .then((g: GeoJSON.FeatureCollection) => g.features)
      .catch(() => ((contours = null), []));
    return (await contours).find((f) => f.properties?.name === nom);
  };

  let tour = 0;
  async function dessiner() {
    const moi = ++tour;
    const liste = caseACocher.checked ? sansDoublons(CONFLITS) : choisi ? [choisi] : [];
    const zones = new Map<string, GeoJSON.Feature>();
    for (const nom of new Set(liste.flatMap((c) => c.zones ?? []))) {
      const f = await zonePays(nom);
      if (f) zones.set(nom, f);
    }
    if (moi !== tour) return; // un dessin plus récent a pris le relais
    calque.clearLayers();
    const marques: Marque[] = [];
    for (const c of liste) {
      for (const p of c.points) marques.push({ conflit: c, lieu: p.nom, lon: p.lon, lat: p.lat });
      for (const nomZone of c.zones ?? []) {
        const f = zones.get(nomZone);
        if (!f) continue;
        const zone = L.geoJSON(f, { style: () => ({ renderer: rendu, className: "zone-conflit" }) });
        calque.addLayer(zone);
        const centre = zone.getBounds().getCenter();
        marques.push({ conflit: c, lieu: c.nom, lon: centre.lng, lat: centre.lat });
      }
    }
    for (const g of regrouper(marques, (m) => map.latLngToLayerPoint([m.lat, m.lon]))) calque.addLayer(symbole(g));
  }

  afficher = async (c) => {
    choisi = c;
    document.getElementById("dossier-back")?.click();
    const limites = L.latLngBounds(c.points.map((p) => [p.lat, p.lon] as [number, number]));
    for (const z of c.zones ?? []) {
      const f = await zonePays(z);
      if (f) limites.extend(L.geoJSON(f).getBounds());
    }
    map.invalidateSize();
    map.flyToBounds(limites, { maxZoom: 7, padding: [60, 60] });
    await dessiner();
  };
  caseACocher.addEventListener("change", () => {
    if (!caseACocher.checked) choisi = null; // décocher efface aussi le conflit affiché depuis sa fiche
    void dessiner();
  });
  map.on("zoomend", () => void dessiner());
}
