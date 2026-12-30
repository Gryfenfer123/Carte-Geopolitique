// Petit encadré d'aperçu d'un élément de la carte (demande de Martin, 2026-12-28) : nom, type, informations
// synthétiques, « Ouvrir la fiche ». La fiche complète (ficheElement.ts) ne s'ouvre qu'avec ce bouton.
// L'encadré est l'ancien panneau #infra-panel, réduit à la hauteur de son contenu (design/apercu.css).
import "./design/apercu.css";
import { boutonFicheElement } from "./ficheElementLien";
import { drapeauxTerritoire } from "./drapeauxTerritoires";
import type { CarteFiches } from "./ficheElement";
import type { Categorie } from "./ficheElementModel";
import { enregistrerNote, noteCorrigee, preparerNotes } from "./notesCarte";
import { afficherVersion, chargerVersion, editerEncadre, versionConnue, type EditionEncadre } from "./apercuEdition";
import { confirmerSuppression } from "./confirmerSuppression";

export type Apercu = {
  categorie: Categorie;
  slug: string;
  nom: string;
  type: string;
  lignes?: [string, string][];
  /** Photo en tête de l'encadré (merveilles du monde). */
  image?: HTMLElement;
  /** Liste d'éléments cliquables (clic sur la bulle d'un pays du patrimoine immatériel) ; chaque entrée ouvre son propre aperçu. */
  liste?: { libelle: string; sous?: string; ouvrir: () => void }[];
  /** Pas de bouton « Ouvrir la fiche » ni de note modifiable (l'encadré ne représente pas un élément unique). */
  sansFiche?: boolean;
  note?: string | null;
  /** Bouton supplémentaire propre à l'élément (plan d'une ville). */
  action?: { libelle: string; faire: () => void };
  carte: CarteFiches;
  /** Pour les points d'intérêt, dont la note vit dans leur propre table. */
  enregistrer?: (texte: string) => Promise<void>;
  supprimer?: () => Promise<boolean>;
  /** Encadré modifiable (zones économiques exclusives, subdivisions) : bouton « Modifier », version enregistrée (apercuEdition.ts). */
  edition?: EditionEncadre;
};

let preparer: () => void = () => {};
/** La carte dit comment libérer le côté droit (autres panneaux, pays sélectionné). */
export const brancherApercu = (avant: () => void): void => void (preparer = avant);

let tour = 0; // une réponse en retard ne doit pas écraser l'aperçu demandé ensuite

const panneau = () => document.getElementById("infra-panel")!;

function noeud<K extends keyof HTMLElementTagNameMap>(balise: K, classe: string, texte = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(balise);
  e.className = classe;
  e.textContent = texte;
  return e;
}
function bouton(classe: string, texte: string, surClic: () => void): HTMLButtonElement {
  const b = noeud("button", classe, texte);
  b.type = "button";
  b.addEventListener("click", surClic);
  return b;
}
const CRAYON =
  '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';

export function montrerApercu(a: Apercu): void {
  const mon = ++tour;
  preparer();
  panneau().classList.add("open");
  dessiner(a);
  if (a.edition && versionConnue(a.edition) === undefined) {
    // La version modifiée (si elle existe) remplace l'encadré d'origine dès qu'elle est lue.
    void chargerVersion(a.edition).then((v) => {
      if (mon === tour && v) dessiner(a);
    });
  }
  if (!a.enregistrer) {
    void preparerNotes().then(() => {
      // Ne redessine que si une correction existe et que rien d'autre n'a été demandé entre-temps.
      if (mon === tour && noteCorrigee(a.categorie, a.slug) !== undefined) dessiner(a);
    });
  }
}

function noteDe(a: Apercu): string {
  return (a.enregistrer ? a.note : noteCorrigee(a.categorie, a.slug) ?? a.note) ?? "";
}

