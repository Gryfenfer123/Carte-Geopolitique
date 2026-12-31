// « Où vont 1 000 de salaire ? » : calculs seuls (aucun accès à la page). Données : OCDE, voir docs/sources/comparateur.md.

export type Niveau = "67" | "100" | "167";
export type Retenues = { impot: number; salarie: number; employeur: number }; // en % du salaire brut

export type PaysSalaire = {
  salaireMoyen?: number | null;
  retenues?: Record<Niveau, Retenues>;
  /** Dépenses publiques par fonction, % du PIB, dans l'ordre de FONCTIONS. */
  depenses?: (number | null)[];
  /** Dépenses de santé, % du PIB : [obligatoire, assurance facultative, directement par les ménages]. */
  sante?: (number | null)[];
};

export type DonneesSalaire = {
  releve: string;
  annees: { retenues: number; depenses: number; sante: number };
  pays: Record<string, PaysSalaire>;
};

/** Les 10 fonctions de la classification internationale des dépenses publiques (CFAP / COFOG). */
export const FONCTIONS = [
  "Administration générale et intérêts de la dette",
  "Défense",
  "Ordre et sécurité (police, justice)",
  "Économie (transports, aides, agriculture…)",
  "Environnement",
  "Logement et équipements collectifs",
  "Santé",
  "Loisirs, culture et cultes",
  "Éducation",
  "Protection sociale (retraites, chômage, famille…)",
];

export function fichePaie(brut: number, r: Retenues) {
  const impot = (brut * r.impot) / 100;
  const salarie = (brut * r.salarie) / 100;
  const employeur = (brut * r.employeur) / 100;
  return { brut, impot, salarie, net: brut - impot - salarie, employeur, coutTotal: brut + employeur };
}

/** Partage une somme versée selon les poids des dépenses publiques (une valeur négative compte pour zéro). */
export function repartir(somme: number, depenses: (number | null)[]): (number | null)[] {
  const total = totalDepenses(depenses);
  return depenses.map((d) => (d === null || !total ? null : (somme * Math.max(0, d)) / total));
}

export function totalDepenses(depenses: (number | null)[]): number {
  return depenses.reduce<number>((s, d) => s + Math.max(0, d ?? 0), 0);
}

export type Unite = "cent" | "pib";

/** Les 10 postes d'un pays : en % du PIB (valeur publiée) ou « sur 100 dépensés ». */
export function postes(depenses: (number | null)[], unite: Unite): (number | null)[] {
  return unite === "pib" ? depenses : repartir(100, depenses);
}

/** Tous les pays qui ont un chiffre pour ce poste, du plus fort au plus faible. */
export function classement(pays: Record<string, PaysSalaire>, poste: number, unite: Unite): { iso: string; v: number }[] {
  return Object.entries(pays)
    .flatMap(([iso, p]) => {
      const v = p.depenses ? postes(p.depenses, unite)[poste] : null;
      return v === null || v === undefined ? [] : [{ iso, v }];
    })
    .sort((a, b) => b.v - a.v);
}
