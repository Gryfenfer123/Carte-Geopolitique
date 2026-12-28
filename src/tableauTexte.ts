// Zones de texte du tableau « Favoris » (demande de Martin, 2026-12-28) : leur aspect et leur barre de mise en forme.
// Le déplacement, la taille, les liens et l'enregistrement sont ceux de tous les éléments du tableau (tableau.ts).
// Le texte mis en forme passe toujours par sanitize.ts avant d'être affiché ou enregistré.

import { sanitizeDossierHTML } from "./sanitize";
import { TAILLES_TEXTE, type Alignement, type Texte } from "./tableauModel";

export const COULEURS = ["#1f2430", "#ffffff", "#c0392b", "#d97706", "#2e7d32", "#1d5fbf", "#7b3fa0"];
const FONDS = ["#fff3b0", "#ffd9d2", "#d8f0d2", "#d6e8ff", "#ecdffa", "#ffffff", "#1f2430"];
/** Au-delà, la saisie n'est plus enregistrée (le tableau entier a une taille limite). */
export const TEXTE_MAX = 20000;

export function creerZone(): HTMLElement {
  const e = document.createElement("div");
  e.className = "tb-texte";
  const corps = document.createElement("div");
  corps.className = "tb-texte-corps";
  corps.dataset.vide = "Écrivez ici…";
  corps.setAttribute("role", "textbox");
  corps.setAttribute("aria-multiline", "true");
  corps.setAttribute("aria-label", "Zone de texte");
  // Coller sans la mise en forme d'origine.
  corps.addEventListener("paste", (ev) => {
    ev.preventDefault();
    document.execCommand("insertText", false, ev.clipboardData?.getData("text/plain") ?? "");
  });
  e.appendChild(corps);
  for (const cote of ["h", "b", "g", "d"]) {
    const p = document.createElement("span");
    p.className = "tb-port tb-port-" + cote;
    p.title = "Glisser vers une autre carte pour les relier";
    e.appendChild(p);
  }
  const taille = document.createElement("span");
  taille.className = "tb-taille";
  e.appendChild(taille);
  return e;
}

export const corpsDe = (zone: Element): HTMLElement => zone.querySelector<HTMLElement>(".tb-texte-corps")!;

/** Met la zone à jour. En cours de saisie, le contenu n'est pas réécrit (le curseur resterait perdu). */
export function majZone(e: HTMLElement, z: Texte, enSaisie: boolean): void {
  const corps = corpsDe(e);
  corps.style.fontSize = z.taille + "px";
  corps.style.textAlign = z.align;
  e.style.color = z.couleur || (z.fond ? encreSur(z.fond) : "");
  e.style.background = z.fond;
  e.classList.toggle("avec-fond", !!z.fond);
  e.classList.toggle("saisie", enSaisie);
  corps.contentEditable = enSaisie ? "true" : "false";
  if (!enSaisie && corps.dataset.html !== z.html) {
    corps.innerHTML = sanitizeDossierHTML(z.html);
    corps.dataset.html = z.html;
  }
  corps.classList.toggle("vide", !corps.textContent && !corps.querySelector("li"));
}

/** Encre lisible sur un fond choisi, quel que soit le thème. */
function encreSur(fond: string): string {
  const n = parseInt(fond.slice(1), 16);
  const clarte = 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
  return clarte > 140 ? "#1f2430" : "#ffffff";
}

/** Le contenu saisi, nettoyé ; null s'il est trop long pour être enregistré. */
export function contenuSaisi(corps: HTMLElement): string | null {
  corps.classList.toggle("vide", !corps.textContent && !corps.querySelector("li"));
  const html = corps.textContent || corps.querySelector("li") ? sanitizeDossierHTML(corps.innerHTML) : "";
  return html.length > TEXTE_MAX ? null : html;
}

export function commencerSaisie(corps: HTMLElement): void {
  corps.contentEditable = "true";
  delete corps.dataset.html; // à relire à la fin de la saisie
  document.execCommand("defaultParagraphSeparator", false, "p");
  document.execCommand("styleWithCSS", false, "false");
  corps.focus({ preventScroll: true });
  const s = getSelection();
  s?.selectAllChildren(corps);
  s?.collapseToEnd();
}

