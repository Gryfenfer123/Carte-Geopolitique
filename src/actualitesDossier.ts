// Encyclopédie › Relations internationales › Actualités : monte la liste des liens dans cette rubrique.
// La rubrique est en base (supabase/actualites/actualites_v1.sql) : son identifiant est fixe.
export const RUBRIQUE_ACTUALITES = "61637475-0000-4000-8000-000000000000";

let pays: () => { isoA3: string; name: string }[] = () => [];
/** main.ts fournit la liste des pays de la carte. */
export function fournirPays(f: typeof pays): void {
  pays = f;
}

let tour = 0;
/** Appelé à chaque changement de rubrique d'un dossier : sans effet ailleurs que dans « Actualités ». */
export function decorerActualites(sectionId: string | null | undefined): void {
  const mon = ++tour;
  document.getElementById("actu-hote")?.remove();
  if (sectionId !== RUBRIQUE_ACTUALITES) return;
  const hote = document.createElement("div");
  hote.id = "actu-hote";
  document.getElementById("dossier-section-bar")?.before(hote);
  void import("./actualites/dossier").then((m) => (mon === tour ? m.monterActualites(hote, pays()) : undefined));
}
