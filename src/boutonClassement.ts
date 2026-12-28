// Bouton « Classement et évolution » mis en avant dans la carte du pays, sous les deux grands chiffres.
// Ajouté de l'extérieur : la carte du pays (src/design/countryCard.ts) n'est pas modifiée.
import "./boutonClassement.css";

export function initBoutonClassement() {
  let iso = "";
  const b = document.createElement("button");
  b.type = "button";
  b.className = "bouton-classement";
  b.innerHTML = `
    <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3v18h18"/><path d="m7 15 4-5 3 3 6-7"/><path d="M15 6h5v5"/></svg>
    <span><strong>Classement et évolution</strong><small>Rang mondial, courbes, comparaisons</small></span>
    <span class="bc-fleche" aria-hidden="true">→</span>`;
  b.addEventListener("click", () => document.dispatchEvent(new CustomEvent("classement:ouvrir", { detail: { vue: "indicateurs", pays: [iso] } })));

  return {
    pays(isoA3: string) {
      iso = isoA3;
      const avant = document.getElementById("fiche-open-dossier");
      if (avant && avant.previousElementSibling !== b) avant.before(b);
    },
  };
}
