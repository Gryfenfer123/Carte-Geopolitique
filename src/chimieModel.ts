// Dossier « Chimie » — logique pure (aucun accès au DOM, à la base ou au réseau), donc testable.
// Contient : types, familles chimiques, recherche, filtres, coloration par propriété, comparaison, quiz, et les rubriques d'une fiche.
// Données : public/data/chimie/elements.json (scripts/chimie/generer.py). Sources : docs/sources/chimie.md.
import type { SectionEd } from "./ficheEditionModel";

export type Isotope = { a: number; ab?: number; t?: number; u?: string; rad: boolean };
export type PhotoChimie = { f: string; c: string; l: string | null };
export type ElementChimie = {
  /** Photographie libre de Wikimedia Commons (fichier, « auteur, licence », légende) ; null quand il n'en existe pas. */
  photo?: PhotoChimie | null;
  z: number; s: string; fr: string; en: string;
  g: number | null; p: number; row: number; col: number; bloc: string; cat: string;
  m: number | null; mi: number | null; nm: number | null;
  ec: string; couches: number[];
  etat: "solide" | "liquide" | "gaz" | null;
  d: number | null; pf: number | null; pe: number | null;
  reseau: string | null; reseauCode: string | null;
  cond: string; ctherm: number | null; mag: string | null;
  en_p: number | null; ox: number[]; rat: number | null; rcov: number | null; ei: number | null;
  radio: boolean; art: boolean;
  an: number | null; dec: string; ancien: boolean;
  croute: number | null; mer: number | null;
  iso: Isotope[];
  /** Principaux producteurs en 2025 (USGS) : nature de la mesure, unité, [pays, valeur]. */
  prod: { n: string; u: string; l: [string, number][] } | null;
  /** Dureté : Mohs, Vickers (MPa), Brinell (MPa), en texte (plages possibles). */
  dur?: { m: string | null; v: string | null; b: string | null } | null;
  /** Résistivité électrique à 20 °C, en nΩ·m. */
  res?: number | null;
  incert: string | null;
  origine: string; nature: string; usages: { d: string; t: string }[]; eco: string; prec: string;
};

export type Famille = { id: string; nom: string; court: string; metal: boolean | null; texte: string };
export const FAMILLES: Famille[] = [
  { id: "alcalin", nom: "Métaux alcalins", court: "Alcalins", metal: true, texte: "Groupe 1 (sauf l'hydrogène) : métaux mous, très réactifs avec l'eau." },
  { id: "alcalino-terreux", nom: "Métaux alcalino-terreux", court: "Alcalino-terreux", metal: true, texte: "Groupe 2 : métaux assez réactifs, qui donnent des ions de charge 2+." },
  { id: "transition", nom: "Métaux de transition", court: "Transition", metal: true, texte: "Groupes 3 à 12 : métaux durs, bons conducteurs, aux composés souvent colorés." },
  { id: "post-transition", nom: "Métaux post-transition", court: "Post-transition", metal: true, texte: "Métaux plus mous et plus fusibles, situés après les métaux de transition." },
  { id: "metalloide", nom: "Métalloïdes", court: "Métalloïdes", metal: null, texte: "À la frontière des métaux et des non-métaux : semi-conducteurs pour la plupart." },
  { id: "non-metal", nom: "Non-métaux", court: "Non-métaux", metal: false, texte: "Éléments non métalliques (hydrogène, carbone, azote, oxygène, phosphore, soufre, sélénium)." },
  { id: "halogene", nom: "Halogènes", court: "Halogènes", metal: false, texte: "Groupe 17 : non-métaux très réactifs qui forment des sels avec les métaux." },
  { id: "gaz-noble", nom: "Gaz nobles", court: "Gaz nobles", metal: false, texte: "Groupe 18 : gaz presque inertes chimiquement." },
  { id: "lanthanide", nom: "Lanthanides", court: "Lanthanides", metal: true, texte: "Éléments 57 à 71 (terres rares avec le scandium et l'yttrium)." },
  { id: "actinide", nom: "Actinides", court: "Actinides", metal: true, texte: "Éléments 89 à 103, tous radioactifs." },
];
export const famille = (id: string): Famille => FAMILLES.find((f) => f.id === id) ?? FAMILLES[2];

