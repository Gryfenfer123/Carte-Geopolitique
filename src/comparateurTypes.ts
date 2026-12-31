// Ce que le comparateur donne à dessiner, à l'écran comme dans l'image à télécharger.

export type PaysCompare = { iso: string; nom: string; place: number; encre: number };

export type Valeur = { v: number | null; annee: number | null; rang: number | null; texte: string; titre: string };

export type Donnee = { id: string; categorie: string; libelle: string; unite: string; ouiNon: boolean; total: number; valeurs: Valeur[] };

export type Groupe = { titre: string; donnees: Donnee[]; theme?: { nom: string; combien: number } };

export type Vue = { titre: string; pays: PaysCompare[]; distinguent: Donnee[]; rapprochent: Donnee[]; groupes: Groupe[] };

export const NOMBRE_ENCRES = 8;

/** Encre d'un pays (jetons --d-encre-* de tokens.css, Jour et Nuit). */
export const variableEncre = (encre: number): string => `--d-encre-${encre + 1}`;
