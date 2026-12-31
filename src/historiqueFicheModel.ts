/// <reference path="./preferences/global.d.ts" />
// ---------------------------------------------------------------------------
// Fiche d'un État historique — logique pure (sans DOM). Tout vient des données déjà sur le site (Cliopatria, noms français,
// couleurs par lignée) : aucune valeur n'est inventée ni estimée. L'écran est dans historiqueFiche.ts.
// (extension .ts écrite en toutes lettres : permet à scripts/historique/tester-fiche.mjs de lancer ce fichier tel quel avec Node)
//
// Vocabulaire : un « État » est une entité de Cliopatria (une entrée de `index.meta`) ; elle a une ou plusieurs lignes (contours) qui
// se succèdent ET peuvent coexister (un territoire principal et des morceaux éloignés, dessinés à part, pour les mêmes dates).
// Plusieurs États peuvent porter le même nom (« Qi » : trois États différents) : on les appelle des homonymes.
// ---------------------------------------------------------------------------
import { couleurEntite, ensembleDeLigne } from "./historiqueCouleurs.ts";
import type { CouleursFamilles } from "./historiqueCouleurs.ts";
import { estTraduction, groupeDeLigne, lienWikidata, lienWikipedia, nomAffiche, nomDeLigne, nomSansParentheses } from "./historiqueModel.ts";
import type { HistoriqueIndex, Ligne, NomsFr } from "./historiqueModel.ts";

/** Un intervalle d'années pendant lequel l'ensemble des morceaux dessinés d'un État ne change pas. */
export type Segment = {
  debut: number;
  fin: number;
  /** Somme des superficies des morceaux dessinés pendant cet intervalle (km², telle que donnée par Cliopatria pour chaque morceau). */
  aire: number;
  /** Nombre de morceaux dessinés pendant cet intervalle. */
  morceaux: number;
  /** Couleur du plus grand morceau, telle qu'elle est sur la carte. */
  couleur: string;
  contour: string;
  /** Ensemble de Cliopatria du plus grand morceau (« (Holy Roman Empire) ») ou « ». */
  ensemble: string;
};

/** Une période pendant laquelle Cliopatria range l'État dans un ensemble. */
export type Appartenance = { ensemble: string; nom: string; debut: number; fin: number };

export type MembreLignee = { nomSource: string; nom: string; debut: number; fin: number; couleur: string; contour: string; courant: boolean };

// ---------- Sources des lignées (public/data/historique/familles_sources.json, généré depuis scripts/historique/familles/familles.json) ----------

export type SourceFamille = { titre: string; url: string; type: "universitaire" | "ouvrage de référence"; constat: string; verifie: string };
export type FamilleSources = { nom: string; principaux: string[]; sources: SourceFamille[]; exclus: { nom: string; raison: string }[]; note?: string };
export type FamillesSources = { version: number; avertissement: string; familles: Record<string, FamilleSources> };

/** La lignée de couleurs (convention enseignée, sourcée) à laquelle l'État est rangé. `cle` : « f:france ». */
export type Lignee = { cle: string; libelle: string; membres: MembreLignee[] };

export type Homonyme = { meta: number; debut: number; fin: number };

export type EtatFiche = {
  meta: number;
  nomSource: string;
  nom: string;
  /** Vrai si le nom français est une proposition de traduction à confirmer (et non un libellé Wikidata). */
  traduction: boolean;
  existence: { debut: number; fin: number };
  segments: Segment[];
  /** Plus grande superficie (somme des morceaux) et première année où elle est atteinte. */
  aireMax: { aire: number; annee: number };
  aireMin: { aire: number; annee: number };
  appartenances: Appartenance[];
  /** Null si l'État n'est rangé dans aucune lignée de couleurs. */
  lignee: Lignee | null;
  /** Si l'État n'est pas dans une lignée mais prend la couleur d'un ensemble de Cliopatria : le nom de cet ensemble. Sinon null. */
  ensembleCouleur: string | null;
  /** Les autres États qui portent exactement le même nom (souvent des États sans rapport). */
  homonymes: Homonyme[];
  /** L'année de référence ramenée dans l'existence de l'État. */
  anneeReference: number;
  couleur: string;
  contour: string;
  wikipedia: string | null;
  wikidata: string | null;
};

type Index = { parNom: Map<string, Ligne[]>; parMeta: Map<number, Ligne[]> };
const caches = new WeakMap<HistoriqueIndex, Index>();