/** Convention retenue pour les cas limites, à afficher dans la légende : aucune classification n'est présentée comme absolue. */
export const NOTE_CLASSIFICATION =
  "Les frontières entre familles dépendent des conventions. Ici : lanthanides = éléments 57 à 71 et actinides = 89 à 103 ; le groupe 12 (zinc, cadmium, mercure) est rangé parmi les métaux de transition ; " +
  "bore, silicium, germanium, arsenic, antimoine et tellure sont des métalloïdes ; polonium et astate sont classés selon l'usage le plus courant. " +
  "Les éléments les plus lourds (à partir de 104) sont classés d'après leur position : leurs propriétés ne sont pas mesurées.";

export const normaliser = (s: string): string => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

/** Recherche instantanée par nom français ou anglais, symbole ou numéro atomique. Renvoie les numéros atomiques trouvés. */
export function rechercher(els: ElementChimie[], saisie: string): Set<number> {
  const q = normaliser(saisie);
  const res = new Set<number>();
  if (!q) return res;
  if (/^\d+$/.test(q)) {
    const n = Number(q);
    els.forEach((e) => e.z === n && res.add(e.z));
    return res;
  }
  // Un symbole exact l'emporte : « cu » désigne le cuivre, pas le curium.
  const parSymbole = els.filter((e) => normaliser(e.s) === q);
  if (parSymbole.length) return new Set(parSymbole.map((e) => e.z));
  els.forEach((e) => {
    if (normaliser(e.fr).startsWith(q) || normaliser(e.en).startsWith(q)) res.add(e.z);
    else if (q.length >= 3 && (normaliser(e.fr).includes(q) || normaliser(e.en).includes(q))) res.add(e.z);
  });
  return res;
}

export type Filtres = {
  famille: string | "";
  metal: "" | "metaux" | "metalloides" | "non-metaux";
  origine: "" | "naturel" | "artificiel";
  radio: "" | "radioactif" | "stable";
  etat: "" | "solide" | "liquide" | "gaz" | "inconnu";
};
export const FILTRES_VIDES: Filtres = { famille: "", metal: "", origine: "", radio: "", etat: "" };
export const filtresActifs = (f: Filtres): boolean => Object.values(f).some(Boolean);

export function correspond(e: ElementChimie, f: Filtres): boolean {
  if (f.famille && e.cat !== f.famille) return false;
  if (f.metal) {
    const m = famille(e.cat).metal;
    if (f.metal === "metaux" && m !== true) return false;
    if (f.metal === "non-metaux" && m !== false) return false;
    if (f.metal === "metalloides" && m !== null) return false;
  }
  if (f.origine === "naturel" && e.art) return false;
  if (f.origine === "artificiel" && !e.art) return false;
  if (f.radio === "radioactif" && !e.radio) return false;
  if (f.radio === "stable" && e.radio) return false;
  if (f.etat === "inconnu" ? e.etat !== null : f.etat && e.etat !== f.etat) return false;
  return true;
}

