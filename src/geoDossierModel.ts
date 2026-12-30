// Découpages administratifs affichés sur la carte, avec le terme employé par chaque pays. Sans DOM.
import { SUBDIVISIONS } from "./subdivisionsModel.ts";

// Terme administratif du pays, par fichier de découpage. Les statuts particuliers restent écrits sur chaque carte.
const TYPE: Record<string, string> = {
  ARG: "Provinces", BEL: "Provinces", CAN: "Provinces", CHN: "Provinces", IDN: "Provinces", KOR: "Provinces", NLD: "Provinces", TUR: "Provinces",
  AUS: "États", BRA: "États", IND: "États", MEX: "États", USA: "États",
  DNK: "Régions", "DNK-2027": "Régions", ITA: "Régions", SAU: "Régions", "NZL-regions": "Régions", "FRA-regions": "Régions",
  "FRA-departements": "Départements", CHE: "Cantons", DEU: "Länder", AUT: "Länder", JPN: "Préfectures", POL: "Voïvodies",
  ESP: "Communautés autonomes", PRT: "Districts", GBR: "Comtés et districts", IRL: "Comtés", GRC: "Périphéries", RUS: "Sujets fédéraux",
  "NZL-territoires": "Autorités territoriales",
  ZAF: "Provinces", IRN: "Provinces", NGA: "États et territoire fédéral", EGY: "Gouvernorats", MAR: "Régions", CZE: "Régions", DZA: "Wilayas",
};

export type Decoupage = { type: string; iso3: string; fichier: string };

export function decoupages(): Decoupage[] {
  return Object.entries(SUBDIVISIONS).flatMap(([iso3, niveaux]) => niveaux.map((n) => ({ type: TYPE[n.fichier] ?? "Autres subdivisions", iso3, fichier: n.fichier })));
}

export const parNom = <T>(liste: T[], nom: (x: T) => string): T[] => [...liste].sort((a, b) => nom(a).localeCompare(nom(b), "fr"));
