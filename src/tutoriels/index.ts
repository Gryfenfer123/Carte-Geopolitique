// Tutoriels : invitation à la première visite, menu des tutoriels, déroulé pas à pas.
// Le module ne modifie aucun écran : il entoure des éléments existants et clique sur leurs boutons.
import "./tutoriels.css";
import { TUTORIELS } from "./contenu";
import { placer, type Etape, type Tutoriel } from "./modele";

/** Mémoire locale : « l'invitation a déjà reçu une réponse ». */
const CLE = "atlas.tutoriels.vu";
const dejaVu = (): boolean => { try { return localStorage.getItem(CLE) === "1"; } catch { return true; } };
const noterVu = (): void => { try { localStorage.setItem(CLE, "1"); } catch { /* navigation privée : on reproposera */ } };

const ICONE = `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.1 1-1.1 1.8"/><path d="M12 16.8h.01"/></svg>`;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, classe = "", texte = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texte) e.textContent = texte;
  return e;
}
function bouton(texte: string, action: () => void, classe = ""): HTMLButtonElement {
  const b = el("button", ("tuto-btn " + classe).trim(), texte);
  b.type = "button";
  b.addEventListener("click", action);
  return b;
}
const visible = (e: Element): boolean => {
  const r = e.getBoundingClientRect();
  return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden";
};
const cliquer = (selecteur: string) => document.querySelector<HTMLElement>(selecteur)?.click();
const surAccueil = () => document.body.classList.contains("accueil-ouvert");
const tableauOuvert = () => !!document.querySelector("#favorites-panel.open");

/** Attend qu'une condition soit vraie (écran chargé à la demande, transition), sans bloquer plus de 5 s. */
async function attendre(condition: () => boolean): Promise<void> {
  for (let i = 0; i < 50 && !condition(); i++) await new Promise((ok) => setTimeout(ok, 100));
}

/** Amène la personne là où l'étape se passe. */
async function allerA(lieu: Etape["lieu"]): Promise<void> {
  if (!lieu) return;
  if (surAccueil()) {
    cliquer('#accueil [data-ac="carte"], #accueil [data-ac="globe"]');
    await attendre(() => !surAccueil());
  }
  if (lieu === "favoris" && !tableauOuvert()) {
    cliquer("#favorites-toggle-btn");
    await attendre(tableauOuvert);
  } else if (lieu === "carte") {
    if (tableauOuvert()) cliquer("#favorites-panel .close-x");
    cliquer('#rail [data-rail="carte"]'); // ferme les panneaux ouverts
  }
}

let couche: HTMLElement | null = null;
let suivi: number | undefined;
let numero = 0; // une étape demandée après une autre rend la précédente caduque

function fermer(): void {
  numero++;
  window.clearInterval(suivi);
  window.removeEventListener("resize", replacer);
  document.removeEventListener("keydown", echap, true);
  couche?.remove();
  couche = null;
}
function echap(e: KeyboardEvent): void {
  if (e.key !== "Escape") return;
  e.stopPropagation();
  fermer();
}

let cibles: string[] = [];
function replacer(): void {
  if (!couche) return;
  const halo = couche.querySelector<HTMLElement>(".tuto-halo")!;
  const carte = couche.querySelector<HTMLElement>(".tuto-carte")!;
  const cible = cibles.flatMap((s) => [...document.querySelectorAll(s)]).find(visible);
  const r = cible?.getBoundingClientRect();
  halo.hidden = !r;
  if (r) Object.assign(halo.style, { left: r.left - 6 + "px", top: r.top - 6 + "px", width: r.width + 12 + "px", height: r.height + 12 + "px" });
  const p = placer(r ? { x: r.left, y: r.top, w: r.width, h: r.height } : null, { w: carte.offsetWidth, h: carte.offsetHeight }, { w: innerWidth, h: innerHeight });
  Object.assign(carte.style, { left: p.x + "px", top: p.y + "px" });
}

