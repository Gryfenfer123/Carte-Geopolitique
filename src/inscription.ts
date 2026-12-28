// Inscription / connexion : logique pure (sans DOM) pour interpréter les réponses de Supabase.
// Pourquoi : avant, après « Créer le compte » rien ne s'affichait quand Supabase attendait la
// confirmation par e-mail (pas de session) et le bouton restait sur « Patientez… » indéfiniment.

export type ResultatInscription =
  | { type: "connecte" }                  // compte créé et déjà connecté (confirmation par mail désactivée)
  | { type: "mail_envoye"; email: string } // compte créé, il faut cliquer sur le lien reçu par mail
  | { type: "deja_inscrit" }              // l'adresse existe déjà (Supabase ne renvoie alors pas d'erreur)
  | { type: "erreur"; message: string };

interface ReponseInscription {
  data: { user: { identities?: unknown[] | null } | null; session: unknown | null } | null;
  error: { message: string } | null;
}

export function interpreterInscription(rep: ReponseInscription, email: string): ResultatInscription {
  if (rep.error) return { type: "erreur", message: messageAuthFrancais(rep.error.message) };
  const user = rep.data?.user ?? null;
  if (!user) return { type: "erreur", message: messageAuthFrancais("") };
  if (rep.data?.session) return { type: "connecte" };
  // Supabase renvoie un utilisateur SANS identité quand l'adresse est déjà prise (anti-fuite d'information).
  if (Array.isArray(user.identities) && user.identities.length === 0) return { type: "deja_inscrit" };
  return { type: "mail_envoye", email };
}

export function messageAuthFrancais(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "Adresse e-mail ou mot de passe incorrect.";
  if (m.includes("already registered")) return "Un compte existe déjà avec cette adresse e-mail. Connectez-vous.";
  if (m.includes("password should be at least") || m.includes("at least 6")) return "Le mot de passe doit contenir au moins 6 caractères.";
  if (m.includes("unable to validate email") || m.includes("invalid email")) return "Adresse e-mail invalide.";
  if (m.includes("email not confirmed")) return "Adresse e-mail non confirmée : ouvrez le mail reçu et cliquez sur le lien de confirmation.";
  if (m.includes("rate limit") || m.includes("too many") || m.includes("security purposes")) return "Trop de tentatives ou trop de mails envoyés. Attendez quelques minutes puis réessayez.";
  if (m.includes("signups not allowed") || m.includes("signup is disabled")) return "Les créations de compte sont fermées pour le moment.";
  if (m.includes("error sending") || m.includes("sending confirmation")) return "Le mail de confirmation n'a pas pu être envoyé. Réessayez plus tard ou prévenez l'administrateur.";
  if (m.includes("database error saving new user") || m.includes("username_pris") || m.includes("username_invalide")) return "Ce nom d'utilisateur est déjà pris ou n'est pas valide. Choisissez-en un autre.";
  if (m.includes("token has expired") || m.includes("otp_expired") || m.includes("invalid token")) return "Code incorrect ou expiré. Redemandez un code.";
  if (m.includes("should be different") || m.includes("same as the old")) return "Le nouveau mot de passe doit être différent de l'ancien.";
  if (m.includes("mail_non_confirme")) return "Confirmez d'abord votre adresse e-mail.";
  if (m.includes("preuve_absente")) return "Le code n'a pas pu être vérifié. Redemandez un code.";
  if (m.includes("failed to fetch") || m.includes("network") || m.includes("délai")) return "Le serveur ne répond pas (connexion ou délai dépassé). Réessayez.";
  return "Une erreur est survenue. Veuillez réessayer.";
}

/** Adresse où le lien du mail doit ramener : le site lui-même (et non l'adresse « Site URL » de Supabase). */
export function adresseRetourMail(loc: { origin: string; pathname: string }): string {
  const dossier = loc.pathname.replace(/[^/]*$/, ""); // garde « /Carte-Geopolitique/ »
  return loc.origin + dossier;
}

/** Abandonne l'attente au bout de `ms` millisecondes (au lieu de « Patientez… » sans fin). */
export function avecDelai<T>(p: PromiseLike<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("délai dépassé")), ms);
    p.then((v) => { clearTimeout(t); resolve(v); }, (e) => { clearTimeout(t); reject(e); });
  });
}

/** Quand on clique sur un lien de mail expiré ou déjà utilisé, Supabase renvoie sur le site avec l'erreur dans l'adresse (#error=…). */
export function erreurLienMail(hash: string): string | null {
  const p = new URLSearchParams(hash.replace(/^#/, ""));
  const code = p.get("error_code") || p.get("error");
  if (!code) return null;
  if (code === "otp_expired") return "Ce lien de confirmation a expiré ou a déjà été utilisé. Si vous venez de cliquer dessus, essayez simplement de vous connecter ; sinon recréez le compte pour recevoir un nouveau mail.";
  if (code === "access_denied") return "Le lien du mail n'est plus valable. Essayez de vous connecter ; sinon recréez le compte pour recevoir un nouveau mail.";
  return "Le lien du mail n'a pas fonctionné. Essayez de vous connecter.";
}
