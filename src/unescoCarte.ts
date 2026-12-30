// Calques UNESCO de la carte : biens du patrimoine mondial (petits points, regroupés selon le zoom, un point par composante)
// et éléments du patrimoine culturel immatériel (une bulle par pays, sans position inventée). Pilotés par unescoEtat.ts.
import L from "leaflet";
import { chargerBiens, chargerElements } from "./unescoDonnees";
import { etatUnesco, surChangementUnesco } from "./unescoEtat";
import { apercuBien, apercuPaysPCI } from "./unescoFiches";
import {
  bullesParPays, COULEUR_CAT, degradeAmas, degradeListes, NOM_CAT, pointsDesBiens, rayonAmas, rayonBien, rayonBulle, regrouper, ZOOM_SANS_AMAS,
} from "./unescoModel";
import type { Bien, ElementPCI, Marque, ModeBiens, PointBien } from "./unescoModel";

export type OptionsUnescoCarte = {
  survol: (event: MouseEvent, texte: string) => void;
  finSurvol: () => void;
  /** Position d'un pays (code ISO à 3 lettres) pour sa bulle ; null si inconnue. */
  pointPays: (iso3: string) => [number, number] | null;
};

export function brancherUnescoCarte(map: L.Map, o: OptionsUnescoCarte): void {
  const pane = map.createPane("unesco");
  pane.style.zIndex = "455";
  const rendu = L.svg({ pane: "unesco", padding: 0.3 });
  const calque = L.layerGroup().addTo(map);
  let biens: Bien[] = [];
  let elements: ElementPCI[] = [];
  const memoPoints = new Map<ModeBiens, PointBien[]>();
  const memoMarques = new Map<string, Marque[]>();

  const marquesBiens = (mode: ModeBiens, zoom: number): Marque[] => {
    const cle = mode + zoom;
    let m = memoMarques.get(cle);
    if (!m) {
      let pts = memoPoints.get(mode);
      if (!pts) memoPoints.set(mode, (pts = pointsDesBiens(biens, mode)));
      memoMarques.set(cle, (m = regrouper(pts, zoom)));
    }
    return m;
  };

  function dessinerBiens(mode: ModeBiens, vue: L.LatLngBounds, zoom: number): void {
    if (!biens.length) return; // pas encore chargés : rien à mémoriser
    for (const m of marquesBiens(mode, zoom)) {
      if (m.type === "point") {
        const p = m.point;
        if (!vue.contains([p.lat, p.lon])) continue;
        const c = L.circleMarker([p.lat, p.lon], {
          renderer: rendu, radius: rayonBien(zoom) * 1.15, weight: p.bien.d ? 2 : 1,
          color: p.bien.d ? "#d6342b" : "#ffffff", fillColor: COULEUR_CAT[p.bien.c], fillOpacity: 0.95, className: "unesco-bien",
        });
        const nom = p.composante ? `${p.bien.n} — ${p.composante}` : p.bien.n;
        c.on("mouseover mousemove", (e) => o.survol((e as L.LeafletMouseEvent).originalEvent, `${nom} (${NOM_CAT[p.bien.c].toLowerCase()})`));
        c.on("mouseout", o.finSurvol);
        c.on("click", (e) => {
          L.DomEvent.stopPropagation(e.originalEvent);
          o.finSurvol();
          apercuBien(p.bien.i, p.composante);
        });
        calque.addLayer(c);
      } else {
        const a = m.amas;
        if (!vue.contains([a.lat, a.lon])) continue;
        const r = rayonAmas(a.sites);
        const icone = L.divIcon({
          className: "unesco-amas-wrap",
          html: `<span class="unesco-amas" style="background:${degradeAmas(a.parCat)};width:${2 * r}px;height:${2 * r}px"><b>${a.sites}</b></span>`,
          iconSize: [2 * r, 2 * r],
        });
        const mk = L.marker([a.lat, a.lon], { icon: icone, pane: "unesco", keyboard: false });
        mk.on("mouseover mousemove", (e) => o.survol((e as L.LeafletMouseEvent).originalEvent, `${a.sites} biens du patrimoine mondial : cliquer pour zoomer`));
        mk.on("mouseout", o.finSurvol);
        mk.on("click", (e) => {
          L.DomEvent.stopPropagation(e.originalEvent);
          o.finSurvol();
          const bornes = L.latLngBounds(a.points.map((p) => [p.lat, p.lon] as [number, number]));
          const apres = Math.min(ZOOM_SANS_AMAS, zoom + 2);
          if (bornes.getNorthEast().equals(bornes.getSouthWest(), 0.0005)) map.setView(bornes.getCenter(), apres);
          else map.fitBounds(bornes.pad(0.25), { maxZoom: Math.max(apres, zoom + 1) });
        });
        calque.addLayer(mk);
      }
    }
  }

  function dessinerPCI(mode: "toutes" | "RL" | "USL" | "Art18", vue: L.LatLngBounds): void {
    for (const b of bullesParPays(elements, mode)) {
      const pos = o.pointPays(b.iso);
      if (!pos || !vue.contains([pos[1], pos[0]])) continue;
      const r = rayonBulle(b.total);
      const icone = L.divIcon({
        className: "unesco-amas-wrap",
        html: `<span class="unesco-amas unesco-bulle" style="background:${degradeListes(b.parListe)};width:${2 * r}px;height:${2 * r}px"><b>${b.total}</b></span>`,
        iconSize: [2 * r, 2 * r],
      });
      const mk = L.marker([pos[1], pos[0]], { icon: icone, pane: "unesco", keyboard: false });
      mk.on("mouseover mousemove", (e) => o.survol((e as L.LeafletMouseEvent).originalEvent, `${b.total} élément${b.total > 1 ? "s" : ""} du patrimoine immatériel`));
      mk.on("mouseout", o.finSurvol);
      mk.on("click", (e) => {
        L.DomEvent.stopPropagation(e.originalEvent);
        o.finSurvol();
        apercuPaysPCI(b);
      });
      calque.addLayer(mk);
    }
  }

  function dessiner(): void {
    calque.clearLayers();
    const e = etatUnesco();
    const vue = map.getBounds().pad(0.3);
    if (e.biens) dessinerBiens(e.biens, vue, map.getZoom());
    if (e.pci) dessinerPCI(e.pci, vue);
  }

  surChangementUnesco((e) => {
    // Les données se chargent à la première demande ; on redessine dès qu'elles sont là.
    const attente: Promise<unknown>[] = [];
    if (e.biens && !biens.length) attente.push(chargerBiens().then((b) => ((biens = b), memoPoints.clear(), memoMarques.clear())));
    if (e.pci && !elements.length) attente.push(chargerElements().then((x) => (elements = x)));
    dessiner();
    if (attente.length) Promise.all(attente).then(dessiner).catch((err) => console.error("Calque UNESCO non chargé :", err));
  });
  map.on("moveend", dessiner);
}
