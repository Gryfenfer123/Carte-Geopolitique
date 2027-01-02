// Quiz : ce qu'on peut demander sur le texte d'un dossier (logique pure). Les dossiers suivent des
// habitudes d'écriture (« date : événement », « terme : définition », tableaux) : on s'appuie dessus,
// et on ne pose une question que si la réponse est écrite noir sur blanc.

import type { Fait } from "./quizModel";

export type Bloc =
  | { type: "texte"; gras: string | null; texte: string; autresGras: string[] }
  | { type: "tableau"; entetes: string[]; lignes: string[][] };

const MOIS = "janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre";
const DATE_SEULE = new RegExp(`^(?:(?:le|en|vers)\\s+)?((?:(?:\\d{1,2}|1er)\\s+)?(?:(?:${MOIS})\\s+)?(\\d{3,4})(\\s*av\\.?\\s*J\\.-C\\.)?)$`, "i");
const PERIODE = /^(?:de\s+)?(\d{3,4})\s*(?:[-–—]|à)\s*(\d{3,4})$/i;
// Une étiquette faite uniquement de mots de date (« Fin 2014 », « Août 2003 – décembre 2014 ») est une date.
const MOT_DATE = `(?:\\d{1,4}|1er|${MOIS}|le|en|vers|depuis|de|du|au|à|fin|début|mi|printemps|été|automne|hiver|[-–—,/])`;
const DATE_LIBRE = new RegExp(`^${MOT_DATE}(?:[\\s-]*${MOT_DATE})*$`, "i");
const COMMENCE_PAR_DATE = new RegExp(`^(?:\\d|(?:${MOIS}|fin|début|mi|vers|depuis|en|le)(?!\\p{L}))`, "iu");
// Remarques sur la façon dont la fiche a été écrite : jamais matière à question.
const META = /consult|cet atlas|cette fiche|cette page|vérifi|ci-dessus|ci-dessous|ci-après|voir «|non précisé|à la date de/i;
// Intertitres sans sens hors de leur contexte : « Que désigne “Le principe” ? » n'apprend rien.
const VAGUES = new RegExp(
  "^(à ne pas confondre|à retenir|à savoir|important|attention|notes?|remarques?|exemples?|bilan|enjeux?|conséquences?|causes?|contexte|origines?|en résumé|en pratique|" +
    "aujourd['’]hui|depuis|avant|après|pourquoi|comment|limites?|portée|débats?|statut|rappel|sources?|points? clés?|(le |la |l['’])?(principes?|idée|fond|rôle|composition|" +
    "fonctionnement|objectifs?|buts?|résultat|suite|contenu|définition|nuance|limite))(?!\\p{L})",
  "iu",
);
const ANNEE = /(?<![\d,.])(1\d{3}|20\d{2})(?!\d|[\s  ]?(?:%|km|habitants|morts|personnes|euros|dollars|voix|sièges))/g;
const CHIFFRE =
  /(?<![\d,.])(\d{1,3}(?:[\s  ]\d{3})+|\d+(?:,\d+)?)[\s  ]?(%|milliards?|millions?|km²|km|habitants|États membres|États|pays|membres|sièges|voix|morts|réfugiés|personnes|soldats|articles|tonnes|barils|dollars|euros)(?![\p{L}\d])/u;

const propre = (s: string) => s.replace(/\s+/g, " ").trim();
const sansPonctuationFinale = (s: string) => s.replace(/[\s:;,.—–-]+$/, "").trim();

