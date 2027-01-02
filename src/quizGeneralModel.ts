// Quiz général : fabrication des questions à partir des données du site, par règles fixes.
// Aucune question n'est rédigée par une IA et rien n'est complété : sans donnée, pas de question.
// Module pur (sans écran ni réseau) : voir scripts/tests/quiz-general.test.mjs.

import { melanger, normaliser, type Difficulte } from "./quizModel";
import { mesureLisible } from "./quizFaits";

export interface PaysQ {
  iso: string;
  nom: string;
  continent: string;
  capitale: string | null; // seulement si la base et le fichier de l'ONU disent la même ville
  drapeau: boolean;
  forme: boolean; // assez grand pour être reconnu à sa silhouette
  onu: boolean;
  connu: boolean; // G20, Union européenne ou plus de 40 millions d'habitants
  mesures: Record<string, { v: number; y: number }>;
  monnaie: string | null;
  fete: string | null;
  hymne: string | null;
}
export interface Indicateur { id: string; nom: string; unite: string; decimales: number }
export interface VilleQ { nom: string; iso: string; milliers: number; capitale: boolean }
export interface OrgaQ { nom: string; fondation: number | null; note: string | null; membres: string[]; lies: string[] }
export interface EvenementQ { phrase: string; annee: number }
export interface MerveilleQ { nom: string; iso: string | null; categorie: string; photo: string | null; date: string | null }

export interface Donnees {
  pays: PaysQ[];
  indicateurs: Indicateur[];
  villes: VilleQ[];
  organisations: OrgaQ[];
  evenements: EvenementQ[];
  merveilles: MerveilleQ[];
}

export const THEMES = [
  { id: "drapeaux", nom: "Drapeaux" },
  { id: "silhouettes", nom: "Silhouettes" },
  { id: "capitales", nom: "Capitales" },
  { id: "records", nom: "Classements" },
  { id: "villes", nom: "Grandes villes" },
  { id: "organisations", nom: "Organisations" },
  { id: "histoire", nom: "Histoire" },
  { id: "merveilles", nom: "Merveilles" },
  { id: "identite", nom: "Monnaies, fêtes, hymnes" },
] as const;
export type ThemeId = (typeof THEMES)[number]["id"];

export interface ChoixG { texte: string; iso?: string; drapeauSeul?: boolean }
export type Visuel =
  | { type: "drapeau" | "forme"; iso: string }
  | { type: "photo"; url: string };
export interface QuestionG {
  theme: ThemeId;
  question: string;
  visuel?: Visuel;
  choix: ChoixG[];
  bonne: number;
  explication: string;
}
export interface ReglagesG { nombre: number; difficulte: Difficulte; themes: ThemeId[] }

interface Tirage { q: QuestionG; cle: string; sujets: string[] }
interface Ctx { d: Donnees; niveau: Difficulte; alea: () => number; n: number }
type Gen = (c: Ctx) => Tirage | null;

// Drapeaux trop proches pour être proposés ensemble.
const JUMEAUX = [["TCD", "ROU"], ["IDN", "MCO"], ["NIC", "SLV"]];
const jumeaux = (a: string, b: string): boolean => JUMEAUX.some((g) => g.includes(a) && g.includes(b));

const un = <T>(c: Ctx, liste: T[]): T | undefined => liste[Math.floor(c.alea() * liste.length)];
const quelques = <T>(c: Ctx, liste: T[], k: number): T[] => melanger(liste, c.alea).slice(0, k);
// Le texte trahit-il le pays ? On cherche le début de chaque mot parlant de son nom.
const MOTS_VIDES = new Set(["republique", "democratique", "iles", "saint", "sainte", "nouvelle"]);
export const contient = (texte: string, nom: string): boolean => {
  const t = normaliser(texte);
  return normaliser(nom).split(" ").some((m) => m.length >= 3 && !MOTS_VIDES.has(m) && t.includes(m.slice(0, 4)));
};

// Pays pouvant être la bonne réponse, selon le niveau.
function reponses(c: Ctx, filtre: (p: PaysQ) => boolean): PaysQ[] {
  return c.d.pays.filter((p) => p.onu && filtre(p)
    && (c.niveau === "moyen" || (c.niveau === "facile" ? p.connu : !p.connu)));
}

