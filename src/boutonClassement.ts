// Bouton discret « Classement et évolution » de la carte du pays, entre les rubriques « Chiffres » et « Liens ».
// Ajouté de l'extérieur : la carte du pays (src/design/countryCard.ts) n'est pas modifiée.
import "./boutonClassement.css";

export function initBoutonClassement() {
  let iso = "";
  const b = document.createElement("button");
  b.type = "button";
  b.className = "bouton-classement";
  b.innerHTML = `Classement et évolution<span aria-hidden="true">→</span>`;
  b.addEventListener("click", () => document.dispatchEvent(new CustomEvent("classement:ouvrir", { detail: { vue: "indicateurs", pays: [iso] } })));

  return {
    pays(isoA3: string) {
      iso = isoA3;
      const liens = document.querySelector('#fiche-panel [data-sec="liens"]');
      if (liens && liens.previousElementSibling !== b) liens.before(b);
    },
  };
}
