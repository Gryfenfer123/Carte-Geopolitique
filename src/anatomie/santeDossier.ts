// Encyclopédie › Sciences › Santé : la fiche d'entrée de l'atlas d'anatomie. La rubrique est en base
// (supabase/anatomie/anatomie_v1.sql), son identifiant est fixe. L'atlas 3D n'est chargé qu'au clic.
import { galerieCartes } from "../outilPleinEcran";

export const RUBRIQUE_SANTE = "73616e74-0000-4000-8000-000000000000";

const IMAGE = `<rect width="300" height="120" rx="8" fill="#141a24"/><g fill="none" stroke="#e6ddc3" stroke-width="3" stroke-linecap="round"><circle cx="150" cy="20" r="11"/><path d="M150 32v50M128 44h44M128 44l-14 30M172 44l14 30M138 82h24M140 84l-6 30M160 84l6 30"/><path d="M136 50q14 8 28 0M137 60q13 8 26 0"/></g><path d="M157 52c6-5 14 3 0 12-14-9-6-17 0-12z" fill="#d0342c"/>`;

export function decorerSante(sectionId: string | null | undefined): void {
  document.getElementById("sante-galerie")?.remove();
  if (sectionId !== RUBRIQUE_SANTE) return;
  galerieCartes("sante-galerie", [
    {
      titre: "Anatomie et fonctionnement du corps humain",
      texte: "Atlas 3D : couches à afficher ou masquer, régions, recherche et fiches.",
      image: IMAGE,
      action: "Ouvrir l'atlas",
      ouvrir: () => import("./atlas").then((m) => m.ouvrirAtlas()),
    },
  ]);
}
