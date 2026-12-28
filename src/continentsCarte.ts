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

/** Place libre dans la fenêtre : le menu de gauche, les boutons du bas et un éventuel panneau ouvert à droite. */
function marges(): { hautGauche: L.PointExpression; basDroite: L.PointExpression } {
  let droite = 40;
  document.querySelectorAll<HTMLElement>(".panel.side-panel.open, #groups-panel.open").forEach((p) => {
    droite = Math.max(droite, Math.min(p.offsetWidth + 30, window.innerWidth * 0.5));
  });
  return { hautGauche: [110, 80], basDroite: [droite, 90] };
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
    const m = marges();
    marquer(id);
    map.flyToBounds(L.latLngBounds([b.sud, b.ouest], [b.nord, b.est]), {
      paddingTopLeft: m.hautGauche,
      paddingBottomRight: m.basDroite,
      maxZoom: 6,
      animate: !mouvementReduit(),
      duration: 1.4,
    });
  }

  // dès que la personne déplace elle-même la carte, la sélection n'a plus de sens
  map.on("dragstart", () => marquer(null));
  // le bouton ↺ ramène aussi à la vue mondiale
  document.getElementById("zoom-reset")?.addEventListener("click", () => marquer("monde"));
  return { aller };
}
