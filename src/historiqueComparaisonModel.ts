// ---------------------------------------------------------------------------
// Comparaison de deux cartes historiques — logique pure (sans écran, sans réseau), testée par
// scripts/historique/tester-comparaison.mjs.
//
// Demande de Martin (2026-12-26, 01 h 19) : « la comparaison de 2 cartes … avec la possibilité de comparer des
// pays (un même pays aussi), des régions géographiques etc. ». Chaque côté a donc SA date et SA zone ; une zone est
// soit un cadre préréglé (une région), soit un « pays » = une unité de couleur de couleurs.json (famille d'États,
// ensemble ou État seul), cadrée sur son territoire à la date du côté.
// (extension .ts écrite en toutes lettres : permet au script de test de lancer ce fichier tel quel avec Node)
// ---------------------------------------------------------------------------

import { ANNEE_MAX, ANNEE_MIN, bornerAnnee, groupeDeLigne, nomAffiche, nomDeLigne } from "./historiqueModel.ts";
import type { HistoriqueIndex, Ligne, NomsFr } from "./historiqueModel.ts";
import { cleUnite, ensembleDeLigne } from "./historiqueCouleurs.ts";
import type { CouleursFamilles } from "./historiqueCouleurs.ts";

/** [[sud, ouest], [nord, est]], comme les boîtes de historiqueModel.ts et de Leaflet. */
export type Boite = [[number, number], [number, number]];

/** libre = chaque carte bouge seule ; vue = même zone et même zoom ; echelle = même échelle réelle (km), chaque carte garde son centre. */
export type ModeLiaison = "libre" | "vue" | "echelle";

export type Cote = "a" | "b";

// ---------- Zones préréglées ----------
// Cadres de lecture (là où l'on regarde), pas des frontières : aucune donnée historique ici.
export type Zone = { id: string; nom: string; bornes: Boite };

export const ZONES: Zone[] = [
  { id: "monde", nom: "Monde", bornes: [[-58, -170], [78, 180]] },
  { id: "europe", nom: "Europe", bornes: [[34, -14], [62, 45]] },
  { id: "europe-ouest", nom: "Europe occidentale", bornes: [[35, -12], [60, 16]] },
  { id: "europe-est", nom: "Europe centrale et orientale", bornes: [[40, 10], [62, 50]] },
  { id: "iles-britanniques", nom: "Îles Britanniques", bornes: [[49, -11], [61, 2]] },
  { id: "mediterranee", nom: "Méditerranée et Proche-Orient", bornes: [[10, -12], [48, 70]] },
  { id: "moyen-orient", nom: "Proche et Moyen-Orient", bornes: [[12, 25], [42, 65]] },
  { id: "afrique", nom: "Afrique", bornes: [[-36, -20], [38, 55]] },
  { id: "afrique-nord", nom: "Afrique du Nord (Maghreb et Égypte)", bornes: [[18, -18], [38, 36]] },
  { id: "afrique-sub", nom: "Afrique subsaharienne", bornes: [[-36, -20], [18, 52]] },
  { id: "asie", nom: "Asie", bornes: [[-10, 55], [58, 150]] },
  { id: "asie-centrale", nom: "Asie centrale", bornes: [[34, 48], [56, 90]] },
  { id: "asie-sud", nom: "Asie du Sud", bornes: [[5, 60], [38, 95]] },
  { id: "asie-est", nom: "Asie de l'Est", bornes: [[18, 95], [55, 150]] },
  { id: "asie-sud-est", nom: "Asie du Sud-Est", bornes: [[-11, 92], [28, 141]] },
  { id: "ameriques", nom: "Amériques", bornes: [[-56, -135], [72, -30]] },
  { id: "amerique-nord", nom: "Amérique du Nord", bornes: [[14, -170], [72, -50]] },
  { id: "amerique-centrale", nom: "Amérique centrale et Caraïbes", bornes: [[7, -120], [28, -58]] },
  { id: "amerique-sud", nom: "Amérique du Sud", bornes: [[-56, -82], [14, -34]] },
  { id: "oceanie", nom: "Océanie", bornes: [[-48, 110], [0, 180]] },
];

export function zoneParId(id: string): Zone | undefined {
  return ZONES.find((z) => z.id === id);
}

// ---------- Boîtes ----------

