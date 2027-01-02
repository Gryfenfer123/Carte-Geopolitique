// ---------------------------------------------------------------------------
// Carte historique réutilisable : UNE carte Leaflet qui dessine les territoires d'une année, avec leurs couleurs par
// famille, leur info-bulle, leur surbrillance et leurs noms. Écrite pour la comparaison de deux cartes
// (historiqueComparaison.ts) ; la carte historique principale (historicalMap.ts) garde pour l'instant son propre code,
// qui fonctionne : on ne la touche pas tant qu'une reprise commune n'est pas demandée.
//
// Les données (index, noms français, couleurs, tracés) viennent de historiqueData.ts : elles sont chargées UNE fois et
// partagées entre toutes les cartes ouvertes.
// ---------------------------------------------------------------------------

import L from "leaflet";
import { ajouterFonds } from "./historiqueFonds";
import { cleUnite, couleurEntite, ensembleDeLigne } from "./historiqueCouleurs";
import type { CouleursFamilles } from "./historiqueCouleurs";
import { assurerTraces, chargerCouleurs, chargerIndex, chargerNomsFr, traceChargee } from "./historiqueData";
import { bornerAnnee, decoderTrace, groupeDeLigne, lignesALAnnee, nomAffiche, nomDeLigne } from "./historiqueModel";
import type { HistoriqueIndex, Ligne, NomsFr, TraceDecodee } from "./historiqueModel";
import { planMiseAJour } from "./historiqueDifference";
import { choisirEtiquettes, largeurEstimeeNom } from "./historiqueComparaisonModel";
import type { Boite } from "./historiqueComparaisonModel";
import { decrireLigne, titreSurvol } from "./historiqueInfos";
import type { DescriptionLigne } from "./historiqueInfos";
import { attributionMinimale } from "./attributionCarte";

const STYLE_NORMAL = { weight: 1, fillOpacity: 0.55, opacity: 0.9 };
const STYLE_SURVOL = { weight: 2.2, fillOpacity: 0.78, opacity: 1 };
const MAX_TRACES_EN_MEMOIRE = 4000;

export type DonneesHistoriques = { index: HistoriqueIndex; nomsFr: NomsFr | null; couleurs: CouleursFamilles | null };

let promesseDonnees: Promise<DonneesHistoriques> | null = null;

/** Index, noms français et couleurs : chargés une seule fois pour toutes les cartes (l'index est obligatoire, le reste ne bloque jamais). */
export function chargerDonnees(): Promise<DonneesHistoriques> {
  promesseDonnees ??= Promise.all([chargerIndex(), chargerNomsFr(), chargerCouleurs()])
    .then(([index, nomsFr, couleurs]) => ({ index, nomsFr, couleurs }))
    .catch((e) => {
      promesseDonnees = null; // permet de réessayer
      throw e;
    });
  return promesseDonnees;
}

const decodes = new Map<number, TraceDecodee>();

/** Le tracé décodé d'une ligne (dont le fichier de tracés doit déjà être chargé), gardé en mémoire. */
export function decoderLigne(index: HistoriqueIndex, ligne: Ligne): TraceDecodee | null {
  let d = decodes.get(ligne[3]);
  if (!d) {
    const brut = traceChargee(index, ligne[3]);
    if (!brut) return null;
    if (decodes.size >= MAX_TRACES_EN_MEMOIRE) decodes.clear();
    d = decoderTrace(brut);
    decodes.set(ligne[3], d);
  }
  return d;
}

type Couleur = { remplissage: string; contour: string };
type Visible = { ligne: Ligne; nom: string; groupe: string; decode: TraceDecodee; calque: L.Polygon; couleur: Couleur };

