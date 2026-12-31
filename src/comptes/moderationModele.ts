// Validation des contributions — LOGIQUE PURE (sans DOM ni base), testée par scripts/tests/moderation.test.mjs (npm run test:moderation).
// Miroir de supabase/acces/acces_v6.sql ; spécification : docs/specs/moderation.md.

export type Action = "ajout" | "modification" | "suppression";
export type Statut = "en_attente" | "appliquee" | "refusee";
export type Valeurs = Record<string, unknown> | null;

export type Ligne = {
  id: number; at: string; author: string | null; action: Action; table_name: string; label: string | null;
  before: Valeurs; after: Valeurs; statut: Statut; reviewed_by: string | null; reviewed_at: string | null; note: string | null;
};
export type Contribution = {
  id: string; author: string | null; label: string | null; status: Statut; opened_at: string; last_action_at: string; note: string | null;
  journal_modifications: Ligne[];
};

export const ACTION_LIBELLE: Record<Action, string> = { ajout: "Ajout", modification: "Modification", suppression: "Suppression" };
export const STATUT_LIBELLE: Record<Statut, string> = { en_attente: "En attente", appliquee: "Publié", refusee: "Refusé" };

/** Tables dont le contenu passe par la validation (même liste que la base) et leurs colonnes de simple mise en page. */
export const MISE_EN_PAGE: Record<string, string[]> = {
  dossier_entries: ["history", "updated_at", "favorite"],
  genealogy_members: ["pos_x", "pos_y"],
  genealogy_relations: [],
  genealogy_member_statuses: ["position"],
  genealogy_legend_items: ["position"],
  genealogy_foreign_states: ["pos_x", "pos_y", "updated_at"],
  timeline_events: ["updated_at", "sort_key"],
  timeline_items: ["position"],
  timeline_event_fiches: [],
  timeline_placements: ["side", "stem_length"],
};

const CHAMP: Record<string, string> = {
  title: "Titre", name: "Nom", body_html: "Texte", body: "Texte", bio: "Biographie", dynasty: "Dynastie", kind: "Genre", status: "État", description: "Description", note: "Note", notes: "Notes", type: "Type",
  label: "Libellé", color: "Couleur", date_label: "Date affichée", date_year: "Année", date_month: "Mois", date_day: "Jour", date_circa: "Date approximative",
  start_year: "Début", end_year: "Fin", birth_year: "Naissance", death_year: "Décès",
  photo_url: "Photo", image_url: "Image", cover_url: "Image de couverture", link_url: "Lien", url: "Lien", caption: "Légende", source: "Source", sources: "Sources",
  relation_type: "Type de lien", is_leader: "A exercé le pouvoir", role: "Fonction", subtitle: "Sous-titre", tags: "Étiquettes",
};
const CACHES = new Set(["id", "validation", "proposed_by", "contribution_id", "created_by", "created_at", "updated_at", "history", "owner_id", "owner_type", "section_id", "category_id", "position", "pos_x", "pos_y", "sort_key", "side", "stem_length"]);
const UUID = /^[0-9a-f]{8}-[0-9a-f-]{27}$/i;

export const nomChamp = (c: string): string => CHAMP[c] ?? c.replace(/_/g, " ").replace(/^./, (x) => x.toUpperCase());

/** Texte lisible d'une valeur. Les adresses des liens et des images restent visibles : le modérateur doit savoir où elles mènent. */
export function enTexte(v: unknown): string {
  if (v === null || v === undefined || v === "") return "";
  if (typeof v === "boolean") return v ? "oui" : "non";
  if (typeof v === "object" && Object.keys(v).length === 0) return "";
  if (typeof v === "object") return JSON.stringify(v, null, 1);
  return String(v)
    .replace(/<a\b[^>]*?\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))[^>]*>([\s\S]*?)<\/a\s*>/gi, (_m, a, b, c, t) => `${t} [lien : ${a ?? b ?? c}]`)
    .replace(/<(?:img|iframe|video|source)\b[^>]*?\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))[^>]*>/gi, (_m, a, b, c) => `[image : ${a ?? b ?? c}]`)
    .replace(/<(?:br|\/p|\/div|\/li|\/h[1-6]|\/tr)\b[^>]*>/gi, "\n")
    .replace(/<\/?[a-z][^>]*>/gi, "")
    .replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&")
    .replace(/\n{3,}/g, "\n\n").trim();
}

/** Sur un long texte, ne garder que le passage qui change, avec un peu de contexte. */
export function passage(avant: string, apres: string, contexte = 80): { avant: string; apres: string } {
  if (Math.max(avant.length, apres.length) < 400 || !avant || !apres) return { avant, apres };
  const min = Math.min(avant.length, apres.length);
  let d = 0;
  while (d < min && avant[d] === apres[d]) d++;
  let f = 0;
  while (f < min - d && avant[avant.length - 1 - f] === apres[apres.length - 1 - f]) f++;
  const debut = Math.max(0, d - contexte), fin = Math.max(0, f - contexte);
  const coupe = (t: string) => (debut ? "… " : "") + t.slice(debut, t.length - fin) + (fin ? " …" : "");
  return { avant: coupe(avant), apres: coupe(apres) };
}

export type Changement = { champ: string; avant: string; apres: string };

