// Zones économiques exclusives d'un État (demande de Martin, 2026-12-29), affichées par le bouton de la fiche pays (zeeFiche.ts).
// La forme colorée dit le type de zone ; ce sont les LIMITES qui disent si elles sont établies, à déterminer ou contestées.
import L from "leaflet";
import "./zee.css";
import { montrerApercu } from "./apercu";
import type { CarteFiches } from "./ficheElement";
import { libelleMasquage, Proprietaires } from "./affichageMultipleModel";
import { COMPLEMENTS_ZEE, nomZone, STATUTS, TYPES, type Limite, type Zone } from "./zeeModel";

const surfaceAffichee = (km2: number): string => {
  const s = globalThis.atlasFormats?.surface(km2) ?? { valeur: km2, unite: "km²" };
  return `${globalThis.atlasFormats?.nombre(s.valeur) ?? s.valeur.toLocaleString("fr-FR")} ${s.unite}`;
};

type Trait = GeoJSON.Feature<GeoJSON.Geometry, Zone | Limite>;
export type OptionsZee = { survol: (event: MouseEvent, nom: string) => void; finSurvol: () => void; occupe: () => boolean; nomPays: (nomAnglais: string) => string };
export type MontreZee = { iso3: string; pays: string };

const SANS_FICHE: CarteFiches = { trouver: () => null, lister: () => [], voir: () => {}, contenu: async () => undefined };
// Plusieurs pays peuvent être affichés EN MÊME TEMPS (demande de Martin, 2026-12-29) : un pays n'en remplace jamais un autre.
const montrees = new Map<string, MontreZee>();
const abonnes = new Set<() => void>();
let appliquer: (ajoutes: MontreZee[], retires: string[]) => void = () => {};
export const zeesMontrees = (): MontreZee[] => [...montrees.values()];
export const zeeMontree = (iso3: string): boolean => montrees.has(iso3);
export const surChangementZee = (f: () => void): void => void abonnes.add(f);
function changer(ajoutes: MontreZee[], retires: string[]): void {
  if (!ajoutes.length && !retires.length) return;
  for (const f of abonnes) f();
  appliquer(ajoutes, retires);
}
/** Ajoute la ZEE de ce pays aux autres déjà affichées. */
export function afficherZee(m: MontreZee): void {
  if (montrees.has(m.iso3)) return;
  montrees.set(m.iso3, m);
  changer([m], []);
}
/** Retire la ZEE d'UN pays ; les autres restent. */
export function masquerZee(iso3: string): void {
  if (montrees.delete(iso3)) changer([], [iso3]);
}
/** Retire toutes les ZEE affichées. */
export function masquerToutesZee(): void {
  const iso = [...montrees.keys()];
  montrees.clear();
  changer([], iso);
}

const lire = async <T>(chemin: string): Promise<T> => {
  const r = await fetch(import.meta.env.BASE_URL + "data/raw/zee/" + chemin);
  if (!r.ok) throw new Error("HTTP " + r.status);
  return (await r.json()) as T;
};
let index: Promise<Set<string>> | null = null;
/** États qui ont une ZEE dans les données : le bouton n'existe que pour eux. */
export function etatsAvecZee(): Promise<Set<string>> {
  index ??= lire<string[]>("index.json").then((l) => new Set(l), (e) => { index = null; throw e; });
  return index;
}

const fichiers = new Map<string, Promise<Trait[]>>();
const chargerPays = (iso3: string): Promise<Trait[]> => {
  let p = fichiers.get(iso3);
  if (!p) {
    p = lire<{ features: Trait[] }>(iso3 + ".json").then((g) => g.features);
    p.catch(() => fichiers.delete(iso3)); // permet de réessayer
    fichiers.set(iso3, p);
  }
  return p;
};
/** Identité d'un tracé : deux pays qui partagent une zone ou une limite ne la dessinent qu'une fois. */
const cleTrait = (t: Trait): string => {
  const p = t.properties;
  return p.genre === "zone" ? "z" + p.id : `l|${p.statut}|${p.nom}|${p.document ?? ""}|${p.date ?? ""}|${JSON.stringify(t.geometry).length}`;
};

