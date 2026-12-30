// Dossier d'un pays › Actualité : monte les liens qui concernent ce pays (demande de Martin, 2026-12-30).
// L'ancienne rubrique de l'Encyclopédie reste en base (vide) mais n'est plus affichée : son identifiant est fixe.
export const RUBRIQUE_ACTUALITES = "61637475-0000-4000-8000-000000000000";

let pays: () => { isoA3: string; name: string }[] = () => [];
/** main.ts fournit la liste des pays de la carte. */
export function fournirPays(f: typeof pays): void {
  pays = f;
}

let tour = 0;
/** Appelé à chaque changement de rubrique d'un dossier : sans effet hors de l'onglet « Actualité » d'un pays. */
export function decorerActualites(owner: { type: string; id: string } | null, theme: string | undefined, rubrique: string | null): void {
  const mon = ++tour;
  document.getElementById("actu-hote")?.remove();
  if (owner?.type !== "country" || theme !== "Actualité" || rubrique) return;
  const hote = document.createElement("div");
  hote.id = "actu-hote";
  document.getElementById("dossier-section-bar")?.before(hote);
  void import("./actualites/dossier").then((m) => (mon === tour ? m.monterActualites(hote, pays(), owner.id) : undefined));
}
