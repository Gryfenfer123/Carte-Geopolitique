// Couche « Ressources naturelles » (demande de Martin, 2026-12-28) : case de la légende, encadré de choix à droite
// (17 ressources, « Tout afficher » / « Tout masquer »), pictogrammes sur la carte, regroupement quand on dézoome,
// aperçu puis fiche. Données : public/data/raw/RESSOURCES.json (scripts/ressources/generer.py), chargées à la première activation.
import L from "leaflet";
import "./design/ressources.css";
import { montrerApercu } from "./apercu";
import type { CarteFiches } from "./ficheElement";
import type { ContenuFiche, ElementCarte } from "./ficheElementModel";
import { COULEUR_RESSOURCE, svgRessource } from "./ressourcesIcones";
import { GROUPES, PAR_DEFAUT, RESSOURCES, ZOOM_SANS_REGROUPEMENT, nomRessource, regrouper } from "./ressourcesModel";
import type { RessourceId, Site } from "./ressourcesModel";

export type OptionsRessources = {
  survol: (event: MouseEvent, texte: string) => void;
  finSurvol: () => void;
  volVers: (lonlat: [number, number], zoom: number) => void;
};

const CONSULTE = "2026-12-29";
const SOURCES_USGS = [
  { titre: "USGS, Global Distribution of Selected Mines, Deposits, and Districts of Critical Minerals (Labay et al., 2017, domaine public) : nom, coordonnées approximatives, pays, type de gisement", url: "https://www.usgs.gov/data/global-distribution-selected-mines-deposits-and-districts-critical-minerals", consulte: CONSULTE },
  { titre: "USGS, Professional Paper 1802 : Critical mineral resources of the United States (rapport qui accompagne la base)", url: "https://doi.org/10.3133/pp1802", consulte: CONSULTE },
];

let sites: Site[] = [];
let chargement: Promise<Site[]> | null = null;
function charger(): Promise<Site[]> {
  chargement ??= fetch(import.meta.env.BASE_URL + "data/raw/RESSOURCES.json").then(async (r) => {
    if (!r.ok) throw new Error("HTTP " + r.status);
    return (sites = (await r.json()) as Site[]);
  });
  chargement.catch(() => (chargement = null));
  return chargement;
}

let options: OptionsRessources | null = null;
const surtitre = (s: Site): string => `${nomRessource(s.r)} · gisement, mine ou district`;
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
  ajoute("localisation", `${coords(s)} (position approximative donnée par l'USGS)`);
  ajoute("type", s.type ? `${s.type} (intitulé de l'USGS, en anglais)` : "");
  ajoute("etat", "Non précisé : la base de l'USGS recense des mines, gisements et districts (état 2017) sans indiquer s'ils sont en activité.");
  return { avertissement: "Données de l'USGS arrêtées en 2017 : un site peut avoir fermé ou changé depuis. Aucune donnée de production ou de réserves n'est affichée tant qu'elle n'est pas sourcée.", sources: SOURCES_USGS, champs };
}

export const carteRessources: CarteFiches = {
  trouver: (_c, slug) => {
    const s = sites.find((x) => x.k === slug);
    return s ? element(s) : null;
  },
  lister: () => [],
  voir: (e) => {
    const box = document.getElementById("toggle-ressources") as HTMLInputElement | null;
    const s = sites.find((x) => x.k === e.slug);
    if (s) afficherRessource(s.r);
    if (box && !box.checked) {
      box.checked = true;
      box.dispatchEvent(new Event("change"));
    }
    options!.volVers([e.lon ?? 0, e.lat ?? 0], 8);
  },
  contenu: async (_c, slug) => {
    await charger();
    const s = sites.find((x) => x.k === slug);
    return s ? contenu(s) : undefined;
  },
};

const choisies = new Set<RessourceId>(PAR_DEFAUT);
let redessiner: () => void = () => {};
let actualiserPanneau: () => void = () => {};
function afficherRessource(id: RessourceId): void {
  choisies.add(id);
  actualiserPanneau();
  redessiner();
}

function apercuSite(s: Site): void {
  const lignes: [string, string][] = [["Ressource", nomRessource(s.r)], ["Pays", s.pays || "non précisé"]];
  if (s.reg) lignes.push(["Région", s.reg]);
  if (s.autres.length) lignes.push(["Aussi", autres(s)]);
  if (s.type) lignes.push(["Type de gisement", s.type]);
  lignes.push(["Position", coords(s) + " (approximative)"]);
  montrerApercu({
    categorie: "ressource",
    slug: s.k,
    nom: s.n,
    type: surtitre(s),
    lignes,
    note: "Source : USGS, état 2017. L'état d'exploitation n'est pas précisé.",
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
  const calque = L.layerGroup().addTo(map);
  const caseLegende = document.getElementById("toggle-ressources") as HTMLInputElement;

  const panneau = document.createElement("aside");
  panneau.className = "res-panneau";
  panneau.hidden = true;
  panneau.setAttribute("aria-label", "Choix des ressources naturelles");
  hote.append(panneau);

  const nombres = (): Map<RessourceId, number> => {
    const m = new Map<RessourceId, number>();
    for (const s of sites) m.set(s.r, (m.get(s.r) ?? 0) + 1);
    return m;
  };

  function dessinerPanneau(): void {
    const n = nombres();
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
        dessiner();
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
          dessiner();
        });
        const ico = document.createElement("span");
        ico.className = "res-ico";
        ico.innerHTML = svgRessource(r.id, 22);
        const nom = document.createElement("span");
        nom.className = "res-nom";
        nom.textContent = r.nom;
        const nb = document.createElement("span");
        nb.className = "res-nb";
        const c = n.get(r.id);
        nb.textContent = sites.length ? (c ? String(c) : "bientôt") : "";
        lab.append(cb, ico, nom, nb);
        li.append(lab);
        ul.append(li);
      }
      panneau.append(t, ul);
    }
    const note = document.createElement("p");
    note.className = "res-note";
    note.textContent = "Sources : USGS (état 2017) pour cobalt, graphite, lithium et manganèse. « Bientôt » : source en cours de recherche, aucun point n'est inventé.";
    panneau.append(note);
  }

  function dessiner(): void {
    calque.clearLayers();
    if (!caseLegende.checked || !sites.length) return;
    const zoom = map.getZoom();
    const visibles = sites.filter((s) => choisies.has(s.r));
    const pts = visibles.map((s) => {
      const p = map.project(s.ll, zoom);
      return { x: p.x, y: p.y, v: s };
    });
    for (const g of regrouper(pts, zoom >= ZOOM_SANS_REGROUPEMENT ? 20 : 46)) {
      const centre = map.unproject([g.x, g.y], zoom);
      if (g.membres.length === 1) {
        const s = g.membres[0]!;
        const icone = L.divIcon({ className: "res-marque", html: svgRessource(s.r, 22), iconSize: [22, 22] });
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
  redessiner = dessiner;
  actualiserPanneau = dessinerPanneau;

  caseLegende.addEventListener("change", () => {
    panneau.hidden = !caseLegende.checked;
    if (!caseLegende.checked) {
      calque.clearLayers();
      return;
    }
    dessinerPanneau();
    if (sites.length) dessiner();
    else {
      charger()
        .then(() => (dessinerPanneau(), dessiner()))
        .catch((err) => console.error("Ressources naturelles non chargées :", err));
    }
  });
  map.on("zoomend", dessiner);
}