// Mauvaises réponses : des pays d'autant plus proches de la bonne que le niveau monte.
function autres(c: Ctx, bonne: PaysQ, filtre: (p: PaysQ) => boolean): PaysQ[] {
  const tous = melanger(c.d.pays.filter((p) => p.onu && p.iso !== bonne.iso && !jumeaux(p.iso, bonne.iso) && filtre(p)), c.alea);
  const k = c.n - 1;
  if (c.niveau === "facile") return tous.filter((p) => p.connu).slice(0, k);
  const voisins = tous.filter((p) => p.continent === bonne.continent).slice(0, c.niveau === "moyen" ? 2 : k);
  return [...voisins, ...tous.filter((p) => !voisins.includes(p))].slice(0, k);
}

// Mélange la bonne réponse avec les autres ; refuse s'il manque une réponse ou s'il y a un doublon.
function poser(c: Ctx, theme: ThemeId, question: string, bonne: ChoixG, faux: ChoixG[],
  explication: string, visuel?: Visuel): QuestionG | null {
  if (faux.length !== c.n - 1) return null;
  const tous = [bonne, ...faux];
  if (new Set(tous.map((x) => (x.drapeauSeul ? x.iso! : normaliser(x.texte)))).size !== tous.length) return null;
  const choix = melanger(tous, c.alea);
  return { theme, question, visuel, choix, bonne: choix.indexOf(bonne), explication };
}
const tirage = (q: QuestionG | null, cle: string, ...sujets: string[]): Tirage | null => (q ? { q, cle, sujets } : null);
const choixPays = (p: PaysQ): ChoixG => ({ texte: p.nom, iso: p.iso });

// ---------- Drapeaux et silhouettes ----------
const drapeauVersPays: Gen = (c) => {
  const p = un(c, reponses(c, (x) => x.drapeau));
  if (!p) return null;
  return tirage(poser(c, "drapeaux", "Quel pays a ce drapeau ?", choixPays(p), autres(c, p, () => true).map(choixPays),
    `C'est le drapeau de ce pays : ${p.nom}.`, { type: "drapeau", iso: p.iso }), `drapeau:${p.iso}`, p.iso);
};
const paysVersDrapeau: Gen = (c) => {
  const p = un(c, reponses(c, (x) => x.drapeau));
  if (!p) return null;
  const f = (x: PaysQ): ChoixG => ({ texte: x.nom, iso: x.iso, drapeauSeul: true });
  const faux = autres(c, p, (x) => x.drapeau).map(f);
  if (faux.some((a, i) => faux.some((b, j) => i < j && jumeaux(a.iso!, b.iso!)))) return null;
  return tirage(poser(c, "drapeaux", `${p.nom} : quel est le drapeau ?`, f(p), faux,
    `Les noms des autres drapeaux sont indiqués sous chacun.`), `drapeau:${p.iso}`, p.iso);
};
const silhouette: Gen = (c) => {
  const p = un(c, reponses(c, (x) => x.forme));
  if (!p) return null;
  return tirage(poser(c, "silhouettes", "Quel pays a cette silhouette ?", choixPays(p), autres(c, p, (x) => x.forme).map(choixPays),
    `C'est la forme de ce pays : ${p.nom}.`, { type: "forme", iso: p.iso }), `forme:${p.iso}`, p.iso);
};

// ---------- Capitales ----------
const plusGrandeVille = (d: Donnees, iso: string): VilleQ | undefined =>
  d.villes.filter((v) => v.iso === iso).sort((a, b) => b.milliers - a.milliers)[0];

const capitaleDe: Gen = (c) => {
  const p = un(c, reponses(c, (x) => !!x.capitale));
  if (!p) return null;
  const faux: ChoixG[] = autres(c, p, (x) => !!x.capitale).map((x) => ({ texte: x.capitale! }));
  // Le piège classique : la plus grande ville du pays, quand elle n'est pas la capitale.
  const grande = plusGrandeVille(c.d, p.iso);
  const piege = grande && !grande.capitale ? grande.nom : null;
  if (piege && faux.length) faux[0] = { texte: piege };
  return tirage(poser(c, "capitales", `${p.nom} : quelle est la capitale ?`, { texte: p.capitale! }, faux,
    `La capitale est ${p.capitale}.` + (piege ? ` La ville la plus peuplée est pourtant ${piege}.` : "")),
    `capitale:${p.iso}`, p.iso);
};
const paysDeLaCapitale: Gen = (c) => {
  const p = un(c, reponses(c, (x) => !!x.capitale && !contient(x.capitale, x.nom)));
  if (!p) return null;
  return tirage(poser(c, "capitales", `${p.capitale} est la capitale de quel pays ?`, choixPays(p),
    autres(c, p, () => true).map(choixPays), `${p.capitale} est la capitale de ce pays : ${p.nom}.`),
    `capitale:${p.iso}`, p.iso);
};

