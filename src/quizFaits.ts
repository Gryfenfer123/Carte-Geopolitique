// Quiz : faits tirés des données rangées du site (événements de frise, arbres, groupes, pays, fiches
// de la carte, hémicycles). Logique pure : le chargement est dans quizDonnees.ts.

import type { Fait } from "./quizModel";

const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const annee = (y: number) => (y < 0 ? `${-y} av. J.-C.` : String(y));

export type Evenement = { titre: string; y: number; m: number | null; d: number | null; vers: boolean; finY: number | null };

export function dateEvenement(e: Evenement): { texte: string; famille: string } {
  if (e.finY !== null && e.finY !== e.y) return { texte: `${annee(e.y)} – ${annee(e.finY)}`, famille: "date:periode" };
  const vers = e.vers ? "vers " : "";
  if (e.m && e.d) return { texte: `${vers}${e.d === 1 ? "1er" : e.d} ${MOIS[e.m - 1]} ${annee(e.y)}`, famille: "date:jour" };
  if (e.m) return { texte: `${vers}${MOIS[e.m - 1]} ${annee(e.y)}`, famille: "date:mois" };
  return { texte: vers + annee(e.y), famille: "date:annee" };
}

export function faitsEvenements(liste: Evenement[], page: string, sujet: string): Fait[] {
  const out: Fait[] = [];
  for (const e of liste) {
    const titre = e.titre.trim();
    if (titre.length < 4 || titre.length > 170 || /^test\b/i.test(titre) || titre.includes(String(Math.abs(e.y)))) continue;
    const { texte, famille } = dateEvenement(e);
    const explication = `${texte} : ${titre}`;
    const memeDate = liste.filter((x) => dateEvenement(x).texte === texte).map((x) => x.titre);
    out.push({ page, sujet, theme: "date", famille, question: "Quand cet événement a-t-il eu lieu ?", enonce: `« ${titre} »`, reponse: texte, valeur: e.y, explication });
    out.push({ page, sujet, theme: "evenement", famille: "evenement", question: `Que s'est-il passé à cette date : ${texte} ?`, reponse: titre, exclus: memeDate, explication });
  }
  return out;
}

export type Membre = { id: string; nom: string; naissance: number | null; mort: number | null; titre: string; dynastie: string; principal: boolean };
export type Relation = { a: string; b: string; type: string };

/** Personnes d'un arbre. `noms` couvre aussi les parents et conjoints rangés ailleurs. Lien « parent » : a est le parent de b. */
export function faitsPersonnes(membres: Membre[], relations: Relation[], noms: Map<string, string>, page: string, sujet: string): Fait[] {
  const out: Fait[] = [];
  const liens = new Map<string, { conjoints: string[]; parents: string[]; enfants: string[] }>();
  const de = (id: string) => {
    let l = liens.get(id);
    if (!l) liens.set(id, (l = { conjoints: [], parents: [], enfants: [] }));
    return l;
  };
  for (const r of relations) {
    const a = noms.get(r.a);
    const b = noms.get(r.b);
    if (!a || !b) continue;
    if (r.type === "spouse") {
      de(r.a).conjoints.push(b);
      de(r.b).conjoints.push(a);
    } else if (r.type === "parent") {
      de(r.a).enfants.push(b);
      de(r.b).parents.push(a);
    }
  }
  for (const m of membres) {
    const nom = m.nom.trim();
    if (!nom || /^(test\b|\?|inconnu)/i.test(nom)) continue;
    const annees = m.naissance !== null || m.mort !== null ? ` (${m.naissance !== null ? annee(m.naissance) : "?"} – ${m.mort !== null ? annee(m.mort) : "?"})` : "";
    const identite = `${nom}${annees}${m.titre ? `, ${m.titre}` : ""}`;
    const base = { page, sujet, theme: "personne" as const, principal: m.principal };
    if (m.naissance !== null)
      out.push({ ...base, theme: "date", famille: "date:annee", question: `Année de naissance de ${nom} ?`, reponse: annee(m.naissance), valeur: m.naissance, explication: identite });
    if (m.mort !== null)
      out.push({ ...base, theme: "date", famille: "date:annee", question: `Année de la mort de ${nom} ?`, reponse: annee(m.mort), valeur: m.mort, explication: identite });
    if (m.titre && !nom.includes(m.titre)) out.push({ ...base, famille: "titre", question: `Quel titre portait ${nom} ?`, reponse: m.titre, explication: identite });
    if (m.dynastie && !nom.includes(m.dynastie))
      out.push({ ...base, famille: "dynastie", question: `À quelle dynastie se rattache ${nom} ?`, reponse: m.dynastie, explication: `${identite} — ${m.dynastie}` });
    const l = liens.get(m.id);
    if (!l) continue;
    const lies = [
      { liste: l.conjoints, question: `Qui fut l’époux ou l’épouse de ${nom} ?`, texte: "Mariage" },
      { liste: l.parents, question: `Lequel est le père ou la mère de ${nom} ?`, texte: "Parents" },
      { liste: l.enfants, question: `Lequel est un enfant de ${nom} ?`, texte: "Enfants" },
    ];
    for (const { liste, question, texte } of lies) {
      if (!liste.length) continue;
      out.push({
        ...base,
        theme: "relation",
        famille: "personne",
        question,
        reponse: liste[0],
        // Toute la parenté proche est écartée des mauvaises réponses : pas de piège ambigu.
        exclus: [...l.conjoints, ...l.parents, ...l.enfants, nom],
        explication: `${nom} — ${texte} : ${[...new Set(liste)].join(", ")}`,
      });
    }
  }
  return out;
}