/** La plus petite boîte qui contient toutes les boîtes données (null s'il n'y en a aucune). */
export function boiteUnion(boites: Boite[]): Boite | null {
  if (boites.length === 0) return null;
  let sud = Infinity;
  let ouest = Infinity;
  let nord = -Infinity;
  let est = -Infinity;
  for (const [[s, o], [n, e]] of boites) {
    sud = Math.min(sud, s);
    ouest = Math.min(ouest, o);
    nord = Math.max(nord, n);
    est = Math.max(est, e);
  }
  return [[sud, ouest], [nord, est]];
}

/** Ajoute une marge (part de la hauteur / de la largeur de chaque côté) pour que le territoire ne touche pas le bord de la carte. */
export function elargirBoite(b: Boite, part = 0.1): Boite {
  const [[s, o], [n, e]] = b;
  // Une boîte réduite à un point (île minuscule) reçoit une marge minimale d'un demi-degré.
  const dh = Math.max((n - s) * part, 0.5);
  const dl = Math.max((e - o) * part, 0.5);
  return [[Math.max(-85, s - dh), Math.max(-180, o - dl)], [Math.min(85, n + dh), Math.min(180, e + dl)]];
}

/** Ramène une boîte dans les limites de la carte (latitude ±85°, longitude ±180°) : la carte historique peut montrer plus que le monde. */
export function bornerBoite(b: Boite): Boite {
  const lat = (v: number) => Math.max(-85, Math.min(85, v));
  const lon = (v: number) => Math.max(-180, Math.min(180, v));
  return [[lat(b[0][0]), lon(b[0][1])], [lat(b[1][0]), lon(b[1][1])]];
}

/** Vrai quand la boîte couvre plus de 100° de longitude ou plus de 55° de latitude : un territoire éparpillé sur plusieurs continents. */
export function boiteTresEtendue(b: Boite): boolean {
  return b[1][1] - b[0][1] > 100 || b[1][0] - b[0][0] > 55;
}

export function centreBoite(b: Boite): [number, number] {
  return [(b[0][0] + b[1][0]) / 2, (b[0][1] + b[1][1]) / 2];
}

/**
 * Le zoom (fractionnaire) auquel une boîte tient exactement dans une carte de `largeur` × `hauteur` pixels dont `marge` pixels (au total, sur
 * chaque dimension) sont perdus en bordure. Même calcul que Leaflet (Mercator, tuiles de 256 px) mais SANS arrondi : la carte historique n'a que
 * des zooms entiers, et Leaflet y arrondit toujours vers le bas, si bien qu'un zoom d'ajustement de 5,98 donne 5 (échelle divisée par deux).
 */
export function zoomPourBoite(boite: Boite, largeur: number, hauteur: number, marge = 0): number {
  const [[sud, ouest], [nord, est]] = boite;
  const mercator = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (Math.max(-85.0511287798, Math.min(85.0511287798, lat)) * Math.PI) / 360));
  const dx = Math.max(1e-9, (est - ouest) / 360); // fraction de la largeur du monde
  const dy = Math.max(1e-9, (mercator(nord) - mercator(sud)) / (2 * Math.PI)); // fraction de la hauteur du monde
  return Math.log2(Math.min(Math.max(1, largeur - marge) / (256 * dx), Math.max(1, hauteur - marge) / (256 * dy)));
}

// ---------- Échelle réelle ----------
// Dans la projection de la carte (Mercator), un pixel couvre une longueur réelle proportionnelle à cos(latitude) / 2^zoom.
// Deux cartes sont donc « à la même échelle réelle » quand leur zoom « ramené à l'équateur » est le même.
// (Demande de Martin : comparer des pays de latitudes différentes sans que le nord paraisse plus grand que le sud.)

const LATITUDE_MAX_ECHELLE = 80; // au-delà, cos(latitude) tend vers 0 : on borne pour rester raisonnable

function logCosinus(latitude: number): number {
  const l = Math.max(-LATITUDE_MAX_ECHELLE, Math.min(LATITUDE_MAX_ECHELLE, latitude));
  return Math.log2(Math.cos((l * Math.PI) / 180));
}

/** Zoom équivalent à l'équateur : le même nombre pour deux cartes à la même échelle réelle. */
export function zoomEquateur(zoom: number, latitude: number): number {
  return zoom - logCosinus(latitude);
}

/** Zoom à employer à cette latitude pour obtenir l'échelle réelle donnée par un zoom ramené à l'équateur. */
export function zoomLocal(zoomEquat: number, latitude: number): number {
  return zoomEquat + logCosinus(latitude);
}