// ---------- Formats (français) ----------
const nf = (x: number, max = 4): string => new Intl.NumberFormat("fr-FR", { maximumSignificantDigits: max }).format(x);
export const NON_RENSEIGNE = "Non renseigné";
export const kelvinEnC = (k: number): number => Math.round((k - 273.15) * 100) / 100;
export const fmtTemp = (k: number | null): string => (k === null ? NON_RENSEIGNE : `${nf(kelvinEnC(k), 5)} °C (${nf(k, 5)} K)`);
/** Masse atomique relative ; sans valeur standard, nombre de masse de l'isotope le plus stable entre crochets. */
export function fmtMasse(e: ElementChimie): string {
  if (e.m !== null) return nf(e.m, 7) + (e.mi ? ` ± ${nf(e.mi, 2)}` : "");
  return e.nm !== null ? `[${e.nm}]` : NON_RENSEIGNE;
}
export const fmtMasseCourte = (e: ElementChimie): string => (e.m !== null ? nf(e.m, 5) : e.nm !== null ? `[${e.nm}]` : "");
export function fmtDensite(e: ElementChimie): string {
  if (e.d === null) return NON_RENSEIGNE;
  return e.etat === "gaz" ? `${nf(e.d * 1000, 4)} g/L (gaz ; conditions non précisées par la base)` : `${nf(e.d, 5)} g/cm³`;
}
export const fmtOx = (e: ElementChimie): string => (e.ox.length ? e.ox.map((n) => (n > 0 ? "+" + n : String(n))).join(", ") : NON_RENSEIGNE);
export const etatLibelle = (e: ElementChimie): string => (e.etat ? { solide: "Solide", liquide: "Liquide", gaz: "Gaz" }[e.etat] : "Non déterminé (non mesuré)");
export function fmtIso(i: Isotope): string {
  const nom = `${i.a}`;
  if (!i.rad) return `${nom} : stable${i.ab ? `, abondance naturelle ${nf(i.ab, 4)} %` : ""}`;
  return `${nom} : radioactif${i.t !== undefined ? `, période ${nf(i.t, 4)} ${i.u ?? ""}` : ""}${i.ab ? `, abondance naturelle ${nf(i.ab, 4)} %` : ""}`;
}
export const fmtAbondance = (mgkg: number | null): string => (mgkg === null ? NON_RENSEIGNE : `${nf(mgkg, 3)} mg/kg (${nf(mgkg / 10000, 3)} %)`);

// ---------- Coloration par propriété ----------
export type Propriete = { id: string; nom: string; unite: string; log: boolean; valeur: (e: ElementChimie) => number | null };
export const PROPRIETES: Propriete[] = [
  { id: "masse", nom: "Masse atomique", unite: "", log: false, valeur: (e) => e.m },
  { id: "en", nom: "Électronégativité (Pauling)", unite: "", log: false, valeur: (e) => e.en_p },
  { id: "densite", nom: "Masse volumique", unite: "g/cm³", log: true, valeur: (e) => (e.etat === "gaz" ? null : e.d) },
  { id: "pf", nom: "Point de fusion", unite: "°C", log: false, valeur: (e) => (e.pf === null ? null : kelvinEnC(e.pf)) },
  { id: "pe", nom: "Point d'ébullition", unite: "°C", log: false, valeur: (e) => (e.pe === null ? null : kelvinEnC(e.pe)) },
  { id: "ei", nom: "Première énergie d'ionisation", unite: "eV", log: false, valeur: (e) => e.ei },
  { id: "rat", nom: "Rayon atomique", unite: "pm", log: false, valeur: (e) => e.rat },
  { id: "croute", nom: "Abondance dans la croûte terrestre", unite: "mg/kg", log: true, valeur: (e) => (e.croute && e.croute > 0 ? e.croute : null) },
];
export const COULEURS_ETAT: Record<string, string> = { solide: "#6b7280", liquide: "#2f80ed", gaz: "#e07b39", inconnu: "#d1d5db" };

/** Position (0 à 1) d'une valeur dans l'échelle des valeurs disponibles ; `null` si la donnée manque. */
export function positionEchelle(p: Propriete, e: ElementChimie, bornes: [number, number]): number | null {
  const v = p.valeur(e);
  if (v === null) return null;
  const f = (x: number) => (p.log ? Math.log10(Math.max(x, 1e-9)) : x);
  const [a, b] = [f(bornes[0]), f(bornes[1])];
  return b === a ? 0.5 : Math.min(1, Math.max(0, (f(v) - a) / (b - a)));
}
export function bornesPropriete(p: Propriete, els: ElementChimie[]): [number, number] {
  const vs = els.map((e) => p.valeur(e)).filter((v): v is number => v !== null);
  return vs.length ? [Math.min(...vs), Math.max(...vs)] : [0, 1];
}
/** Dégradé clair → foncé (teinte fixe), lisible en mode clair et sombre grâce à la lumière qui varie. */
export const couleurEchelle = (t: number): string => `hsl(${220 - Math.round(t * 200)} 70% ${Math.round(88 - t * 48)}%)`;

