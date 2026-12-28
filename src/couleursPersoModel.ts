// Couleurs personnelles de la carte : logique pure (aucun accès au navigateur ni à la base), testée.
// On ne garde que les ÉCARTS avec les couleurs du site : léger dans le compte, et les nouvelles couleurs
// par défaut continuent d'arriver à tout le monde.

export type Couleurs = {
  indicatorGradients: Record<string, string>;
  linkColors: Record<string, string>;
  mapColors: Record<string, string>;
};
export type Perso = Partial<Couleurs>;

const GROUPES = ["indicatorGradients", "linkColors", "mapColors"] as const;
const estCouleur = (v: unknown): v is string => typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v);

/** Couleurs du site + choix personnels. Ce qui vient du compte ou du navigateur est vérifié. */
export function fusion(base: Couleurs, perso: unknown): Couleurs {
  const res: Couleurs = { indicatorGradients: {}, linkColors: {}, mapColors: {} };
  for (const g of GROUPES) {
    res[g] = { ...base[g] };
    const choix = (perso as Perso | null | undefined)?.[g];
    for (const cle of Object.keys(res[g])) {
      const v = choix?.[cle];
      if (estCouleur(v)) res[g][cle] = v;
    }
  }
  return res;
}

/** Seulement ce qui diffère des couleurs du site. */
export function ecarts(base: Couleurs, choisi: Couleurs): Perso {
  const res: Perso = {};
  for (const g of GROUPES) {
    const diff = Object.entries(choisi[g]).filter(([cle, v]) => estCouleur(v) && v.toLowerCase() !== base[g][cle]?.toLowerCase());
    if (diff.length) res[g] = Object.fromEntries(diff);
  }
  return res;
}
