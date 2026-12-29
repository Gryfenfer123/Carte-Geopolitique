// Traduit l'écran au fil de l'affichage, sans toucher au code des autres modules : textes et infobulles sont
// remplacés par leur traduction, le français est gardé en mémoire pour pouvoir revenir ou changer de langue.
import { traduire, type Dictionnaire } from "./traduire";

// Contenus documentaires et saisies : jamais traduits (ils restent tels qu'ils ont été écrits).
const CONTENUS = [
  '[translate="no"]', ".notranslate", '[contenteditable="true"]', "script", "style",
  ".entry-body", ".tl-panel-text", ".tl-hover-body", ".cf-texte", ".tb-texte", ".lg-corps",
  "#genealogy-nodes", "#genealogy-links-svg",
].join(",");
const ATTRIBUTS = ["title", "placeholder", "aria-label", "alt"];

type Trace = { fr: string; pose: string };
const textes = new WeakMap<Text, Trace>();
const attributs = new WeakMap<Element, Map<string, Trace>>();

let dico: Dictionnaire | null = null; // null = français
let observateur: MutationObserver | null = null;

/** Si le texte affiché est celui qu'on a posé, on repart du français ; sinon le site l'a changé entre-temps. */
function calculer(actuel: string, trace: Trace | undefined): Trace {
  const fr = trace && trace.pose === actuel ? trace.fr : actuel;
  return { fr, pose: (dico && traduire(fr, dico)) ?? fr };
}

function texte(n: Text): void {
  const parent = n.parentElement;
  if (!parent || !/\p{L}/u.test(n.data) || parent.closest(CONTENUS) || parent.tagName === "TEXTAREA") return;
  const t = calculer(n.data, textes.get(n));
  textes.set(n, t);
  if (t.pose !== n.data) n.data = t.pose;
}

function attribut(e: Element, nom: string): void {
  const actuel = e.getAttribute(nom);
  if (!actuel || e.closest(CONTENUS)) return;
  let traces = attributs.get(e);
  if (!traces) attributs.set(e, (traces = new Map()));
  const t = calculer(actuel, traces.get(nom));
  traces.set(nom, t);
  if (t.pose !== actuel) e.setAttribute(nom, t.pose);
}

function parcourir(racine: Node): void {
  if (racine instanceof Text) return texte(racine);
  if (!(racine instanceof Element)) return;
  const marche = document.createTreeWalker(racine, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  for (let n: Node | null = racine; n; n = marche.nextNode()) {
    if (n instanceof Text) texte(n);
    else if (n instanceof Element) for (const a of ATTRIBUTS) if (n.hasAttribute(a)) attribut(n, a);
  }
}

export function appliquer(nouveau: Dictionnaire | null): void {
  dico = nouveau;
  if (!observateur) {
    if (!dico) return; // en français, rien à observer : aucun coût
    observateur = new MutationObserver((lots) => {
      for (const m of lots) {
        if (m.type === "characterData") texte(m.target as Text);
        else if (m.type === "attributes") attribut(m.target as Element, m.attributeName!);
        else m.addedNodes.forEach(parcourir);
      }
    });
    observateur.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRIBUTS });
  }
  parcourir(document.body);
}

/** Traduit les questions de confirmation et les messages du navigateur. */
export function traduireMessages(): void {
  const t = (s: unknown) => (dico && typeof s === "string" && traduire(s, dico)) || (s as string);
  const confirmer = window.confirm.bind(window), alerter = window.alert.bind(window), demander = window.prompt.bind(window);
  window.confirm = (m?: string) => confirmer(t(m));
  window.alert = (m?: unknown) => alerter(t(m));
  window.prompt = (m?: string, v?: string) => demander(t(m), v);
}