export function brancherZee(map: L.Map, o: OptionsZee): void {
  map.createPane("zee").style.zIndex = "405"; // au-dessus des pays (400), sous les subdivisions et outre-mers
  const rendu = L.svg({ pane: "zee", padding: 0.3 });
  const calque = L.layerGroup();
  const couches = new Map<string, L.Layer>(); // tracés actuellement sur la carte, par identité
  const proprios = new Proprietaires();
  const legende = document.createElement("div");
  legende.className = "zee-legende";
  legende.hidden = true;
  document.querySelector(".map-wrap")!.append(legende);
  let vueAvant: { centre: L.LatLng; zoom: number } | null = null;

  const masquer = document.createElement("button");
  masquer.type = "button";
  masquer.addEventListener("click", masquerToutesZee); // un seul bouton : il retire toutes les ZEE affichées
  const liste = document.createElement("ul");
  for (const [texte, couleur, style] of [
    ["Limite établie (traité, justice, 200 milles)", STATUTS.accord.couleur, "solid"],
    ["À déterminer (ligne médiane)", STATUTS.mediane.couleur, "dotted"],
    ["Contestée ou revendiquée par plusieurs États", STATUTS.litige.couleur, "dashed"],
    ["Gérée en commun", STATUTS.commune.couleur, "solid"],
  ]) {
    const li = document.createElement("li");
    const trait = document.createElement("i");
    trait.style.borderTop = `3px ${style} ${couleur}`;
    li.append(trait, texte);
    liste.append(li);
  }
  legende.replaceChildren(liste, masquer);

  function ouvrir(z: Zone, m: MontreZee, limites: Limite[]): void {
    const lignes: [string, string][] = [[z.etats.length > 1 ? "États concernés" : "État", z.etats.map(o.nomPays).join(", ")]];
    if (z.surface) lignes.push(["Superficie", surfaceAffichee(Math.round(z.surface))]);
    const statuts = [...new Set(limites.map((l) => STATUTS[l.statut].libelle))];
    if (statuts.length) lignes.push([`Limites de la ZEE (${m.pays})`, statuts.join(" · ")]);
    const documents = [...new Set(limites.filter((l) => l.document && l.statut !== "200").map((l) => (l.date ? `${l.document} (${l.date.slice(0, 4)})` : l.document!)))];
    if (documents.length) lignes.push(["Textes de référence", documents.slice(0, 6).join(" ; ") + (documents.length > 6 ? ` ; et ${documents.length - 6} autres` : "")]);
    lignes.push([
      "À savoir",
      "Dans sa ZEE (200 milles au plus), l'État a des droits sur les ressources, pas une souveraineté comme sur son territoire. La forme comprend la mer territoriale (12 milles) ; le plateau continental et la haute mer ne sont pas dessinés. Données Marine Regions, sans valeur juridique.",
    ]);
    montrerApercu({
      categorie: "territoire", slug: "zee-" + z.id, nom: nomZone(z, o.nomPays), type: TYPES[z.type], lignes, sansFiche: true, carte: SANS_FICHE,
      edition: { categorie: "zee", cle: String(z.id), complements: COMPLEMENTS_ZEE },
    });
  }

  function dessiner(m: MontreZee, traits: Trait[]): void {
    const limites = traits.filter((t) => t.properties.genre === "limite");
    const bornes = L.latLngBounds([]);
    let neuf = 0;
    for (const t of traits) {
      const p = t.properties;
      const cle = cleTrait(t);
      if (!proprios.ajouter(cle, m.iso3)) {
        if (p.genre === "zone") bornes.extend(L.latLng(p.point[1], p.point[0]));
        continue; // déjà dessiné par un autre pays affiché : pas de doublon
      }
      neuf++;
      if (p.genre === "zone") {
        const style: L.PathOptions = {
          stroke: p.type !== "zee", color: p.type === "commune" ? STATUTS.commune.couleur : STATUTS.litige.couleur, weight: 1.4, dashArray: "4 5",
          fillColor: p.type === "chevauchement" ? STATUTS.litige.couleur : p.type === "commune" ? STATUTS.commune.couleur : "#38c6d9",
          fillOpacity: p.type === "zee" ? 0.24 : 0.3,
        };
        const forme = L.geoJSON(t, { style: () => ({ ...style, renderer: rendu, pane: "zee" }) });
        const texte = p.type === "zee" ? nomZone(p, o.nomPays) : `${nomZone(p, o.nomPays)} — ${p.etats.map(o.nomPays).join(", ")}`;
        forme.on("mouseover mousemove", (e) => {
          forme.setStyle({ fillOpacity: style.fillOpacity! + 0.14 });
          o.survol((e as L.LeafletMouseEvent).originalEvent, texte);
        });
        forme.on("mouseout", () => {
          forme.setStyle({ fillOpacity: style.fillOpacity });
          o.finSurvol();
        });
        forme.on("click", (e) => {
          if (o.occupe()) return;
          L.DomEvent.stopPropagation((e as L.LeafletMouseEvent).originalEvent);
          o.finSurvol();
          ouvrir(p, m, limites.map((l) => l.properties as Limite));
        });
        calque.addLayer(forme);
        couches.set(cle, forme);
        bornes.extend(L.latLng(p.point[1], p.point[0]));
      } else {
        const s = STATUTS[p.statut];
        const ligne = L.geoJSON(t, { style: () => ({ color: s.couleur, weight: s.epaisseur, dashArray: s.pointille, fill: false, renderer: rendu, pane: "zee" }) });
        ligne.on("mouseover mousemove", (e) => o.survol((e as L.LeafletMouseEvent).originalEvent, `${s.libelle} — ${p.nom}`));
        ligne.on("mouseout", o.finSurvol);
        calque.addLayer(ligne);
        couches.set(cle, ligne);
      }
    }
    if (neuf && !map.hasLayer(calque)) calque.addTo(map);
    // Les ZEE d'un État peuvent être dispersées sur toute la planète : on recule seulement si aucune n'est à l'écran.
    const zones = traits.filter((t) => t.properties.genre === "zone");
    if (bornes.isValid() && !zones.some((t) => map.getBounds().contains(L.latLng((t.properties as Zone).point[1], (t.properties as Zone).point[0])))) {
      vueAvant ??= { centre: map.getCenter(), zoom: map.getZoom() }; // la vue d'origine est celle d'AVANT le premier pays
      map.fitBounds(bornes, { padding: [60, 60], maxZoom: 5 });
    }
  }

  function retirerCles(cles: string[]): void {
    for (const c of cles) {
      const couche = couches.get(c);
      if (couche) calque.removeLayer(couche);
      couches.delete(c);
    }
  }

  appliquer = (ajoutes, retires) => {
    o.finSurvol();
    for (const iso of retires) retirerCles(proprios.retirer(iso));
    const actives = zeesMontrees();
    legende.hidden = !actives.length;
    masquer.textContent = libelleMasquage(actives.map((m) => m.pays), "Masquer la ZEE", "Masquer les ZEE affichées") ?? "";
    if (!actives.length) {
      calque.remove();
      if (vueAvant) map.setView(vueAvant.centre, vueAvant.zoom);
      vueAvant = null;
    }
    for (const m of ajoutes) {
      chargerPays(m.iso3)
        .then((traits) => {
          if (zeeMontree(m.iso3)) dessiner(m, traits); // le pays a pu être masqué pendant le chargement
        })
        .catch((e) => {
          console.error("ZEE : chargement impossible", e);
          masquerZee(m.iso3);
        });
    }
  };
}
