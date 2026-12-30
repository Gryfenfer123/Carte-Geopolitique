// Couche « Ressources naturelles » (demande de Martin, 2026-12-28) : case de la légende, encadré de choix à droite
// (17 ressources, « Tout afficher » / « Tout masquer »), pictogrammes sur la carte, regroupement quand on dézoome,
// aperçu puis fiche. Données : public/data/raw/RESSOURCES.json (scripts/ressources/generer.py), chargées à la première activation.
import L from "leaflet";
import "./design/ressources.css";
import { montrerApercu } from "./apercu";
import type { CarteFiches } from "./ficheElement";
import type { ContenuFiche, ElementCarte } from "./ficheElementModel";
import { COULEUR_RESSOURCE, svgRessource } from "./ressourcesIcones";
import { GROUPES, PAR_DEFAUT, RESSOURCES, ZONES_FINES, ZONES_GROSSES, ZOOM_ISOLES, ZOOM_GROSSES_ZONES, ZOOM_MAX_ZONES, ZOOM_SANS_REGROUPEMENT, construireZones, decrireZone, nomRessource, regrouper } from "./ressourcesModel";
import type { RessourceId, Site, Zone } from "./ressourcesModel";

export type OptionsRessources = {
  survol: (event: MouseEvent, texte: string) => void;
  finSurvol: () => void;
  volVers: (lonlat: [number, number], zoom: number) => void;
};

const CONSULTE = "2026-12-29";
const SOURCES = [
  { titre: "USGS, Global Distribution of Selected Mines, Deposits, and Districts of Critical Minerals (Labay et al., 2017, domaine public) : nom, coordonnées approximatives, pays, type de gisement", url: "https://www.usgs.gov/data/global-distribution-selected-mines-deposits-and-districts-critical-minerals", consulte: CONSULTE },
  { titre: "USGS, Professional Paper 1802 : Critical mineral resources of the United States (rapport qui accompagne la base)", url: "https://doi.org/10.3133/pp1802", consulte: CONSULTE },
  { titre: "Global Energy Monitor, Global Coal Mine Tracker, August 2026 release (CC BY 4.0)", url: "https://globalenergymonitor.org/projects/global-coal-mine-tracker/", consulte: CONSULTE },
  { titre: "Global Energy Monitor, Global Iron Ore Mines Tracker, September 2026 (V1) release (CC BY 4.0)", url: "https://globalenergymonitor.org/projects/global-iron-ore-mines-tracker", consulte: CONSULTE },
  { titre: "Global Energy Monitor, Global Oil and Gas Extraction Tracker, March 2026 release (CC BY 4.0)", url: "https://globalenergymonitor.org/projects/global-oil-gas-extraction-tracker/", consulte: CONSULTE },
];
const SOURCES_PAR_BASE: Record<string, number[]> = { usgs2017: [0, 1], "gem-charbon": [2], "gem-fer": [3], "gem-goget": [4] };
const ORIGINE: Record<string, string> = { usgs2017: "USGS, état 2017", "gem-charbon": "Global Energy Monitor, août 2026", "gem-fer": "Global Energy Monitor, septembre 2026", "gem-goget": "Global Energy Monitor, mars 2026" };

const sites = new Map<RessourceId, Site[]>();
const enCours = new Map<RessourceId, Promise<Site[]>>();
let compte: Record<string, number> = {};
const base = (): string => import.meta.env.BASE_URL + "data/raw/ressources/";
function charger(id: RessourceId): Promise<Site[]> {
  const deja = sites.get(id);
  if (deja) return Promise.resolve(deja);
  let p = enCours.get(id);
  if (!p) {
    p = fetch(base() + id + ".json").then(async (r) => {
      if (!r.ok) throw new Error("HTTP " + r.status);
      const l = (await r.json()) as Site[];
      sites.set(id, l);
      return l;
    });
    p.catch(() => enCours.delete(id));
    enCours.set(id, p);
  }
  return p;
}
const zonesCache = new Map<string, { zones: Zone[]; isoles: Site[] }>();
const zonesDe = (id: RessourceId, grosses: boolean): { zones: Zone[]; isoles: Site[] } => {
  const cle = id + (grosses ? ":g" : ":f");
  let z = zonesCache.get(cle);
  if (!z) zonesCache.set(cle, (z = construireZones(sites.get(id) ?? [], grosses ? ZONES_GROSSES : ZONES_FINES)));
  return z;
};
const idDepuisCle = (k: string): RessourceId => k.slice(0, k.indexOf("-")) as RessourceId;