// ---------- Recherche d'une propriété ou d'une utilisation ----------
export type Trouve = { e: ElementChimie; extrait: string };
/** Cherche un mot dans les utilisations, la présence naturelle et les précautions ; ne répond que si le texte le dit. */
export function chercherUsage(els: ElementChimie[], saisie: string): Trouve[] {
  const q = normaliser(saisie);
  if (q.length < 3) return [];
  const out: Trouve[] = [];
  for (const e of els) {
    const textes = [...e.usages.map((u) => u.t), e.nature, e.eco, e.prec];
    const t = textes.find((x) => normaliser(x).includes(q));
    if (t) {
      const i = normaliser(t).indexOf(q);
      const debut = Math.max(0, i - 50);
      out.push({ e, extrait: (debut > 0 ? "…" : "") + t.slice(debut, i + q.length + 70) + (i + q.length + 70 < t.length ? "…" : "") });
    }
  }
  return out;
}

// ---------- Comparaison ----------
export const COMPARAISON_MAX = 4;
export function basculerSelection(sel: number[], z: number): number[] {
  if (sel.includes(z)) return sel.filter((x) => x !== z);
  return sel.length >= COMPARAISON_MAX ? sel : [...sel, z];
}
const premiersUsages = (e: ElementChimie): string => e.usages.slice(0, 2).map((u) => `${u.d} : ${u.t}`).join(" ");
const reactivite = (e: ElementChimie): string => {
  const r: Record<string, string> = { alcalin: "Très réactif (réagit vivement avec l'eau).", "alcalino-terreux": "Réactif (surtout les plus lourds).", halogene: "Très réactif (oxydant).", "gaz-noble": "Presque inerte.", "non-metal": "Réactivité variable selon l'élément.", metalloide: "Réactivité intermédiaire.", transition: "Réactivité variable ; beaucoup résistent à la corrosion.", "post-transition": "Réactivité modérée.", lanthanide: "Réactifs : s'oxydent à l'air.", actinide: "Réactifs et radioactifs." };
  return r[e.cat] + " (tendance de la famille, pas une mesure de l'élément seul.)";
};
export function lignesComparaison(els: ElementChimie[]): { l: string; v: string[] }[] {
  return [
    { l: "Numéro atomique", v: els.map((e) => String(e.z)) },
    { l: "Masse atomique", v: els.map(fmtMasse) },
    { l: "Famille chimique", v: els.map((e) => famille(e.cat).nom) },
    { l: "État physique (ambiant)", v: els.map(etatLibelle) },
    { l: "Masse volumique", v: els.map(fmtDensite) },
    { l: "Point de fusion", v: els.map((e) => fmtTemp(e.pf)) },
    { l: "Point d'ébullition", v: els.map((e) => fmtTemp(e.pe)) },
    { l: "Électronégativité (Pauling)", v: els.map((e) => (e.en_p === null ? NON_RENSEIGNE : String(e.en_p))) },
    { l: "Configuration électronique", v: els.map((e) => e.ec) },
    { l: "Réactivité", v: els.map(reactivite) },
    { l: "Principales utilisations", v: els.map((e) => premiersUsages(e) || NON_RENSEIGNE) },
    { l: "Présence naturelle", v: els.map((e) => e.nature) },
    { l: "Importance économique", v: els.map((e) => e.eco) },
  ];
}