/** Le zoom ramené à l'équateur qui fait tenir toutes les zones demandées : le plus petit (l'échelle la plus large) des zooms d'ajustement. */
export function zoomEquateurCommun(cotes: { zoom: number; latitude: number }[]): number {
  return Math.min(...cotes.map((c) => zoomEquateur(c.zoom, c.latitude)));
}

/**
 * Zooms à appliquer à plusieurs cartes pour qu'elles aient la même échelle réelle ET que chaque zone tienne :
 * on prend l'échelle la plus large parmi les zooms d'ajustement demandés.
 */
export function zoomsMemeEchelle(cotes: { zoom: number; latitude: number }[]): number[] {
  if (cotes.length === 0) return [];
  const commun = zoomEquateurCommun(cotes);
  return cotes.map((c) => zoomLocal(commun, c.latitude));
}

// ---------- Dates ----------

/** Année proposée pour la carte B quand on ouvre la comparaison depuis l'année A : un siècle plus tard (un siècle plus tôt si A est trop récente). */
export function anneeParDefautDeB(anneeA: number): number {
  const a = bornerAnnee(anneeA);
  return a + 100 <= ANNEE_MAX ? a + 100 : Math.max(ANNEE_MIN, a - 100);
}

// ---------- Unités de couleur (« pays », lignées) ----------

export type GenreUnite = "famille" | "ensemble" | "etat";

export type Unite = {
  /**
   * Clé de couleurs.json : « f:france », « g:Holy Roman Empire », « e:Osroene ». Un État rangé dans une lignée ou dans un ensemble de couleurs
   * a la clé « s:<nom d'origine> » (il n'a pas de couleur propre : on peut seulement le chercher et cadrer la carte sur lui).
   */
  cle: string;
  genre: GenreUnite;
  /** Nom affiché (français si connu). */
  libelle: string;
  /** Nom d'origine (anglais) pour un État ou un ensemble ; « » pour une famille. */
  source: string;
  /** Texte de recherche normalisé (nom français + nom d'origine). */
  recherche: string;
  /** Pour une famille : noms (français et d'origine) de ses États, normalisés — recherche de second rang. */
  secondaire: string;
  /** Pour un État rangé dans une lignée : le libellé de cette lignée. */
  lignee?: string;
  /** Pour un État rangé dans un ensemble de couleurs de Cliopatria : le libellé de cet ensemble. */
  ensemble?: string;
};

