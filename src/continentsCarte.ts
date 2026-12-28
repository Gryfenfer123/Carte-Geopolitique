// Menu « Continents » : recentre la carte sur un continent (ou revient à la vue mondiale), en douceur.
// Le calcul de la boîte du continent est dans continentsModel.ts ; ici : menu, chargement des frontières, animation.
// Aucun calque n'est touché : les couches déjà affichées le restent.

import * as L from "leaflet";
import { boiteContinent, CONTINENTS, type Boite, type EntiteContinent } from "./continentsModel";

export const VUE_MONDE = { centre: [20, 10] as [number, number], zoom: 3 };

type Options = { map: L.Map };

let entites: Promise<EntiteContinent[]> | null = null;
const charger = (): Promise<EntiteContinent[]> =>
  (entites ??= fetch(import.meta.env.BASE_URL + "data/countries.geojson")
    .then((r) => {
      if (!r.ok) throw new Error("frontières illisibles (HTTP " + r.status + ")");
      return r.json() as Promise<{ features: { geometry: GeoJSON.Geometry; properties: Record<string, string> }[] }>;
    })
    .then((geo) =>
      geo.features.map((f) => ({ continent: f.properties.continent, iso: f.properties.iso_a3, geometry: f.geometry })),
    )
    .catch((e) => {
      entites = null; // permet de réessayer
      throw e;
    }));

const SVG_GLOBE =
  '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.6 2.7 3.9 5.7 3.9 9s-1.3 6.3-3.9 9c-2.6-2.7-3.9-5.7-3.9-9S9.4 5.7 12 3Z"/></svg>';

/** Limites de déplacement de la carte (les mêmes que dans main.ts). */
const LIMITES = L.latLngBounds([-85, -540], [85, 540]);
const JEU = 10; // px laissés entre le continent et le bord de la zone libre
const ZOOM_MIN_ETROIT = 0.5; // petits écrans : seuil sous le minimum habituel (2), pour que le continent tienne en entier

const rect = (sel: string): DOMRect | null => {
  const r = document.querySelector<HTMLElement>(sel)?.getBoundingClientRect();
  return r && r.width > 0 && r.height > 0 ? r : null;
};

/** Marges = ce que les menus cachent réellement, mesuré à l'écran (barre du haut, menu, pastilles, panneau ouvert). */
function marges(carte: HTMLElement): { hautGauche: L.Point; basDroite: L.Point } {
  const c = carte.getBoundingClientRect();
  let gauche = 0;
  let droite = 0;
  let haut = 0;
  let bas = 0;
  for (const sel of ["#shell-top-left", "#shell-top-right"]) {
    const r = rect(sel);
    if (r) haut = Math.max(haut, r.bottom - c.top);
  }
  for (const sel of ["#rail", "#shell-dock"]) {
    const r = rect(sel);
    if (!r) continue;
    if (r.height > r.width) gauche = Math.max(gauche, r.right - c.left); // colonne sur le côté
    else bas = Math.max(bas, c.bottom - r.top); // barre en bas
  }
  document.querySelectorAll<HTMLElement>(".panel.side-panel.open, #groups-panel.open").forEach((p) => {
    droite = Math.max(droite, Math.min(p.offsetWidth + 20, c.width * 0.5));
  });
  return { hautGauche: L.point(gauche + JEU, haut + JEU), basDroite: L.point(droite + JEU, bas + JEU) };
}

function limiter(map: L.Map, oui: boolean) {
  if (Boolean(map.options.maxBounds) !== oui) map.setMaxBounds((oui ? LIMITES : null) as L.LatLngBounds);
}

/** Amène la carte au plus près de la boîte, centrée dans la zone libre. Le zoom est ici fractionnaire. */
function cadrer(map: L.Map, b: Boite, anime: boolean) {
  const bornes = L.latLngBounds([b.sud, b.ouest], [b.nord, b.est]);
  const { hautGauche, basDroite } = marges(map.getContainer());
  const pas = map.options.zoomSnap;
  const minimum = map.getMinZoom();
  map.options.zoomSnap = 0; // le reste du temps la carte garde des niveaux entiers
  map.options.minZoom = ZOOM_MIN_ETROIT;
  const zoom = Math.min(7, map.getBoundsZoom(bornes, false, hautGauche.add(basDroite)));
  map.options.minZoom = Math.min(minimum, zoom);
  // centre calculé dans la projection de la carte (Mercator), décalé pour tenir compte des marges inégales
  const sudOuest = map.project(bornes.getSouthWest(), zoom);
  const milieu = sudOuest
    .add(map.project(bornes.getNorthEast(), zoom))
    .divideBy(2)
    .add(basDroite.subtract(hautGauche).divideBy(2));
  // Antarctique : rien n'existe sous 85° S. On le pose juste au-dessus des menus du bas (au lieu de le centrer sur du vide)
  // et on lève la limite de déplacement, sinon la carte remonterait et le cacherait derrière eux.
  const polaire = b.sud <= -84;
  if (polaire) milieu.y = sudOuest.y + basDroite.y - map.getSize().y / 2;
  limiter(map, !polaire);
  map.flyTo(map.unproject(milieu, zoom), zoom, { animate: anime, duration: 1.4 });
  map.options.zoomSnap = pas;
}

