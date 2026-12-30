// Recherche par mots-clés dans l'onglet « Sources » uniquement : normalisation, tolérance aux fautes, classement. Sans DOM.

export type TexteSource = { titre: string; contexte: string; adresse: string };
export type Index = { champs: { texte: string; mots: string[]; poids: number }[] };

/** Minuscules, sans accents, ponctuation remplacée par des espaces. */
export function normaliser(s: string): string {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/œ/g, "oe").replace(/æ/g, "ae").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

// Une même institution ou un même sujet sous plusieurs noms (sigle, français, anglais). Liste courte et sans ambiguïté.
const EQUIVALENTS: string[][] = [
  ["onu", "nations unies", "united nations"],
  ["otan", "nato", "traite de l atlantique nord", "north atlantic treaty"],
  ["ue", "union europeenne", "european union"],
  ["cij", "icj", "cour internationale de justice", "international court of justice"],
  ["cpi", "cour penale internationale", "international criminal court"],
  ["fmi", "imf", "fonds monetaire international", "international monetary fund"],
  ["banque mondiale", "world bank"],
  ["maintien de la paix", "peacekeeping"],
  ["mer de chine meridionale", "mer de chine du sud", "south china sea"],
  ["arbitrage", "arbitral", "arbitration"],
];

const VIDES = new Set(["a", "au", "aux", "de", "des", "du", "d", "l", "la", "le", "les", "et", "en", "sur", "un", "une", "of", "the", "and", "in", "on"]);

export function indexer(s: TexteSource): Index {
  const champ = (brut: string, poids: number) => {
    const texte = normaliser(brut);
    return { texte, mots: texte ? texte.split(" ") : [], poids };
  };
  const champs = [champ(s.titre, 1), champ(s.contexte, 0.5), champ(s.adresse, 0.4)];
  const tout = ` ${champs.map((c) => c.texte).join(" ")} `;
  const autres = EQUIVALENTS.filter((noms) => noms.some((n) => tout.includes(` ${n} `))).map((noms) => noms.join(" "));
  champs.push(champ(autres.join(" "), 0.3));
  return { champs };
}

export function motsCherches(requete: string): string[] {
  const mots = normaliser(requete).split(" ").filter(Boolean);
  const utiles = mots.filter((m) => !VIDES.has(m));
  return utiles.length ? utiles : mots;
}

/** Nombre de fautes entre deux mots (ajout, oubli, remplacement, inversion), arrêté dès que `max` est dépassé. */
export function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let avant: number[] = [], prec = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const ligne = [i];
    let mini = i;
    for (let j = 1; j <= b.length; j++) {
      let v = Math.min(prec[j] + 1, ligne[j - 1] + 1, prec[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, avant[j - 2] + 1);
      ligne.push(v);
      mini = Math.min(mini, v);
    }
    if (mini > max) return max + 1;
    avant = prec;
    prec = ligne;
  }
  return prec[b.length];
}

function noterMot(cherche: string, mot: string): number {
  if (mot === cherche) return 10;
  if (cherche.length < 3) return 0; // « un », « ue » : mot entier seulement
  if (mot.startsWith(cherche)) return 7;
  if (mot.includes(cherche)) return 4;
  const max = /\d/.test(cherche) || cherche.length < 4 ? 0 : cherche.length >= 8 ? 2 : 1;
  return max && distance(cherche, mot, max) <= max ? 3 : 0;
}

/** Note de pertinence ; 0 si au moins un des mots cherchés ne se trouve nulle part. */
export function noter(index: Index, requete: string): number {
  const cherches = motsCherches(requete);
  if (!cherches.length) return 0;
  let total = 0;
  for (const c of cherches) {
    let meilleur = 0;
    for (const champ of index.champs) {
      for (const m of champ.mots) {
        if (meilleur >= 10 * champ.poids) break;
        meilleur = Math.max(meilleur, noterMot(c, m) * champ.poids);
      }
    }
    if (!meilleur) return 0;
    total += meilleur;
  }
  const phrase = normaliser(requete);
  if (cherches.length > 1) for (const champ of index.champs) if (champ.texte.includes(phrase)) total += 15 * champ.poids;
  return total;
}
