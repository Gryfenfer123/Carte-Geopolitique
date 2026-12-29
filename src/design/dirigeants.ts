/// <reference path="../preferences/global.d.ts" />
// Dirigeants d'un pays — logique pure (aucun accès au DOM ni à la base), donc testable.
//
// POURQUOI : la photo et la date de prise de poste viennent de la base (colonnes de `country_leaders`, remplies par
// scripts/dirigeants/synchro_wikidata.py à partir de l'identifiant Wikidata de la personne). Ici on ne fait que les présenter.

export interface Dirigeant {
  id: string | null;
  status: string;
  name: string;
  position: number;
  wikidata_id?: string | null;
  start_date?: string | null; // « AAAA-MM-JJ »
  start_precision?: number | null; // 9 = année, 10 = mois, 11 = jour
  start_verified?: boolean | null; // true = date appuyée par une source autre que Wikipédia ; sinon elle n'est pas affichée
  photo_file?: string | null; // nom du fichier sur Wikimedia Commons
  photo_author?: string | null;
  photo_license?: string | null;
}

const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

/** « En poste depuis le 14 mai 2017 » / « … depuis mai 2017 » / « … depuis 2017 » selon la précision sourcée ; null si la date est inconnue. */
export function enPosteDepuis(date: string | null | undefined, precision: number | null | undefined): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date ?? "");
  if (!m) return null;
  const an = Number(m[1]);
  const mois = Number(m[2]);
  const jour = Number(m[3]);
  if (mois < 1 || mois > 12 || jour < 1 || jour > 31) return null;
  if (precision === 9) return `En poste depuis ${an}`;
  const choisie = precision === 11 ? globalThis.atlasFormats?.date(an, mois, jour) : null;
  if (choisie) return `En poste depuis le ${choisie}`;
  if (precision === 10) return `En poste depuis ${MOIS[mois - 1]} ${an}`;
  if (precision === 11 || precision == null) return `En poste depuis le ${jour === 1 ? "1er" : jour} ${MOIS[mois - 1]} ${an}`;
  return null;
}

/** Adresse de la photo (miniature Wikimedia Commons). Le nom de fichier est encodé : jamais interprété comme une adresse. */
export function urlPhoto(fichier: string | null | undefined, largeur = 360): string | null {
  if (!fichier || /[\\/]|^\s*$/.test(fichier)) return null;
  return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(fichier)}?width=${Math.round(largeur)}`;
}

/** Crédit à afficher sous la photo (obligation des licences Commons : auteur et licence). */
export function creditPhoto(d: Pick<Dirigeant, "photo_author" | "photo_license">): string {
  return [d.photo_author, d.photo_license].filter(Boolean).join(", ") || "Wikimedia Commons";
}

/** La date n'est montrée que si elle est confirmée par une source ; sinon on préfère ne rien afficher (règle « dans le doute, on n'écrit pas »). */
export function phraseDate(d: Pick<Dirigeant, "start_date" | "start_precision" | "start_verified">): string | null {
  return d.start_verified === true ? enPosteDepuis(d.start_date, d.start_precision) : null;
}

/** Le premier de la liste (position la plus basse) est le dirigeant principal ; les autres sont secondaires. */
export function estPrincipal(d: Dirigeant, tous: Dirigeant[]): boolean {
  return tous.length > 0 && d.position === Math.min(...tous.map((x) => x.position));
}
