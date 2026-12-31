// Qui peut agir sur quoi EN MODE ÉDITION (validation des contributions, demande de Martin, 2026-12-31).
// La règle de rôle est dans design/access.ts, miroir de supabase/acces/acces_v6.sql ; s'y ajoute le mode : en mode
// lecture, personne ne modifie. Masquer un bouton n'est pas une sécurité : c'est la base qui refuse ou met en attente.
import { peutAdministrer, peutAjouter, peutEditer } from "./design/access";

/**
 * contenu : fiches, membres, points de frise (contributeur : sa proposition attend une validation).
 * moderation : dirigeants, règnes, organisation d'un arbre (publié tout de suite).
 * structure : catégories, sections, groupes, légendes, périodes (administrateur).
 */
export type Niveau = "contenu" | "moderation" | "structure";

const DROIT: Record<Niveau, (role: unknown) => boolean> = {
  contenu: peutAjouter,
  moderation: peutEditer,
  structure: peutAdministrer,
};

export const peutAgir = (role: unknown, niveau: Niveau): boolean =>
  DROIT[niveau](role) && !document.body.classList.contains("read-only-mode");

/** Appelé par main.ts à chaque changement de compte ou de mode : les classes servent à design/modeEdition.css. */
export function actualiserModeEdition(role: unknown): void {
  const contenu = peutAgir(role, "contenu");
  document.body.classList.toggle("mode-contribution", contenu && !peutAgir(role, "moderation"));
  document.body.classList.toggle("sans-structure", !peutAgir(role, "structure"));
}

/** Pastille d'un ajout que seul son auteur (et les modérateurs) voit encore. */
export function pastilleEnAttente(): HTMLSpanElement {
  const s = document.createElement("span");
  s.className = "pastille-attente";
  s.textContent = "En attente";
  s.title = "Pas encore publié : un modérateur doit valider cet ajout.";
  return s;
}
