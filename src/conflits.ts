// Guerres et batailles sur la carte : affichage à la demande, depuis le bouton « Afficher sur la carte » des fiches.
// Pas de case dans la légende (demande de Martin, 2026-12-28) : un seul événement à la fois, temporaire,
// retiré depuis la liste « Affiché sur la carte » (couchesActives.ts).
import L from "leaflet";
import { fermerTableauFavoris } from "./favoris";
import { conflitDeLaFiche } from "./conflitsModel";
import type { Conflit } from "./conflitsModel";

export type OptionsConflits = {
  ouvrirFiche: (conflit: Conflit) => void;
  /** Ferme les panneaux de droite pour que la carte soit visible. */
  degager: () => void;
};

let afficher: ((c: Conflit) => Promise<void>) | null = null;
let choisi: Conflit | null = null;
let retirer: () => void = () => {};
let revenir: () => void = () => {};
const abonnes: (() => void)[] = [];
const prevenir = () => abonnes.forEach((fn) => fn());

/** L'événement montré en ce moment, pour la liste « Affiché sur la carte ». */
export const conflitAffiche = {
  resume: (): { titre: string } | null => (choisi ? { titre: `${choisi.nom} (${choisi.date})` } : null),
  arreter: (): void => retirer(),
  retourFiche: (): void => revenir(),
  onChange: (fn: () => void): void => void abonnes.push(fn),
};

const PLAN =
  '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z"/><path d="M9 4v14M15 6v14"/></svg>';

export function boutonCarteConflit(entryId: string): HTMLButtonElement | null {
  const c = conflitDeLaFiche(entryId);
  if (!c) return null;
  const b = document.createElement("button");
  b.type = "button";
  b.className = "btn-primary bouton-carte-conflit";
  b.innerHTML = PLAN + "<span>Afficher sur la carte</span>";
  b.addEventListener("click", (e) => {
    e.stopPropagation(); // sur une carte de la liste, ne pas ouvrir aussi la lecture
    void afficher?.(c);
  });
  return b;
}

const ECLAT = '<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M12 1l2.4 6.2L20 3.8l-1.9 6.3 5.4 1.9-5.4 2.3 2.4 5.9-6-2.9L12 23l-2.5-5.7-6 2.9 2.4-5.9L.5 12l5.4-1.9L4 3.8l5.6 3.4z"/></svg>';

export function brancherConflits(map: L.Map, o: OptionsConflits): void {
  const pane = map.createPane("conflits");
  pane.style.zIndex = "460";
  const rendu = L.svg({ pane: "conflits" });
  const calque = L.layerGroup().addTo(map);

  function symbole(c: Conflit, lat: number, lon: number, etiquette: string): L.Marker {
    const marque = L.marker([lat, lon], {
      pane: "conflits",
      icon: L.divIcon({ className: "symbole-conflit", html: ECLAT, iconSize: [30, 30] }),
    });
    const texte = document.createElement("span");
    texte.textContent = etiquette;
    marque.bindTooltip(texte, { permanent: true, direction: "right", offset: [14, 0], className: "etiquette-conflit" });
    marque.on("click", () => o.ouvrirFiche(c));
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
  retirer = () => {
    tour++;
    choisi = null;
    calque.clearLayers();
    prevenir();
  };
  revenir = () => {
    if (choisi) o.ouvrirFiche(choisi);
  };

  afficher = async (c) => {
    const moi = ++tour;
    choisi = c;
    calque.clearLayers();
    prevenir();
    document.getElementById("dossier-back")?.click();
    o.degager();
    fermerTableauFavoris(); // en plein écran, il cacherait la carte

    const plusieurs = c.points.length > 1;
    const limites = L.latLngBounds(c.points.map((p) => [p.lat, p.lon] as [number, number]));
    for (const p of c.points) calque.addLayer(symbole(c, p.lat, p.lon, plusieurs ? p.nom : c.nom));
    for (const nom of c.zones ?? []) {
      const f = await zonePays(nom);
      if (moi !== tour) return; // retiré, ou un autre événement demandé entre-temps
      if (!f) continue;
      const zone = L.geoJSON(f, { style: () => ({ renderer: rendu, className: "zone-conflit" }) });
      calque.addLayer(zone);
      limites.extend(zone.getBounds());
      const centre = zone.getBounds().getCenter();
      calque.addLayer(symbole(c, centre.lat, centre.lng, c.nom));
    }
    map.invalidateSize();
    if (!limites.isValid()) return;
    // Marge à gauche sur grand écran : le menu et la liste « Affiché sur la carte » y sont.
    const large = map.getSize().x > 900;
    map.flyToBounds(limites, { maxZoom: 7, paddingTopLeft: large ? [390, 80] : [40, 60], paddingBottomRight: large ? [200, 100] : [40, 100] });
  };
}