export type Groupe = { nom: string; organisation: boolean; fondation: number | null; note: string };
export type Adhesion = { pays: string; statut: string };

/** « Membre (retrait …) » et « Membre suspendu » ne comptent pas comme des membres. */
export const estMembre = (statut: string) => /^Membre(?! suspendu)(?! \(retrait)/.test(statut);

export function faitsGroupe(g: Groupe, adhesions: Adhesion[], page: string, alea: () => number = Math.random): Fait[] {
  const out: Fait[] = [];
  if (g.organisation && g.fondation !== null)
    out.push({
      page,
      sujet: g.nom,
      theme: "institution",
      famille: "date:annee",
      question: `Année de création de « ${g.nom} » ?`,
      reponse: annee(g.fondation),
      valeur: g.fondation,
      explication: g.note || `${g.nom} : créé en ${g.fondation}.`,
    });
  const tous = adhesions.map((a) => a.pays);
  const membres = adhesions.filter((a) => estMembre(a.statut)).map((a) => ({ a, tri: alea() })).sort((x, y) => x.tri - y.tri).slice(0, 8);
  for (const { a } of membres)
    out.push({
      page,
      sujet: g.nom,
      theme: "institution",
      famille: "pays",
      question: `Lequel de ces pays est membre de « ${g.nom} » ?`,
      reponse: a.pays,
      exclus: tous,
      explication: `${a.pays} : ${a.statut.toLowerCase()} de « ${g.nom} ».`,
    });
  return out;
}

export type Indicateur = { id: string; nom: string; unite: string; decimales: number };
export type Mesure = { v: number; y: number | string };
export type Pays = {
  nom: string;
  continent: string;
  capitale: string;
  infos: string;
  dirigeants: { fonction: string; nom: string }[];
  groupes: string[];
  /** Organisations dont le pays a un statut quelconque : jamais proposées comme fausses. */
  groupesLies: string[];
  mesures: Map<string, Mesure>;
};

const CONTINENTS: Record<string, string> = {
  Africa: "Afrique",
  Asia: "Asie",
  Europe: "Europe",
  "North America": "Amérique du Nord",
  "South America": "Amérique du Sud",
  Oceania: "Océanie",
  Antarctica: "Antarctique",
};
export const continentFr = (c: string) => CONTINENTS[c] ?? c;

export function mesureLisible(v: number, ind: Indicateur): string {
  const n = v.toLocaleString("fr-FR", { maximumFractionDigits: ind.decimales });
  return ind.unite ? `${n} ${ind.unite}` : n;
}

/** Les lignes « Monnaie : … » des informations clés d'une fiche pays. */
export function lignesInfos(infos: string): [string, string][] {
  const out: [string, string][] = [];
  for (const ligne of infos.split("\n")) {
    const m = /^\s*([^:]{3,50}?)\s*:\s*(.{1,120}?)\s*$/.exec(ligne);
    if (m) out.push([m[1], m[2]]);
  }
  return out;
}

export function faitsPays(p: Pays, indicateurs: Indicateur[], alea: () => number = Math.random): Fait[] {
  const base = { page: p.nom, sujet: p.nom };
  const out: Fait[] = [];
  if (p.capitale)
    out.push({ ...base, theme: "geographie", famille: "capitale", question: `${p.nom} : quelle est la capitale ?`, reponse: p.capitale, explication: `Capitale (${p.nom}) : ${p.capitale}.` });
  if (p.continent)
    out.push({ ...base, theme: "geographie", famille: "continent", principal: false, question: `${p.nom} : sur quel continent ?`, reponse: continentFr(p.continent), explication: `${p.nom} : ${continentFr(p.continent)}.` });
  for (const [label, valeur] of lignesInfos(p.infos))
    out.push({ ...base, theme: "geographie", famille: "info:" + label.toLowerCase(), question: `${p.nom} — ${label} ?`, reponse: valeur, explication: `${p.nom} — ${label} : ${valeur}` });
  for (const d of p.dirigeants)
    out.push({
      ...base,
      theme: "personne",
      famille: "dirigeant",
      question: `${p.nom} : qui occupe la fonction « ${d.fonction} » ?`,
      reponse: d.nom,
      exclus: p.dirigeants.map((x) => x.nom),
      explication: `${d.fonction} (${p.nom}) : ${d.nom}.`,
    });
  for (const g of p.groupes.map((g) => ({ g, tri: alea() })).sort((x, y) => x.tri - y.tri).slice(0, 6))
    out.push({
      ...base,
      theme: "institution",
      famille: "groupe",
      question: `${p.nom} : de quelle organisation ce pays est-il membre ?`,
      enonce: "",
      reponse: g.g,
      exclus: p.groupesLies,
      explication: `${p.nom} est membre de « ${g.g} ».`,
    });
  for (const ind of indicateurs) {
    const m = p.mesures.get(ind.id);
    if (!m) continue;
    const valeur = mesureLisible(m.v, ind);
    out.push({
      ...base,
      theme: "chiffre",
      famille: "indicateur:" + ind.id,
      question: `${p.nom} : ${ind.nom} (${m.y}) ?`,
      reponse: valeur,
      valeur: m.v,
      explication: `${p.nom} — ${ind.nom} (${m.y}) : ${valeur}.`,
    });
  }
  return out;
}

/** Comparaisons entre les pays choisis (à partir de trois pays renseignés). */
export function faitsComparaisons(pays: Pays[], indicateurs: Indicateur[]): Fait[] {
  const out: Fait[] = [];
  for (const ind of indicateurs) {
    const rang = pays.flatMap((p) => (p.mesures.has(ind.id) ? [{ p, m: p.mesures.get(ind.id)! }] : [])).sort((a, b) => b.m.v - a.m.v);
    if (rang.length < 3 || rang[0].m.v === rang[1].m.v) continue;
    const detail = rang.slice(0, 5).map((x) => `${x.p.nom} : ${mesureLisible(x.m.v, ind)} (${x.m.y})`).join(" ; ");
    out.push({
      page: "Comparaisons",
      sujet: ind.nom,
      theme: "relation",
      famille: "comparaison:" + ind.id,
      question: `Parmi ces pays, lequel a la valeur la plus élevée : ${ind.nom} ?`,
      reponse: rang[0].p.nom,
      choixImposes: rang.slice(1).map((x) => x.p.nom),
      explication: detail,
    });
  }
  return out;
}

export type Section = { titre: string; lignes: { l: string; t: string }[] };

/** Valeur d'un champ de fiche, réduite à sa première phrase, sans le nom de la fiche. */
export function valeurDeFiche(texte: string, nom: string): string | null {
  const p = texte.replace(/\s+/g, " ").trim().split(/(?<=[.!?])\s+(?=[A-ZÀÉÈÎ«])/)[0] ?? "";
  if (p.length < 2 || p.length > 190) return null;
  let v = p.replace(/[.\s]+$/, "");
  if (nom.length >= 4) v = v.split(nom).join("…");
  return v;
}

export function faitsFiche(sections: Section[], nom: string, categorie: string, page: string): Fait[] {
  const out: Fait[] = [];
  for (const s of sections)
    for (const { l, t } of s.lignes) {
      const v = valeurDeFiche(t, nom);
      if (!v) continue;
      out.push({
        page,
        sujet: s.titre,
        theme: /\d{3}/.test(v) ? "chiffre" : "geographie",
        famille: `fiche:${categorie}:${l.toLowerCase()}`,
        question: `${nom} — ${l} ?`,
        reponse: v,
        explication: `${l} : ${t}`,
      });
    }
  return out;
}

export type Hemicycle = { titre: string; partis: { nom: string; sieges: number }[] };

export function faitsHemicycle(h: Hemicycle, page: string): Fait[] {
  const out: Fait[] = [];
  const partis = h.partis.filter((p) => p.nom && p.sieges > 0).sort((a, b) => b.sieges - a.sieges);
  if (!partis.length) return out;
  const base = { page, sujet: h.titre };
  const detail = partis.map((p) => `${p.nom} : ${p.sieges}`).join(" ; ");
  for (const p of partis)
    out.push({ ...base, theme: "chiffre", famille: "sieges", question: `${h.titre} : combien de sièges pour « ${p.nom} » ?`, reponse: String(p.sieges), valeur: p.sieges, explication: `${p.nom} : ${p.sieges} sièges.` });
  if (partis.length >= 3 && partis[0].sieges > partis[1].sieges)
    out.push({ ...base, theme: "institution", famille: "parti", question: `${h.titre} : quel groupe compte le plus de sièges ?`, reponse: partis[0].nom, choixImposes: partis.slice(1).map((p) => p.nom), explication: detail });
  return out;
}
