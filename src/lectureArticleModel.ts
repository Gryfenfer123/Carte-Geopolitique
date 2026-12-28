// Règles de mise en page des fiches en lecture (sans DOM) : quels paragraphes sont en réalité des titres,
// à quel niveau, quelles couleurs garder, temps de lecture. Rien n'est modifié en base.

export type Bloc = { texte: string; toutGras: boolean; toutSouligne: boolean };

const ROMAIN = /^\s*(?:[IVXL]{1,6})\s*(?:[-–—.):]|\s)\s*\S/;
const SOUS_NUMERO = /^\s*(?:[A-Ha-h]|\d{1,2})\s*[.)]\s+\S/;
export const LONGUEUR_MAX_TITRE = 120;

/** Un paragraphe entièrement en gras (ou souligné), court et sans point final : c'est un titre écrit à la main. */
export function estTitreManuel(b: Bloc): boolean {
  const t = b.texte.trim();
  if (t.length < 2 || t.length > LONGUEUR_MAX_TITRE) return false;
  if (!b.toutGras && !b.toutSouligne) return false;
  return !/[.;,]$/.test(t);
}

export const commenceParRomain = (t: string): boolean => ROMAIN.test(t);

/** Niveau (2, 3 ou 4) d'un titre écrit à la main, selon la numérotation et les autres titres de la fiche. */
export function niveauTitreManuel(texte: string, ficheAvecRomains: boolean, ficheAvecVraisTitres: boolean): 2 | 3 | 4 {
  if (commenceParRomain(texte)) return ficheAvecVraisTitres ? 3 : 2;
  if (ficheAvecRomains) return SOUS_NUMERO.test(texte) ? 4 : 3;
  return ficheAvecVraisTitres ? 3 : 2;
}

/** Vrai pour le noir, le blanc et les gris (restes de copier-coller) : illisibles selon le thème, on les ignore. */
export function couleurNeutre(css: string): boolean {
  const m = css.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  let v: number[];
  if (m) v = [Number(m[1]), Number(m[2]), Number(m[3])];
  else {
    const h = css.trim().replace("#", "");
    const l = h.length < 6 ? h.slice(0, 3).split("").map((c) => c + c) : [h.slice(0, 2), h.slice(2, 4), h.slice(4, 6)];
    v = l.map((x) => parseInt(x, 16));
    if (v.some(Number.isNaN)) return false;
  }
  return Math.max(...v) - Math.min(...v) < 45;
}

/** Minutes de lecture (≈ 220 mots par minute en français), au moins 1. */
export function minutesLecture(texte: string): number {
  const mots = texte.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(mots / 220));
}

/** Un sommaire n'est utile qu'à partir de trois titres. */
export const SOMMAIRE_MIN = 3;