let options: OptionsRessources | null = null;
const surtitre = (s: Site): string => `${nomRessource(s.r)} · ${s.type.split(",")[0] || "gisement, mine ou district"}`;
const coords = (s: Site): string => `${Math.abs(s.ll[0]).toFixed(2)}° ${s.ll[0] >= 0 ? "N" : "S"}, ${Math.abs(s.ll[1]).toFixed(2)}° ${s.ll[1] >= 0 ? "E" : "O"}`;
const autres = (s: Site): string => s.autres.map(nomRessource).join(", ");

const element = (s: Site): ElementCarte => ({
  categorie: "ressource",
  slug: s.k,
  nom: s.n,
  surtitre: surtitre(s),
  donnees: [],
  lon: s.ll[1],
  lat: s.ll[0],
  zoom: 8,
});

function contenu(s: Site): ContenuFiche {
  const champs: ContenuFiche["champs"] = {};
  const ajoute = (cle: string, texte: string) => void (texte && (champs[cle] = { texte, s: [0, 1] }));
  ajoute("nom", s.n);
  ajoute("ressource", [nomRessource(s.r), ...s.autres.map(nomRessource)].join(", "));
  ajoute("pays", s.pays);
  ajoute("region", s.reg);
  const usgs = s.src === "usgs2017";
  ajoute("localisation", `${coords(s)} (position ${usgs ? "approximative donnée par l'USGS" : s.prec ?? "non précisée"})`);
  ajoute("type", s.type ? (usgs ? `${s.type} (intitulé de l'USGS, en anglais)` : s.type) : "");
  ajoute("etat", s.st ?? "Non précisé : la base de l'USGS recense des mines, gisements et districts (état 2017) sans indiquer s'ils sont en activité.");
  ajoute("exploitants", s.ex ?? "");
  ajoute("donnees", (s.don ?? []).join(" ; "));
  const refs = SOURCES_PAR_BASE[s.src] ?? [];
  for (const c of Object.values(champs)) c.s = refs;
  return {
    avertissement: usgs
      ? "Données de l'USGS arrêtées en 2017 : un site peut avoir fermé ou changé depuis. Aucune donnée de production ou de réserves n'est affichée tant qu'elle n'est pas sourcée."
      : "Données de Global Energy Monitor (licence CC BY 4.0). Les chiffres de production et de réserves sont ceux de la source, avec leur année quand elle la donne ; ils ne sont pas vérifiés par nos soins.",
    sources: refs.map((i) => SOURCES[i]!),
    champs,
  };
}

export const carteRessources: CarteFiches = {
  trouver: (_c, slug) => {
    const s = sites.get(idDepuisCle(slug))?.find((x) => x.k === slug);
    return s ? element(s) : null;
  },
  lister: () => [],
  voir: (e) => {
    const box = document.getElementById("toggle-ressources") as HTMLInputElement | null;
    afficherRessource(idDepuisCle(e.slug));
    if (box && !box.checked) {
      box.checked = true;
      box.dispatchEvent(new Event("change"));
    }
    options!.volVers([e.lon ?? 0, e.lat ?? 0], 8);
  },
  contenu: async (_c, slug) => {
    const s = (await charger(idDepuisCle(slug))).find((x) => x.k === slug);
    return s ? contenu(s) : undefined;
  },
};

const choisies = new Set<RessourceId>(PAR_DEFAUT);
let redessiner: () => void = () => {};
let actualiserPanneau: () => void = () => {};
function afficherRessource(id: RessourceId): void {
  choisies.add(id);
  actualiserPanneau();
  void charger(id).then(() => redessiner());
}

function apercuSite(s: Site): void {
  const lignes: [string, string][] = [["Ressource", nomRessource(s.r)], ["Pays", s.pays || "non précisé"]];
  if (s.reg) lignes.push(["Région", s.reg]);
  if (s.st) lignes.push(["État", s.st]);
  if (s.ex) lignes.push(["Exploitant", s.ex.length > 90 ? s.ex.slice(0, 88) + "…" : s.ex]);
  if (s.don?.[0]) lignes.push(["Donnée", s.don[0]]);
  if (s.autres.length) lignes.push(["Aussi", autres(s)]);
  if (s.type) lignes.push(["Type de gisement", s.type]);
  lignes.push(["Position", `${coords(s)} (${s.prec ?? "approximative"})`]);
  montrerApercu({
    categorie: "ressource",
    slug: s.k,
    nom: s.n,
    type: surtitre(s),
    lignes,
    note: `Source : ${ORIGINE[s.src] ?? s.src}.${s.st ? "" : " L'état d'exploitation n'est pas précisé."}`,
    carte: carteRessources,
  });
}

