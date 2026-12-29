// Images insérées dans les textes : ce qui a le droit d'être enregistré (sans DOM pour les règles simples).
// sanitize.ts s'appuie sur ce fichier : c'est la frontière de sécurité des <figure> / <img>.

export const POSITIONS = ["centre", "gauche", "droite", "flot-gauche", "flot-droite"] as const;
export type Position = (typeof POSITIONS)[number];

export const TAILLES: [string, number][] = [["Petite", 35], ["Moyenne", 55], ["Grande", 80], ["Pleine", 100]];
export const LARGEUR_MIN = 15;
export const largeurBornee = (n: number): number => Math.round(Math.min(100, Math.max(LARGEUR_MIN, n || 100)));

/**
 * Seules sources d'image acceptées : le stockage du site et Wikimedia. Pas de base64 dans le texte,
 * pas d'image « appelée » depuis un site quelconque (un collage ne peut donc pas en apporter).
 */
export function sourceAutorisee(src: string, stockage: string): boolean {
  if (/["'\s<>\\]/.test(src)) return false;
  if (stockage && src.startsWith(stockage.replace(/\/$/, "") + "/storage/v1/object/public/")) return true;
  return /^https:\/\/(upload|thumb|commons)\.wikimedia\.org\//.test(src);
}

export const classeFigure = (p: Position): string => "img-bloc img-" + p;
export function positionDe(classe: string): Position {
  return POSITIONS.find((p) => classe.split(/\s+/).includes("img-" + p)) ?? "centre";
}
export const CLASSE_FIGURE = new RegExp("^img-bloc img-(" + POSITIONS.join("|") + ")$");
export const CLASSE_LEGENDE = /^img-(titre|legende|credit)$/;

/** « width:55% » → 55 ; tout autre style est refusé. */
export function styleFigure(style: string): string {
  const m = style.match(/(?:^|;)\s*width\s*:\s*(\d{1,3}(?:\.\d+)?)%/i);
  return m ? "width:" + largeurBornee(Number(m[1])) + "%" : "";
}