export function initContinents({ map }: Options) {
  const dock = document.getElementById("shell-dock") ?? document.getElementById("stage")!;
  const pilule = document.createElement("button");
  pilule.type = "button";
  pilule.id = "continents-pill";
  pilule.className = "dock-pill";
  pilule.title = "Centrer la carte sur un continent";
  pilule.setAttribute("aria-haspopup", "true");
  pilule.setAttribute("aria-expanded", "false");
  pilule.innerHTML = `${SVG_GLOBE}<span>Continents</span>`;
  // juste après la pastille « Légende »
  const legende = document.getElementById("legend-pill");
  if (legende?.parentElement === dock) legende.after(pilule);
  else dock.appendChild(pilule);

  const menu = document.createElement("div");
  menu.id = "continents-menu";
  menu.setAttribute("role", "menu");
  menu.hidden = true;
  const titre = document.createElement("p");
  titre.className = "continents-titre";
  titre.textContent = "Aller à";
  menu.appendChild(titre);

  const boutons = new Map<string, HTMLButtonElement>();
  const ligne = (id: string, nom: string, classe = "") => {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("role", "menuitem");
    b.className = "continents-item " + classe;
    b.textContent = nom;
    b.addEventListener("click", () => void aller(id));
    boutons.set(id, b);
    menu.appendChild(b);
  };
  ligne("monde", "Vue mondiale", "continents-monde");
  CONTINENTS.forEach((c) => ligne(c.id, c.nom));
  document.getElementById("stage")!.appendChild(menu);

  const marquer = (id: string | null) => {
    boutons.forEach((b, k) => {
      b.classList.toggle("actif", k === id);
      if (k === id) b.setAttribute("aria-current", "true");
      else b.removeAttribute("aria-current");
    });
  };
  const ouvrir = (oui: boolean) => {
    menu.hidden = !oui;
    pilule.classList.toggle("active", oui);
    pilule.setAttribute("aria-expanded", String(oui));
    if (oui) void charger().catch(() => {}); // on commence à télécharger les frontières dès l'ouverture
  };
  pilule.addEventListener("click", () => ouvrir(menu.hidden === true));
  document.addEventListener("click", (e) => {
    if (!menu.hidden && !menu.contains(e.target as Node) && !pilule.contains(e.target as Node)) ouvrir(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !menu.hidden) {
      ouvrir(false);
      pilule.focus();
    }
  });

  const mouvementReduit = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const boites = new Map<string, Boite | null>();

  async function aller(id: string) {
    ouvrir(false);
    if (id === "monde") {
      marquer("monde");
      limiter(map, true);
      map.flyTo(VUE_MONDE.centre, VUE_MONDE.zoom, { animate: !mouvementReduit(), duration: 1.4 });
      return;
    }
    const continent = CONTINENTS.find((c) => c.id === id)!;
    pilule.classList.add("occupe");
    try {
      if (!boites.has(id)) boites.set(id, boiteContinent(await charger(), continent.cle));
    } catch {
      pilule.classList.remove("occupe");
      return;
    }
    pilule.classList.remove("occupe");
    const b = boites.get(id);
    if (!b) return;
    marquer(id);
    cadrer(map, b, !mouvementReduit());
  }

  // dès que la personne déplace elle-même la carte, la sélection n'a plus de sens
  map.on("dragstart", () => marquer(null));
  map.on("dragend", () => limiter(map, true)); // après l'Antarctique, la limite revient dès qu'on déplace la carte
  // le bouton ↺ ramène aussi à la vue mondiale
  document.getElementById("zoom-reset")?.addEventListener("click", () => {
    marquer("monde");
    limiter(map, true);
  });
  // le seuil de zoom abaissé sur petit écran est rétabli dès qu'on rezoome
  map.on("zoomend", () => {
    if (map.getZoom() >= 2 && map.getMinZoom() < 2) map.options.minZoom = 2;
  });
  return { aller };
}