// ---------- Classements ----------
interface Record_ { id: string; plus: string; moins?: string; ratio?: number[]; ecart?: number[] }
// ratio / ecart : marge minimale entre la bonne réponse et la suivante (facile, moyen, difficile).
const R = [1.5, 1.25, 1.1];
export const CLASSEMENTS: Record_[] = [
  { id: "population", plus: "Quel est le pays le plus peuplé ?", ratio: R },
  { id: "pib", plus: "Quel pays a le PIB le plus élevé (à parité de pouvoir d'achat) ?", ratio: R },
  { id: "pib_par_habitant", plus: "Quel pays a le PIB par habitant le plus élevé (à parité de pouvoir d'achat) ?", ratio: R },
  { id: "co2_total", plus: "Quel pays émet le plus de CO₂ au total ?", ratio: R },
  { id: "co2_par_habitant", plus: "Quel pays émet le plus de CO₂ par habitant ?", ratio: R },
  { id: "mil_depenses", plus: "Quel pays dépense le plus pour son armée ?", ratio: R },
  { id: "mil_pct_pib", plus: "Quel pays consacre la plus grande part de son PIB aux dépenses militaires ?", ratio: R },
  { id: "part_nucleaire", plus: "Quel pays tire la plus grande part de son énergie du nucléaire ?", ratio: R },
  { id: "part_renouvelables", plus: "Quel pays tire la plus grande part de son énergie des renouvelables ?", ecart: [20, 10, 6] },
  { id: "esperance_vie", plus: "Dans quel pays l'espérance de vie à la naissance est-elle la plus élevée ?",
    moins: "Dans quel pays l'espérance de vie à la naissance est-elle la plus faible ?", ecart: [6, 3, 1.5] },
  { id: "fecondite", plus: "Dans quel pays les femmes ont-elles en moyenne le plus d'enfants ?",
    moins: "Dans quel pays les femmes ont-elles en moyenne le moins d'enfants ?", ecart: [1, 0.5, 0.25] },
  { id: "age_median", plus: "Quel pays a la population la plus âgée (âge médian) ?",
    moins: "Quel pays a la population la plus jeune (âge médian) ?", ecart: [8, 4, 2] },
  { id: "urbanisation", plus: "Quel pays a la plus grande part d'habitants en ville ?", ecart: [20, 10, 5] },
  { id: "idh", plus: "Quel pays a l'indice de développement humain (IDH) le plus élevé ?", ecart: [0.1, 0.05, 0.025] },
  { id: "corruption_ipc", plus: "Quel pays est perçu comme le moins corrompu (indice de Transparency International) ?", ecart: [16, 8, 5] },
  { id: "democratie_electorale", plus: "Quel pays obtient le meilleur indice de démocratie électorale (V-Dem) ?", ecart: [0.2, 0.1, 0.06] },
];
const RANG: Record<Difficulte, number> = { facile: 0, moyen: 1, difficile: 2 };

const classement: Gen = (c) => {
  const r = un(c, CLASSEMENTS)!;
  const ind = c.d.indicateurs.find((i) => i.id === r.id);
  if (!ind) return null;
  const inverse = !!r.moins && c.alea() < 0.4;
  const pool = c.d.pays.filter((p) => p.onu && p.mesures[r.id] && (r.id !== "part_nucleaire" || p.mesures[r.id].v > 0)
    && (c.niveau === "facile" ? p.connu : c.niveau === "difficile" || (p.mesures.population?.v ?? 0) > 1e6));
  const premier = un(c, pool);
  if (!premier) return null;
  const an = premier.mesures[r.id].y; // on ne compare que des chiffres de la même année
  const liste = [premier, ...quelques(c, pool.filter((p) => p !== premier && p.mesures[r.id].y === an), c.n - 1)];
  if (liste.length !== c.n) return null;
  const v = (p: PaysQ): number => p.mesures[r.id].v;
  liste.sort((a, b) => (inverse ? v(a) - v(b) : v(b) - v(a)));
  const [a, b] = [v(liste[0]), v(liste[1])];
  const rang = RANG[c.niveau];
  if (r.ratio ? !(b >= 0 && a > 0 && a >= b * r.ratio[rang]) : Math.abs(a - b) < r.ecart![rang]) return null;
  const texte = `Chiffres de ${an} : ` + liste.map((p) => `${p.nom} (${mesureLisible(v(p), ind)})`).join(", ") + ".";
  return tirage(poser(c, "records", inverse ? r.moins! : r.plus, choixPays(liste[0]), liste.slice(1).map(choixPays), texte),
    `record:${r.id}:${liste[0].iso}`, liste[0].iso, `ind:${r.id}`);
};

