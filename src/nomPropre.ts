// Les liens automatiques ne vont qu'aux NOMS PROPRES (demande de Martin, 2026-12-30). Logique pure, sans DOM.
// Une majuscule ne suffit pas à le prouver : on regarde le titre de la fiche (mots du dictionnaire ou non,
// entité connue, titre de chapitre) puis la façon dont il est écrit dans la phrase.

/** « libre » : lien partout ; « capitale » : le mot doit porter une majuscule ; « contexte » : une majuscule qui ne vient pas du début de phrase. */
export type RegleLien = "libre" | "capitale" | "contexte";
export type Vocabulaire = { mots: Set<string>; noms: Set<string> };

export function normaliser(s: string): string {
  return s.toLowerCase().replace(/œ/g, "oe").replace(/æ/g, "ae").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[’]/g, "'").replace(/\s+/g, " ").trim();
}

export function decoderMots(texte: string): Set<string> {
  const mots = new Set<string>();
  let prec = "";
  for (const l of texte.split("\n")) {
    if (!l) continue;
    prec = prec.slice(0, l.charCodeAt(0) - 48) + l.slice(1);
    mots.add(prec);
  }
  return mots;
}

const OUTILS = new Set("a au aux d de des du en et l la le les ou par pour sous sur un une the of and".split(" "));
// Un titre qui commence par l'un de ces mots est un titre de chapitre (« Économie de la France »), pas un nom.
const CHAPITRES = new Set(
  ("economie geographie politique politiques histoire population demographie agriculture industrie commerce religion religions societe culture " +
    "gouvernement parlement frontiere frontieres territoire territoires ressource ressources relation relations institutions systeme presentation " +
    "introduction chronologie contexte situation role place enjeux climat langue langues diplomatie energie transports tourisme education sante resume generalites").split(" "),
);
// Événements et ensembles nommés que l'usage français écrit souvent en minuscules.
const NOMMES = new Set(["guerre froide", "revolution francaise", "revolution industrielle", "premiere guerre mondiale", "seconde guerre mondiale", "grande depression", "union europeenne"]);
const ROMAIN = /^[IVX]+(er|re|e)?$/;
const majuscule = (s: string) => s.charAt(0) !== s.charAt(0).toLowerCase();

/** `null` : ce titre est un nom commun, il ne donne jamais de lien automatique. */
export function regleDeLien(titre: string, v: Vocabulaire): RegleLien | null {
  const cle = normaliser(titre);
  const tous = titre.split(/[\s'’-]+/).filter(Boolean);
  const pleins = tous.filter((m) => !OUTILS.has(normaliser(m)));
  if (!pleins.length) return null;
  if (NOMMES.has(cle)) return "libre";
  if (tous.length === 1) {
    if (v.noms.has(cle) || !v.mots.has(cle)) return majuscule(titre) || /[A-Z]/.test(titre) ? "capitale" : null;
    return null; // « Démocratie », « Gouvernement »…
  }
  if (v.noms.has(cle)) return "libre";
  if (CHAPITRES.has(normaliser(pleins[0]))) return null;
  const propre = (m: string) => majuscule(m) && (!v.mots.has(normaliser(m)) || v.noms.has(normaliser(m)));
  if (pleins.some(propre)) return "libre"; // « Bataille de Verdun »
  if (pleins.slice(1).some((m) => majuscule(m) || ROMAIN.test(m))) return "libre"; // « Seconde Guerre mondiale »
  return "contexte"; // « Guerre du feu » : seulement si le texte l'écrit avec une majuscule de nom
}

/** L'occurrence trouvée dans la phrase est-elle écrite comme un nom ? `avant` = le texte qui la précède. */
export function occurrenceValide(regle: RegleLien, trouve: string, avant: string): boolean {
  if (regle === "libre") return true;
  if (regle === "capitale") return trouve !== trouve.toLowerCase();
  const debutDePhrase = /(^|[.!?…]\s*[«"(]?)\s*$/.test(avant);
  const mots = trouve.split(/[\s'’-]+/).filter((m) => m && !OUTILS.has(normaliser(m)));
  return mots.some((m, i) => majuscule(m) && (i > 0 || !debutDePhrase));
}
