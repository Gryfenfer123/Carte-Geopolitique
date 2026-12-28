// Petites îles faciles à sélectionner (demande de Martin, 2026-12-29) : un clic ou un survol en mer, près d'une petite
// île, agit comme sur l'île elle-même. Rien n'est dessiné ni agrandi. Les événements sont rejoués sur le tracé du pays
// (#land-layer), pour garder à l'identique la fiche, les infobulles, les indicateurs et les modes groupe et liens.

import L from "leaflet";
import { frenchCountryName } from "./countryNames";
import { paysVises, type Ile } from "./zoneIlesModel";
import "./zoneIles.css";

type Proprietes = { iso_a3: string; name: string };
type Trace = SVGPathElement & { __data__?: GeoJSON.Feature<GeoJSON.Geometry, Proprietes> };
type Contour = { pays: string; o: number; e: number; s: number; n: number };

export function initZoneIles(map: L.Map): void {
  const traces = new Map<string, Trace>();
  let contours: Contour[] = [];
  let survole: Trace | null = null;
  let menu: HTMLElement | null = null;

  /** Rectangle géographique de chaque île, calculé une fois les frontières dessinées. */
  function preparer() {
    if (contours.length) return;
    document.querySelectorAll<Trace>("#land-layer path").forEach((t) => {
      const f = t.__data__;
      if (!f) return;
      const pays = f.properties.iso_a3;
      traces.set(pays, t);
      const g = f.geometry;
      const morceaux = g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : [];
      for (const [bord] of morceaux) {
        const lons = bord.map((p) => p[0]);
        const lats = bord.map((p) => p[1]);
        const c = { pays, o: Math.min(...lons), e: Math.max(...lons), s: Math.min(...lats), n: Math.max(...lats) };
        if (c.e - c.o < 180) contours.push(c);
      }
    });
  }

  function vises(ev: L.LeafletMouseEvent): string[] {
    // Seulement en mer : sur une terre, un marqueur ou un bouton, le clic garde son sens habituel.
    const cible = ev.originalEvent.target as Element;
    if (!cible.matches(".leaflet-container, .leaflet-pane, .leaflet-layer, .leaflet-tile-container, .leaflet-tile, svg")) return [];
    preparer();
    const ici = ev.containerPoint;
    const iles: Ile[] = contours.map((c) => {
      const tour = 360 * Math.round((ev.latlng.lng - (c.o + c.e) / 2) / 360); // de l'autre côté de la ligne de changement de date
      const a = map.latLngToContainerPoint([c.n, c.o + tour]);
      const b = map.latLngToContainerPoint([c.s, c.e + tour]);
      return { pays: c.pays, x1: a.x, y1: a.y, x2: b.x, y2: b.y };
    });
    const doigt = window.matchMedia("(pointer: coarse)").matches;
    return paysVises(iles, ici.x, ici.y, doigt ? 30 : 22);
  }

  const rejouer = (t: Trace, type: string, ev: MouseEvent) =>
    t.dispatchEvent(new MouseEvent(type, { clientX: ev.clientX, clientY: ev.clientY }));

  function quitter(ev: MouseEvent) {
    if (!survole) return;
    rejouer(survole, "mouseout", ev);
    survole = null;
    map.getContainer().classList.remove("sur-une-ile");
  }

  function fermerMenu() {
    menu?.remove();
    menu = null;
  }

  function choisir(pays: string[], ev: L.LeafletMouseEvent) {
    menu = document.createElement("div");
    menu.className = "choix-ile";
    menu.setAttribute("role", "menu");
    const titre = document.createElement("span");
    titre.textContent = "Plusieurs pays ici";
    menu.appendChild(titre);
    for (const p of pays.slice(0, 6)) {
      const t = traces.get(p)!;
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("role", "menuitem");
      b.textContent = frenchCountryName(t.__data__!.properties.name);
      b.addEventListener("click", (e) => {
        fermerMenu();
        rejouer(t, "click", e);
      });
      menu.appendChild(b);
    }
    L.DomEvent.disableClickPropagation(menu);
    map.getContainer().appendChild(menu);
    const taille = map.getSize();
    menu.style.left = Math.max(8, Math.min(ev.containerPoint.x + 8, taille.x - menu.offsetWidth - 8)) + "px";
    menu.style.top = Math.max(8, Math.min(ev.containerPoint.y + 8, taille.y - menu.offsetHeight - 8)) + "px";
    menu.querySelector("button")?.focus();
  }

  map.on("click", (ev) => {
    const ouvert = !!menu;
    fermerMenu();
    const pays = vises(ev);
    if (pays.length > 1) {
      quitter(ev.originalEvent);
      choisir(pays, ev);
    } else if (pays.length === 1 && !ouvert) rejouer(traces.get(pays[0])!, "click", ev.originalEvent);
  });
  map.on("mousemove", (ev) => {
    if (menu) return;
    const pays = vises(ev);
    const t = pays.length ? traces.get(pays[0])! : null;
    if (t !== survole) {
      quitter(ev.originalEvent);
      if (!t) return;
      survole = t;
      rejouer(t, "mouseover", ev.originalEvent);
      map.getContainer().classList.add("sur-une-ile");
    }
    if (t) rejouer(t, "mousemove", ev.originalEvent);
  });
  map.on("mouseout", (ev) => quitter(ev.originalEvent));
  map.on("movestart zoomstart", fermerMenu);
  document.addEventListener("keydown", (e) => e.key === "Escape" && fermerMenu());
}
