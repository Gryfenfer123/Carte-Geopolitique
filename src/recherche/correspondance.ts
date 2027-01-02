// Recherche du haut de page : comparer ce qui est tapé aux pages du site. Sans DOM (testé par scripts/tests/recherche.test.mjs).
// Tolérance voulue par Martin (2027-01-02) : « saint louis » doit trouver « Saint-Louis ». Accents, majuscules, tirets et
// apostrophes ne comptent pas, et les mots peuvent être tapés dans n'importe quel ordre.

/** Texte réduit à ses lettres et chiffres, sans accent, séparés par une seule espace. */
export function normalizeSearch(s: string): string {
  return (s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .replace(/[^\p{L}\p{N}]+/gu, " ");
}

/** Les familles proposées en filtres, dans leur ordre d'affichage ; `rang` départage deux résultats aussi proches de la saisie. */
export const FAMILLES = {
  pays: { nom: "Pays", rang: 0 },
  texte: { nom: "Textes", rang: 1 },
  arbre: { nom: "Arbres", rang: 1 },
  frise: { nom: "Frises", rang: 1 },
  personnage: { nom: "Personnages", rang: 2 },
  groupe: { nom: "Organisations", rang: 1 },
  lieu: { nom: "Lieux", rang: 3 },
  dossier: { nom: "Dossiers", rang: 3 },
  historique: { nom: "Carte historique", rang: 4 },
  autre: { nom: "Autres", rang: 2 },
} as const;
export type Famille = keyof typeof FAMILLES;

export type Cherchable = { kind: string; label: string; matchText: string; entryType?: string; vide?: boolean };

const PAR_GENRE: Record<string, Famille> = { country: "pays", group: "groupe", section: "dossier", "etat-historique": "historique", "genealogy-member": "personnage", link: "autre" };
const PAR_ENTREE: Record<string, Famille> = { text: "texte", genealogy: "arbre", frise: "frise" };
export function familleDe(r: Cherchable): Famille {
  if (r.kind === "dossier-entry") return PAR_ENTREE[r.entryType ?? ""] ?? "autre";
  return PAR_GENRE[r.kind] ?? "lieu";
}

const titres = new WeakMap<object, string>(); // un titre n'est simplifié qu'une fois
function titreDe(r: Cherchable): string {
  let t = titres.get(r);
  if (t === undefined) titres.set(r, (t = normalizeSearch(r.label).trim()));
  return t;
}

/** 0 = le titre exact … 4 = les mots sont ailleurs que dans le titre. */
function proximite(r: Cherchable, q: string, mots: string[]): number {
  const t = titreDe(r);
  if (t === q) return 0;
  if (t.startsWith(q)) return 1;
  const debuts = " " + t;
  if (mots.every((m) => debuts.includes(" " + m))) return 2;
  return mots.every((m) => t.includes(m)) ? 3 : 4;
}

/** Les pages qui contiennent tous les mots tapés, les plus proches d'abord. Une rubrique encore vide passe après tout le reste. */
export function chercher<T extends Cherchable>(pages: T[], saisie: string): T[] {
  const q = normalizeSearch(saisie).trim();
  if (!q) return [];
  const mots = q.split(" ");
  return pages
    .filter((r) => mots.every((m) => r.matchText.includes(m)))
    .map((r) => ({ r, note: proximite(r, q, mots) * 10 + FAMILLES[familleDe(r)].rang + (r.vide ? 100 : 0) }))
    .sort((a, b) => a.note - b.note)
    .map((x) => x.r);
}

/** Les filtres à montrer : seulement les familles présentes dans les résultats. */
export function famillesPresentes(resultats: Cherchable[]): Famille[] {
  const vues = new Set(resultats.map(familleDe));
  return (Object.keys(FAMILLES) as Famille[]).filter((f) => vues.has(f));
}

/** « Essayez aussi » : les dossiers, rubriques et arbres d'où viennent les résultats, les plus fréquents d'abord. */
export function idees(resultats: { label: string; pistes?: string[] }[], saisie: string, max = 3): string[] {
  const q = normalizeSearch(saisie).trim();
  const deja = new Set([q, ...resultats.map((r) => normalizeSearch(r.label).trim())]);
  const compte = new Map<string, number>();
  for (const r of resultats) for (const p of new Set(r.pistes ?? [])) if (p && !deja.has(normalizeSearch(p).trim())) compte.set(p, (compte.get(p) ?? 0) + 1);
  return [...compte].sort((a, b) => b[1] - a[1]).slice(0, max).map(([p]) => p);
}
