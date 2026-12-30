// Subdivisions administratives d'un pays (demande de Martin, 2026-12-29) : affichées par le bouton de la fiche du pays
// (subdivisionsFiche.ts), survol = nom officiel, clic = encadré d'aperçu. Données : public/data/raw/subdivisions/
// (construites par scripts/subdivisions/, sources dans docs/sources/carte.md). Affichage propre à chaque visiteur.
import L from "leaflet";
import "./subdivisions.css";
import { CREDIT_EUROGEOGRAPHICS } from "./attributionCarte";
import { montrerApercu } from "./apercu";
import type { CarteFiches } from "./ficheElement";
import { CHEF_LIEU, complementsDe, lignesDe, PRECISIONS, separer, traits as epaisseurs, type Proprietes } from "./subdivisionsModel";

type Trait = GeoJSON.Feature<GeoJSON.Geometry, Proprietes>;
export type OptionsSubdivisions = {
  survol: (event: MouseEvent, nom: string) => void;
  finSurvol: () => void;
  occupe: () => boolean;
};
export type Montre = { iso3: string; fichier: string; pays: string };

// Limites intérieures : trait clair sur liseré sombre ; contour du pays : trait sombre, comme une frontière nationale
// (demande de Martin, 2026-12-29). Le remplissage jaune très léger est inchangé.
const COULEUR_TRAIT = "#fff8e1", COULEUR_LISERE = "#12172b";
const auRepos = (z: number): L.PathOptions => {
  const e = epaisseurs(z);
  return { stroke: false, color: COULEUR_TRAIT, weight: e.trait, fillColor: "#e9c46a", fillOpacity: 0.03 };
};
const auSurvol = (z: number): L.PathOptions => ({ stroke: true, weight: epaisseurs(z).trait + 1.3, opacity: 1, fillOpacity: 0.25 });
const lisere = (z: number): L.PathOptions => ({ color: COULEUR_LISERE, weight: epaisseurs(z).lisere, opacity: 0.6 * epaisseurs(z).opacite });
const interne = (z: number): L.PathOptions => ({ color: COULEUR_TRAIT, weight: epaisseurs(z).trait, opacity: epaisseurs(z).opacite });
const contour = (z: number): L.PathOptions => ({ color: COULEUR_LISERE, weight: epaisseurs(z).trait + 0.4, opacity: 0.95 });
// Pas de fiche complète pour une subdivision (pour l'instant) : l'encadré est « sansFiche », rien n'est appelé ici.
const SANS_FICHE: CarteFiches = { trouver: () => null, lister: () => [], voir: () => {}, contenu: async () => undefined };

// Plusieurs pays à la fois (demande de Martin, 2026-12-29) : un découpage au plus par pays, indépendant des autres.
const montres = new Map<string, Montre>(); // iso3 -> découpage affiché
const abonnes = new Set<() => void>();
let appliquer: () => void = () => {};
export const subdivisionMontree = (iso3: string): Montre | undefined => montres.get(iso3);
export const surChangementSubdivisions = (f: () => void): void => void abonnes.add(f);
function changer(): void {
  for (const f of abonnes) f();
  appliquer();
}
/** Affiche (ou remplace, pour ce pays seulement) un découpage ; `null` masque celui de ce pays. */
export function afficherSubdivisions(iso3: string, m: Montre | null): void {
  if (m?.fichier === montres.get(iso3)?.fichier) return;
  if (m) montres.set(iso3, m);
  else montres.delete(iso3);
  changer();
}
/** La petite fenêtre d'une subdivision : la même depuis la carte et depuis l'encyclopédie (même clé, mêmes modifications). */
export function ouvrirEncadreSubdivision(iso3: string, fichier: string, pays: string, p: Trait["properties"]): void {
  montrerApercu({
    categorie: "territoire",
    slug: p.id,
    nom: p.nom,
    type: p.statut,
    lignes: [...lignesDe(p, pays, fichier), ...(PRECISIONS[iso3] ? [["À savoir", PRECISIONS[iso3]] as [string, string]] : [])],
    sansFiche: true,
    carte: SANS_FICHE,
    edition: {
      categorie: "subdivision",
      cle: p.id,
      complements: complementsDe(iso3, fichier),
      renommer: CHEF_LIEU.has(fichier) ? { Capitale: "Chef-lieu" } : undefined,
    },
  });
}

/** Les subdivisions d'un découpage (pour les dossiers de l'encyclopédie). */
export const traitsDe = (fichier: string): Promise<Trait[]> => charger(fichier);

