// Comparateur : les calculs. Logique pure (aucun accès à la page), testée par `npm run test:comparateur`.

/** Longueur (en %) de chaque barre, rapportée à la plus grande valeur absolue de la ligne. */
export function longueurs(valeurs: (number | null)[]): number[] {
  const max = Math.max(0, ...valeurs.map((v) => Math.abs(v ?? 0))) || 1;
  return valeurs.map((v) => (Math.abs(v ?? 0) / max) * 100);
}

/** Vrai si les chiffres comparés ne datent pas tous de la même année. */
export function anneesDifferentes(annees: (number | null)[]): boolean {
  return new Set(annees.filter((a) => a !== null)).size > 1;
}

/**
 * Place de chaque pays dans le monde : 0 = la valeur la plus haute, 1 = la plus basse.
 * Les ex æquo reçoivent leur place moyenne : un zéro partagé par la moitié du monde n'est donc pas « extrême ».
 * `classement` est trié du plus haut au plus bas (voir classementModel.classer).
 */
export function places(classement: { iso: string; v: number }[]): Map<string, number> {
  const res = new Map<string, number>();
  const total = classement.length;
  for (let debut = 0; debut < total; ) {
    let fin = debut;
    while (fin + 1 < total && classement[fin + 1].v === classement[debut].v) fin++;
    for (let i = debut; i <= fin; i++) res.set(classement[i].iso, total > 1 ? (debut + fin) / 2 / (total - 1) : 0.5);
    debut = fin + 1;
  }
  return res;
}

export type Candidat = { id: string; categorie: string; places: (number | null)[]; annees: (number | null)[]; total: number };

/** Il faut assez de pays classés pour qu'une place dans le monde veuille dire quelque chose. */
export const PAYS_MINIMUM = 60;
const ECART_DISTINGUE = 0.35; // au moins un tiers du classement mondial entre les deux extrêmes
const ECART_PROCHE = 0.08;
const LOIN_DU_MILIEU = 0.3; // ensemble dans le premier ou le dernier cinquième du monde
const ANNEES_MAX = 3;
const COMBIEN = 3;

/**
 * Les données mises en avant (demande de Martin, 2026-12-31 : « pas des valeurs au hasard »).
 * - distinguent : les plus grands écarts de place dans le monde ;
 * - rapprochent : même niveau ET tous parmi les plus hauts, ou tous parmi les plus bas.
 * Une seule donnée par thème quand `unParTheme` est vrai, pour ne pas dire trois fois la même chose.
 */
export function misEnAvant(candidats: Candidat[], unParTheme: boolean): { distinguent: string[]; rapprochent: string[] } {
  const notes = candidats.flatMap((c) => {
    const p = c.places.filter((x): x is number => x !== null);
    const a = c.annees.filter((x): x is number => x !== null);
    if (p.length < 2 || p.length !== c.places.length || c.total < PAYS_MINIMUM || Math.max(...a) - Math.min(...a) > ANNEES_MAX) return [];
    const moyenne = p.reduce((s, x) => s + x, 0) / p.length;
    return [{ id: c.id, categorie: c.categorie, ecart: Math.max(...p) - Math.min(...p), extreme: Math.abs(moyenne - 0.5) }];
  });
  const retenir = (liste: typeof notes) => {
    const themes = new Set<string>();
    return liste
      .filter((n) => !unParTheme || (!themes.has(n.categorie) && !!themes.add(n.categorie)))
      .slice(0, COMBIEN)
      .map((n) => n.id);
  };
  return {
    distinguent: retenir(notes.filter((n) => n.ecart >= ECART_DISTINGUE).sort((a, b) => b.ecart - a.ecart)),
    rapprochent: retenir(notes.filter((n) => n.ecart <= ECART_PROCHE && n.extreme >= LOIN_DU_MILIEU).sort((a, b) => b.extreme - a.extreme || a.ecart - b.ecart)),
  };
}

/** Ce qu'affiche l'onglet « L'essentiel » : un aperçu court, le reste est dans les thèmes. */
export const ESSENTIEL = [
  "population",
  "esperance_vie",
  "fecondite",
  "pib_par_habitant",
  "chomage",
  "dette_publique_pct_pib",
  "co2_par_habitant",
  "part_renouvelables",
  "mil_pct_pib",
  "democratie_liberale",
];

export function rangEnFrancais(rang: number): string {
  return rang === 1 ? "1er" : `${rang}ᵉ`;
}
