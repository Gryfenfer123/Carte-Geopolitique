// Branche les États de la carte historique sur une barre de recherche. Les données ne sont téléchargées qu'à la première utilisation.
import { chargerDonnees } from "./historiqueVue";
import { indexerEtats, chercherEtats, type EtatTrouvable } from "./historiqueRechercheModel";

let etats: EtatTrouvable[] | null = null;
let attente: Promise<void> | null = null;

export function chargerEtats(): Promise<void> {
  attente ??= chargerDonnees()
    .then((d) => {
      etats = indexerEtats(d.index, d.nomsFr);
    })
    .catch((e) => {
      attente = null; // permet de réessayer
      throw e;
    });
  return attente;
}

export const etatsCharges = () => etats !== null;

export function trouverEtats(saisie: string, max: number): EtatTrouvable[] {
  return etats ? chercherEtats(etats, saisie, max) : [];
}

/** Le champ « Chercher un État » de la vue historique. */
export function champRechercheEtat(choisir: (meta: number, annee: number) => void): HTMLElement {
  const bloc = document.createElement("span");
  bloc.className = "historique-recherche";
  const champ = document.createElement("input");
  champ.type = "search";
  champ.placeholder = "Chercher un État…";
  champ.setAttribute("aria-label", "Chercher un État sur la carte historique");
  const liste = document.createElement("div");
  liste.className = "historique-resultats";
  liste.hidden = true;
  function montrer() {
    const trouves = trouverEtats(champ.value, 8);
    liste.replaceChildren(
      ...trouves.map((e) => {
        const b = document.createElement("button");
        b.type = "button";
        const sub = document.createElement("small");
        sub.textContent = e.periode;
        b.append(e.nom, sub);
        b.addEventListener("click", () => {
          liste.hidden = true;
          champ.value = e.nom;
          choisir(e.meta, e.annee);
        });
        return b;
      }),
    );
    if (etatsCharges() && champ.value.trim().length >= 2 && !trouves.length) liste.textContent = "Aucun État de ce nom sur la carte.";
    liste.hidden = !liste.childNodes.length;
  }
  champ.addEventListener("input", () => void chargerEtats().then(montrer, () => {}));
  champ.addEventListener("focus", () => void chargerEtats().catch(() => {}));
  champ.addEventListener("keydown", (e) => {
    if (e.key === "Escape") liste.hidden = true;
    if (e.key === "Enter") liste.querySelector("button")?.click();
  });
  champ.addEventListener("blur", () => window.setTimeout(() => (liste.hidden = !liste.contains(document.activeElement)), 200));
  bloc.append(champ, liste);
  return bloc;
}
