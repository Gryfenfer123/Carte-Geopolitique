// Quels pays ont un découpage affichable, et comment le nommer. Sans DOM.
export type Niveau = { fichier: string; quoi: string };

const un = (fichier: string, quoi: string): Niveau[] => [{ fichier, quoi }];

export const SUBDIVISIONS: Record<string, Niveau[]> = {
  CAN: un("CAN", "les provinces et territoires"),
  USA: un("USA", "les États"),
  MEX: un("MEX", "les États"),
  BRA: un("BRA", "les États"),
  ESP: un("ESP", "les communautés autonomes"),
  ITA: un("ITA", "les régions"),
  PRT: un("PRT", "les districts et régions autonomes"),
  CHE: un("CHE", "les cantons"),
  DEU: un("DEU", "les Länder"),
  BEL: un("BEL", "les provinces"),
  NLD: un("NLD", "les provinces"),
  GBR: un("GBR", "les comtés et districts"),
  AUT: un("AUT", "les Länder"),
  POL: un("POL", "les voïvodies"),
  GRC: un("GRC", "les périphéries"),
  TUR: un("TUR", "les provinces"),
  RUS: un("RUS", "les sujets fédéraux"),
  IND: un("IND", "les États et territoires"),
  CHN: un("CHN", "les provinces"),
  JPN: un("JPN", "les préfectures"),
  AUS: un("AUS", "les États et territoires"),
  ARG: un("ARG", "les provinces"),
  IRL: un("IRL", "les comtés et villes-comtés"),
  SAU: un("SAU", "les régions"),
  KOR: un("KOR", "les provinces et villes spéciales"),
  IDN: un("IDN", "les provinces"),
  // Au 1er janvier 2027, la loi fusionne les régions de la Capitale et de Sjælland : le bon découpage est choisi à la date du jour.
  DNK: un(Date.now() >= Date.parse("2027-01-01T00:00:00+01:00") ? "DNK-2027" : "DNK", "les régions"),
  NZL: [
    { fichier: "NZL-regions", quoi: "les régions" },
    { fichier: "NZL-territoires", quoi: "les autorités territoriales" },
  ],
  FRA: [
    { fichier: "FRA-regions", quoi: "les régions" },
    { fichier: "FRA-departements", quoi: "les départements" },
  ],
};

/** Précision propre à un pays, affichée dans l'encadré d'une subdivision. */
export const PRECISIONS: Record<string, string> = {
  RUS: "Découpage reconnu internationalement : la Crimée, Sébastopol et les régions ukrainiennes annexées par la Russie n'y figurent pas.",
  CHN: "Taïwan n'est pas représentée dans ce découpage.",
  FRA: "Les collectivités d'outre-mer à statut particulier se trouvent dans « territoires d'outre-mer ».",
  ARG: "Les Malouines, que l'Argentine rattache à la Terre de Feu et que le Royaume-Uni administre, ne sont pas représentées ici.",
  DNK: Date.now() >= Date.parse("2027-01-01T00:00:00+01:00") ? "Depuis le 1er janvier 2027 : quatre régions. Le Groenland et les îles Féroé n'en font pas partie." : "Au 1er janvier 2027, les régions de la Capitale et de Sjælland fusionnent (quatre régions). Le Groenland et les îles Féroé n'en font pas partie.",
  IRL: "L'Irlande du Nord fait partie du Royaume-Uni.",
  NZL: "Les îles Chatham ont leur propre conseil et ne font partie d'aucune région.",
  NLD: "Les trois communes à statut particulier des Caraïbes ne sont pas des provinces.",
};

export type Proprietes = {
  id: string;
  nom: string;
  local: string;
  statut: string;
  capitale?: string;
  population?: number;
  anneePop?: number;
  superficie?: number;
};

const nombre = (n: number) => n.toLocaleString("fr-FR");

export function lignesDe(p: Proprietes, pays: string): [string, string][] {
  const l: [string, string][] = [["Pays", pays]];
  if (p.local && p.local !== p.nom) l.push(["Nom d'origine", p.local]);
  if (p.capitale) l.push(["Capitale", p.capitale]);
  if (p.population) l.push(["Population", `${nombre(p.population)} habitants${p.anneePop ? ` (${p.anneePop})` : ""}`]);
  if (p.superficie) l.push(["Superficie", `${nombre(p.superficie)} km²`]);
  return l;
}

/**
 * Intitulés proposés (vides, à remplir) quand on modifie l'encadré d'une subdivision : ils dépendent du pays et du type de
 * découpage (une région française, un État américain et un canton suisse n'ont pas les mêmes rubriques). Aucune valeur n'est préremplie.
 */
const SOURCES = "Sources";
const COMPLEMENTS: Record<string, string[]> = {
  "FRA-regions": ["Préfecture de région", "Président du conseil régional", "Départements", "Création de la région", SOURCES],
  "FRA-departements": ["Préfecture", "Président du conseil départemental", "Région", "Numéro du département", SOURCES],
  USA: ["Gouverneur", "Admission dans l'Union", "Surnom officiel", SOURCES],
  CHE: ["Chef-lieu", "Langues officielles", "Entrée dans la Confédération", "Exécutif cantonal", SOURCES],
  CAN: ["Chef du gouvernement", "Entrée dans la Confédération", "Langues officielles", SOURCES],
  DEU: ["Chef du gouvernement", "Statut (Land ou ville-État)", SOURCES],
  AUT: ["Chef du gouvernement", SOURCES],
  ESP: ["Président de la communauté", "Statut d'autonomie", "Langues co-officielles", SOURCES],
  ITA: ["Président de la région", "Statut (ordinaire ou spécial)", SOURCES],
  IND: ["Chef du gouvernement", "Création", "Langues officielles", SOURCES],
  RUS: ["Chef de l'exécutif", "Type de sujet fédéral", SOURCES],
  CHN: ["Chef du gouvernement", "Type (province, région autonome, municipalité)", SOURCES],
  JPN: ["Gouverneur", "Région", SOURCES],
  BRA: ["Gouverneur", "Région", SOURCES],
  MEX: ["Gouverneur", "Entrée dans la fédération", SOURCES],
  AUS: ["Chef du gouvernement", "Fédération", SOURCES],
};
const COMPLEMENTS_GENERIQUES = ["Chef-lieu ou capitale", "Dirigeant ou exécutif", "Création et histoire", "Statut particulier", SOURCES];

export function complementsDe(iso3: string, fichier: string): string[] {
  return COMPLEMENTS[fichier] ?? COMPLEMENTS[iso3] ?? COMPLEMENTS_GENERIQUES;
}

/**
 * Épaisseurs des limites selon le zoom : un trait clair posé sur un liseré sombre, pour rester lisible sur l'image satellite
 * (forêts, mers, déserts) sans se confondre avec les frontières nationales, sombres et fines. De loin, on affine pour ne pas
 * noyer les petits découpages.
 */
export function traits(zoom: number): { trait: number; lisere: number; opacite: number } {
  if (zoom < 4) return { trait: 0.7, lisere: 1.9, opacite: 0.8 };
  if (zoom < 6) return { trait: 1.1, lisere: 2.8, opacite: 0.95 };
  if (zoom < 9) return { trait: 1.5, lisere: 3.6, opacite: 1 };
  return { trait: 2, lisere: 4.4, opacite: 1 };
}