export type ActionsBarre = {
  /** Modifie un réglage de toute la zone (annulable). */
  regler: (maj: () => void) => void;
  /** Gras, italique, listes : agit sur le texte sélectionné (ou sur toute la zone). */
  formater: (commande: "bold" | "italic" | "insertUnorderedList" | "insertOrderedList") => void;
  modifier: () => void;
  devant: (oui: boolean) => void;
};

function bouton(texte: string, titre: string, action: () => void, actif = false): HTMLButtonElement {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "tb-btn" + (actif ? " actif" : "");
  b.textContent = texte;
  b.title = titre;
  b.setAttribute("aria-label", titre);
  // Ne pas quitter la saisie (ni perdre la sélection) en touchant la barre.
  b.addEventListener("pointerdown", (ev) => ev.preventDefault());
  b.addEventListener("click", action);
  return b;
}

export function palette(nom: string, choisie: string, liste: string[], choisir: (c: string) => void, apercu?: (c: string) => void): HTMLElement {
  const g = document.createElement("div");
  g.className = "tb-couleurs tb-palette";
  const etiquette = document.createElement("span");
  etiquette.textContent = nom;
  const auto = bouton("Auto", nom + " : par défaut", () => choisir(""), !choisie);
  g.append(etiquette, auto);
  for (const c of liste) {
    const b = bouton("", nom + " " + c, () => choisir(c), choisie === c);
    b.className = "tb-pastille" + (choisie === c ? " choisi" : "");
    b.style.background = c;
    g.appendChild(b);
  }
  const libre = document.createElement("input");
  libre.type = "color";
  libre.className = "tb-couleur-libre";
  libre.value = choisie || liste[0];
  libre.title = nom + " : autre couleur";
  libre.setAttribute("aria-label", libre.title);
  libre.addEventListener("change", () => choisir(libre.value));
  if (apercu) libre.addEventListener("input", () => apercu(libre.value));
  g.appendChild(libre);
  return g;
}

export function barreTexte(z: Texte, a: ActionsBarre): HTMLElement[] {
  const pas = (sens: number) => {
    const suivantes = sens > 0 ? TAILLES_TEXTE.filter((t) => t > z.taille) : TAILLES_TEXTE.filter((t) => t < z.taille).reverse();
    if (suivantes.length) a.regler(() => (z.taille = suivantes[0]));
  };
  const taille = document.createElement("span");
  taille.className = "tb-taille-texte";
  taille.textContent = String(z.taille);
  const aligner = (v: Alignement, signe: string, titre: string) => bouton(signe, titre, () => a.regler(() => (z.align = v)), z.align === v);
  const groupe = (...enfants: HTMLElement[]) => {
    const g = document.createElement("div");
    g.className = "tb-groupe";
    g.append(...enfants);
    return g;
  };
  const gras = bouton("G", "Gras", () => a.formater("bold"));
  gras.style.fontWeight = "800";
  const italique = bouton("I", "Italique", () => a.formater("italic"));
  italique.style.fontStyle = "italic";
  return [
    bouton("Modifier", "Écrire dans la zone", a.modifier),
    groupe(bouton("A−", "Texte plus petit", () => pas(-1)), taille, bouton("A+", "Texte plus grand", () => pas(1))),
    groupe(gras, italique, bouton("• Liste", "Liste à puces", () => a.formater("insertUnorderedList")), bouton("1. Liste", "Liste numérotée", () => a.formater("insertOrderedList"))),
    groupe(aligner("left", "Gauche", "Aligner à gauche"), aligner("center", "Centre", "Centrer"), aligner("right", "Droite", "Aligner à droite")),
    palette("Texte", z.couleur, COULEURS, (c) => a.regler(() => (z.couleur = c))),
    palette("Fond", z.fond, FONDS, (c) => a.regler(() => (z.fond = c))),
    groupe(bouton("Premier plan", "Passer devant les cartes", () => a.devant(true)), bouton("Arrière-plan", "Passer derrière les cartes", () => a.devant(false))),
  ];
}
