// Rôles et droits — logique pure (aucun accès au DOM ni à la base), donc testable.
//
// POURQUOI : avant, chaque module du site comparait `role === "admin"` ; avec quatre rôles, la règle est écrite ICI, une seule fois.
// Elle doit rester le miroir de `supabase/design/design_v5.sql` (la vraie barrière est la base ; le navigateur ne fait que
// masquer ou montrer les boutons).

export type Role = "reader" | "contributor" | "moderator" | "admin";

/** Du moins au plus de droits. */
export const ROLES: Role[] = ["reader", "contributor", "moderator", "admin"];

export const ROLE_LIBELLE: Record<Role, string> = {
  reader: "Lecteur",
  contributor: "Contributeur",
  moderator: "Modérateur",
  admin: "Administrateur",
};

export const ROLE_DESCRIPTION: Record<Role, string> = {
  reader: "Consulte l'atlas. Ne modifie rien.",
  contributor: "Propose des ajouts, des modifications et des suppressions ; rien n'est publié sans la validation d'un modérateur.",
  moderator: "Ajoute, modifie et supprime tout le contenu (dossiers, arbres, frises…) et valide les propositions des contributeurs.",
  admin: "Tout, plus la gestion des comptes, des rôles et des réglages du site.",
};

const RANG: Record<Role, number> = { reader: 0, contributor: 1, moderator: 2, admin: 3 };

/** Toute valeur inconnue ou absente est traitée comme « lecteur » : dans le doute, le moins de droits. */
export function normaliserRole(r: unknown): Role {
  return typeof r === "string" && (ROLES as string[]).includes(r) ? (r as Role) : "reader";
}

const auMoins = (r: unknown, min: Role): boolean => RANG[normaliserRole(r)] >= RANG[min];

/** Peut ajouter du contenu (contributeur et plus). */
export const peutAjouter = (r: unknown): boolean => auMoins(r, "contributor");
/** Peut modifier et supprimer le contenu (modérateur et plus) — sans validation. Boutons d'édition : src/modeEdition.ts. */
export const peutEditer = (r: unknown): boolean => auMoins(r, "moderator");
/**
 * Peut exporter en PDF. Droit DISTINCT de la modification, même s'il vise aujourd'hui les mêmes rôles (ceux qui ont le
 * mode édition) : consulter n'autorise pas à exporter. Pour l'ouvrir ou le restreindre, changer uniquement cette ligne.
 */
export const peutExporterPdf = (r: unknown): boolean => auMoins(r, "moderator");
/** Peut gérer les comptes, les rôles et les réglages du site. */
export const peutAdministrer = (r: unknown): boolean => auMoins(r, "admin");

/** Tableau « qui peut quoi » affiché dans les Paramètres (même règles que la base). */
export const MATRICE: { action: string; min: Role }[] = [
  { action: "Consulter la carte, les dossiers, les arbres et les frises", min: "reader" },
  { action: "Proposer des ajouts, des modifications et des suppressions (publiés après validation)", min: "contributor" },
  { action: "Modifier et supprimer le contenu, sans validation", min: "moderator" },
  { action: "Réorganiser la structure (catégories, sections, groupes, légendes)", min: "admin" },
  { action: "Valider ou refuser les propositions, consulter le journal", min: "moderator" },
  { action: "Exporter en PDF (en mode édition)", min: "moderator" },
  { action: "Changer les réglages du site (couleurs de la carte…)", min: "admin" },
  { action: "Gérer les comptes et les rôles", min: "admin" },
];

export type Compte = { id: string; username: string | null; email: string | null; role: string; created_at: string; last_sign_in_at: string | null };

/** Ce changement de rôle est-il permis ? (le serveur refuse aussi : ceci évite seulement un aller-retour inutile) */
export function verifierChangement(
  comptes: Compte[],
  idCible: string,
  nouveauRole: Role,
  idMoi: string,
): { ok: true } | { ok: false; raison: string } {
  const cible = comptes.find((c) => c.id === idCible);
  if (!cible) return { ok: false, raison: "Compte introuvable." };
  if (normaliserRole(cible.role) === nouveauRole) return { ok: false, raison: "Ce compte a déjà ce rôle." };
  const admins = comptes.filter((c) => normaliserRole(c.role) === "admin");
  if (normaliserRole(cible.role) === "admin" && nouveauRole !== "admin" && admins.length <= 1) {
    return { ok: false, raison: "Il faut garder au moins un administrateur." };
  }
  if (idCible === idMoi && nouveauRole !== "admin") {
    return { ok: false, raison: "Tu ne peux pas te retirer toi-même le rôle d'administrateur : demande à un autre administrateur." };
  }
  return { ok: true };
}
