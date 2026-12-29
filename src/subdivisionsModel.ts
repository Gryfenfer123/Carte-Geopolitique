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