/** « Œuvres  d'été » → « oeuvres d ete » : sans accents ni ponctuation, en minuscules. */
export function normaliser(texte: string): string {
  return texte
    .replace(/œ/gi, "oe")
    .replace(/æ/gi, "ae")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function genreDeCle(cle: string): GenreUnite {
  return cle.startsWith("f:") ? "famille" : cle.startsWith("g:") ? "ensemble" : "etat";
}

/** Toutes les unités de couleur qu'on peut choisir comme « pays » à comparer. */
export function listerUnites(couleurs: CouleursFamilles | null, nomsFr: NomsFr | null): Unite[] {
  if (!couleurs) return [];
  const membres = new Map<string, string[]>();
  for (const [cleEtat, unite] of Object.entries(couleurs.unite_de)) {
    if (!unite.startsWith("f:") || cleEtat.includes("|")) continue; // seulement les États propres de la famille
    let liste = membres.get(unite);
    if (!liste) membres.set(unite, (liste = []));
    liste.push(cleEtat, nomAffiche(nomsFr, cleEtat));
  }
  const res: Unite[] = [];
  // Les États rangés dans une lignée ou un ensemble de couleurs sont aussi cherchables un par un (cadrer sur la métropole plutôt que sur tout l'empire).
  for (const [cleEtat, unite] of Object.entries(couleurs.unite_de)) {
    if (!(unite.startsWith("f:") || unite.startsWith("g:")) || cleEtat.includes("|")) continue;
    const libelle = nomAffiche(nomsFr, cleEtat);
    const parent = unite.startsWith("f:") ? { lignee: couleurs.unites[unite] } : { ensemble: nomAffiche(nomsFr, couleurs.unites[unite] ?? unite.slice(2)) };
    res.push({ cle: "s:" + cleEtat, genre: "etat", libelle, source: cleEtat, recherche: normaliser(libelle + " " + cleEtat), secondaire: "", ...parent });
  }
  for (const [cle, libelleBrut] of Object.entries(couleurs.unites)) {
    const genre = genreDeCle(cle);
    const source = genre === "famille" ? "" : libelleBrut;
    const libelle = genre === "famille" ? libelleBrut : nomAffiche(nomsFr, libelleBrut);
    res.push({
      cle,
      genre,
      libelle,
      source,
      recherche: normaliser(libelle + " " + source),
      secondaire: normaliser((membres.get(cle) ?? []).join(" ")),
    });
  }
  return res;
}

/**
 * Ce qui s'écrit sous le nom d'un résultat de recherche : « lignée d'États · 462 – 2024 », « État de la lignée « France » · 1873 – 1940 · French Third Republic ».
 * Le nom d'origine (anglais) est ajouté pour un État quand il diffère du nom affiché : il départage deux États qui se disent pareil en français.
 */
export function detailUnite(u: Pick<Unite, "genre" | "lignee" | "ensemble" | "libelle" | "source">, periode: string | null): string {
  const genre = u.lignee ? `État de la lignée « ${u.lignee} »` : u.ensemble ? `État de l'ensemble « ${u.ensemble} »` : u.genre === "famille" ? "lignée d'États" : u.genre === "ensemble" ? "ensemble" : "État";
  const origine = u.genre === "etat" && u.source && u.source !== u.libelle ? u.source : null;
  return [genre, periode, origine].filter(Boolean).join(" · ");
}

const ORDRE_GENRE: Record<GenreUnite, number> = { famille: 0, ensemble: 1, etat: 2 };

/**
 * Recherche d'une unité par son nom (français ou d'origine), insensible aux accents et aux majuscules.
 * Ordre : nom exact, début du nom, début d'un mot, texte contenu, puis nom d'un État de la famille ; à égalité
 * les familles d'abord, puis les noms courts.
 */
export function chercherUnites(unites: Unite[], requete: string, max = 12): Unite[] {
  const q = normaliser(requete);
  if (q.length < 2) return [];
  const rang = (u: Unite): number => {
    const p = u.recherche;
    if (p === q) return 0;
    if (p.startsWith(q)) return 1;
    if ((" " + p).includes(" " + q)) return 2;
    if (p.includes(q)) return 3;
    if ((" " + u.secondaire).includes(" " + q)) return 4;
    return 99;
  };
  return unites
    .map((u) => ({ u, r: rang(u) }))
    .filter((x) => x.r < 99)
    .sort((x, y) => x.r - y.r || ORDRE_GENRE[x.u.genre] - ORDRE_GENRE[y.u.genre] || x.u.libelle.length - y.u.libelle.length || x.u.libelle.localeCompare(y.u.libelle, "fr"))
    .slice(0, max)
    .map((x) => x.u);
}

export type InfoUnite = {
  cle: string;
  /** Lignes où l'État lui-même appartient à l'unité (sans les colonies et vassaux colorés comme elle par leur ensemble du moment). */
  propres: Ligne[];
  /** Toutes les lignes colorées comme l'unité, colonies et vassaux compris. */
  toutes: Ligne[];
};

/**
 * Pour chaque unité de couleur, les lignes qui en font partie. La couleur d'une ligne suit la même règle que la carte
 * (cleUnite : exception « État|ensemble » si elle existe) ; « propres » écarte les lignes qui ne sont de l'unité que par leur
 * ensemble du moment (une colonie française n'est pas « la France » pour cadrer la France).
 */
export function indexerUnites(index: HistoriqueIndex, couleurs: CouleursFamilles | null): Map<string, InfoUnite> {
  const res = new Map<string, InfoUnite>();
  const prendre = (cle: string): InfoUnite => {
    let i = res.get(cle);
    if (!i) res.set(cle, (i = { cle, propres: [], toutes: [] }));
    return i;
  };
  for (const ligne of index.lignes) {
    const nomSource = nomDeLigne(index, ligne);
    const groupe0 = groupeDeLigne(index, ligne);
    const unite = cleUnite(couleurs, nomSource, groupe0, ensembleDeLigne(index, ligne));
    const info = prendre(unite);
    info.toutes.push(ligne);
    if (cleUnite(couleurs, nomSource, groupe0, "") === unite) info.propres.push(ligne);
  }
  return res;
}

/** Pour chaque État rangé dans une lignée ou un ensemble de couleurs (clé « s:<nom> »), ses lignes : de quoi cadrer la carte sur lui seul. */
export function indexerEtatsRanges(index: HistoriqueIndex, couleurs: CouleursFamilles | null): Map<string, InfoUnite> {
  const res = new Map<string, InfoUnite>();
  if (!couleurs) return res;
  for (const ligne of index.lignes) {
    const nomSource = nomDeLigne(index, ligne);
    const unite = couleurs.unite_de[nomSource] ?? "";
    if (!(unite.startsWith("f:") || unite.startsWith("g:"))) continue;
    const cle = "s:" + nomSource;
    let info = res.get(cle);
    if (!info) res.set(cle, (info = { cle, propres: [], toutes: [] }));
    info.propres.push(ligne);
    info.toutes.push(ligne);
  }
  return res;
}

/** Les lignes qui servent à cadrer l'unité : ses propres États ; à défaut (ensemble pur) toutes ses lignes. */
export function lignesDeCadrage(info: InfoUnite): Ligne[] {
  return info.propres.length > 0 ? info.propres : info.toutes;
}

export function lignesALAnneeParmi(lignes: Ligne[], annee: number): Ligne[] {
  return lignes.filter((l) => l[1] <= annee && annee <= l[2]);
}

/** Écarte les très petits territoires (moins de 5 % du plus grand) : un îlot lointain ne doit pas faire dézoomer tout le cadrage. */
export function lignesPrincipales(lignes: Ligne[], seuil = 0.05): Ligne[] {
  if (lignes.length === 0) return [];
  const plusGrande = Math.max(...lignes.map((l) => l[5]));
  return lignes.filter((l) => l[5] >= plusGrande * seuil);
}

/** Première et dernière année où ces lignes existent (null si la liste est vide). */
export function bornesDeLignes(lignes: Ligne[]): { debut: number; fin: number } | null {
  if (lignes.length === 0) return null;
  let debut = Infinity;
  let fin = -Infinity;
  for (const l of lignes) {
    debut = Math.min(debut, l[1]);
    fin = Math.max(fin, l[2]);
  }
  return { debut, fin };
}

/** L'année où cadrer : `annee` si l'une des lignes existe alors, sinon l'année d'existence la plus proche (null si aucune ligne). */
export function anneeLaPlusProche(lignes: Ligne[], annee: number): number | null {
  if (lignes.length === 0) return null;
  let meilleure = annee;
  let ecart = Infinity;
  for (const l of lignes) {
    if (l[1] <= annee && annee <= l[2]) return annee;
    const proche = annee < l[1] ? l[1] : l[2];
    const e = Math.abs(proche - annee);
    if (e < ecart) {
      ecart = e;
      meilleure = proche;
    }
  }
  return meilleure;
}

// ---------- Étiquettes ----------

export const HAUTEUR_ETIQUETTE = 18;

export type CandidatEtiquette = {
  /** Centre de l'étiquette, en pixels d'écran. */
  cx: number;
  cy: number;
  largeurTexte: number;
  /** Taille du territoire à l'écran (boîte de son plus grand morceau). */
  largeurTerritoire: number;
  hauteurTerritoire: number;
};

/**
 * Indices des étiquettes à poser, dans l'ordre donné (les premiers passent en premier : les plus grands territoires) :
 * le nom doit tenir dans son territoire et ne chevauche jamais une étiquette déjà posée.
 */
export function choisirEtiquettes(candidats: CandidatEtiquette[]): number[] {
  const posees: { x0: number; y0: number; x1: number; y1: number }[] = [];
  const choisies: number[] = [];
  candidats.forEach((c, i) => {
    if (c.largeurTerritoire < c.largeurTexte || c.hauteurTerritoire < HAUTEUR_ETIQUETTE) return;
    const b = { x0: c.cx - c.largeurTexte / 2, x1: c.cx + c.largeurTexte / 2, y0: c.cy - HAUTEUR_ETIQUETTE / 2, y1: c.cy + HAUTEUR_ETIQUETTE / 2 };
    if (posees.some((p) => b.x0 < p.x1 && b.x1 > p.x0 && b.y0 < p.y1 && b.y1 > p.y0)) return;
    posees.push(b);
    choisies.push(i);
  });
  return choisies;
}

/** Largeur estimée d'un nom à l'écran (police de 11 px), comme sur la carte historique. */
export function largeurEstimeeNom(nom: string): number {
  return nom.length * 6.3 + 10;
}