// ---------- Quiz ----------
export type Niveau = "facile" | "moyen" | "difficile";
export type Question = { enonce: string; choix: string[]; bonne: number; explication: string };
export type Alea = () => number;
const tirer = <T,>(a: T[], r: Alea): T => a[Math.floor(r() * a.length)];
function melanger<T>(a: T[], r: Alea): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}
function distracteurs<T>(pool: T[], bonne: T, n: number, r: Alea, egal: (a: T, b: T) => boolean = (a, b) => a === b): T[] {
  return melanger(pool.filter((x) => !egal(x, bonne)), r).slice(0, n);
}
function qcm(enonce: string, bonne: string, mauvais: string[], explication: string, r: Alea): Question {
  const choix = melanger([bonne, ...mauvais], r);
  return { enonce, choix, bonne: choix.indexOf(bonne), explication };
}
const courants = (els: ElementChimie[]): ElementChimie[] => els.filter((e) => e.z <= 86 && e.z !== 43 && e.z !== 61);

export function genererQuestion(els: ElementChimie[], niveau: Niveau, r: Alea = Math.random): Question {
  const pool = niveau === "difficile" ? els : courants(els);
  const e = tirer(niveau === "facile" ? pool.filter((x) => x.z <= 54) : pool, r);
  const autres = (n: number) => distracteurs(pool, e, n, r, (a, b) => a.z === b.z);
  const type = niveau === "facile" ? tirer([0, 1, 2], r) : niveau === "moyen" ? tirer([3, 4, 5, 6], r) : tirer([7, 8, 9], r);
  switch (type) {
    case 0: return qcm(`Quel est le symbole chimique de l'élément « ${e.fr} » ?`, e.s, autres(3).map((x) => x.s), `${e.fr} a pour symbole ${e.s} (numéro atomique ${e.z}).`, r);
    case 1: return qcm(`Quel élément a pour symbole « ${e.s} » ?`, e.fr, autres(3).map((x) => x.fr), `${e.s} est le symbole de ${e.fr.toLowerCase()} (${e.en}).`, r);
    case 2: return qcm(`Quel est le numéro atomique de l'élément « ${e.fr} » ?`, String(e.z), distracteurs(pool.map((x) => String(x.z)), String(e.z), 3, r), `${e.fr} possède ${e.z} proton${e.z > 1 ? "s" : ""} : son numéro atomique est ${e.z}.`, r);
    case 3: return qcm(`À quelle famille chimique appartient « ${e.fr} » (${e.s}) ?`, famille(e.cat).nom, distracteurs(FAMILLES.map((f) => f.nom), famille(e.cat).nom, 3, r), `${e.fr} est classé parmi les ${famille(e.cat).nom.toLowerCase()}. ${famille(e.cat).texte}`, r);
    case 4: {
      const q = pool.filter((x) => x.g !== null);
      const f = tirer(q, r);
      return qcm(`Dans quel groupe (colonne) du tableau se trouve « ${f.fr} » ?`, String(f.g), distracteurs(Array.from({ length: 18 }, (_, i) => String(i + 1)), String(f.g), 3, r), `${f.fr} est dans le groupe ${f.g}, période ${f.p}.`, r);
    }
    case 5: {
      const f = tirer(pool.filter((x) => x.etat !== null), r);
      const nom = { solide: "Solide", liquide: "Liquide", gaz: "Gaz" } as const;
      return qcm(`Quel est l'état de « ${f.fr} » à température ambiante ?`, nom[f.etat!], distracteurs(["Solide", "Liquide", "Gaz"], nom[f.etat!], 2, r), `À température ambiante, ${f.fr.toLowerCase()} est ${nom[f.etat!].toLowerCase()} (fusion ${fmtTemp(f.pf)}, ébullition ${fmtTemp(f.pe)}).`, r);
    }
    case 6: return qcm(`Quel élément est un ${famille(e.cat).court.toLowerCase().replace(/s$/, "")} parmi ces propositions ?`, e.fr, distracteurs(pool.filter((x) => x.cat !== e.cat), e, 3, r, (a, b) => a.z === b.z).map((x) => x.fr), `${e.fr} fait partie des ${famille(e.cat).nom.toLowerCase()}.`, r);
    case 7: {
      const f = tirer(pool.filter((x) => x.ec), r);
      return qcm(`Quelle est la configuration électronique de « ${f.fr} » ?`, f.ec, distracteurs(pool.map((x) => x.ec), f.ec, 3, r), `L'atome neutre de ${f.fr.toLowerCase()} a ${f.z} électrons répartis ainsi : ${f.ec}.`, r);
    }
    case 8: {
      const q = melanger(pool.filter((x) => x.en_p !== null), r).slice(0, 4);
      const max = q.reduce((a, b) => (b.en_p! > a.en_p! ? b : a));
      return qcm("Lequel de ces éléments est le plus électronégatif (échelle de Pauling) ?", max.fr, q.filter((x) => x.z !== max.z).map((x) => x.fr), q.map((x) => `${x.fr} : ${x.en_p}`).join(" ; ") + ".", r);
    }
    default: {
      const f = tirer(pool.filter((x) => x.usages.length && x.z <= 83), r);
      const u = f.usages[0];
      return qcm(`Quel élément est associé à cette utilisation ? « ${u.t} »`, f.fr, distracteurs(pool.filter((x) => x.usages.length), f, 3, r, (a, b) => a.z === b.z).map((x) => x.fr), `C'est ${f.fr.toLowerCase()} (${f.s}). Domaine : ${u.d}.`, r);
    }
  }
}

