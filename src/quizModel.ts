// Quiz depuis les favoris (demande de Martin, 2027-01-02) : logique pure, sans écran ni base.
// Un « fait » est une information lue sur le site. Les mauvaises réponses d'une question sont toujours
// d'autres informations réelles du site, de la même famille : rien n'est inventé.

export type Theme = "date" | "evenement" | "personne" | "institution" | "geographie" | "chiffre" | "notion" | "definition" | "relation";
export type Difficulte = "facile" | "moyen" | "difficile";

export type Fait = {
  theme: Theme;
  /** Réponses interchangeables : les mauvaises réponses viennent de la même famille. */
  famille: string;
  question: string;
  /** Passage de la fiche montré sous la question (phrase à compléter, définition…). */
  enonce?: string;
  reponse: string;
  explication: string;
  /** Favori d'où vient l'information. */
  page: string;
  /** Dossier ou rubrique précise. */
  sujet?: string;
  /** Réponses qui seraient vraies elles aussi : jamais proposées comme fausses. */
  exclus?: string[];
  /** Année ou quantité, pour choisir des réponses proches ou éloignées. */
  valeur?: number;
  /** Mauvaises réponses imposées (comparaisons entre les éléments choisis). */
  choixImposes?: string[];
  /** Faux : détail réservé aux niveaux moyen et difficile. */
  principal?: boolean;
};

export type Choix = { texte: string; valeur?: number };
export type Viviers = Map<string, Choix[]>;
export type Question = {
  theme: Theme;
  question: string;
  enonce: string;
  choix: string[];
  bonne: number;
  explication: string;
  page: string;
  sujet: string;
};
export type Reglages = { nombre: number; difficulte: Difficulte };

export function normaliser(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9%]+/g, " ").trim();
}

