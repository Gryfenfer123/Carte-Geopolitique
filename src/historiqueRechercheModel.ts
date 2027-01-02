// Recherche d'un État de la carte historique : logique pure (sans DOM), partagée par la barre de la carte générale et la vue historique.
import { formatPeriode, nomAffiche, type HistoriqueIndex, type NomsFr } from "./historiqueModel.ts";
import { indexerLignes, periodeDeLignes } from "./historiqueFicheModel.ts";

// Les tirets comptent comme des espaces : « saint empire » trouve « Saint-Empire ».
const sansAccents = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/-/g, " ").toLowerCase();

export type EtatTrouvable = {
  meta: number;
  nom: string;
  periode: string;
  /** Année de la plus grande superficie connue : c'est là qu'on ouvre la carte. */
  annee: number;
  texte: string;
  poids: number;
};

// Anciennes écritures françaises encore rencontrées dans les manuels (docs/sources/historique.md) ; elles ne servent qu'à retrouver, jamais à afficher.
const AUTRES_ECRITURES: Record<string, string> = {
  "Great Jin": "Kin",
};

export function indexerEtats(index: HistoriqueIndex, noms: NomsFr | null): EtatTrouvable[] {
  const sortie: EtatTrouvable[] = [];
  for (const [meta, lignes] of indexerLignes(index).parMeta) {
    const source = index.noms[index.meta[meta][0]];
    const { debut, fin } = periodeDeLignes(lignes);
    let apogee = lignes[0];
    let poids = 0;
    for (const l of lignes) {
      if (l[5] > apogee[5]) apogee = l;
      poids += l[5] * (l[2] - l[1] + 1);
    }
    const nom = nomAffiche(noms, source, apogee[1]);
    sortie.push({
      meta,
      nom,
      periode: formatPeriode(debut, fin),
      annee: apogee[1],
      texte: sansAccents([nom, nomAffiche(noms, source), source, AUTRES_ECRITURES[source] ?? ""].join(" ")),
      poids,
    });
  }
  return sortie.sort((a, b) => b.poids - a.poids);
}

/** Les noms qui commencent par la saisie d'abord, puis ceux qui la contiennent au début d'un mot, puis les autres ; à égalité, le plus grand État. */
export function chercherEtats(etats: EtatTrouvable[], saisie: string, max: number): EtatTrouvable[] {
  const q = sansAccents(saisie.trim());
  if (q.length < 2) return [];
  const rang = (e: EtatTrouvable) => {
    if (sansAccents(e.nom).startsWith(q)) return 0;
    const i = e.texte.indexOf(q);
    if (i < 0) return -1;
    return i === 0 || " ('/-".includes(e.texte[i - 1]) ? 1 : 2;
  };
  return etats
    .map((e) => ({ e, r: rang(e) }))
    .filter((x) => x.r >= 0)
    .sort((a, b) => a.r - b.r || b.e.poids - a.e.poids)
    .slice(0, max)
    .map((x) => x.e);
}
