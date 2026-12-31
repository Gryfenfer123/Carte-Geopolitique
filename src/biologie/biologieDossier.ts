// Encyclopédie › Sciences › Biologie : ajoute les cartes d'accès aux outils. La rubrique est en base
// (supabase/biologie/biologie_v1.sql) : son identifiant est fixe. Le module des outils n'est chargé qu'au clic.
import { galerieCartes } from "../outilPleinEcran";

export const RUBRIQUE_BIOLOGIE = "62696f6c-0000-4000-8000-000000000000";

const IMAGE_EAU = `<rect width="300" height="120" rx="8" fill="#d6eefb"/><path d="M150 120L215 35l20 28 15-20 50 45v32z" fill="#b9b2a6"/><path d="M0 85q30-10 60 0t60 0 60 0v35H0z" fill="#1f7fbf"/><g fill="#fff"><ellipse cx="80" cy="40" rx="38" ry="17"/><ellipse cx="108" cy="33" rx="27" ry="18"/></g><path d="M75 65l-6 14M97 65l-6 14M119 65l-6 14" stroke="#1f7fbf" stroke-width="3"/>`;
const IMAGE_CARBONE = `<rect width="300" height="120" rx="8" fill="#f7f4ec"/><rect x="20" y="12" width="260" height="24" rx="8" fill="#cfe8fa"/><rect x="25" y="75" width="70" height="32" rx="8" fill="#bfe3b4"/><rect x="115" y="75" width="70" height="32" rx="8" fill="#d3cdc4"/><rect x="205" y="75" width="70" height="32" rx="8" fill="#a9d8ef"/><g fill="none" stroke-width="4" stroke-dasharray="3 6"><path d="M60 38v34" stroke="#2f8f4e"/><path d="M150 72V38" stroke="#8a6a3f"/><path d="M240 38v34" stroke="#1273b8"/></g>`;

const IMAGE_CELLULE = `<rect width="300" height="120" rx="8" fill="#eef5fb"/><ellipse cx="150" cy="60" rx="105" ry="50" fill="#fcefc4" stroke="#e0663a" stroke-width="5"/><circle cx="122" cy="60" r="27" fill="#d9ccf3" stroke="#5b3f99" stroke-width="3"/><circle cx="114" cy="63" r="8" fill="#4b2a77"/><ellipse cx="195" cy="42" rx="22" ry="11" fill="#f6b6ae" stroke="#d9534f" stroke-width="3"/><path d="M166 66q14 14 0 26M180 62q18 18 0 36" fill="none" stroke="#3f7fcf" stroke-width="5" stroke-linecap="round"/><circle cx="215" cy="76" r="9" fill="#e4a8da" stroke="#a8459a" stroke-width="2"/>`;

const CARTES = [
  { cle: "eau", titre: "Le cycle de l'eau", image: IMAGE_EAU, texte: "Schéma interactif : évaporation, nuages, pluies, rivières et nappes souterraines." },
  { cle: "carbone", titre: "Le cycle du carbone", image: IMAGE_CARBONE, texte: "Schéma interactif : réservoirs de carbone et échanges entre l'air, le vivant, l'océan et les roches." },
] as const;
const IMAGE_ARBRE = `<rect width="300" height="120" rx="8" fill="#f7f4ec"/><g fill="none" stroke-width="5" stroke-linecap="round"><path d="M20 60h50M70 60V25h60" stroke="#2f86c5"/><path d="M70 60v35h60" stroke="#c4506d"/><path d="M70 60h80V35h90" stroke="#e8853c"/><path d="M150 60v30h90" stroke="#3c9b55"/><path d="M150 60h90" stroke="#9a6bbf"/></g><g fill="#1d2443"><circle cx="130" cy="25" r="6"/><circle cx="130" cy="95" r="6"/><circle cx="240" cy="35" r="6"/><circle cx="240" cy="60" r="6"/><circle cx="240" cy="90" r="6"/></g>`;

export function decorerBiologie(sectionId: string | null | undefined): void {
  document.getElementById("bio-galerie")?.remove();
  if (sectionId !== RUBRIQUE_BIOLOGIE) return;
  // La carte « cellule » (chantier cellule) a son propre module.
  galerieCartes("bio-galerie", [
    ...CARTES.map((c) => ({ ...c, action: "Ouvrir le schéma", ouvrir: () => import("./outil").then((m) => m.ouvrirSchema(c.cle)) })),
    {
      titre: "Structure d'une cellule",
      image: IMAGE_CELLULE,
      texte: "Cellules animale et végétale en coupe : organites cliquables, comparaison et mécanismes animés.",
      action: "Explorer la cellule",
      ouvrir: () => import("../cellule/outil").then((m) => m.ouvrirCellule()),
    },
    {
      titre: "Arbre de l'évolution du vivant",
      texte: "Arbre dépliable avec recherche, temps géologiques, extinctions et comparateur de parenté.",
      image: IMAGE_ARBRE,
      action: "Ouvrir l'arbre",
      ouvrir: () => import("../sciences/outilArbre").then((m) => m.ouvrirArbre()),
    },
  ]);
}