/** Les lignes regroupées par nom d'État et par entité (calcul unique par index chargé). */
export function indexerLignes(index: HistoriqueIndex): Index {
  let c = caches.get(index);
  if (c) return c;
  c = { parNom: new Map(), parMeta: new Map() };
  for (const ligne of index.lignes) {
    const nom = nomDeLigne(index, ligne);
    (c.parNom.get(nom) ?? c.parNom.set(nom, []).get(nom)!).push(ligne);
    (c.parMeta.get(ligne[0]) ?? c.parMeta.set(ligne[0], []).get(ligne[0])!).push(ligne);
  }
  for (const liste of [...c.parNom.values(), ...c.parMeta.values()]) liste.sort((a, b) => a[1] - b[1] || a[2] - b[2]);
  caches.set(index, c);
  return c;
}

/** Première et dernière année affichées d'une série de lignes. */
export function periodeDeLignes(lignes: Ligne[]): { debut: number; fin: number } {
  let debut = Infinity;
  let fin = -Infinity;
  for (const l of lignes) {
    if (l[1] < debut) debut = l[1];
    if (l[2] > fin) fin = l[2];
  }
  return { debut, fin };
}

/** Les entités (meta) qui portent ce nom, de la première à apparaître à la dernière. */
function metasDuNom(index: HistoriqueIndex, nomSource: string): number[] {
  const { parNom } = indexerLignes(index);
  const metas = [...new Set((parNom.get(nomSource) ?? []).map((l) => l[0]))];
  const debut = (m: number) => periodeDeLignes(indexerLignes(index).parMeta.get(m)!).debut;
  return metas.sort((a, b) => debut(a) - debut(b) || a - b);
}

/**
 * L'État (entité) qu'on veut dire en écrivant un nom à une année : celui qui est dessiné à cette année s'il y en a un, sinon celui dont un
 * contour est le plus proche (un État peut disparaître puis reparaître : on regarde ses vrais contours, pas seulement sa première et sa
 * dernière année). Null si aucun État ne porte ce nom. À égalité, le plus ancien.
 */
export function choisirMeta(index: HistoriqueIndex, nomSource: string, annee: number): number | null {
  const { parMeta } = indexerLignes(index);
  let meilleur: number | null = null;
  let distanceMin = Infinity;
  for (const m of metasDuNom(index, nomSource)) {
    let distance = Infinity;
    for (const l of parMeta.get(m)!) distance = Math.min(distance, annee < l[1] ? l[1] - annee : annee > l[2] ? annee - l[2] : 0);
    if (distance < distanceMin) {
      distanceMin = distance;
      meilleur = m;
    }
  }
  return meilleur;
}

/** Superficies et couleurs d'un État année par année : un segment par intervalle où l'ensemble des morceaux dessinés ne change pas. */
export function segmentsDeLignes(index: HistoriqueIndex, couleurs: CouleursFamilles | null, lignes: Ligne[]): Segment[] {
  if (lignes.length === 0) return [];
  // Une coupure à chaque début de ligne et à chaque lendemain de fin de ligne
  const coupures = new Set<number>();
  for (const l of lignes) {
    coupures.add(l[1]);
    coupures.add(l[2] + 1);
  }
  const bornes = [...coupures].sort((a, b) => a - b);
  const segments: Segment[] = [];
  for (let i = 0; i + 1 < bornes.length; i++) {
    const debut = bornes[i];
    const fin = bornes[i + 1] - 1;
    const actives = lignes.filter((l) => l[1] <= debut && fin <= l[2]);
    if (actives.length === 0) continue; // un trou dans l'existence : rien n'est dessiné
    let aire = 0;
    let plus: Ligne = actives[0];
    for (const l of actives) {
      aire += l[5];
      if (l[5] > plus[5]) plus = l;
    }
    const ensemble = ensembleDeLigne(index, plus);
    const c = couleurEntite(couleurs, nomDeLigne(index, plus), groupeDeLigne(index, plus), ensemble);
    const precedent = segments[segments.length - 1];
    if (precedent && precedent.fin + 1 === debut && precedent.aire === aire && precedent.morceaux === actives.length && precedent.couleur === c.remplissage && precedent.ensemble === ensemble) {
      precedent.fin = fin; // même chose que juste avant : un seul segment
      continue;
    }
    segments.push({ debut, fin, aire, morceaux: actives.length, couleur: c.remplissage, contour: c.contour, ensemble });
  }
  return segments;
}

/**
 * Les périodes pendant lesquelles Cliopatria range l'État dans un ensemble (périodes qui se touchent fusionnées). Une ligne peut avoir
 * plusieurs ensembles (« (A);(B) »). Un État rangé dans un ensemble de son propre nom (« French Third Republic » dans « (French Third
 * Republic) ») n'apprend rien : ignoré.
 */