export function melanger<T>(liste: T[], alea: () => number): T[] {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(alea() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const majuscule = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

/** Toutes les réponses connues, rangées par famille. */
function reunir(faits: Fait[], viviers: Viviers): Viviers {
  const tout: Viviers = new Map();
  const ajouter = (famille: string, c: Choix) => {
    const l = tout.get(famille);
    if (l) l.push(c);
    else tout.set(famille, [c]);
  };
  for (const f of faits) ajouter(f.famille, { texte: f.reponse, valeur: f.valeur });
  for (const [famille, liste] of viviers) for (const c of liste) ajouter(famille, c);
  return tout;
}

/** Mauvaises réponses d'un fait : différentes entre elles, et jamais vraies elles aussi. */
function mauvaises(f: Fait, pool: Choix[], difficulte: Difficulte, combien: number, alea: () => number): string[] {
  const bonne = normaliser(f.reponse);
  const interdits = new Set([bonne, ...(f.exclus ?? []).map(normaliser)]);
  const affiche = " " + normaliser(f.question + " " + (f.enonce ?? "")) + " ";
  const vus = new Set<string>();
  const candidats: Choix[] = [];
  for (const c of melanger(pool, alea)) {
    const n = normaliser(c.texte);
    if (!n || interdits.has(n) || vus.has(n)) continue;
    // « Paris » et « Paris (France) » : les deux seraient justes.
    if (f.valeur === undefined && n.length > 3 && bonne.length > 3 && (bonne.includes(n) || n.includes(bonne))) continue;
    // Une réponse déjà écrite dans la question se devine comme fausse.
    if (n.length >= 4 && affiche.includes(" " + n + " ")) continue;
    vus.add(n);
    candidats.push(c);
  }
  if (!f.choixImposes && difficulte !== "moyen" && f.valeur !== undefined) {
    const ecart = (c: Choix) => (c.valeur === undefined ? Number.MAX_SAFE_INTEGER : Math.abs(c.valeur - (f.valeur as number)));
    candidats.sort((a, b) => ecart(a) - ecart(b));
    // Facile : des valeurs éloignées. Difficile : les plus proches.
    const zone = difficulte === "difficile" ? candidats.slice(0, combien + 1) : candidats.slice(-Math.max(combien + 1, Math.ceil(candidats.length / 2)));
    return melanger(zone, alea).slice(0, combien).map((c) => c.texte);
  }
  if (!f.choixImposes && difficulte !== "facile") {
    // Des réponses de longueur (ou d'ordre de grandeur) voisine : la forme ne trahit pas la bonne.
    const ecart = (c: Choix) =>
      f.valeur !== undefined && c.valeur !== undefined ? Math.abs(c.valeur - f.valeur) : Math.abs(c.texte.length - f.reponse.length);
    candidats.sort((a, b) => ecart(a) - ecart(b));
    return melanger(candidats.slice(0, difficulte === "difficile" ? combien + 1 : combien * 4), alea).slice(0, combien).map((c) => c.texte);
  }
  return candidats.slice(0, combien).map((c) => c.texte);
}

/** Alterne les favoris puis les thèmes, pour un questionnaire varié. */
function varier(faits: Fait[], alea: () => number): Fait[] {
  const pages = new Map<string, Map<Theme, Fait[]>>();
  for (const f of melanger(faits, alea)) {
    let themes = pages.get(f.page);
    if (!themes) pages.set(f.page, (themes = new Map()));
    const l = themes.get(f.theme);
    if (l) l.push(f);
    else themes.set(f.theme, [f]);
  }
  const parPage = melanger([...pages.values()], alea).map((themes) => alterner(melanger([...themes.values()], alea)));
  return alterner(parPage);
}

function alterner<T>(listes: T[][]): T[] {
  const out: T[] = [];
  for (let i = 0; listes.some((l) => i < l.length); i++) for (const l of listes) if (i < l.length) out.push(l[i]);
  return out;
}

/**
 * Les questions d'un quiz. `faits` : ce que contiennent les favoris choisis (seule source des questions).
 * `reserve` et `viviers` : d'autres contenus du site, qui ne servent qu'à proposer des mauvaises réponses.
 */
export function construireQuiz(faits: Fait[], reserve: Fait[], viviers: Viviers, r: Reglages, alea: () => number = Math.random): Question[] {
  const chezMoi = reunir(faits, new Map());
  const ailleurs = reunir(reserve, viviers);
  const combien = r.difficulte === "facile" ? 2 : 3;
  const principaux = r.difficulte === "facile" ? faits.filter((f) => f.principal !== false) : faits;
  const ordre = varier(principaux, alea);
  if (principaux.length !== faits.length) ordre.push(...varier(faits.filter((f) => f.principal === false), alea));

  const out: Question[] = [];
  const dejaExplique = new Set<string>();
  const dejaRepondu = new Set<string>();
  const dejaPose = new Set<string>();
  for (const f of ordre) {
    if (out.length >= r.nombre) break;
    const explication = normaliser(f.explication);
    const reponse = f.famille + "|" + normaliser(f.reponse);
    const pose = normaliser(f.question + " " + (f.enonce ?? ""));
    if (dejaExplique.has(explication) || dejaRepondu.has(reponse) || dejaPose.has(pose)) continue;

    let fausses: string[];
    if (f.choixImposes) fausses = mauvaises(f, f.choixImposes.map((texte) => ({ texte })), r.difficulte, combien, alea);
    else {
      fausses = mauvaises(f, chezMoi.get(f.famille) ?? [], r.difficulte, combien, alea);
      // Pas assez dans les favoris choisis : on complète avec le reste du site.
      if (fausses.length < combien || r.difficulte === "difficile")
        fausses = mauvaises(f, [...(chezMoi.get(f.famille) ?? []), ...(ailleurs.get(f.famille) ?? [])], r.difficulte, combien, alea);
    }
    if (fausses.length < 2) continue;

    const choix = melanger([f.reponse, ...fausses], alea);
    out.push({
      theme: f.theme,
      question: f.question,
      enonce: f.enonce ?? "",
      choix: choix.map(majuscule),
      bonne: choix.indexOf(f.reponse),
      explication: f.explication,
      page: f.page,
      sujet: f.sujet ?? "",
    });
    dejaExplique.add(explication);
    dejaRepondu.add(reponse);
    dejaPose.add(pose);
  }
  return out;
}