export function phrases(texte: string): string[] {
  return propre(texte).split(/(?<=[.!?…])\s+(?=[A-ZÀÂÉÈÊÎÔÛÇ«"(])/);
}

/** La première phrase (ou sa première partie), si elle est assez courte pour faire une réponse. */
function enBref(texte: string, max = 190): string | null {
  const p = phrases(texte)[0] ?? "";
  const court = p.length <= max ? p : p.split(" ; ")[0];
  return court.length >= 8 && court.length <= max ? sansPonctuationFinale(court.charAt(0).toUpperCase() + court.slice(1)) : null;
}

export function lireDate(label: string): { texte: string; famille: string; valeur: number } | null {
  const l = sansPonctuationFinale(propre(label));
  const p = PERIODE.exec(l);
  if (p) return { texte: `${p[1]} – ${p[2]}`, famille: "date:periode", valeur: Number(p[1]) };
  const m = DATE_SEULE.exec(l);
  if (!m) {
    const an = /(?<!\d)\d{4}(?!\d)/.exec(l);
    if (!an || !DATE_LIBRE.test(l)) return null;
    const periode = /[-–—]|\sà\s|\sau\s/.test(l);
    const mois = new RegExp(`(?:${MOIS})`, "i").test(l);
    return { texte: l, famille: periode ? "date:periode" : mois ? "date:mois" : "date:annee", valeur: Number(an[0]) };
  }
  const texte = m[1];
  const famille = /^(\d{1,2}|1er)\s/i.test(texte) ? "date:jour" : new RegExp(`^(${MOIS})`, "i").test(texte) ? "date:mois" : "date:annee";
  return { texte, famille, valeur: m[3] ? -Number(m[2]) : Number(m[2]) };
}

/** Efface d'une définition les mots du terme cherché. */
function masquer(texte: string, terme: string): string {
  let out = texte;
  for (const mot of terme.split(/[^\p{L}\p{N}]+/u).filter((m) => m.length >= 4))
    out = out.replace(new RegExp(`(?<![\\p{L}])${mot}s?(?![\\p{L}])`, "giu"), "…");
  return out;
}

function familleNom(nom: string): { famille: string; theme: Fait["theme"] } {
  if (/^(le |la |l['’])?(traité|accords?|convention|charte|résolution|protocole|pacte|déclaration|constitution|loi)\b/i.test(nom)) return { famille: "nom:texte", theme: "notion" };
  if (/^(la |le |l['’])?(guerre|bataille|crise|révolution|conflit|siège|paix)\b/i.test(nom)) return { famille: "nom:conflit", theme: "evenement" };
  if (/^(l['’]|le |la )?(organisation|conseil|cour|assemblée|union|ligue|commission|tribunal|banque|fonds|agence|parlement|comité)\b/i.test(nom))
    return { famille: "nom:institution", theme: "institution" };
  return { famille: "nom:autre", theme: "notion" };
}

export function faitsDuTexte(blocs: Bloc[], page: string, sujet: string): Fait[] {
  const out: Fait[] = [];
  const base = { page, sujet };
  for (const b of blocs) {
    if (b.type === "tableau") {
      faitsDuTableau(b, page, sujet, out);
      continue;
    }
    const texte = propre(b.texte);
    if (texte.length < 12 || texte.length > 900 || META.test(texte)) continue;
    const gras = b.gras ? propre(b.gras) : null;
    const etiquette = gras ? sansPonctuationFinale(gras) : "";
    const reste = gras ? propre(texte.slice(gras.length)) : "";
    const annonce = !!gras && (/[:—–]\s*$/.test(gras) || /^[:—–]/.test(reste));
    const suite = reste.replace(/^[\s:—–,-]+/, "");
    const date = gras ? lireDate(gras) : null;

    if (date && suite) {
      const evenement = enBref(suite);
      if (evenement && !evenement.includes(String(Math.abs(date.valeur)))) {
        out.push({ ...base, theme: "date", famille: date.famille, question: "Quand cet événement a-t-il eu lieu ?", enonce: `« ${evenement} »`, reponse: date.texte, valeur: date.valeur, explication: texte });
        out.push({ ...base, theme: "evenement", famille: "evenement", question: `Que s'est-il passé à cette date : ${date.texte} ?`, reponse: evenement, explication: texte });
      }
    } else if (annonce && etiquette.length >= 3 && etiquette.length <= 70 && suite.length >= 25 && !VAGUES.test(etiquette) && !COMMENCE_PAR_DATE.test(etiquette)) {
      const definition = enBref(suite, 220);
      if (definition) {
        out.push({ ...base, theme: "definition", famille: "terme", question: "De quoi s'agit-il ?", enonce: `« ${masquer(definition, etiquette)} »`, reponse: etiquette, explication: texte });
        out.push({ ...base, theme: "definition", famille: "definition", question: `« ${etiquette} » : à quoi cela correspond-il ?`, reponse: masquer(definition, etiquette), explication: texte });
      }
    }

    for (const phrase of phrases(texte)) {
      if (phrase.length < 40 || phrase.length > 260) continue;
      const annees = [...phrase.matchAll(ANNEE)];
      if (annees.length === 1 && !date) {
        const a = annees[0];
        const trou = phrase.slice(0, a.index) + "____" + phrase.slice((a.index ?? 0) + a[0].length);
        out.push({ ...base, theme: "date", famille: "date:annee", question: "Complétez avec la bonne année.", enonce: `« ${trou} »`, reponse: a[0], valeur: Number(a[0]), explication: phrase });
      }
      const n = CHIFFRE.exec(phrase);
      if (n && !/^(1\d{3}|20\d{2})$/.test(n[1])) {
        const unite = n[2].replace(/s$/, "");
        const trou = phrase.slice(0, n.index) + "____" + phrase.slice(n.index + n[0].length);
        out.push({
          ...base,
          theme: "chiffre",
          famille: "chiffre:" + unite,
          question: "Complétez avec le bon chiffre.",
          enonce: `« ${trou} »`,
          reponse: propre(n[0]),
          valeur: Number(n[1].replace(/[\s  ]/g, "").replace(",", ".")),
          explication: phrase,
        });
      }
      for (const brut of b.autresGras) {
        const nom = sansPonctuationFinale(propre(brut));
        if (nom.length < 4 || nom.length > 60 || !/^[«"]?\p{Lu}/u.test(nom) || VAGUES.test(nom) || lireDate(nom)) continue;
        const i = phrase.indexOf(nom);
        if (i < 0 || phrase.indexOf(nom, i + 1) >= 0 || phrase.length - nom.length < 35) continue;
        out.push({ ...base, ...familleNom(nom), question: "Complétez le passage.", enonce: `« ${phrase.slice(0, i)}____${phrase.slice(i + nom.length)} »`, reponse: nom, explication: phrase });
      }
    }
  }
  return out;
}

function faitsDuTableau(b: Extract<Bloc, { type: "tableau" }>, page: string, sujet: string, out: Fait[]): void {
  const entetes = b.entetes.map(propre);
  if (entetes.length < 2 || b.lignes.length < 3) return;
  for (const ligne of b.lignes) {
    const cle = propre(ligne[0] ?? "");
    if (!cle || cle.length > 90 || ligne.length !== entetes.length) continue;
    for (let j = 1; j < entetes.length; j++) {
      const v = propre(ligne[j]);
      const h = entetes[j];
      if (!h || v.length < 1 || v.length > 110 || /^[—–-]+$/.test(v) || META.test(v)) continue;
      out.push({
        page,
        sujet,
        theme: "relation",
        famille: `tableau:${sujet}:${h}`.toLowerCase(),
        question: `${entetes[0] ? entetes[0] + " : " : ""}${cle} — ${h} ?`,
        reponse: v,
        explication: `${cle} — ${entetes.slice(1).map((e, k) => `${e} : ${propre(ligne[k + 1])}`).join(" ; ")}`,
      });
    }
  }
}
