// Placement des noms d'outre-mers sans chevauchement (logique pure, sans écran).

export type Etiquette = { x: number; y: number; texte: string };

/** Rectangle approximatif d'un nom posé à droite de son point (police 11 px). */
const boite = (e: Etiquette) => ({ x1: e.x + 5, y1: e.y - 8, x2: e.x + 9 + e.texte.length * 6.3, y2: e.y + 8 });

/** Indices des noms affichables, dans l'ordre de priorité de la liste : un nom qui en recouvre un autre attend le zoom. */
export function nomsSansChevauchement(liste: Etiquette[]): Set<number> {
  const pris: ReturnType<typeof boite>[] = [];
  const gardes = new Set<number>();
  liste.forEach((e, i) => {
    const b = boite(e);
    if (pris.some((p) => b.x1 < p.x2 && b.x2 > p.x1 && b.y1 < p.y2 && b.y2 > p.y1)) return;
    pris.push(b);
    gardes.add(i);
  });
  return gardes;
}

/**
 * Pays dont la fiche propose « Afficher les territoires d'outre-mer » : code ISO du pays → nom de l'État tel qu'écrit dans
 * public/data/raw/OUTRE_MER.json (propriété « etat »). Le rattachement vient de CE fichier (sourcé), jamais de la distance :
 * un pays absent de cette liste n'a pas de bouton. Le test scripts/tests/outreMerPays.test.mjs vérifie l'accord avec le fichier.
 */
export const ETAT_DU_PAYS: Readonly<Record<string, string>> = {
  FRA: "France", GBR: "Royaume-Uni", USA: "États-Unis", NLD: "Pays-Bas", DNK: "Danemark",
  NOR: "Norvège", NZL: "Nouvelle-Zélande", AUS: "Australie", PRT: "Portugal", ESP: "Espagne",
};

/** Nom de l'État dont les territoires sont à montrer pour ce pays, ou null s'il n'en a pas. */
export const etatDuPays = (isoA3: string | undefined | null): string | null => (isoA3 && ETAT_DU_PAYS[isoA3]) || null;
