// Commun aux dossiers scientifiques (Biologie, Chimie) : cartes d'accès dans le dossier et vue plein écran de l'outil ouvert.
import "./outilPleinEcran.css";

export type CarteOutil = { titre: string; texte: string; image: string; action: string; ouvrir: () => Promise<unknown> };

/** Affiche les cartes en tête de la rubrique. `image` et `texte` sont des constantes du code, jamais une saisie. */
export function galerieCartes(id: string, cartes: readonly CarteOutil[]): void {
  const galerie = document.createElement("div");
  galerie.id = id;
  galerie.className = "po-galerie";
  for (const c of cartes) {
    const carte = document.createElement("article");
    carte.innerHTML = `<svg viewBox="0 0 300 120" width="100%" aria-hidden="true">${c.image}</svg><h3>${c.titre}</h3><p>${c.texte}</p>`;
    const ouvrir = document.createElement("button");
    ouvrir.type = "button";
    ouvrir.className = "btn-primary";
    ouvrir.textContent = c.action;
    ouvrir.addEventListener("click", () => {
      ouvrir.disabled = true;
      c.ouvrir()
        .catch((e: unknown) => {
          console.error(e);
          ouvrir.textContent = "Chargement impossible, réessayer";
        })
        .finally(() => (ouvrir.disabled = false));
    });
    carte.append(ouvrir);
    galerie.append(carte);
  }
  document.getElementById("dossier-section-bar")?.before(galerie);
}

/** La vue passe AU-DESSUS du dossier (z-index dans outilPleinEcran.css) et se ferme si le dossier se ferme. */
export function creerPleinEcran(id: string, nom: string, retourTexte: string, quitter: () => void) {
  const outil = document.createElement("div");
  outil.id = id;
  outil.className = "po-ecran";
  outil.setAttribute("role", "dialog");
  outil.setAttribute("aria-label", nom);
  const barre = document.createElement("div");
  barre.className = "po-barre";
  const retour = document.createElement("button");
  retour.type = "button";
  retour.className = "btn-small";
  retour.textContent = retourTexte;
  retour.addEventListener("click", quitter);
  const titre = document.createElement("h1");
  titre.textContent = nom;
  barre.append(retour, titre);
  outil.append(barre);

  const origine = document.activeElement as HTMLElement | null;
  const dossier = document.getElementById("dossier-view");
  const veille = new MutationObserver(() => {
    if (!dossier?.classList.contains("open")) fermer();
  });
  if (dossier?.classList.contains("open")) veille.observe(dossier, { attributes: true, attributeFilter: ["class"] });
  function fermer(): void {
    veille.disconnect();
    outil.remove();
    origine?.focus({ preventScroll: true });
  }
  return { outil, barre, retour, fermer };
}
