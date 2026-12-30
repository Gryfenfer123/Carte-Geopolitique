// Encyclopédie › Géographie › Géographie territoriale : classement des éléments DÉJÀ présents sur la carte. Sans DOM.
import { SUBDIVISIONS } from "./subdivisionsModel.ts";

/** Identifiants fixes des trois dossiers (supabase/dossiers/dossiers_v3.sql). */
export const RUBRIQUES_GEO: Record<string, "subdivisions" | "outremer" | "metropoles"> = {
  "67656f00-0000-4000-8000-000000000001": "subdivisions",
  "67656f00-0000-4000-8000-000000000002": "outremer",
  "67656f00-0000-4000-8000-000000000003": "metropoles",
};

// Terme administratif du pays, par fichier de découpage. Les statuts particuliers restent écrits sur chaque carte.
const TYPE: Record<string, string> = {
  ARG: "Provinces", BEL: "Provinces", CAN: "Provinces", CHN: "Provinces", IDN: "Provinces", KOR: "Provinces", NLD: "Provinces", TUR: "Provinces",
  AUS: "États", BRA: "États", IND: "États", MEX: "États", USA: "États",
  DNK: "Régions", "DNK-2027": "Régions", ITA: "Régions", SAU: "Régions", "NZL-regions": "Régions", "FRA-regions": "Régions",
  "FRA-departements": "Départements", CHE: "Cantons", DEU: "Länder", AUT: "Länder", JPN: "Préfectures", POL: "Voïvodies",
  ESP: "Communautés autonomes", PRT: "Districts", GBR: "Comtés et districts", IRL: "Comtés", GRC: "Périphéries", RUS: "Sujets fédéraux",
  "NZL-territoires": "Autorités territoriales",
};

export type Decoupage = { type: string; iso3: string; fichier: string };

export function decoupages(): Decoupage[] {
  return Object.entries(SUBDIVISIONS).flatMap(([iso3, niveaux]) => niveaux.map((n) => ({ type: TYPE[n.fichier] ?? "Autres subdivisions", iso3, fichier: n.fichier })));
}

export const parNom = <T>(liste: T[], nom: (x: T) => string): T[] => [...liste].sort((a, b) => nom(a).localeCompare(nom(b), "fr"));

export function grouper<T>(liste: T[], cle: (x: T) => string): [string, T[]][] {
  const m = new Map<string, T[]>();
  for (const x of liste) {
    const k = cle(x);
    const g = m.get(k);
    if (g) g.push(x);
    else m.set(k, [x]);
  }
  return parNom([...m], ([k]) => k);
}