function dessiner(a: Apercu): void {
  const titre = document.getElementById("infra-panel-title")!;
  titre.textContent = a.nom;
  const drapeaux = drapeauxTerritoire(a.categorie, a.slug);
  if (drapeaux) titre.prepend(drapeaux);
  const corps = document.getElementById("infra-panel-body")!;
  corps.classList.remove("empty");
  corps.replaceChildren(noeud("p", "ap-type", a.type));
  if (a.image) corps.append(a.image);

  const modifiee = a.edition ? versionConnue(a.edition) : null;
  if (modifiee) corps.append(afficherVersion(modifiee));
  else if (a.lignes?.length) {
    const dl = noeud("dl", "ap-lignes");
    for (const [libelle, valeur] of a.lignes) dl.append(noeud("dt", "", libelle), noeud("dd", "", valeur));
    corps.append(dl);
  }
  if (a.liste?.length) {
    const ul = noeud("ul", "ap-liste");
    for (const e of a.liste) {
      const b = bouton("ap-liste-item", e.libelle, e.ouvrir);
      if (e.sous) b.append(noeud("span", "ap-liste-sous", e.sous));
      const li = document.createElement("li");
      li.append(b);
      ul.append(li);
    }
    corps.append(ul);
  }
  if (a.edition) {
    // ZEE : le même bouton rectangulaire « Modifier » que les autres fiches (demande de Martin, 2026-12-30).
    const zee = a.edition.categorie === "zee";
    const modifier = bouton(zee ? "btn-small edit-control ap-modifier-zee" : "ap-modifier edit-control", zee ? "Modifier" : "", () => editerLignes(a));
    if (!zee) modifier.innerHTML = CRAYON;
    modifier.title = "Modifier cet encadré";
    modifier.setAttribute("aria-label", "Modifier cet encadré");
    const barre = noeud("div", "ap-actions");
    barre.append(modifier);
    corps.append(barre);
  }
  if (a.sansFiche) return;
  const note = noteDe(a);
  if (note) corps.append(noeud("p", "ap-note", note));

  const modifier = bouton("ap-modifier edit-control", "", () => editer(a));
  modifier.innerHTML = CRAYON;
  modifier.title = "Modifier la note";
  modifier.setAttribute("aria-label", "Modifier la note");
  const actions = noeud("div", "ap-actions");
  actions.append(boutonFicheElement(a.categorie, a.slug, a.carte), modifier);
  if (a.action) actions.prepend(bouton("btn-primary", a.action.libelle, a.action.faire));
  corps.append(actions);
}

/** Modification d'un encadré de ZEE ou de subdivision : l'éditeur commun des fiches, dans l'encadré. */
function editerLignes(a: Apercu): void {
  const corps = document.getElementById("infra-panel-body")!;
  corps.replaceChildren(noeud("p", "ap-type", a.type), editerEncadre(a.edition!, a.lignes ?? [], () => dessiner(a)));
}

function editer(a: Apercu): void {
  const corps = document.getElementById("infra-panel-body")!;
  const champ = noeud("textarea", "ap-champ");
  champ.rows = 5;
  champ.maxLength = 2000;
  champ.value = noteDe(a);
  champ.setAttribute("aria-label", "Note de " + a.nom);
  const etat = noeud("p", "ap-etat", a.enregistrer ? "" : "Laisser vide pour revenir à la note d'origine.");

  const valider = bouton("btn-primary", "Enregistrer", () => {
    const texte = champ.value.trim();
    const aEffacer = a.enregistrer ? a.note : noteCorrigee(a.categorie, a.slug);
    void (async () => {
    if (!texte && aEffacer && !(await confirmerSuppression({ titre: "Effacer la note de « " + a.nom + " » ?" }))) return;
    valider.disabled = true;
    const suite = a.enregistrer
      ? a.enregistrer(texte).then(() => void (a.note = texte))
      : enregistrerNote(a.categorie, a.slug, texte);
    suite
      .then(() => dessiner(a))
      .catch((e) => {
        console.error("Note non enregistrée :", e);
        etat.textContent = "Échec de l'enregistrement (droits ou connexion).";
        valider.disabled = false;
      });
    })();
  });
  const actions = noeud("div", "ap-actions");
  actions.append(valider, bouton("btn-small", "Annuler", () => dessiner(a)));
  corps.replaceChildren(noeud("p", "ap-type", a.type), champ, etat, actions);
  if (a.supprimer) {
    const del = bouton("btn-small ap-supprimer", "Supprimer ce point d'intérêt", () => {
      del.disabled = true;
      void a.supprimer!().then((ok) => {
        if (ok) panneau().classList.remove("open");
        else del.disabled = false;
      });
    });
    corps.append(del);
  }
  champ.focus();
}