export function appartenancesDeLignes(index: HistoriqueIndex, nomsFr: NomsFr | null, nomSource: string, lignes: Ligne[]): Appartenance[] {
  const spans: { ensemble: string; debut: number; fin: number }[] = [];
  for (const l of lignes) {
    for (const morceau of ensembleDeLigne(index, l).split(";")) {
      const ensemble = morceau.trim();
      if (!ensemble || nomSansParentheses(ensemble) === nomSource) continue;
      spans.push({ ensemble, debut: l[1], fin: l[2] });
    }
  }
  spans.sort((a, b) => a.ensemble.localeCompare(b.ensemble) || a.debut - b.debut);
  const fusion: typeof spans = [];
  for (const s of spans) {
    const dernier = fusion[fusion.length - 1];
    if (dernier && dernier.ensemble === s.ensemble && s.debut <= dernier.fin + 1) dernier.fin = Math.max(dernier.fin, s.fin);
    else fusion.push({ ...s });
  }
  return fusion.sort((a, b) => a.debut - b.debut || a.fin - b.fin).map((s) => ({ ...s, nom: nomAffiche(nomsFr, s.ensemble) }));
}

/** Le nom (français) de l'ensemble dont l'État prend la couleur (unité « g: » de couleurs.json) ; null si ce n'est pas le cas. */
export function ensembleDeCouleur(nomsFr: NomsFr | null, couleurs: CouleursFamilles | null, nomSource: string): string | null {
  const cle = couleurs?.unite_de[nomSource];
  return couleurs && cle?.startsWith("g:") ? nomAffiche(nomsFr, couleurs.unites[cle] ?? cle.slice(2)) : null;
}

/**
 * La clé de l'outil de comparaison qui cadre la carte sur CET État seul (« s:<nom> » pour un État rangé dans une lignée ou un ensemble de
 * couleurs, « e:<nom> » pour un État qui a sa propre couleur). Null si l'État n'a pas d'entrée dans couleurs.json.
 */
export function uniteDeCadrage(couleurs: CouleursFamilles | null, nomSource: string): string | null {
  const cle = couleurs?.unite_de[nomSource];
  if (!cle) return null;
  return cle.startsWith("e:") ? cle : "s:" + nomSource;
}

/** La lignée de couleurs de ce nom d'État, ses membres dans l'ordre de leur apparition ; null si l'État n'est dans aucune lignée. */
export function ligneeDe(index: HistoriqueIndex, nomsFr: NomsFr | null, couleurs: CouleursFamilles | null, nomSource: string): Lignee | null {
  const cle = couleurs?.unite_de[nomSource];
  if (!couleurs || !cle || !cle.startsWith("f:")) return null;
  const { parNom } = indexerLignes(index);
  const membres: MembreLignee[] = [];
  for (const [nom, unite] of Object.entries(couleurs.unite_de)) {
    if (unite !== cle || nom.includes("|")) continue;
    const lignes = parNom.get(nom);
    if (!lignes || lignes.length === 0) continue;
    const { debut, fin } = periodeDeLignes(lignes);
    const premiere = lignes[0];
    const c = couleurEntite(couleurs, nom, groupeDeLigne(index, premiere), ensembleDeLigne(index, premiere));
    membres.push({ nomSource: nom, nom: nomAffiche(nomsFr, nom), debut, fin, couleur: c.remplissage, contour: c.contour, courant: nom === nomSource });
  }
  membres.sort((a, b) => a.debut - b.debut || a.fin - b.fin || a.nomSource.localeCompare(b.nomSource));
  return { cle, libelle: couleurs.unites[cle] ?? cle, membres };
}

/**
 * Sépare les membres d'une lignée : d'un côté les régimes que la convention nomme (dans l'ordre où ils apparaissent), de l'autre les autres États
 * rangés avec eux (par exemple les États de l'ensemble « Royaume de France » ; Cliopatria les dessine à part, la couleur est celle de la lignée).
 */
export function separerMembres(membres: MembreLignee[], principaux: readonly string[]): { principaux: MembreLignee[]; autres: MembreLignee[] } {
  const noms = new Set(principaux);
  return { principaux: membres.filter((m) => noms.has(m.nomSource)), autres: membres.filter((m) => !noms.has(m.nomSource)) };
}

/** Si l'État figure parmi les cas écartés d'une lignée (contestés ou non lus) : de quelle lignée et pourquoi. Sinon null. */
export function exclusionDe(sources: FamillesSources | null, nomSource: string): { cle: string; famille: string; raison: string } | null {
  if (!sources) return null;
  for (const [cle, f] of Object.entries(sources.familles)) {
    const e = f.exclus.find((x) => x.nom === nomSource);
    if (e) return { cle, famille: f.nom, raison: e.raison };
  }
  return null;
}

