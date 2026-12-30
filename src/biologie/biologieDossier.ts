// Encyclopédie › Sciences › Biologie : ajoute la carte d'accès à l'outil. La rubrique est en base
// (supabase/biologie/biologie_v1.sql) : son identifiant est fixe. Le module de l'outil n'est chargé qu'au clic.
export const RUBRIQUE_BIOLOGIE = "62696f6c-0000-4000-8000-000000000000";

export function decorerBiologie(sectionId: string | null | undefined): void {
  document.getElementById("bio-galerie")?.remove();
  if (sectionId !== RUBRIQUE_BIOLOGIE) return;
  const galerie = document.createElement("div");
  galerie.id = "bio-galerie";
  const carte = document.createElement("article");
  carte.style.cssText = "max-width:340px;padding:14px;margin:0 0 18px;border-radius:var(--d-r-l);background:var(--d-paper);box-shadow:var(--d-elev-1)";
  carte.innerHTML = `<svg viewBox="0 0 300 120" width="100%" aria-hidden="true"><rect width="300" height="120" rx="8" fill="#d6eefb"/><path d="M150 120L215 35l20 28 15-20 50 45v32z" fill="#b9b2a6"/><path d="M0 85q30-10 60 0t60 0 60 0v35H0z" fill="#1f7fbf"/><g fill="#fff"><ellipse cx="80" cy="40" rx="38" ry="17"/><ellipse cx="108" cy="33" rx="27" ry="18"/></g><path d="M75 65l-6 14M97 65l-6 14M119 65l-6 14" stroke="#1f7fbf" stroke-width="3"/></svg><h3>Le cycle de l'eau</h3><p>Schéma interactif : évaporation, nuages, pluies, rivières et nappes souterraines.</p>`;
  const ouvrir = document.createElement("button");
  ouvrir.type = "button";
  ouvrir.className = "btn-primary";
  ouvrir.textContent = "Ouvrir le schéma";
  ouvrir.addEventListener("click", () => {
    ouvrir.disabled = true;
    import("./outil")
      .then((m) => m.ouvrirCycleEau())
      .catch((e: unknown) => {
        console.error(e);
        ouvrir.textContent = "Chargement impossible, réessayer";
      })
      .finally(() => (ouvrir.disabled = false));
  });
  carte.append(ouvrir);
  galerie.append(carte);
  document.getElementById("dossier-section-bar")?.before(galerie);
}