export type OptionsVue = {
  annee: number;
  bornes: Boite;
  /** Clic sur un territoire. */
  surClic?: (ligne: Ligne, description: DescriptionLigne) => void;
  /** Clic sur le fond de la carte. */
  surFond?: () => void;
  /** Début et fin d'un chargement de données (pour griser l'année affichée). */
  surChargement?: (enCours: boolean) => void;
  /** Vrai quand les données de l'année n'ont pas pu être chargées. */
  surErreur?: (erreur: boolean) => void;
};

export type VueHistorique = {
  readonly carte: L.Map;
  /** Charge puis dessine l'année demandée ; une demande plus récente annule la précédente. */
  definirAnnee: (annee: number) => Promise<void>;
  annee: () => number;
  /** Les lignes actuellement dessinées. */
  lignes: () => Ligne[];
  /** Met en valeur toute une unité de couleur (clic) ; null pour tout relâcher. */
  selectionner: (unite: string | null) => void;
  detruire: () => void;
};

export function creerVue(conteneur: HTMLElement, options: OptionsVue): VueHistorique {
  // zoomSnap 0 : zooms fractionnaires, nécessaires pour caler deux cartes sur la même échelle réelle (voir historiqueComparaisonModel.ts)
  const carte = L.map(conteneur, {
    zoomControl: true,
    minZoom: 2,
    maxZoom: 9,
    zoomSnap: 0,
    preferCanvas: true,
    maxBounds: [[-85, -190], [85, 190]],
    maxBoundsViscosity: 0.8,
  });
  ajouterFonds(carte);
  attributionMinimale(carte);
  const couchePolygones = L.featureGroup().addTo(carte);
  const coucheEtiquettes = L.layerGroup().addTo(carte);
  carte.fitBounds(options.bornes, { animate: false, padding: [16, 16] });

  let annee = bornerAnnee(options.annee);
  let donnees: DonneesHistoriques | null = null;
  let visibles: Visible[] = [];
  let selection: string | null = null;
  let jeton = 0; // une réponse réseau en retard ne doit pas écraser un affichage plus récent

  const style = (couleur: Couleur, unite: string, survol: boolean) => ({
    color: couleur.contour,
    fillColor: couleur.remplissage,
    ...(survol || unite === selection ? STYLE_SURVOL : STYLE_NORMAL),
  });
  // Surbrillance de toute l'unité de couleur : chaque territoire garde SA nuance.
  const surligner = (unite: string, survol: boolean) => {
    for (const v of visibles) if (v.groupe === unite) v.calque.setStyle(style(v.couleur, unite, survol));
  };

  function placerEtiquettes() {
    coucheEtiquettes.clearLayers();
    const candidats = visibles.map((v) => {
      const [[sud, ouest], [nord, est]] = v.decode.boite;
      const a = carte.latLngToContainerPoint([nord, ouest]);
      const b = carte.latLngToContainerPoint([sud, est]);
      const c = carte.latLngToContainerPoint(v.decode.centre);
      return { cx: c.x, cy: c.y, largeurTexte: largeurEstimeeNom(v.nom), largeurTerritoire: Math.abs(b.x - a.x), hauteurTerritoire: Math.abs(b.y - a.y) };
    });
    for (const i of choisirEtiquettes(candidats)) {
      const v = visibles[i];
      const texte = document.createElement("span");
      texte.textContent = v.nom;
      L.marker(v.decode.centre, {
        icon: L.divIcon({ className: "historical-label", html: texte, iconSize: [0, 0] }),
        interactive: false,
        keyboard: false,
      }).addTo(coucheEtiquettes);
    }
  }

  const titre = (d: DonneesHistoriques, ligne: Ligne, nom: string) =>
    titreSurvol({ nom, groupeAffiche: nomAffiche(d.nomsFr, ligne[4] >= 0 ? d.index.noms[ligne[4]] : nomDeLigne(d.index, ligne), annee) });

  function creerVisible(d: DonneesHistoriques, ligne: Ligne, decode: TraceDecodee): Visible {
    const nomSource = nomDeLigne(d.index, ligne);
    const nom = nomAffiche(d.nomsFr, nomSource, annee);
    const groupe0 = groupeDeLigne(d.index, ligne);
    const ensemble = ensembleDeLigne(d.index, ligne); // la couleur dépend de l'ensemble DU MOMENT (ex. la Suisse n'est « du Saint-Empire » qu'un temps)
    const unite = cleUnite(d.couleurs, nomSource, groupe0, ensemble);
    const couleur = couleurEntite(d.couleurs, nomSource, groupe0, ensemble);
    // bubblingMouseEvents:false → un clic sur un territoire n'est pas pris pour un clic sur le fond
    const calque = L.polygon(decode.latlngs, { ...style(couleur, unite, false), bubblingMouseEvents: false });
    calque.bindTooltip(titre(d, ligne, nom), { sticky: true, className: "historical-tooltip" });
    calque.on("mouseover", () => surligner(unite, true));
    calque.on("mouseout", () => surligner(unite, false));
    // La description complète (période d'existence : parcours de toutes les lignes) n'est calculée qu'au clic.
    calque.on("click", () => options.surClic?.(ligne, decrireLigne(d.index, d.nomsFr, d.couleurs, ligne, annee)));
    return { ligne, nom, groupe: unite, decode, calque, couleur };
  }

  // D'une année à l'autre, la plupart des territoires ne changent pas : on ne touche qu'aux autres (la carte reste fluide).
  function dessiner(d: DonneesHistoriques, lignes: Ligne[]) {
    const pretes = lignes.filter((l) => decoderLigne(d.index, l));
    const dejaLa = new Map(visibles.map((v) => [v.ligne, v]));
    const plan = planMiseAJour(visibles.map((v) => v.ligne), pretes);
    for (const l of plan.retirer) couchePolygones.removeLayer(dejaLa.get(l)!.calque);
    const nouvelles = new Map<Ligne, Visible>();
    for (const l of plan.ajouter) {
      const v = creerVisible(d, l, decoderLigne(d.index, l)!);
      couchePolygones.addLayer(v.calque);
      nouvelles.set(l, v);
    }
    visibles = pretes.map((l) => {
      const v = dejaLa.get(l);
      if (!v) return nouvelles.get(l)!;
      const nom = nomAffiche(d.nomsFr, nomDeLigne(d.index, l), annee); // certains noms changent avec la date
      if (nom !== v.nom) {
        v.nom = nom;
        v.calque.setTooltipContent(titre(d, l, nom));
      }
      return v;
    });
    // Grands dessous, petits dessus. Rien à remonter si la carte était vide.
    if (dejaLa.size > plan.retirer.length) for (let i = plan.premierAReordonner; i < visibles.length; i++) visibles[i].calque.bringToFront();
    placerEtiquettes();
  }

  carte.on("zoomend", placerEtiquettes);
  carte.on("click", () => options.surFond?.());

  async function definirAnnee(valeur: number): Promise<void> {
    annee = bornerAnnee(valeur);
    const mon = ++jeton;
    options.surChargement?.(true);
    try {
      donnees ??= await chargerDonnees();
      const lignes = lignesALAnnee(donnees.index, annee);
      await assurerTraces(donnees.index, lignes);
      if (mon !== jeton) return; // une demande plus récente a pris le dessus
      dessiner(donnees, lignes);
      options.surErreur?.(false);
    } catch (err) {
      if (mon !== jeton) return;
      console.error("Comparaison : échec du chargement pour l'année " + annee, err);
      options.surErreur?.(true);
    } finally {
      if (mon === jeton) options.surChargement?.(false);
    }
  }

  return {
    carte,
    definirAnnee,
    annee: () => annee,
    lignes: () => visibles.map((v) => v.ligne),
    selectionner(unite) {
      const ancienne = selection;
      selection = unite;
      if (ancienne) surligner(ancienne, false);
      if (unite) surligner(unite, false);
    },
    detruire() {
      jeton++;
      carte.remove();
    },
  };
}
