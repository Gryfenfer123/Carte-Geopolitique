// Répond à une lecture « à la PostgREST » à partir de lignes gardées en mémoire. Logique pure
// (sans DOM ni réseau). Règle : au moindre doute, renvoyer null — la demande part alors à la base.

export type Ligne = Record<string, unknown>;
type Test = (l: Ligne) => boolean;

/** Découpe « a,"b,c",d(e,f) » aux virgules de premier niveau. */
function decouper(texte: string): string[] {
  const morceaux: string[] = [];
  let courant = "", profondeur = 0, guillemets = false;
  for (let i = 0; i < texte.length; i++) {
    const c = texte[i];
    if (guillemets && c === "\\") { courant += c + (texte[++i] ?? ""); continue; }
    if (c === '"') guillemets = !guillemets;
    else if (!guillemets && c === "(") profondeur++;
    else if (!guillemets && c === ")") profondeur--;
    if (c === "," && !guillemets && profondeur === 0) { morceaux.push(courant); courant = ""; }
    else courant += c;
  }
  morceaux.push(courant);
  return morceaux;
}

const sansGuillemets = (v: string) => (v.length > 1 && v.startsWith('"') && v.endsWith('"') ? v.slice(1, -1).replace(/\\(.)/g, "$1") : v);
const texteDe = (v: unknown) => (typeof v === "string" || typeof v === "number" || typeof v === "boolean" ? String(v) : null);

function condition(colonne: string, expression: string, colonnes: Set<string>): Test | null {
  if (!colonnes.has(colonne)) return null;
  const point = expression.indexOf(".");
  const op = expression.slice(0, point), valeur = expression.slice(point + 1);
  if (op === "eq") return (l) => texteDe(l[colonne]) === valeur;
  if (op === "neq") return (l) => l[colonne] !== null && texteDe(l[colonne]) !== valeur;
  if (op === "is") {
    if (valeur === "null") return (l) => l[colonne] === null;
    if (valeur === "true" || valeur === "false") return (l) => l[colonne] === (valeur === "true");
    return null;
  }
  if (op === "in" && valeur.startsWith("(") && valeur.endsWith(")")) {
    const ensemble = new Set(decouper(valeur.slice(1, -1)).map(sansGuillemets));
    return (l) => { const t = texteDe(l[colonne]); return t !== null && ensemble.has(t); };
  }
  return null;
}

// Tri : nombres, booléens, dates ISO, identifiants (uuid) et codes en majuscules (« FRA »). Pour ces
// valeurs la base et le navigateur classent pareil ; pour les autres textes non, la base répond.
const DATE_ISO = /^\d{4}-\d{2}-\d{2}([T ][\d:.]+([+-]\d{2}(:\d{2})?|Z)?)?$/;
const TEXTES_SURS = [/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/, /^[A-Z]+$/, DATE_ISO];
function triable(lignes: Ligne[], colonne: string): boolean {
  let forme: RegExp | undefined;
  for (const l of lignes) {
    const v = l[colonne];
    if (v === null || typeof v === "number" || typeof v === "boolean") continue;
    if (typeof v !== "string") return false;
    forme ??= TEXTES_SURS.find((f) => f.test(v));
    if (!forme?.test(v)) return false;
  }
  return true;
}
function trier(lignes: Ligne[], ordre: string): Ligne[] | null {
  const cles = ordre.split(",").map((morceau) => {
    const [colonne, ...options] = morceau.split(".");
    const sens = options.includes("desc") ? -1 : 1;
    const nullsAvant = options.includes("nullsfirst") || (sens === -1 && !options.includes("nullslast"));
    return { colonne, sens, nullsAvant };
  });
  if (!cles.every(({ colonne }) => triable(lignes, colonne))) return null;
  let egalite = false;
  const comparer = (a: Ligne, b: Ligne) => {
    for (const { colonne, sens, nullsAvant } of cles) {
      const x = a[colonne] as number | string | null, y = b[colonne] as number | string | null;
      if (x === y) continue;
      if (x === null) return nullsAvant ? -1 : 1;
      if (y === null) return nullsAvant ? 1 : -1;
      return (x < y ? -1 : 1) * sens;
    }
    egalite = true;
    return 0;
  };
  const triees = [...lignes].sort(comparer);
  // À égalité, la base range les lignes à sa façon : on la laisse répondre pour afficher comme elle.
  return egalite ? null : triees;
}

// Une table relue est un nouveau tableau : son ancien résultat trié disparaît avec elle.
const dejaTriees = new WeakMap<Ligne[], Map<string, Ligne[]>>();

/** Lignes que la base renverrait pour ces paramètres d'adresse, ou null si on ne sait pas l'affirmer. */
export function repondre(table: Ligne[], params: URLSearchParams): Ligne[] | null {
  if (!table.length) return null;
  const colonnes = new Set(Object.keys(table[0]));
  const tests: Test[] = [];
  let select: string[] | null = null, ordre = "", debut = 0, limite: number | null = null;
  for (const [nom, valeur] of params) {
    if (nom === "select") {
      if (valeur === "*") continue;
      select = valeur.split(",").map((c) => c.trim());
      if (!select.every((c) => colonnes.has(c))) return null; // jointure, alias, colonne inconnue…
    } else if (nom === "order") {
      if (ordre) return null;
      ordre = valeur;
    } else if (nom === "offset" || nom === "limit") {
      if (!/^\d+$/.test(valeur)) return null;
      if (nom === "offset") debut = Number(valeur);
      else limite = Number(valeur);
    } else if (nom === "or") {
      if (!valeur.startsWith("(") || !valeur.endsWith(")")) return null;
      const choix: Test[] = [];
      for (const part of decouper(valeur.slice(1, -1))) {
        const point = part.indexOf(".");
        const test = condition(part.slice(0, point), part.slice(point + 1), colonnes);
        if (!test) return null;
        choix.push(test);
      }
      tests.push((l) => choix.some((t) => t(l)));
    } else {
      const test = condition(nom, valeur, colonnes);
      if (!test) return null;
      tests.push(test);
    }
  }
  const filtrer = () => table.filter((l) => tests.every((t) => t(l)));
  // Une grande liste est demandée page par page : on ne la filtre et ne la trie qu'une fois.
  let lignes: Ligne[] | null;
  if (ordre && params.has("offset")) {
    const cle = [...params].filter(([n]) => n !== "offset" && n !== "limit" && n !== "select").join("&");
    let parDemande = dejaTriees.get(table);
    if (!parDemande) dejaTriees.set(table, (parDemande = new Map()));
    lignes = parDemande.get(cle) ?? null;
    if (!lignes) {
      lignes = trier(filtrer(), ordre);
      if (lignes) parDemande.set(cle, lignes);
    }
  } else lignes = ordre ? trier(filtrer(), ordre) : filtrer();
  if (!lignes) return null;
  lignes = lignes.slice(debut, limite === null ? undefined : debut + limite);
  // La base coupe à 1 000 lignes : au-delà, on la laisse répondre pour rester identique.
  if (lignes.length > 1000) return null;
  return select ? lignes.map((l) => Object.fromEntries(select!.map((c) => [c, l[c]]))) : lignes;
}
