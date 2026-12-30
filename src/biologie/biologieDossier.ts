// Encyclopédie › Sciences › Biologie : ajoute les cartes d'accès aux outils. La rubrique est en base
// (supabase/biologie/biologie_v1.sql) : son identifiant est fixe. Le module des outils n'est chargé qu'au clic.
import { galerieCartes } from "../outilPleinEcran";

export const RUBRIQUE_BIOLOGIE = "62696f6c-0000-4000-8000-000000000000";

const IMAGE_EAU = `<rect width="300" height="120" rx="8" fill="#d6eefb"/><path d="M150 120L215 35l20 28 15-20 50 45v32z" fill="#b9b2a6"/><path d="M0 85q30-10 60 0t60 0 60 0v35H0z" fill="#1f7fbf"/><g fill="#fff"><ellipse cx="80" cy="40" rx="38" ry="17"/><ellipse cx="108" cy="33" rx="27" ry="18"/></g><path d="M75 65l-6 14M97 65l-6 14M119 65l-6 14" stroke="#1f7fbf" stroke-width="3"/>`;
const IMAGE_CARBONE = `<rect width="300" height="120" rx="8" fill="#f7f4ec"/><rect x="20" y="12" width="260" height="24" rx="8" fill="#cfe8fa"/><rect x="25" y="75" width="70" height="32" rx="8" fill="#bfe3b4"/><rect x="115" y="75" width="70" height="32" rx="8" fill="#d3cdc4"/><rect x="205" y="75" width="70" height="32" rx="8" fill="#a9d8ef"/><g fill="none" stroke-width="4" stroke-dasharray="3 6"><path d="M60 38v34" stroke="#2f8f4e"/><path d="M150 72V38" stroke="#8a6a3f"/><path d="M240 38v34" stroke="#1273b8"/></g>`;

const CARTES = [
  { cle: "eau", titre: "Le cycle de l'eau", image: IMAGE_EAU, texte: "Schéma interactif : évaporation, nuages, pluies, rivières et nappes souterraines." },
  { cle: "carbone", titre: "Le cycle du carbone", image: IMAGE_CARBONE, texte: "Schéma interactif : réservoirs de carbone et échanges entre l'air, le vivant, l'océan et les roches." },
] as const;

export function decorerBiologie(sectionId: string | null | undefined): void {
  document.getElementById("bio-galerie")?.remove();
  if (sectionId !== RUBRIQUE_BIOLOGIE) return;
  galerieCartes(
    "bio-galerie",
    CARTES.map((c) => ({ ...c, action: "Ouvrir le schéma", ouvrir: () => import("./outil").then((m) => m.ouvrirSchema(c.cle)) })),
  );
}
