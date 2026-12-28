// Comptes : règles de saisie (logique pure, sans DOM). Les mêmes règles sont revérifiées par la base (acces_v3.sql).

export const NOM_MIN = 3;
export const NOM_MAX = 20;
export const MDP_MIN = 8;
export const MDP_MAX = 72; // limite technique de l'algorithme de mot de passe (72 octets)
export const DELAI_RENVOI_S = 60;

export function erreurNom(nom: string): string | null {
  if (nom.length < NOM_MIN || nom.length > NOM_MAX) return `Le nom d'utilisateur doit faire entre ${NOM_MIN} et ${NOM_MAX} caractères.`;
  if (!/^[A-Za-z0-9._-]+$/.test(nom)) return "Le nom d'utilisateur ne peut contenir que des lettres (sans accent), des chiffres, « . », « - » et « _ ».";
  return null;
}

export function erreurEmail(email: string): string | null {
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return "Adresse e-mail invalide.";
  return null;
}

export function erreurMotDePasse(mdp: string): string | null {
  if (mdp.length < MDP_MIN) return `Le mot de passe doit contenir au moins ${MDP_MIN} caractères.`;
  if (new TextEncoder().encode(mdp).length > MDP_MAX) return "Le mot de passe est trop long.";
  return null;
}

/** 0 = très faible … 4 = fort. Indicatif seulement (barre de couleur), la règle réelle est `erreurMotDePasse`. */
export function forceMotDePasse(mdp: string): 0 | 1 | 2 | 3 | 4 {
  if (mdp.length < MDP_MIN) return mdp.length === 0 ? 0 : 1;
  let n = 0;
  if (/[a-z]/.test(mdp) && /[A-Z]/.test(mdp)) n++;
  if (/\d/.test(mdp)) n++;
  if (/[^A-Za-z0-9]/.test(mdp)) n++;
  if (mdp.length >= 12) n++;
  return Math.max(1, Math.min(4, n + 1)) as 1 | 2 | 3 | 4;
}

export const estAdresseMail = (identifiant: string): boolean => identifiant.includes("@");
export const codeValide = (c: string): boolean => /^\d{6,10}$/.test(c.trim());

/** Secondes à attendre avant de pouvoir redemander un code (0 = tout de suite). */
export function secondesAvantRenvoi(dernierEnvoiMs: number | null, maintenantMs: number): number {
  if (dernierEnvoiMs === null) return 0;
  return Math.max(0, Math.ceil(DELAI_RENVOI_S - (maintenantMs - dernierEnvoiMs) / 1000));
}

/** Traduit les réponses de la fonction serveur « connexion » (et de la base à l'inscription). */
export function messageConnexion(code: string): string {
  if (code === "identifiants") return "Identifiant ou mot de passe incorrect.";
  if (code === "trop_de_tentatives") return "Trop de tentatives. Attendez quelques minutes puis réessayez.";
  return "Connexion impossible pour le moment. Réessayez.";
}
