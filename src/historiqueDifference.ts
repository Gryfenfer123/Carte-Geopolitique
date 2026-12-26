// ---------------------------------------------------------------------------
// Carte historique — passer d'une année à l'autre en ne touchant qu'à ce qui change (logique pure, sans écran).
//
// D'une année à la suivante, 90 à 99 % des territoires gardent le même tracé : les redessiner un à un coûte du temps de calcul et de
// mémoire pour rien (c'est ce qui rend le curseur et la lecture saccadés). On compare donc la liste des lignes déjà peintes et celle
// de la nouvelle année : on retire ce qui disparaît, on ajoute ce qui apparaît, et on garde le reste tel quel.
//
// L'ordre de peinture compte (les grands territoires en dessous, les petits par-dessus : voir lignesALAnnee). Le plan dit donc aussi
// à partir de quelle position il faut remonter les calques au premier plan, dans l'ordre, pour retrouver exactement l'ordre voulu.
// ---------------------------------------------------------------------------

export type PlanMiseAJour<T> = {
  /** Ce qui n'est plus dans la nouvelle liste (à enlever de la carte). */
  retirer: T[];
  /** Ce qui est nouveau (à créer et à ajouter). */
  ajouter: T[];
  /** Après retrait et ajout : remonter au premier plan, dans l'ordre, les éléments de `nouvelles` à partir de cette position. */
  premierAReordonner: number;
};

export function planMiseAJour<T>(anciennes: readonly T[], nouvelles: readonly T[]): PlanMiseAJour<T> {
  const dansNouvelles = new Set(nouvelles);
  const dansAnciennes = new Set(anciennes);
  const retirer = anciennes.filter((x) => !dansNouvelles.has(x));
  const ajouter = nouvelles.filter((x) => !dansAnciennes.has(x));
  // Les éléments gardés, dans l'ordre où ils sont déjà peints : tant que la nouvelle liste les rencontre dans le même ordre, ils sont bien placés.
  const gardesDansLOrdreActuel = anciennes.filter((x) => dansNouvelles.has(x));
  let j = 0;
  let premierAReordonner = nouvelles.length;
  for (let i = 0; i < nouvelles.length; i++) {
    if (!dansAnciennes.has(nouvelles[i]) || nouvelles[i] !== gardesDansLOrdreActuel[j]) {
      premierAReordonner = i;
      break;
    }
    j++;
  }
  return { retirer, ajouter, premierAReordonner };
}