function toutMasquer(): void {
  montres.clear();
  changer();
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
  // Tous les liserés sous tous les traits, sinon celui d'une région assombrirait la limite de sa voisine.
  // Volets sans clic : le liseré sous les surfaces, les traits au-dessus.
  const volet = (nom: string, z: number) => {
    const p = map.createPane(nom);
    p.style.zIndex = String(z);
    p.style.pointerEvents = "none";
    return L.svg({ pane: nom, padding: 0.3 });
  };
  const renduLisere = volet("subdivisions-lisere", 414);
  const renduTraits = volet("subdivisions-traits", 416);
  type Pose = { montre: Montre; calque: L.LayerGroup; couches: L.GeoJSON[]; lignes: { trace: L.Polyline; style: (z: number) => L.PathOptions }[] };
  const calques = new Map<string, Pose>(); // ce qui est posé, par pays
  map.on("zoomend", () => {
    for (const pose of calques.values()) {
      for (const c of pose.couches) c.setStyle(auRepos(map.getZoom()));
      for (const l of pose.lignes) l.trace.setStyle(l.style(map.getZoom()));
    }
  });
  // Vue à retrouver en masquant : seulement tant qu'un seul pays est affiché (à plusieurs, la carte ne saute pas).
  let vueAvant: { centre: L.LatLng; zoom: number } | null = null;

  // Cadre le pays si on le voit de trop loin, sans se laisser entraîner par ses territoires lointains.
  function cadrer(couches: L.GeoJSON[], iso3: string): void {
    const centres = couches.map((c) => c.getBounds().getCenter());
    const mediane = centres.map((c) => c.lng).sort((a, b) => a - b)[Math.floor(centres.length / 2)];
    const proches = couches.filter((_c, i) => Math.abs(centres[i].lng - mediane) < 45 && centres[i].lat > -25 + (iso3 === "FRA" ? 60 : -65));
    const bornes = L.latLngBounds([]);
    for (const c of proches.length ? proches : couches) bornes.extend(c.getBounds());
    // La fiche du pays couvre la droite de l'écran : on cadre dans la place qui reste.
    const fiche = document.querySelector<HTMLElement>("#fiche-panel.open");
    const droite = fiche && window.innerWidth > 800 ? fiche.offsetWidth : 0;
    const zoom = map.getBoundsZoom(bornes, false, L.point(droite + 60, 60));
    const taille = map.getSize();
    const visible = L.latLngBounds(map.containerPointToLatLng([0, taille.y]), map.containerPointToLatLng([taille.x - droite, 0]));
    if (map.getZoom() >= zoom - 1 && visible.contains(bornes)) return; // déjà bien cadré : on ne bouge pas
    if (montres.size === 1) vueAvant ??= { centre: map.getCenter(), zoom: map.getZoom() };
    map.fitBounds(bornes, { paddingTopLeft: [30, 30], paddingBottomRight: [droite + 30, 30] });
  }

  // La fiche du pays se ferme dès qu'on clique une subdivision : ce bouton permet toujours de masquer les tracés.
  const masquer = document.createElement("button");
  masquer.type = "button";
  masquer.className = "sub-masquer";
  masquer.addEventListener("click", toutMasquer);
  document.querySelector(".map-wrap")!.append(masquer);
  masquer.hidden = true;

  function poser(m: Montre): void {
    const pose: Pose = { montre: m, calque: L.layerGroup([], m.fichier.startsWith("DNK") ? { attribution: CREDIT_EUROGEOGRAPHICS } : {}), couches: [], lignes: [] };
    calques.set(m.iso3, pose);
    const calque = pose.calque;
    charger(m.fichier)
      .then((traits) => {
        if (calques.get(m.iso3) !== pose) return; // la demande a changé pendant le chargement
        const couches = traits.map((t) => {
          const couche = L.geoJSON(t, { style: () => ({ ...auRepos(map.getZoom()), renderer: rendu, pane: "subdivisions" }) });
          const p = t.properties;
          couche.on("mouseover mousemove", (e) => {
            couche.setStyle(auSurvol(map.getZoom()));
            o.survol((e as L.LeafletMouseEvent).originalEvent, p.nom);
          });
          couche.on("mouseout", () => {
            couche.setStyle(auRepos(map.getZoom()));
            o.finSurvol();
          });
          couche.on("click", (e) => {
            if (o.occupe()) return;
            L.DomEvent.stopPropagation((e as L.LeafletMouseEvent).originalEvent);
            o.finSurvol();
            ouvrirEncadreSubdivision(m.iso3, m.fichier, m.pays, p);
          });
          pose.couches.push(couche);
          calque.addLayer(couche);
          return couche;
        });
        const { internes, externes } = separer(traits.map((t) => t.geometry as { type: string; coordinates?: unknown }));
        const ligne = (l: [number, number][][], renderer: L.Renderer, pane: string, style: (z: number) => L.PathOptions) => {
          const trace = L.polyline(l.map((s) => s.map(([lon, lat]) => L.latLng(lat, lon))), { ...style(map.getZoom()), renderer, pane, interactive: false });
          calque.addLayer(trace);
          pose.lignes.push({ trace, style });
        };
        ligne(internes, renduLisere, "subdivisions-lisere", lisere);
        ligne(internes, renduTraits, "subdivisions-traits", interne);
        ligne(externes, renduTraits, "subdivisions-traits", contour);
        calque.addTo(map);
        cadrer(couches, m.iso3);
      })
      .catch((e) => console.error("Subdivisions : chargement impossible", e));
  }

  appliquer = () => {
    o.finSurvol();
    const noms = [...montres.values()].map((m) => m.pays);
    masquer.hidden = !noms.length;
    masquer.textContent = noms.length > 1 ? "Masquer les subdivisions affichées ×" : `Masquer les subdivisions · ${noms[0] ?? ""} ×`;
    // On ne touche qu'aux pays dont l'affichage a changé : les autres restent en place, sans doublon.
    for (const [iso3, pose] of calques) {
      if (montres.get(iso3)?.fichier === pose.montre.fichier) continue;
      pose.calque.remove();
      calques.delete(iso3);
    }
    if (montres.size > 1) vueAvant = null;
    for (const [iso3, m] of montres) if (!calques.has(iso3)) poser(m);
    if (!montres.size) {
      if (vueAvant) map.setView(vueAvant.centre, vueAvant.zoom);
      vueAvant = null;
    }
  };
}