/** Vrai pour un lien qu'on accepte d'afficher (http ou https seulement : jamais javascript:, data:…). L'adresse est posée avec `href`, jamais collée dans du HTML. */
export function lienAcceptable(url: string): boolean {
  return /^https?:\/\/[^\s"<>]+$/i.test(url);
}

/** La fiche d'un État (entité `meta`), vue à l'année de référence `annee` (ramenée dans son existence). Null si cette entité n'a aucune ligne. */
export function construireEtat(index: HistoriqueIndex, nomsFr: NomsFr | null, couleurs: CouleursFamilles | null, meta: number, annee: number): EtatFiche | null {
  const { parMeta } = indexerLignes(index);
  const lignes = parMeta.get(meta);
  if (!lignes || lignes.length === 0) return null;
  const nomSource = nomDeLigne(index, lignes[0]);
  const existence = periodeDeLignes(lignes);
  const anneeReference = Math.min(existence.fin, Math.max(existence.debut, annee));
  const segments = segmentsDeLignes(index, couleurs, lignes);
  let aireMax = segments[0];
  let aireMin = segments[0];
  for (const s of segments) {
    if (s.aire > aireMax.aire) aireMax = s;
    if (s.aire < aireMin.aire) aireMin = s;
  }
  const courant = segments.find((s) => s.debut <= anneeReference && anneeReference <= s.fin) ?? segments.find((s) => s.debut >= anneeReference) ?? segments[segments.length - 1];
  const metaPlus = index.meta[meta];
  return {
    meta,
    nomSource,
    nom: nomAffiche(nomsFr, nomSource, anneeReference),
    traduction: estTraduction(nomsFr, nomSource),
    existence,
    segments,
    aireMax: { aire: aireMax.aire, annee: aireMax.debut },
    aireMin: { aire: aireMin.aire, annee: aireMin.debut },
    appartenances: appartenancesDeLignes(index, nomsFr, nomSource, lignes),
    lignee: ligneeDe(index, nomsFr, couleurs, nomSource),
    ensembleCouleur: ensembleDeCouleur(nomsFr, couleurs, nomSource),
    homonymes: metasDuNom(index, nomSource)
      .filter((m) => m !== meta)
      .map((m) => ({ meta: m, ...periodeDeLignes(parMeta.get(m)!) })),
    anneeReference,
    couleur: courant.couleur,
    contour: courant.contour,
    wikipedia: lienWikipedia(metaPlus),
    wikidata: lienWikidata(metaPlus),
  };
}

// ---------- Affichage des nombres et de l'axe du temps ----------

/** Arrondit une superficie à 3 chiffres significatifs : les contours sont simplifiés, un chiffre plus précis serait trompeur. */
export function arrondirAire(km2: number): number {
  if (!(km2 > 0)) return 0;
  const pas = 10 ** (Math.floor(Math.log10(km2)) - 2);
  return pas >= 1 ? Math.round(km2 / pas) * pas : Math.round(km2);
}

/** « 629 000 km² » (espaces fines insécables entre les milliers). */
export function formaterAire(km2: number): string {
  const s = globalThis.atlasFormats?.surface(km2) ?? { valeur: km2, unite: "km²" };
  const v = arrondirAire(s.valeur);
  return `${globalThis.atlasFormats?.nombre(v) ?? String(v).replace(/\B(?=(\d{3})+(?!\d))/g, "\u202f")}\u00a0${s.unite}`;
}

/** Échelle verticale du graphique des superficies : de 0 à `haut` (au moins `max`), graduations rondes (1, 2 ou 5 × 10^n), au plus 5 graduations. */
export function echelleAires(max: number): { haut: number; ticks: number[] } {
  if (!(max > 0)) return { haut: 1, ticks: [0, 1] };
  const brut = max / 4;
  const puissance = 10 ** Math.floor(Math.log10(brut));
  const pas = [1, 2, 5, 10].map((m) => m * puissance).find((p) => p >= brut) ?? 10 * puissance;
  const n = Math.ceil(max / pas - 1e-9);
  const ticks: number[] = [];
  for (let i = 0; i <= n; i++) ticks.push(Math.round(i * pas * 1e6) / 1e6);
  return { haut: ticks[n], ticks };
}

/** Années rondes pour l'axe du temps (pas 1, 2 ou 5 × 10^n), sans l'année 0 qui n'existe pas dans le calendrier historique. */
export function ticksAnnees(debut: number, fin: number, maxTicks = 7): number[] {
  const etendue = Math.max(1, fin - debut);
  const brut = etendue / Math.max(1, maxTicks);
  const puissance = 10 ** Math.floor(Math.log10(brut));
  const pas = [1, 2, 5, 10].map((m) => m * puissance).find((p) => p >= brut) ?? 10 * puissance;
  const res: number[] = [];
  for (let a = Math.ceil(debut / pas) * pas; a <= fin; a += pas) if (a !== 0) res.push(a);
  return res;
}
