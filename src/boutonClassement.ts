// Bouton « Classement et évolution » de la carte du pays, entre les rubriques « Chiffres » et « Liens ».
// Ajouté de l'extérieur : la carte du pays (src/design/countryCard.ts) n'est pas modifiée.
import "./boutonClassement.css";

export function initBoutonClassement() {
  let iso = "";
  const b = document.createElement("button");
  b.type = "button";
  b.className = "bouton-classement";
  b.innerHTML =
    `<span class="bc-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V13M10 20V9M16 20v-5M22 20H2"/><path d="M3 8l6-4 6 4 6-5"/></svg></span>` +
    `<span class="bc-texte"><span class="bc-titre">Classement et évolution</span><span class="bc-sous">Analyse statistique du pays</span></span>` +
    `<span class="bc-fleche" aria-hidden="true">→</span>`;
  b.addEventListener("click", () => document.dispatchEvent(new CustomEvent("classement:ouvrir", { detail: { vue: "indicateurs", pays: [iso] } })));

  return {
    pays(isoA3: string) {
      iso = isoA3;
      const liens = document.querySelector('#fiche-panel [data-sec="liens"]');
      if (liens && liens.previousElementSibling !== b) liens.before(b);
    },
  };
}
