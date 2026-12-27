// Pont entre les frises et la vue historique — logique pure (sans écran).
// Aucune donnée n'est recopiée : à partir du PAYS d'une frise et de l'ANNÉE d'un événement, on retrouve les États de la carte
// historique ; à partir d'un État, les pays dont la frise peut le concerner. La table ci-dessous ne fait que dire, pour chaque pays,
// quelles lignées de couleurs de la carte historique (couleurs.json, déjà sourcées) regarder : c'est un raccourci de navigation,
// pas une affirmation de filiation.

/** Code pays → unités de la carte historique (lignées « f:… » ou État « e:Nom »). */
export const UNITES_PAR_PAYS: Record<string, string[]> = {
  AFG: ["f:afghanistan"],
  ARG: ["f:argentine"],
  AUT: ["f:habsbourg"],
  BGR: ["f:bulgarie"],
  BRA: ["f:bresil"],
  CHN: ["f:chine"],
  COL: ["f:colombie"],
  CZE: ["f:tchequie"],
  DEU: ["f:allemagne", "f:saint-empire", "e:German Democratic Republic"],
  DNK: ["f:danemark"],
  EGY: ["f:egypte"],
  ESP: ["f:espagne"],
  ETH: ["f:ethiopie"],
  FRA: ["f:france"],
  GBR: ["f:grande-bretagne"],
  GRC: ["f:grece"],
  HUN: ["f:hongrie"],
  IRN: ["f:perse"],
  IRQ: ["f:irak"],
  ITA: ["f:italie"],
  JPN: ["f:japon"],
  KHM: ["f:khmer"],
  KOR: ["f:coree"],
  LBY: ["f:libye"],
  MAR: ["f:maroc"],
  MEX: ["f:mexique"],
  MMR: ["f:birmanie"],
  MNG: ["f:mongolie"],
  NLD: ["f:pays-bas"],
  NOR: ["f:norvege"],
  POL: ["f:pologne"],
  PRT: ["f:portugal"],
  ROU: ["f:roumanie"],
  RUS: ["f:russie"],
  SAU: ["f:arabie-saoudite"],
  SWE: ["f:suede"],
  THA: ["f:thai"],
  TUR: ["f:ottoman"],
  USA: ["e:United States of America"],
};

/** Les codes pays dont la frise peut concerner un État de cette unité. */
export function paysDeLUnite(unite: string): string[] {
  return Object.keys(UNITES_PAR_PAYS).filter((iso) => UNITES_PAR_PAYS[iso].includes(unite));
}

export type LigneEtat = { meta: number; nomSource: string; debut: number; fin: number; aire: number };

/**
 * Les États de ces unités dessinés cette année-là, trois au plus. S'il y a des États « principaux » de la lignée (liste sourcée de
 * familles_sources.json), on ne garde qu'eux : sinon les colonies d'un empire passeraient devant le pays lui-même.
 */
export function etatsEn(lignes: LigneEtat[], uniteDe: Record<string, string>, unites: string[], annee: number, principaux = new Set<string>()): LigneEtat[] {
  const parNom = new Map<string, LigneEtat>();
  for (const l of lignes) {
    if (annee < l.debut || annee > l.fin || !unites.includes(uniteDe[l.nomSource] ?? "")) continue;
    const deja = parNom.get(l.nomSource);
    if (!deja || l.aire > deja.aire) parNom.set(l.nomSource, l);
  }
  const tous = [...parNom.values()].sort((a, b) => b.aire - a.aire);
  const forts = tous.filter((l) => principaux.has(l.nomSource) || (uniteDe[l.nomSource] ?? "").startsWith("e:"));
  return (forts.length ? forts : tous).slice(0, 3);
}

/**
 * Les États autour d'un événement : ceux de l'année, puis ceux qui apparaissent l'année suivante. La carte historique est datée à
 * l'année près : en 1990 elle montre encore l'Allemagne de l'Ouest, et l'Allemagne réunifiée à partir de 1991.
 */
export function etatsAutourDe(lignes: LigneEtat[], uniteDe: Record<string, string>, unites: string[], annee: number, principaux = new Set<string>()): { etat: LigneEtat; annee: number; debut: number; fin: number }[] {
  const res = etatsEn(lignes, uniteDe, unites, annee, principaux).map((etat) => ({ etat, annee }));
  for (const etat of etatsEn(lignes, uniteDe, unites, annee + 1, principaux)) {
    if (!res.some((r) => r.etat.nomSource === etat.nomSource)) res.push({ etat, annee: annee + 1 });
  }
  return res.map((r) => {
    const siennes = lignes.filter((l) => l.nomSource === r.etat.nomSource);
    return { ...r, debut: Math.min(...siennes.map((l) => l.debut)), fin: Math.max(...siennes.map((l) => l.fin)) };
  });
}
