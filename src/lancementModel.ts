// Bases de lancement spatial : la forme des données (public/data/raw/LANCEMENT.json), sans écran.

export type TypeBase = "orbital" | "autre";

export type BaseLancement = {
  k: string;
  n: string;
  t: TypeBase;
  p: string[];
  pays: string;
  ll: [number, number];
  etat: string;
  org: string;
  /** Fichier Wikimedia Commons ; l'auteur et la licence sont lus sur Commons à l'affichage. */
  photo: { f: string } | null;
};

export const TYPES_BASE: { id: TypeBase; nom: string }[] = [
  { id: "orbital", nom: "Centre de lancement orbital" },
  { id: "autre", nom: "Autre installation spatiale" },
];

export const nomType = (t: TypeBase): string => TYPES_BASE.find((x) => x.id === t)!.nom;

export type Credit = { auteur: string; licence: string };

/** Lit l'auteur et la licence dans la réponse de Commons. Sans licence connue : pas de crédit, donc pas de photo. */
export function lireCredit(reponse: unknown): Credit | null {
  type Page = { imageinfo?: { extmetadata?: Record<string, { value?: string } | undefined> }[] };
  const pages = (reponse as { query?: { pages?: Record<string, Page> } })?.query?.pages;
  const meta = pages && Object.values(pages)[0]?.imageinfo?.[0]?.extmetadata;
  const licence = meta?.LicenseShortName?.value?.trim();
  if (!licence) return null;
  const auteur = (meta?.Artist?.value ?? "").replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
  return { auteur: auteur || "auteur non indiqué", licence };
}