// ---------- Villes ----------
const habitants = (milliers: number): string => (milliers >= 1000
  ? `${(milliers / 1000).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} millions d'habitants`
  : `${Math.round(milliers * 1000).toLocaleString("fr-FR")} habitants`);
const SEUIL_VILLE: Record<Difficulte, number> = { facile: 5000, moyen: 2000, difficile: 1000 };
const villesDuNiveau = (c: Ctx): VilleQ[] => c.d.villes.filter((v) => v.milliers >= SEUIL_VILLE[c.niveau]);

const villeLaPlusPeuplee: Gen = (c) => {
  const liste: VilleQ[] = [];
  for (const v of melanger(villesDuNiveau(c), c.alea)) {
    if (!liste.some((x) => x.iso === v.iso)) liste.push(v);
    if (liste.length === c.n) break;
  }
  liste.sort((a, b) => b.milliers - a.milliers);
  if (liste.length !== c.n || liste[0].milliers < liste[1].milliers * R[RANG[c.niveau]]) return null;
  const nom = (v: VilleQ): ChoixG => ({ texte: v.nom });
  return tirage(poser(c, "villes", "Quelle est la ville la plus peuplée ?", nom(liste[0]), liste.slice(1).map(nom),
    "Estimations de l'ONU pour 2025 (agglomération continue) : " + liste.map((v) => `${v.nom}, ${habitants(v.milliers)}`).join(" ; ") + "."),
    `ville:${liste[0].nom}`, `ville:${liste[0].nom}`);
};
const paysDeLaVille: Gen = (c) => {
  const v = un(c, villesDuNiveau(c).filter((x) => !x.capitale && c.d.villes.filter((y) => y.nom === x.nom).length === 1));
  if (!v) return null;
  const p = c.d.pays.find((x) => x.iso === v.iso && x.onu);
  if (!p || contient(v.nom, p.nom)) return null;
  return tirage(poser(c, "villes", `Dans quel pays se trouve la ville de ${v.nom} ?`, choixPays(p), autres(c, p, () => true).map(choixPays),
    `${v.nom} compte environ ${habitants(v.milliers)} (estimation de l'ONU pour 2025). Pays : ${p.nom}.`),
    `ville:${v.nom}`, `ville:${v.nom}`, p.iso);
};

// ---------- Organisations ----------
const parIso = (c: Ctx, isos: string[]): PaysQ[] => c.d.pays.filter((p) => isos.includes(p.iso));

const membre: Gen = (c) => {
  const o = un(c, c.d.organisations);
  if (!o) return null;
  const p = un(c, parIso(c, o.membres).filter((x) => c.niveau !== "facile" || x.connu));
  if (!p) return null;
  const faux = autres(c, p, (x) => !o.lies.includes(x.iso)).map(choixPays);
  return tirage(poser(c, "organisations", `Quel pays est membre de cette organisation : ${o.nom} ?`, choixPays(p), faux,
    `${p.nom} en est membre. L'organisation compte ${o.membres.length} pays membres.`), `membre:${o.nom}:${p.iso}`, p.iso, `org:${o.nom}`);
};
const intrus: Gen = (c) => {
  const o = un(c, c.d.organisations);
  if (!o) return null;
  const dedans = quelques(c, parIso(c, o.membres).filter((x) => c.niveau !== "facile" || x.connu), c.n - 1);
  const continents = new Set(dedans.map((p) => p.continent));
  const p = un(c, reponses(c, (x) => !o.lies.includes(x.iso) && (c.niveau === "facile" || continents.has(x.continent))));
  if (!p) return null;
  return tirage(poser(c, "organisations", `Quel pays n'est pas membre de cette organisation : ${o.nom} ?`, choixPays(p), dedans.map(choixPays),
    `${p.nom} n'en fait pas partie, contrairement aux autres pays proposés.`), `intrus:${o.nom}:${p.iso}`, p.iso, `org:${o.nom}`);
};