/** Ouvre une couche neuve (une seule à la fois) ; la page reste utilisable autour de la carte. */
function monter(etiquette: string, ...contenu: Node[]): HTMLElement {
  fermer();
  couche = el("div", "tuto-couche");
  const halo = el("div", "tuto-halo");
  halo.hidden = true;
  const carte = el("section", "tuto-carte");
  carte.setAttribute("role", "dialog");
  carte.setAttribute("aria-label", etiquette);
  const timbre = el("div", "tuto-timbre d-perfo");
  timbre.append(...contenu);
  carte.append(timbre);
  couche.append(halo, carte);
  document.body.append(couche);
  cibles = [];
  replacer();
  window.addEventListener("resize", replacer);
  document.addEventListener("keydown", echap, true);
  return carte;
}

async function derouler(t: Tutoriel, i: number): Promise<void> {
  noterVu();
  const etape = t.etapes[i];
  fermer();
  const moi = numero;
  await allerA(etape.lieu);
  if (moi !== numero) return;
  const dernier = i === t.etapes.length - 1;
  const titre = el("h2", "tuto-titre", etape.titre);
  const nav = el("div", "tuto-actions");
  const suivant = dernier ? bouton(t.id === "visite" ? "Voir les autres tutoriels" : "Terminer", () => (t.id === "visite" ? menu() : fermer()), "tuto-plein") : bouton("Suivant", () => void derouler(t, i + 1), "tuto-plein");
  if (i > 0) nav.append(bouton("Précédent", () => void derouler(t, i - 1)));
  nav.append(bouton(dernier ? "Fermer" : "Quitter", fermer, "tuto-discret"), suivant);
  monter(t.titre, el("p", "tuto-sur", `${t.titre} · ${i + 1}/${t.etapes.length}`), titre, el("p", "tuto-texte", etape.texte), nav);
  cibles = etape.cibles ?? [];
  // Sur un petit écran le menu de gauche défile : on amène le bouton montré à la vue.
  cibles.flatMap((s) => [...document.querySelectorAll(s)]).find(visible)?.scrollIntoView({ block: "nearest" });
  replacer();
  // L'écran visé peut encore bouger (panneau qui glisse, chargement) : la carte le suit.
  suivi = window.setInterval(replacer, 300);
  suivant.focus({ preventScroll: true });
}

function menu(): void {
  noterVu();
  const liste = el("div", "tuto-liste");
  for (const t of TUTORIELS) {
    const b = bouton("", () => void derouler(t, 0), "tuto-choix");
    b.append(el("strong", "", t.titre), el("span", "", t.resume));
    liste.append(b);
  }
  const nav = el("div", "tuto-actions");
  nav.append(bouton("Fermer", fermer, "tuto-discret"));
  monter("Tutoriels", el("p", "tuto-sur", "Tutoriels"), el("h2", "tuto-titre", "Que voulez-vous découvrir ?"), liste, nav);
}

function inviter(): void {
  const refuser = () => { noterVu(); fermer(); };
  const nav = el("div", "tuto-actions");
  const oui = bouton("Faire la visite", () => void derouler(TUTORIELS[0], 0), "tuto-plein");
  nav.append(bouton("Non merci", refuser, "tuto-discret"), bouton("Choisir un tutoriel", menu), oui);
  monter("Première visite", el("p", "tuto-sur", "Première visite"), el("h2", "tuto-titre", "Voulez-vous être accompagné ?"), el("p", "tuto-texte", "Une courte visite présente le site. Vous pourrez la retrouver plus tard avec le bouton « ? », en bas à gauche de la carte."), nav);
}

/** À appeler une fois au démarrage (main.ts), après l'accueil. */
export function initTutoriels(): void {
  // Un bouton rond « ? » à côté de Jour/Nuit : le menu de gauche est déjà plein.
  const entree = el("button", "dock-round");
  entree.id = "tutoriels-bouton";
  entree.type = "button";
  entree.title = "Tutoriels";
  entree.setAttribute("aria-label", "Tutoriels");
  entree.innerHTML = ICONE;
  entree.addEventListener("click", menu);
  document.getElementById("shell-dock")?.append(entree);
  if (!dejaVu()) inviter();
}