function apercuGroupe(membres: Site[]): void {
  montrerApercu({
    categorie: "ressource",
    slug: "groupe",
    nom: `${membres.length} sites au même endroit`,
    type: "Ressources naturelles",
    sansFiche: true,
    carte: carteRessources,
    liste: membres.map((s) => ({ libelle: s.n, sous: `${nomRessource(s.r)} · ${s.pays}`, ouvrir: () => apercuSite(s) })),
  });
}

export function brancherRessourcesCarte(map: L.Map, hote: Element, o: OptionsRessources): void {
  options = o;
  const pane = map.createPane("ressources");
  pane.style.zIndex = "630";
  map.createPane("ressourcesZones").style.zIndex = "615";
  const calque = L.layerGroup().addTo(map);
  const caseLegende = document.getElementById("toggle-ressources") as HTMLInputElement;

  const panneau = document.createElement("aside");
  panneau.className = "res-panneau";
  panneau.hidden = true;
  panneau.setAttribute("aria-label", "Choix des ressources naturelles");
  hote.append(panneau);

  function dessinerPanneau(): void {
    panneau.replaceChildren();
    const h = document.createElement("h3");
    h.textContent = "Ressources naturelles";
    const actions = document.createElement("div");
    actions.className = "res-actions";
    for (const [texte, tout] of [["Tout afficher", true], ["Tout masquer", false]] as const) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = texte;
      b.addEventListener("click", () => {
        if (tout) RESSOURCES.forEach((r) => choisies.add(r.id));
        else choisies.clear();
        dessinerPanneau();
        chargerChoisies();
      });
      actions.append(b);
    }
    panneau.append(h, actions);
    for (const [g, titreGroupe] of GROUPES) {
      const t = document.createElement("h4");
      t.textContent = titreGroupe;
      const ul = document.createElement("ul");
      for (const r of RESSOURCES.filter((x) => x.groupe === g)) {
        const li = document.createElement("li");
        const lab = document.createElement("label");
        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.checked = choisies.has(r.id);
        cb.addEventListener("change", () => {
          if (cb.checked) choisies.add(r.id);
          else choisies.delete(r.id);
          chargerChoisies();
        });
        const ico = document.createElement("span");
        ico.className = "res-ico";
        ico.innerHTML = svgRessource(r.id, 22);
        const nom = document.createElement("span");
        nom.className = "res-nom";
        nom.textContent = r.nom;
        const nb = document.createElement("span");
        nb.className = "res-nb";
        const c = compte[r.id];
        nb.textContent = Object.keys(compte).length ? (c ? String(c) : "bientôt") : "";
        lab.append(cb, ico, nom, nb);
        li.append(lab);
        ul.append(li);
      }
      panneau.append(t, ul);
    }
    const note = document.createElement("p");
    note.className = "res-note";
    note.textContent =
      "Sources : Global Energy Monitor (2026) pour charbon, pétrole, gaz et fer ; USGS (2017) pour cobalt, graphite, lithium et manganèse. Symbole pâle = site pas (ou plus) en activité. Zone colorée = regroupement calculé automatiquement quand il y a beaucoup de sites (pas un bassin officiel) : clique pour zoomer. « Bientôt » : source en cours de recherche, aucun point n'est inventé. Pictogrammes : MDI (Apache 2.0), OpenMoji (CC BY-SA 4.0), Fluent Emoji (MIT), Streamline (CC BY 4.0, recoloré) ; les autres dessinés pour ce projet.";
    panneau.append(note);
  }

  function dessiner(): void {
    calque.clearLayers();
    if (!caseLegende.checked) return;
    const zoom = map.getZoom();
    const zone = map.getBounds().pad(0.3);
    const enZones = zoom <= ZOOM_MAX_ZONES;
    let candidats: Site[] = [];
    for (const [id, l] of sites) {
      if (!choisies.has(id)) continue;
      if (!enZones) {
        candidats = candidats.concat(l);
        continue;
      }
      const { zones, isoles } = zonesDe(id, zoom < ZOOM_GROSSES_ZONES);
      // Vue d'ensemble : seules les zones sont montrées (les sites isolés apparaissent en zoomant) pour que la carte reste lisible.
      if (zoom >= ZOOM_ISOLES) candidats = candidats.concat(isoles);
      for (const z of zones) {
        const [s0, w0, n0, e0] = z.cadre;
        if (!zone.intersects(L.latLngBounds([s0, w0], [n0, e0]))) continue;
        const poly = L.polygon(z.contour, { pane: "ressourcesZones", color: "#ffffff", weight: 1.5, opacity: 0.85, dashArray: "5 4", fillColor: COULEUR_RESSOURCE[id], fillOpacity: 0.38, interactive: false });
        calque.addLayer(poly);
        const texte = `Zone : ${decrireZone(z, nomRessource(id))} (regroupement calculé, pas un bassin officiel)`;
        const badge = L.marker(z.centre, {
          pane: "ressources",
          icon: L.divIcon({ className: "res-zone", html: `<span class="res-zone-ico">${svgRessource(id, 28)}</span><span class="res-zone-n">${z.membres.length}</span>`, iconSize: [44, 30], iconAnchor: [22, 15] }),
        });
        badge.on("mouseover mousemove", (e) => o.survol((e as L.LeafletMouseEvent).originalEvent, texte));
        badge.on("mouseout", o.finSurvol);
        badge.on("click", (e) => {
          L.DomEvent.stopPropagation((e as L.LeafletMouseEvent).originalEvent);
          o.finSurvol();
          map.fitBounds(L.latLngBounds([s0, w0], [n0, e0]), { maxZoom: 7, padding: [40, 40] });
        });
        calque.addLayer(badge);
        badge.getElement()?.setAttribute("aria-label", texte);
      }
    }
    const visibles = candidats.filter((s) => zone.contains(s.ll));
    const pts = visibles.map((s) => {
      const p = map.project(s.ll, zoom);
      return { x: p.x, y: p.y, v: s };
    });
    for (const g of regrouper(pts, zoom >= ZOOM_SANS_REGROUPEMENT ? 20 : 46)) {
      const centre = map.unproject([g.x, g.y], zoom);
      if (g.membres.length === 1) {
        const s = g.membres[0]!;
        const icone = L.divIcon({ html: svgRessource(s.r, 24), iconSize: [24, 24], className: s.act === false ? "res-marque res-inactif" : "res-marque" });
        const mk = L.marker(centre, { icon: icone, pane: "ressources" });
        const texte = `${s.n} — ${nomRessource(s.r)} (${s.pays})`;
        mk.on("mouseover mousemove", (e) => o.survol((e as L.LeafletMouseEvent).originalEvent, texte));
        mk.on("mouseout", o.finSurvol);
        mk.on("click", (e) => {
          L.DomEvent.stopPropagation((e as L.LeafletMouseEvent).originalEvent);
          o.finSurvol();
          apercuSite(s);
        });
        calque.addLayer(mk);
        mk.getElement()?.setAttribute("aria-label", texte);
      } else {
        const ids = [...new Set(g.membres.map((s) => s.r))];
        const fond = ids.length === 1 ? COULEUR_RESSOURCE[ids[0]!] : "#4a4a55";
        const icone = L.divIcon({
          className: "res-groupe",
          html: `<span style="background:${fond}">${g.membres.length}</span>`,
          iconSize: [30, 30],
        });
        const mk = L.marker(centre, { icon: icone, pane: "ressources" });
        const texte = `${g.membres.length} sites : ${ids.map(nomRessource).join(", ")}`;
        mk.on("mouseover mousemove", (e) => o.survol((e as L.LeafletMouseEvent).originalEvent, texte));
        mk.on("mouseout", o.finSurvol);
        mk.on("click", (e) => {
          L.DomEvent.stopPropagation((e as L.LeafletMouseEvent).originalEvent);
          o.finSurvol();
          if (zoom < ZOOM_SANS_REGROUPEMENT) o.volVers([centre.lng, centre.lat], Math.min(zoom + 2, ZOOM_SANS_REGROUPEMENT));
          else apercuGroupe(g.membres);
        });
        calque.addLayer(mk);
        mk.getElement()?.setAttribute("aria-label", texte);
      }
    }
  }
  function chargerChoisies(): void {
    dessiner();
    for (const id of choisies) {
      if (!sites.has(id)) void charger(id).then(() => (dessinerPanneau(), dessiner())).catch((err) => console.error("Ressource non chargée :", id, err));
    }
  }
  redessiner = dessiner;
  actualiserPanneau = dessinerPanneau;

  caseLegende.addEventListener("change", () => {
    panneau.hidden = !caseLegende.checked;
    if (!caseLegende.checked) {
      calque.clearLayers();
      return;
    }
    dessinerPanneau();
    if (!Object.keys(compte).length) {
      fetch(base() + "index.json")
        .then((r) => r.json())
        .then((c: Record<string, number>) => ((compte = c), dessinerPanneau()))
        .catch((err) => console.error("Index des ressources non chargé :", err));
    }
    chargerChoisies();
  });
  map.on("zoomend moveend", dessiner);
}
