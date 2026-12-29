// Merveilles du monde : types et règles sans écran (données écrites par scripts/merveilles/generer.py).
export type CatMerveille = "antique" | "nouvelle" | "finaliste" | "naturelle";

export type Merveille = {
  k: string;
  n: string;
  c: CatMerveille;
  /** Codes ISO3 des pays. */
  p: string[];
  pays: string;
  /** [longitude, latitude] */
  ll: [number, number];
  etat: string;
  /** Précision sur la position quand elle n'est pas celle d'un monument identifié. */
  approx: string;
  /** Numéro du bien au patrimoine mondial, s'il existe. */
  u: number | null;
  ville: ["capitale" | "metropole", string] | null;
  photo: { f: string; a: string; l: string; illustration: boolean };
};

export const CATEGORIES_MERVEILLES: { id: CatMerveille; nom: string; couleur: string }[] = [
  { id: "antique", nom: "Merveilles du monde antique", couleur: "#e8b21e" },
  { id: "nouvelle", nom: "Nouvelles merveilles du monde", couleur: "#e2403f" },
  { id: "finaliste", nom: "Autres finalistes", couleur: "#8a5cd6" },
  { id: "naturelle", nom: "Merveilles naturelles du monde", couleur: "#22a366" },
];

export const categorieMerveille = (id: CatMerveille) => CATEGORIES_MERVEILLES.find((c) => c.id === id)!;

export const visibles = (liste: Merveille[], cats: ReadonlySet<CatMerveille>): Merveille[] => liste.filter((m) => cats.has(m.c));

/** Coin haut-gauche d'une fenêtre de taille w×h autour du point (x, y), sans sortir d'une zone largeur×hauteur. */
export function placerBulle(x: number, y: number, w: number, h: number, largeur: number, hauteur: number): [number, number] {
  const borne = (v: number, max: number) => Math.max(8, Math.min(v, max - 8));
  const gauche = x + 16 + w <= largeur - 8 ? x + 16 : x - 16 - w;
  return [borne(gauche, largeur - w), borne(y - h / 2, hauteur - h)];
}
