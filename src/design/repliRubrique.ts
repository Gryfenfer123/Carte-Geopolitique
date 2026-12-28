// Petite flèche pour replier / déplier le corps d'une rubrique de la fiche pays (utilisée pour « Groupes »).
// Replier ne supprime rien : le contenu reste dans la page, seulement caché ; le titre reste visible. Le choix est gardé
// d'une fiche à l'autre (et d'une visite à l'autre) pour que l'utilisateur gère l'encombrement une fois pour toutes.
const CLE = "carte.fiche.groupes.replie";

export function rendreRepliable(racine: HTMLElement, titre: HTMLElement, nom: HTMLElement, actions: HTMLElement): void {
  let replie = false;
  try {
    replie = localStorage.getItem(CLE) === "1";
  } catch {
    /* stockage indisponible : on garde la valeur par défaut */
  }
  const b = document.createElement("button");
  b.type = "button";
  b.className = "card-repli";
  b.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  const maj = () => {
    racine.classList.toggle("replie", replie);
    b.setAttribute("aria-expanded", String(!replie));
    const t = replie ? "Afficher les groupes" : "Masquer les groupes";
    b.title = t;
    b.setAttribute("aria-label", t);
  };
  const basculer = () => {
    replie = !replie;
    try {
      localStorage.setItem(CLE, replie ? "1" : "0");
    } catch {
      /* idem */
    }
    maj();
  };
  b.addEventListener("click", basculer);
  nom.style.cursor = "pointer";
  nom.addEventListener("click", basculer); // le titre aussi est cliquable
  titre.insertBefore(b, nom.nextSibling);
  void actions;
  maj();
}
