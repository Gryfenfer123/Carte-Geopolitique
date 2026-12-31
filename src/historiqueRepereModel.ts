// Repérage dans le temps de la carte historique (demande de Martin, 2026-12-31) : logique pure, sans DOM.
// Grandes périodes : convention scolaire française, déjà recoupée et sourcée pour les frises (docs/sources/frises.md, « bornes »).
// Une borne appartient à la période qu'elle ouvre (476 = Moyen Âge).

export type Periode = { nom: string; debut: number; fin: number; part: number };

/** `part` = largeur relative dans la barre des périodes : les temps récents, plus riches, ne doivent pas être écrasés. */
export function periodes(min: number, max: number): Periode[] {
  return [
    { nom: "Antiquité", debut: min, fin: 476, part: 26 },
    { nom: "Moyen Âge", debut: 476, fin: 1492, part: 30 },
    { nom: "Époque moderne", debut: 1492, fin: 1789, part: 20 },
    { nom: "Époque contemporaine", debut: 1789, fin: max, part: 24 },
  ];
}

export function periodeDe(liste: Periode[], annee: number): Periode {
  return [...liste].reverse().find((p) => annee >= p.debut) ?? liste[0];
}

/** Position (0 à 1) d'une année sur la barre des périodes : régulière à l'intérieur de chaque période. */
export function positionSurPeriodes(liste: Periode[], annee: number): number {
  const total = liste.reduce((s, p) => s + p.part, 0);
  let avant = 0;
  const courante = periodeDe(liste, annee);
  for (const p of liste) {
    if (p === courante) return (avant + p.part * Math.max(0, Math.min(1, (annee - p.debut) / (p.fin - p.debut)))) / total;
    avant += p.part;
  }
  return 1;
}

/** Inverse de positionSurPeriodes. */
export function anneeSurPeriodes(liste: Periode[], position: number): number {
  const total = liste.reduce((s, p) => s + p.part, 0);
  let reste = Math.max(0, Math.min(1, position)) * total;
  for (const p of liste) {
    if (reste <= p.part) return Math.round(p.debut + (reste / p.part) * (p.fin - p.debut));
    reste -= p.part;
  }
  return liste[liste.length - 1].fin;
}

/** « XVe siècle », « IIe siècle av. J.-C. » (le XVe siècle va de 1401 à 1500 ; il n'y a pas d'an 0). */
export function siecle(annee: number): string {
  const n = annee > 0 ? Math.ceil(annee / 100) : Math.floor(Math.max(0, -annee - 1) / 100) + 1;
  const romains: [number, string][] = [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let reste = n;
  let texte = "";
  for (const [v, s] of romains) while (reste >= v) { texte += s; reste -= v; }
  return `${texte}${n === 1 ? "er" : "e"} siècle${annee <= 0 ? " av. J.-C." : ""}`;
}

/** Étendues proposées pour la règle : années visibles d'un bord à l'autre, et pas entre deux années écrites. */
export const ZOOMS = [
  { etendue: 50, pas: 10, fin: 1, nom: "50 ans" },
  { etendue: 250, pas: 50, fin: 10, nom: "250 ans" },
  { etendue: 1000, pas: 200, fin: 50, nom: "1 000 ans" },
] as const;

/** Traits de la règle entre `de` et `a` : position de 0 à 1, `grand` = année écrite. */
export function graduations(de: number, a: number, pas: number, fin: number, min: number, max: number): { annee: number; position: number; grand: boolean }[] {
  const traits = [];
  for (let an = Math.ceil(Math.max(de, min) / fin) * fin; an <= Math.min(a, max); an += fin) {
    traits.push({ annee: an || 0, position: (an - de) / (a - de), grand: an % pas === 0 });
  }
  return traits;
}
