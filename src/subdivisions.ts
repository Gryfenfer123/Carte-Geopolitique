// Subdivisions administratives d'un pays (demande de Martin, 2026-12-29) : affichées par le bouton de la fiche du pays
// (subdivisionsFiche.ts), survol = nom officiel, clic = encadré d'aperçu. Données : public/data/raw/subdivisions/
// (construites par scripts/subdivisions/, sources dans docs/sources/carte.md). Affichage propre à chaque visiteur.
import L from "leaflet";
import "./subdivisions.css";
import { montrerApercu } from "./apercu";
import type { CarteFiches } from "./ficheElement";
import { lignesDe, PRECISIONS, type Proprietes } from "./subdivisionsModel";

type Trait = GeoJSON.Feature<GeoJSON.Geometry, Proprietes>;
export type OptionsSubdivisions = {
  survol: (event: MouseEvent, nom: string) => void;
  finSurvol: () => void;
  occupe: () => boolean;
};
export type Montre = { iso3: string; fichier: string; pays: string };

const AU_REPOS: L.PathOptions = { color: "#e9c46a", weight: 1, opacity: 0.9, fillColor: "#e9c46a", fillOpacity: 0.03 };
const AU_SURVOL: L.PathOptions = { weight: 2.2, fillOpacity: 0.25 };
// Pas de fiche complète pour une subdivision (pour l'instant) : l'encadré est « sansFiche », rien n'est appelé ici.
const SANS_FICHE: CarteFiches = { trouver: () => null, lister: () => [], voir: () => {}, contenu: async () => undefined };

let montre: Montre | null = null;
const abonnes = new Set<() => void>();
let appliquer: () => void = () => {};
export const subdivisionsMontrees = (): Montre | null => montre;
export const surChangementSubdivisions = (f: () => void): void => void abonnes.add(f);
export function afficherSubdivisions(m: Montre | null): void {
  if (m?.fichier === montre?.fichier) return;
  montre = m;
  for (const f of abonnes) f();
  appliquer();
}

const cache = new Map<string, Promise<Trait[]>>();
function charger(fichier: string): Promise<Trait[]> {
  let p = cache.get(fichier);
  if (!p) {
    p = fetch(`${import.meta.env.BASE_URL}data/raw/subdivisions/${fichier}.json`).then(async (r) => {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return ((await r.json()) as { features: Trait[] }).features;
    });
    p.catch(() => cache.delete(fichier)); // permet de réessayer
    cache.set(fichier, p);
  }
  return p;
}

export function brancherSubdivisions(map: L.Map, o: OptionsSubdivisions): void {
  map.createPane("subdivisions").style.zIndex = "415"; // au-dessus des pays (400), sous les outre-mers (420)
  const rendu = L.svg({ pane: "subdivisions", padding: 0.3 });
  const calque = L.layerGroup();
  let vueAvant: { centre: L.LatLng; zoom: number } | null = null;

  // Cadre le pays si on le voit de trop loin, sans se laisser entraîner par ses territoires lointains.
  function cadrer(couches: L.GeoJSON[]): void {
    const centres = couches.map((c) => c.getBounds().getCenter());
    const mediane = centres.map((c) => c.lng).sort((a, b) => a - b)[Math.floor(centres.length / 2)];
    const proches = couches.filter((_c, i) => Math.abs(centres[i].lng - mediane) < 45 && centres[i].lat > -25 + (montre?.iso3 === "FRA" ? 60 : -65));
    const bornes = L.latLngBounds([]);
    for (const c of proches.length ? proches : couches) bornes.extend(c.getBounds());
    // La fiche du pays couvre la droite de l'écran : on cadre dans la place qui reste.
    const fiche = document.querySelector<HTMLElement>("#fiche-panel.open");
    const droite = fiche && window.innerWidth > 800 ? fiche.offsetWidth : 0;
    const zoom = map.getBoundsZoom(bornes, false, L.point(droite + 60, 60));
    const taille = map.getSize();
    const visible = L.latLngBounds(map.containerPointToLatLng([0, taille.y]), map.containerPointToLatLng([taille.x - droite, 0]));
    if (map.getZoom() >= zoom - 1 && visible.contains(bornes)) return; // déjà bien cadré : on ne bouge pas
    vueAvant = { centre: map.getCenter(), zoom: map.getZoom() };
    map.fitBounds(bornes, { paddingTopLeft: [30, 30], paddingBottomRight: [droite + 30, 30] });
  }

  // La fiche du pays se ferme dès qu'on clique une subdivision : ce bouton permet toujours de masquer les tracés.
  const masquer = document.createElement("button");
  masquer.type = "button";
  masquer.className = "sub-masquer";
  masquer.addEventListener("click", () => afficherSubdivisions(null));
  document.querySelector(".map-wrap")!.append(masquer);
  masquer.hidden = true;

  appliquer = () => {
    o.finSurvol();
    masquer.hidden = !montre;
    masquer.textContent = `Masquer les subdivisions · ${montre?.pays ?? ""} ×`;
    calque.clearLayers();
    if (!montre) {
      calque.remove();
      if (vueAvant) map.setView(vueAvant.centre, vueAvant.zoom);
      vueAvant = null;
      return;
    }
    const m = montre;
    charger(m.fichier)
      .then((traits) => {
        if (montre !== m) return; // la demande a changé pendant le chargement
        const couches = traits.map((t) => {
          const couche = L.geoJSON(t, { style: () => ({ ...AU_REPOS, renderer: rendu, pane: "subdivisions" }) });
          const p = t.properties;
          couche.on("mouseover mousemove", (e) => {
            couche.setStyle(AU_SURVOL);
            o.survol((e as L.LeafletMouseEvent).originalEvent, p.nom);
          });
          couche.on("mouseout", () => {
            couche.setStyle(AU_REPOS);
            o.finSurvol();
          });
          couche.on("click", (e) => {
            if (o.occupe()) return;
            L.DomEvent.stopPropagation((e as L.LeafletMouseEvent).originalEvent);
            o.finSurvol();
            montrerApercu({
              categorie: "territoire",
              slug: p.id,
              nom: p.nom,
              type: p.statut,
              lignes: [...lignesDe(p, m.pays), ...(PRECISIONS[m.iso3] ? [["À savoir", PRECISIONS[m.iso3]] as [string, string]] : [])],
              sansFiche: true,
              carte: SANS_FICHE,
            });
          });
          calque.addLayer(couche);
          return couche;
        });
        calque.addTo(map);
        cadrer(couches);
      })
      .catch((e) => console.error("Subdivisions : chargement impossible", e));
  };
}
