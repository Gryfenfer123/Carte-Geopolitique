// Encyclopédie › Sciences › Chimie : monte le tableau périodique dans la rubrique « Chimie ». Aucun autre accès à l'outil :
// ni la carte, ni un autre dossier, ni la navigation principale n'y renvoient (demande de Martin, 2026-12-30).
// La rubrique elle-même est en base (supabase/chimie/chimie_v1.sql) : son identifiant est fixe.
export const RUBRIQUE_CHIMIE = "63686d69-0000-4000-8000-000000000000";

let tour = 0;
/** Appelé à chaque changement de rubrique d'un dossier : sans effet ailleurs que dans « Chimie ». */
export function decorerChimie(sectionId: string | null | undefined): void {
  const mon = ++tour;
  document.getElementById("chimie-hote")?.remove();
  void import("./chimieFiche").then((f) => f.fermerFiche());
  if (sectionId !== RUBRIQUE_CHIMIE) return;
  const hote = document.createElement("div");
  hote.id = "chimie-hote";
  document.getElementById("dossier-section-bar")?.before(hote);
  void import("./chimieOutil").then((m) => (mon === tour ? m.monterChimie(hote) : undefined));
}
