// Atlas d'anatomie : lecteur d'animation par étapes (lancer, pause, reprendre, recommencer, avancer, revenir).
// Ne connaît pas la 3D : à chaque étape, il prévient atlas.ts de ce qu'il faut mettre en évidence.
import { SCHEMAS } from "./schemas";

export type Etape = { titre: string; texte: string; pieces: string[]; schema?: string };
export type Parcours = { cle: string; titre: string; couches: string[]; etapes: Etape[]; detail?: boolean };

const DUREE = 9000;

function el<K extends keyof HTMLElementTagNameMap>(balise: K, classe = "", texte = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(balise);
  if (classe) e.className = classe;
  if (texte) e.textContent = texte;
  return e;
}

export function creerLecteur(montrer: (etape: Etape) => void, fermer: () => void) {
  const boite = el("div", "an-lecteur");
  boite.hidden = true;
  const titre = el("strong");
  const sousTitre = el("h4");
  const texte = el("p");
  const schema = el("div", "an-schema");
  const rang = el("span", "an-rang");
  const commandes = el("div", "an-rangee");
  const bouton = (nom: string, clic: () => void, classe = "btn-small"): HTMLButtonElement => {
    const b = el("button", classe, nom);
    b.type = "button";
    b.addEventListener("click", clic);
    commandes.append(b);
    return b;
  };

  let parcours: Parcours | null = null;
  let position = 0;
  let minuterie = 0;
  let lance = false;

  const arreter = (): void => {
    window.clearTimeout(minuterie);
    minuterie = 0;
    lecture.textContent = lance ? "Reprendre" : "Lancer";
    boite.classList.add("an-arret");
  };
  const avancer = (): void => {
    minuterie = window.setTimeout(() => {
      if (!parcours || !boite.isConnected) return;
      if (position >= parcours.etapes.length - 1) arreter();
      else {
        aller(position + 1);
        avancer();
      }
    }, DUREE);
  };
  const jouer = (): void => {
    if (minuterie) return arreter();
    if (parcours && position >= parcours.etapes.length - 1) aller(0);
    lance = true;
    lecture.textContent = "Mettre en pause";
    boite.classList.remove("an-arret");
    avancer();
  };
  const aller = (i: number): void => {
    if (!parcours) return;
    position = Math.max(0, Math.min(i, parcours.etapes.length - 1));
    const e = parcours.etapes[position];
    sousTitre.textContent = e.titre;
    texte.textContent = e.texte;
    rang.textContent = `Étape ${position + 1} / ${parcours.etapes.length}`;
    // Dessin constant du code (schemas.ts), jamais une saisie.
    schema.innerHTML = e.schema && SCHEMAS[e.schema] ? `<svg viewBox="0 0 310 156" role="img" aria-label="Schéma : ${e.titre}">${SCHEMAS[e.schema]}</svg>` : "";
    precedent.disabled = position === 0;
    suivant.disabled = position === parcours.etapes.length - 1;
    montrer(e);
  };
  /** Un déplacement à la main relance le délai de l'étape si la lecture est en cours. */
  const sauter = (i: number): void => {
    const encours = !!minuterie;
    window.clearTimeout(minuterie);
    aller(i);
    if (encours) avancer();
  };

  const precedent = bouton("◀ Revenir", () => sauter(position - 1));
  const lecture = bouton("Lancer", jouer, "btn-primary");
  const suivant = bouton("Avancer ▶", () => sauter(position + 1));
  bouton("Recommencer", () => sauter(0));
  bouton("Quitter", () => {
    quitter();
    fermer();
  });
  boite.append(titre, rang, sousTitre, texte, schema, commandes);

  const quitter = (): void => {
    lance = false;
    arreter();
    parcours = null;
    boite.hidden = true;
  };

  return {
    boite,
    quitter,
    ouvrir(p: Parcours): void {
      quitter();
      parcours = p;
      titre.textContent = p.titre;
      boite.classList.toggle("an-detail", !!p.detail);
      boite.hidden = false;
      aller(0);
    },
  };
}
