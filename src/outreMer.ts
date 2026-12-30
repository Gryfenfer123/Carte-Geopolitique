// Outre-mers, dépendances et territoires autonomes (demande de Martin, 2026-12-28) : affichage PAR PAYS (bouton dans la fiche du
// pays, voir outreMerFiche.ts ; plus de case dans la légende), noms sur la carte, encadré d'aperçu et fiche. Chaque territoire garde SON statut (propriété « type ») : aucune qualification uniforme.
// Tracés : public/data/raw/OUTRE_MER.json ; fiches sourcées : public/data/fiches/outremer.json (scripts/carte/gen_outre_mer.py).
import * as d3 from "d3";
import L from "leaflet";
import "./outreMer.css";
import { montrerApercu } from "./apercu";
import type { CarteFiches } from "./ficheElement";
import type { ContenuCategorie } from "./ficheElementModel";
import { nomsSansChevauchement } from "./outreMerModel";

type Proprietes = { slug: string; nom: string; type: string; etat: string; point: [number, number] };
type Trait = GeoJSON.Feature<GeoJSON.MultiPolygon, Proprietes>;
export type OptionsOutreMer = {
  survol: (event: MouseEvent, nom: string) => void;
  finSurvol: () => void;
  occupe: () => boolean;
};

const AU_REPOS: L.PathOptions = { color: "#5fd0c0", weight: 1.2, fillColor: "#5fd0c0", fillOpacity: 0.28 };
const AU_SURVOL: L.PathOptions = { weight: 2, fillOpacity: 0.5 };

let traits: Trait[] = [];
let fiches: ContenuCategorie = {};
let pret: Promise<void> | null = null;
let carteLeaflet: L.Map | null = null;

// État dont les territoires sont montrés (null = aucun). Commandé par le bouton de la fiche pays (outreMerFiche.ts).
let montre: string | null = null;
const abonnes = new Set<(etat: string | null) => void>();
let appliquerAffichage: () => void = () => {};
export const outreMerMontre = (): string | null => montre;
export const surChangementOutreMer = (f: (etat: string | null) => void): (() => void) => {
  abonnes.add(f);
  return () => abonnes.delete(f);
};
/** Montre les seuls territoires rattachés à cet État (nom tel que dans OUTRE_MER.json) ; null = tout masquer. */
export function afficherOutreMer(etat: string | null): void {
  if (etat === montre) return;
  montre = etat;
  for (const f of abonnes) f(montre);
  appliquerAffichage();
}

const json = async <T>(chemin: string): Promise<T> => {
  const r = await fetch(import.meta.env.BASE_URL + chemin);
  if (!r.ok) throw new Error("HTTP " + r.status);
  return (await r.json()) as T;
};

function preparer(): Promise<void> {
  pret ??= Promise.all([
    json<{ features: Trait[] }>("data/raw/OUTRE_MER.json"),
    json<ContenuCategorie>("data/fiches/outremer.json"),
  ]).then(
    ([g, f]) => {
      traits = g.features;
      fiches = f;
    },
    (e) => {
      pret = null; // permet de réessayer
      throw e;
    },
  );
  return pret;
}

const trouver = (slug: string) => traits.find((t) => t.properties.slug === slug);

export const carteOutreMer: CarteFiches = {
  trouver(categorie, slug) {
    const t = trouver(slug);
    if (!t) return null;
    const [lon, lat] = t.properties.point;
    return { categorie, slug, nom: t.properties.nom, surtitre: t.properties.type, donnees: [], lon, lat, zoom: 5 };
  },
  lister: () => traits.map((t) => ({ slug: t.properties.slug, nom: t.properties.nom })).sort((a, b) => a.nom.localeCompare(b.nom, "fr")),
  voir(e) {
    const etat = trouver(e.slug)?.properties.etat;
    if (etat) afficherOutreMer(etat); // le territoire demandé doit être visible : on montre ceux de son État
    if (e.lon !== null && e.lat !== null) carteLeaflet?.flyTo([e.lat, e.lon], e.zoom);
  },
  contenu: async (_categorie, slug) => fiches[slug],
};

/** Les territoires de la carte, avec leur État et leur statut (dossiers de l'encyclopédie). */
export async function listeOutreMer(): Promise<{ slug: string; nom: string; etat: string; type: string }[]> {
  await preparer();
  return traits.map((t) => ({ slug: t.properties.slug, nom: t.properties.nom, etat: t.properties.etat, type: t.properties.type }));
}

/** Rouvre une fiche depuis les favoris : les données sont chargées avant l'écran. */
export async function ouvrirFicheOutreMer(slug: string): Promise<void> {
  await preparer();
  const { ouvrirEcranElement } = await import("./ficheElement");
  ouvrirEcranElement("outremer", slug, carteOutreMer);
}

