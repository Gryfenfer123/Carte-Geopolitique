// ---------------------------------------------------------------------------
// Carte historique — description d'un territoire cliqué (logique pure, sans écran), partagée par la comparaison de deux
// cartes et par la fiche d'État. Tout vient des données déjà chargées (index.json, noms_fr.json, couleurs.json) :
// rien n'est inventé ici.
// (extension .ts écrite en toutes lettres : permet au script de test de lancer ce fichier tel quel avec Node)
// ---------------------------------------------------------------------------

import { estTraduction, formatExistence, formatPeriode, groupeDeLigne, lienWikidata, lienWikipedia, nomAffiche, nomDeLigne, periodeEntite } from "./historiqueModel.ts";
import type { HistoriqueIndex, Ligne, NomsFr } from "./historiqueModel.ts";
import { cleUnite, ensembleDeLigne, familleDe } from "./historiqueCouleurs.ts";
import type { CouleursFamilles } from "./historiqueCouleurs.ts";

export type DescriptionLigne = {
  /** Nom affiché (français si connu). */
  nom: string;
  /** Nom de l'ensemble dont le territoire est membre à cette date (Saint-Empire…), sinon le nom lui-même. */
  groupeAffiche: string;
  /** Libellé de la famille de couleurs (convention d'affichage), sinon null. */
  famille: string | null;
  /** Clé de l'unité de couleur (famille, ensemble ou État). */
  unite: string;
  /** Nom d'origine (anglais) tel qu'écrit dans Cliopatria. */
  nomSource: string;
  /** Vrai si le nom français est une proposition de traduction et non un libellé Wikidata. */
  traductionProposee: boolean;
  /** Première et dernière année où l'entité existe sur la carte (toutes ses lignes). */
  existenceDebut: number;
  existenceFin: number;
  /** Années pendant lesquelles CE contour (cette forme) vaut. */
  contourDebut: number;
  contourFin: number;
  /** Superficie d'après le tracé, en km². */
  aire: number;
  /** Identifiant Wikidata (piste de lecture, jamais une preuve) ou null. */
  wikidata: string | null;
  lienWikipedia: string | null;
  lienWikidata: string | null;
};

export function decrireLigne(index: HistoriqueIndex, nomsFr: NomsFr | null, couleurs: CouleursFamilles | null, ligne: Ligne, annee = ligne[1]): DescriptionLigne {
  const meta = index.meta[ligne[0]];
  const nomSource = nomDeLigne(index, ligne);
  const nom = nomAffiche(nomsFr, nomSource, annee);
  const ensemble = ensembleDeLigne(index, ligne);
  const existence = periodeEntite(index, ligne);
  return {
    nom,
    groupeAffiche: nomAffiche(nomsFr, ligne[4] >= 0 ? index.noms[ligne[4]] : nomSource, annee),
    famille: familleDe(couleurs, nomSource, ensemble),
    unite: cleUnite(couleurs, nomSource, groupeDeLigne(index, ligne), ensemble),
    nomSource,
    traductionProposee: estTraduction(nomsFr, nomSource),
    existenceDebut: existence.debut,
    existenceFin: existence.fin,
    contourDebut: ligne[1],
    contourFin: ligne[2],
    aire: ligne[5],
    wikidata: /^Q\d+$/.test(meta[2]) ? meta[2] : null,
    lienWikipedia: lienWikipedia(meta),
    lienWikidata: lienWikidata(meta),
  };
}

/** Texte de l'info-bulle au survol : « Duché de Bavière — Saint-Empire », ou le nom seul. */
export function titreSurvol(d: Pick<DescriptionLigne, "nom" | "groupeAffiche">): string {
  return d.groupeAffiche !== d.nom ? `${d.nom} — ${d.groupeAffiche}` : d.nom;
}

/** Les lignes de texte d'une petite fiche (survol prolongé, clic dans la comparaison) — mêmes formulations que la carte historique. */
export function lignesDeTexte(d: DescriptionLigne): string[] {
  const res: string[] = [];
  if (d.groupeAffiche !== d.nom) res.push(`Membre de : ${d.groupeAffiche}`);
  if (d.famille) res.push(`Famille de couleurs (convention d'affichage) : ${d.famille}`);
  if (d.nomSource !== d.nom) res.push(`Nom d'origine (source, anglais) : ${d.nomSource}${d.traductionProposee ? " — traduction française proposée, à confirmer" : ""}`);
  res.push(`Existe sur la carte : ${formatExistence(d.existenceDebut, d.existenceFin)}`);
  res.push(`Ce contour (cette forme) vaut pour : ${formatPeriode(d.contourDebut, d.contourFin)}`);
  res.push(`Superficie d'après le tracé : environ ${globalThis.atlasFormats?.nombre(globalThis.atlasFormats.surface(d.aire).valeur) ?? d.aire.toLocaleString("fr-FR")} ${globalThis.atlasFormats?.surface(d.aire).unite ?? "km²"}`);
  return res;
}