// ---------- Années ----------
export const annee = (a: number): string => (a < 0 ? `${-a} av. J.-C.` : String(a));
const ECARTS: Record<Difficulte, [number, number]> = { facile: [40, 150], moyen: [10, 40], difficile: [2, 10] };
export const ANNEE_MAX = 2026;

function anneesVoisines(c: Ctx, a: number): ChoixG[] {
  const [min, max] = ECARTS[c.niveau];
  const vues = new Set([a]);
  for (let essai = 0; essai < 60 && vues.size < c.n; essai++) {
    const ecart = min + Math.floor(c.alea() * (max - min + 1));
    let x = a + (c.alea() < 0.5 ? -ecart : ecart);
    if (x > ANNEE_MAX) x = a - ecart;
    if (x !== 0) vues.add(x);
  }
  return [...vues].slice(1).map((x) => ({ texte: annee(x) }));
}

const fondation: Gen = (c) => {
  const o = un(c, c.d.organisations.filter((x) => x.fondation));
  if (!o) return null;
  return tirage(poser(c, "organisations", `En quelle année a été créée cette organisation : ${o.nom} ?`, { texte: annee(o.fondation!) },
    anneesVoisines(c, o.fondation!), `${o.fondation}. ${o.note ?? ""}`.trim()), `fondation:${o.nom}`, `org:${o.nom}`);
};

// ---------- Histoire ----------
const dateEvenement: Gen = (c) => {
  const e = un(c, c.d.evenements);
  if (!e) return null;
  return tirage(poser(c, "histoire", `En quelle année : ${e.phrase.replace(/^L(?=a |e |es |')/, "l")} ?`, { texte: annee(e.annee) },
    anneesVoisines(c, e.annee), `${e.phrase} : ${annee(e.annee)}.`), `evt:${e.phrase}`, `evt:${e.phrase}`);
};
const ECART_ORDRE: Record<Difficulte, number> = { facile: 150, moyen: 40, difficile: 5 };
const lePremier: Gen = (c) => {
  const e = un(c, c.d.evenements);
  if (!e) return null;
  const apres = quelques(c, c.d.evenements.filter((x) => x.annee >= e.annee + ECART_ORDRE[c.niveau]
    && (c.niveau !== "difficile" || x.annee <= e.annee + 120)), c.n - 1);
  const nom = (x: EvenementQ): ChoixG => ({ texte: x.phrase });
  const texte = [e, ...apres].sort((a, b) => a.annee - b.annee).map((x) => `${annee(x.annee)} : ${x.phrase}`).join(" · ");
  return tirage(poser(c, "histoire", "Lequel de ces événements s'est produit en premier ?", nom(e), apres.map(nom), texte),
    `premier:${e.phrase}`, `evt:${e.phrase}`);
};

// ---------- Merveilles ----------
const photoMerveille: Gen = (c) => {
  const m = un(c, c.d.merveilles.filter((x) => x.photo));
  if (!m) return null;
  const autresM = melanger(c.d.merveilles.filter((x) => x !== m), c.alea)
    .sort((a, b) => (c.niveau === "facile" ? 0 : Number(b.categorie === m.categorie) - Number(a.categorie === m.categorie)));
  const nom = (x: MerveilleQ): ChoixG => ({ texte: x.nom });
  return tirage(poser(c, "merveilles", "Quelle est cette merveille ?", nom(m), autresM.slice(0, c.n - 1).map(nom),
    `${m.nom}.${m.date ? ` ${m.date}` : ""}`, { type: "photo", url: m.photo! }), `merveille:${m.nom}`, `merveille:${m.nom}`);
};
const paysDeLaMerveille: Gen = (c) => {
  const m = un(c, c.d.merveilles.filter((x) => x.iso));
  if (!m) return null;
  const p = c.d.pays.find((x) => x.iso === m.iso && x.onu);
  if (!p || contient(m.nom, p.nom)) return null;
  return tirage(poser(c, "merveilles", `Dans quel pays se trouve ce site : ${m.nom} ?`, choixPays(p), autres(c, p, () => true).map(choixPays),
    `${m.nom}, pays : ${p.nom}.${m.date ? ` ${m.date}` : ""}`, m.photo ? { type: "photo", url: m.photo } : undefined),
    `merveille:${m.nom}`, `merveille:${m.nom}`, p.iso);
};