function apercu(t: Trait): void {
  const p = t.properties;
  montrerApercu({
    categorie: "outremer",
    slug: p.slug,
    nom: p.nom,
    type: p.type,
    lignes: [["Rattaché à", p.etat]],
    carte: carteOutreMer,
  });
}

export function brancherOutreMer(map: L.Map, o: OptionsOutreMer): void {
  carteLeaflet = map;
  const volet = map.createPane("outremer");
  volet.style.zIndex = "420"; // au-dessus des pays (400)
  const voletNoms = map.createPane("outremer-noms");
  voletNoms.style.zIndex = "620";
  const rendu = L.svg({ pane: "outremer", padding: 0.3 });
  const calque = L.layerGroup();
  let noms: { marqueur: L.Marker; texte: string; point: L.LatLng; etat: string }[] = [];
  let formes: { etat: string; couches: L.Layer[] }[] = [];
  let construit = false;

  const texteCourt = (nom: string) => nom.split(" (")[0];

  function brancher(couche: L.Layer, t: Trait, surligner: (oui: boolean) => void): void {
    couche.on("mouseover mousemove", (e) => {
      surligner(true);
      o.survol((e as L.LeafletMouseEvent).originalEvent, `${t.properties.nom} — ${t.properties.type}`);
    });
    couche.on("mouseout", () => {
      surligner(false);
      o.finSurvol();
    });
    couche.on("click", (e) => {
      if (o.occupe()) return;
      L.DomEvent.stopPropagation((e as L.LeafletMouseEvent).originalEvent);
      o.finSurvol();
      apercu(t);
    });
  }

  function construire(): void {
    // Les plus étendus d'abord : leur nom est prioritaire quand la place manque.
    const tries = [...traits].sort((a, b) => d3.geoArea(b.geometry) - d3.geoArea(a.geometry) || 0);
    for (const t of tries) {
      const [lon, lat] = t.properties.point;
      const point = L.latLng(lat, lon);
      const forme = L.geoJSON(t, { style: () => ({ ...AU_REPOS, renderer: rendu, pane: "outremer" }) });
      const repere = L.circleMarker(point, { ...AU_REPOS, fillOpacity: 0.9, radius: 3.5, renderer: rendu, pane: "outremer" });
      const surligner = (oui: boolean) => forme.setStyle(oui ? AU_SURVOL : AU_REPOS);
      brancher(forme, t, surligner);
      brancher(repere, t, surligner);
      const etiquette = document.createElement("span");
      etiquette.textContent = texteCourt(t.properties.nom);
      const marqueur = L.marker(point, { icon: L.divIcon({ className: "om-nom", html: etiquette, iconSize: [0, 0] }), pane: "outremer-noms", keyboard: false });
      brancher(marqueur, t, surligner);
      formes.push({ etat: t.properties.etat, couches: [forme, repere] });
      noms.push({ marqueur, texte: texteCourt(t.properties.nom), point, etat: t.properties.etat });
    }
  }

  function placerNoms(): void {
    if (!montre) return;
    const cadre = map.getBounds().pad(0.2);
    const visibles = noms.filter((n) => n.etat === montre && cadre.contains(n.point));
    const places = nomsSansChevauchement(visibles.map((n) => ({ ...map.latLngToContainerPoint(n.point), texte: n.texte })));
    const gardes = new Set(visibles.filter((_n, i) => places.has(i)));
    for (const n of noms) {
      if (gardes.has(n)) calque.addLayer(n.marqueur);
      else calque.removeLayer(n.marqueur);
    }
  }

  // Met la carte d'accord avec « montre » : seuls les territoires de cet État sont sur la carte.
  function appliquer(): void {
    o.finSurvol();
    if (!montre) {
      calque.clearLayers();
      calque.remove();
      return;
    }
    const etat = montre;
    preparer()
      .then(() => {
        if (montre !== etat) return; // la demande a changé pendant le chargement
        if (!construit) {
          construire();
          construit = true;
        }
        calque.clearLayers();
        for (const f of formes) if (f.etat === etat) f.couches.forEach((c) => calque.addLayer(c));
        calque.addTo(map);
        // Si un de ces territoires est hors de la vue (ex. outre-mers français depuis l'Europe), on cadre l'ensemble.
        const points = noms.filter((n) => n.etat === etat).map((n) => n.point);
        if (points.length && !points.every((pt) => map.getBounds().contains(pt))) map.fitBounds(L.latLngBounds(points), { padding: [60, 60], maxZoom: 4 });
        placerNoms();
      })
      .catch((e) => console.error("Outre-mers : chargement impossible", e));
  }
  appliquerAffichage = appliquer;

  map.on("moveend zoomend", placerNoms);
}
