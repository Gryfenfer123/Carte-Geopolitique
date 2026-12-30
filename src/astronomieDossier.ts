// Encyclopédie › Sciences › Astronomie : ajoute à ce dossier l'entrée « Système solaire interactif ».
// C'est le SEUL accès à l'outil (demande de Martin, 2026-12-30). Le dossier lui-même est en base
// (supabase/astronomie/astronomie_v1.sql) : son identifiant est fixe.
import "./astro/entree.css";

export const DOSSIER_ASTRONOMIE = "61737472-0000-4000-8000-000000000000";

export function decorerAstronomie(sectionId: string | null | undefined): void {
  document.getElementById("astro-entree")?.remove();
  if (sectionId !== DOSSIER_ASTRONOMIE) return;
  const b = document.createElement("button");
  b.type = "button";
  b.id = "astro-entree";
  const titre = document.createElement("strong");
  titre.textContent = "Système solaire interactif";
  const sous = document.createElement("span");
  sous.textContent = "Le Soleil, les planètes, leurs lunes, les astéroïdes et les comètes : cliquez un astre pour ouvrir sa fiche.";
  b.append(titre, sous);
  b.addEventListener("click", () => void import("./astro/planetarium").then((m) => m.ouvrirPlanetarium()));
  document.getElementById("dossier-section-bar")?.before(b);
}