/** Ce que le lecteur verrait changer. Un changement invisible une fois le texte nettoyé (mise en forme) est annoncé, jamais tu. */
export function changements(l: Pick<Ligne, "before" | "after">): Changement[] {
  const cles = [...new Set([...Object.keys(l.before ?? {}), ...Object.keys(l.after ?? {})])].filter((c) => !CACHES.has(c));
  const r: Changement[] = [];
  for (const c of cles) {
    const b = l.before?.[c], a = l.after?.[c];
    if (JSON.stringify(b ?? null) === JSON.stringify(a ?? null)) continue;
    // Un élément nouveau : ne pas énumérer les réglages laissés à leur valeur ordinaire.
    if (!l.before && (a === false || (c === "status" && a === "published"))) continue;
    let tb = enTexte(b), ta = enTexte(a);
    if (UUID.test(tb)) tb = "un autre élément";
    if (UUID.test(ta)) ta = "un élément du site";
    if (tb === ta) {
      if (tb) r.push({ champ: nomChamp(c), avant: "", apres: "Mise en forme modifiée (le texte est identique)." });
      continue;
    }
    r.push({ champ: nomChamp(c), ...passage(tb, ta) });
  }
  return r;
}

/** « 2 ajouts, 1 modification » */
export function resume(lignes: Pick<Ligne, "action">[]): string {
  return (["ajout", "modification", "suppression"] as Action[])
    .map((a) => [a, lignes.filter((l) => l.action === a).length] as const)
    .filter(([, n]) => n > 0)
    .map(([a, n]) => `${n} ${a}${n > 1 ? "s" : ""}`)
    .join(", ");
}

/** Nom d'une proposition : celui de la fiche ou de l'arbre touché, sinon celui de sa première modification. */
export const titre = (c: Contribution): string => c.label ?? c.journal_modifications[0]?.label ?? "Contribution";

/** Une contribution sans aucune ligne au journal (simple déplacement ignoré par la base) n'est pas à valider. */
export const aMontrer = (c: Contribution): boolean => c.journal_modifications.some((l) => l.statut === "en_attente");

/** L'auteur a agi il y a moins de 30 minutes : il travaille peut-être encore dessus. */
export const encoreOuverte = (derniere: string, maintenant: number): boolean => maintenant - Date.parse(derniere) < 30 * 60_000;

/** Message clair pour une erreur des fonctions de validation ; `forcable` : l'élément publié a bougé, on peut valider quand même. */
export function erreurValidation(e: { code?: string; message?: string }): { texte: string; forcable: boolean } {
  if (e.code === "P0002") return { texte: `${e.message ?? "L'élément a été modifié depuis cette proposition."} Valider remplacera cette version plus récente.`, forcable: true };
  if (e.code === "P0001" && e.message) return { texte: e.message, forcable: false };
  if (e.code === "42501") return { texte: "Tu n'as pas le droit de traiter cette proposition.", forcable: false };
  return { texte: "La base a refusé l'opération. Rien n'a été publié.", forcable: false };
}

/** Une cellule de tableur : guillemets doublés, et jamais interprétée comme une formule (=, +, -, @). */
export function cellule(v: string): string {
  const t = /^[=+\-@\t\r]/.test(v) ? "'" + v : v;
  return `"${t.replace(/"/g, '""')}"`;
}

export function enCsv(lignes: Ligne[], nom: (id: string | null) => string): string {
  const tete = ["Date", "Auteur", "Action", "Élément", "État", "Traité par", "Traité le", "Motif", "Détail"];
  const corps = lignes.map((l) => [
    l.at, nom(l.author), ACTION_LIBELLE[l.action], l.label ?? "", STATUT_LIBELLE[l.statut], l.reviewed_by ? nom(l.reviewed_by) : "", l.reviewed_at ?? "", l.note ?? "",
    changements(l).map((c) => `${c.champ} : ${c.avant || "(vide)"} → ${c.apres || "(vide)"}`).join("\n"),
  ]);
  return "\uFEFF" + [tete, ...corps].map((r) => r.map(cellule).join(";")).join("\r\n");
}

/**
 * Message à montrer à un CONTRIBUTEUR après une écriture acceptée par la base ; null = rien à dire de particulier.
 * `corps` : ce qui a été envoyé (texte JSON). Un simple déplacement n'est pas une proposition.
 */
export function messageContributeur(methode: string, url: string, corps: string | null): string | null {
  const table = /\/rest\/v1\/([a-z_]+)/.exec(url)?.[1] ?? "";
  const page = MISE_EN_PAGE[table];
  if (!page || !["POST", "PATCH", "DELETE"].includes(methode)) return null;
  if (methode === "PATCH" && corps) {
    try {
      if (Object.keys(JSON.parse(corps) as object).every((c) => page.includes(c))) return null;
    } catch { /* corps illisible : on prévient quand même */ }
  }
  if (methode === "PATCH") return "Modification enregistrée, en attente de validation par un modérateur. Elle est dans « Mon compte », « Mes propositions ».";
  return methode === "DELETE"
    ? "Demande de suppression enregistrée : elle sera effective après validation par un modérateur."
    : "Enregistré, en attente de validation par un modérateur. Pour l'instant, toi seul le vois.";
}
