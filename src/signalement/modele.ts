// « Signaler » : logique pure (sans DOM). Les mêmes limites sont dans la base (supabase/securite/securite_v7.sql).
export const TYPES = [
  { id: "erreur", libelle: "Une erreur (date, nom, chiffre, texte)" },
  { id: "illicite", libelle: "Un contenu illicite ou qui porte atteinte à une personne" },
  { id: "image", libelle: "Un problème de droits sur une image ou un texte" },
  { id: "autre", libelle: "Autre chose" },
] as const;
export type TypeSignalement = (typeof TYPES)[number]["id"];

export type Saisie = { type: TypeSignalement; emplacement: string; message: string; nom: string; email: string; bonneFoi: boolean };

/** Endroit signalé, du plus large au plus précis : « France › Histoire › Les Capétiens ». */
export function emplacement(parties: (string | null | undefined)[]): string {
  const propres = parties.map((p) => (p ?? "").replace(/\s+/g, " ").trim()).filter(Boolean);
  return propres.filter((p, i) => p !== propres[i - 1]).join(" › ").slice(0, 500);
}

/** Premier problème de la saisie, en clair, ou null si elle peut partir. */
export function probleme(s: Saisie): string | null {
  if (s.emplacement.trim().length < 2) return "Indiquez l'endroit concerné (page, titre).";
  if (s.message.trim().length < 10) return "Expliquez le problème en quelques mots (au moins 10 caractères).";
  const mail = s.email.trim();
  if (mail && !/^[^@\s<>"?&]+@[^@\s<>"?&]+\.[^@\s<>"?&]+$/.test(mail)) return "L'adresse e-mail n'est pas valide.";
  if (s.type === "illicite" && !s.bonneFoi) return "Cochez la déclaration de bonne foi pour signaler un contenu illicite.";
  return null;
}

/** Message affiché quand la base refuse : les siens sont en français (P0001), les autres ne disent rien au visiteur. */
export const messageRefus = (e: { code?: string; message: string }): string =>
  e.code === "P0001" ? e.message : "Le signalement n'a pas pu être envoyé. Vérifiez votre connexion et réessayez.";