// ---------- Monnaies, fêtes nationales, hymnes ----------
type Champ = "monnaie" | "fete";
function identite(champ: Champ, titre: string): Gen {
  return (c) => {
    const p = un(c, reponses(c, (x) => !!x[champ]));
    if (!p) return null;
    const vues = new Set([normaliser(p[champ]!)]);
    const faux: ChoixG[] = [];
    for (const x of autres(c, p, () => true).concat(melanger(c.d.pays, c.alea))) {
      const v = x[champ];
      if (faux.length < c.n - 1 && v && !vues.has(normaliser(v))) { vues.add(normaliser(v)); faux.push({ texte: v }); }
    }
    return tirage(poser(c, "identite", `${p.nom} : ${titre}`, { texte: p[champ]! }, faux, `${p.nom} : ${p[champ]}.`),
      `${champ}:${p.iso}`, p.iso);
  };
}
// Question inverse, seulement quand un seul pays a cette monnaie ou cette date.
function identiteInverse(champ: Champ, question: (v: string) => string): Gen {
  return (c) => {
    const unique = (v: string): boolean => c.d.pays.filter((x) => x[champ] && normaliser(x[champ]!) === normaliser(v)).length === 1;
    const p = un(c, reponses(c, (x) => !!x[champ] && unique(x[champ]!) && !contient(x[champ]!, x.nom)));
    if (!p) return null;
    const faux = autres(c, p, (x) => !!x[champ]).map(choixPays);
    return tirage(poser(c, "identite", question(p[champ]!), choixPays(p), faux, `${p.nom} : ${p[champ]}.`), `${champ}:${p.iso}`, p.iso);
  };
}
const hymne: Gen = (c) => {
  const p = un(c, reponses(c, (x) => !!x.hymne && !contient(x.hymne, x.nom)
    && c.d.pays.filter((y) => y.hymne === x.hymne).length === 1));
  if (!p) return null;
  return tirage(poser(c, "identite", `Quel pays a pour hymne « ${p.hymne} » ?`, choixPays(p), autres(c, p, () => true).map(choixPays),
    `C'est l'hymne de ce pays : ${p.nom}.`), `hymne:${p.iso}`, p.iso);
};

const GENERATEURS: Record<ThemeId, Gen[]> = {
  drapeaux: [drapeauVersPays, paysVersDrapeau],
  silhouettes: [silhouette],
  capitales: [capitaleDe, paysDeLaCapitale],
  records: [classement],
  villes: [villeLaPlusPeuplee, paysDeLaVille],
  organisations: [membre, intrus, fondation],
  histoire: [dateEvenement, lePremier],
  merveilles: [photoMerveille, paysDeLaMerveille],
  identite: [
    identite("monnaie", "quelle est la monnaie ?"),
    identiteInverse("monnaie", (v) => `Dans quel pays paie-t-on avec cette monnaie : ${v} ?`),
    identite("fete", "quelle est la date de la fête nationale ?"),
    identiteInverse("fete", (v) => `Quel pays célèbre sa fête nationale le ${v} ?`),
    hymne,
  ],
};

export function construireQuizGeneral(d: Donnees, reglages: ReglagesG, alea: () => number = Math.random): QuestionG[] {
  const c: Ctx = { d, niveau: reglages.difficulte, alea, n: reglages.difficulte === "facile" ? 3 : 4 };
  const themes = reglages.themes.length ? reglages.themes : THEMES.map((t) => t.id);
  const questions: QuestionG[] = [];
  const cles = new Set<string>();
  const sujets = new Set<string>();
  let tour: ThemeId[] = [];
  const maximum = reglages.nombre * 80;
  for (let essai = 0; essai < maximum && questions.length < reglages.nombre; essai++) {
    if (!tour.length) tour = melanger([...themes], alea);
    const theme = tour[0];
    const t = un(c, GENERATEURS[theme])!(c);
    // Dans la seconde moitié des essais, un même pays ou indicateur peut revenir.
    if (!t || cles.has(t.cle) || (essai < maximum / 2 && t.sujets.some((s) => sujets.has(s)))) {
      if (essai % 6 === 5) tour.shift(); // thème momentanément épuisé : au suivant
      continue;
    }
    tour.shift();
    cles.add(t.cle);
    t.sujets.forEach((s) => sujets.add(s));
    questions.push(t.q);
  }
  return questions;
}