// ---------- Rubriques d'une fiche (A à H) ----------
const L = (l: string, t: string | null | undefined) => ({ l, t: t && t.length ? t : NON_RENSEIGNE });
export const TITRE_PHOTO = "Illustrations";
export function sectionsFiche(e: ElementChimie): SectionEd[] {
  const fam = famille(e.cat);
  const sec: SectionEd[] = [];
  sec.push({ titre: "Identification générale", lignes: [
    L("Nom français", e.fr), L("Nom anglais", e.en), L("Symbole chimique", e.s), L("Numéro atomique", String(e.z)),
    L("Masse atomique relative", fmtMasse(e) + (e.m === null ? " — nombre de masse de l'isotope le plus stable connu : il n'existe pas de masse atomique standard pour cet élément" : "")),
    L("Groupe et période", `${e.g ? `Groupe ${e.g}` : e.z >= 89 ? "Série des actinides (groupe 3 selon certaines conventions)" : "Série des lanthanides (groupe 3 selon certaines conventions)"}, période ${e.p}`),
    L("Famille chimique", fam.nom), L("Classification", e.incert ?? `Classé parmi les ${fam.nom.toLowerCase()} (convention du site).`),
    L("Origine du nom", e.origine),
    L("Découverte ou première identification", e.an ? `${e.an} — ${e.dec}` : e.dec),
  ] });
  sec.push({ titre: "Propriétés physiques", lignes: [
    L("État à température ambiante", etatLibelle(e)), L("Masse volumique", fmtDensite(e)), L("Point de fusion", fmtTemp(e.pf)), L("Point d'ébullition", fmtTemp(e.pe)),
    L("Structure cristalline", e.reseau ? `${e.reseau} (schématisée ci-dessous)` : null), L("Conductivité électrique", e.z >= 104 ? null : e.res != null ? `Résistivité de ${nf(e.res, 4)} nΩ·m à 20 °C (plus elle est faible, mieux le métal conduit) ; ${e.cond.toLowerCase()}` : e.cond + " (indication qualitative de la famille ; pas de mesure retenue)"),
    L("Dureté (échelle de Mohs)", e.dur?.m ? `${e.dur.m} (indicatif : dépend beaucoup de l'état du métal)` : null),
    L("Dureté Vickers", e.dur?.v ? `${e.dur.v} MPa` : null), L("Dureté Brinell", e.dur?.b ? `${e.dur.b} MPa` : null),
    L("Conductivité thermique", e.ctherm === null ? null : `${nf(e.ctherm, 4)} W/(m·K)`),
    L("Propriétés magnétiques", e.mag ?? "Rien de notable à température ambiante."),
  ] });
  sec.push({ titre: "Propriétés atomiques et chimiques", lignes: [
    L("Configuration électronique", e.ec), L("Nombre de protons", String(e.z)), L("Nombre d'électrons (atome neutre)", String(e.z)),
    L("Électronégativité (Pauling)", e.en_p === null ? null : String(e.en_p)), L("États d'oxydation courants", fmtOx(e)),
    L("Rayon atomique", e.rat === null ? null : `${e.rat} pm (valeur calculée)`), L("Rayon covalent", e.rcov === null ? null : `${e.rcov} pm (valeur estimée)`),
    L("Première énergie d'ionisation", e.ei === null ? null : `${nf(e.ei, 5)} eV`),
    L("Réactivité chimique", reactivite(e)),
  ] });
  sec.push({ titre: "Isotopes", lignes: [
    ...e.iso.map((i) => ({ l: `Isotope ${i.a}`, t: fmtIso(i) + ` ; ${i.a - e.z} neutrons` })),
    L("Remarque", "Seuls les isotopes naturels et les plus longévifs sont listés. La période est la durée au bout de laquelle la moitié des noyaux s'est désintégrée."),
  ] });
  sec.push({ titre: "Présence dans la nature", lignes: [
    L("Origine", e.art ? "Élément produit artificiellement (réacteur ou accélérateur de particules)." : e.radio ? "Naturel, mais seulement sous forme de traces issues de la désintégration d'autres éléments." : "Présent dans la nature."),
    L("Minerais, composés et sources", e.nature),
    L("Abondance dans la croûte terrestre", fmtAbondance(e.croute)), L("Abondance dans l'eau de mer", e.mer === null ? null : `${nf(e.mer, 3)} mg/L`),
  ] });
  sec.push({ titre: "Utilisations et applications", lignes: e.usages.map((u) => ({ l: u.d, t: u.t })) });
  sec.push({ titre: "Importance économique et stratégique", lignes: [
    L("Vue d'ensemble", e.eco),
    ...(e.prod ? [{ l: "Principaux pays producteurs en 2025", t: `${e.prod.l.map(([p, v], i) => `${i + 1}. ${p} (${new Intl.NumberFormat("fr-FR").format(v)} ${e.prod!.u})`).join(" ; ")} — mesure : ${e.prod.n} ; estimations arrondies de l'USGS.` }] : []),
    L("À ne pas confondre", "Production minière, réserves, ressources géologiques et capacités de raffinage sont quatre notions différentes."),
  ] });
  sec.push({ titre: "Précautions et environnement", lignes: [
    L("Toxicité, radioactivité et risques", e.prec), L("Remarque", "Informations générales à but pédagogique : aucune procédure de manipulation n'est donnée."),
  ] });
  sec.push({ titre: "Fiabilité des données", lignes: [
    L("Nature des valeurs", e.z >= 104 ? "Presque toutes les propriétés sont prévues par le calcul : aucune n'a pu être mesurée sur ces atomes éphémères." :
      e.art || e.z >= 85 ? "Propriétés en grande partie estimées ou mesurées sur très peu d'atomes : à lire avec prudence." :
      "Points de fusion et d'ébullition, masses et énergies d'ionisation sont mesurés ; rayons atomiques et covalents sont calculés ou estimés."),
    L("Unités", "Températures en °C et en kelvins (K) ; masse volumique en g/cm³ (g/L pour les gaz) ; rayons en picomètres (pm) ; énergie d'ionisation en électronvolts (eV)."),
  ] });
  sec.push({ titre: TITRE_PHOTO, lignes: [
    { l: "Photographie (nom du fichier Wikimedia Commons)", t: e.photo?.f ?? "" }, { l: "Crédit de la photographie (auteur, licence)", t: e.photo?.c ?? "" },
    { l: "Légende", t: e.photo?.l ?? "" },
  ] });
  return sec;
}
/** Valeur d'une ligne d'une rubrique (utile pour retrouver la photographie dans une fiche modifiée). */
export const valeurLigne = (secs: SectionEd[], titre: string, debut: string): string => secs.find((s) => s.titre === titre)?.lignes.find((l) => l.l.startsWith(debut))?.t ?? "";
