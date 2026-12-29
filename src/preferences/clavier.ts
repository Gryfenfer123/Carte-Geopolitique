// Option « Navigation au clavier » : rend atteignables par Tab les éléments cliquables qui ne sont pas des boutons,
// les active par Entrée/Espace, ferme le volet ouvert avec Échap et replace le curseur clavier à la fermeture.
const DEJA = "a[href],button,input,select,textarea,summary,[tabindex],label,[contenteditable='true']";
const AJOUT = "data-clavier-ajoute";

let actif = false;
let observateur: MutationObserver | null = null;
let attente = 0;
const aExaminer = new Set<Element>();
const retour = new WeakMap<Element, HTMLElement>();

function examiner(racine: Element): void {
  for (const e of [racine, ...racine.querySelectorAll("*")]) {
    // Les tracés de la carte sont exclus : des centaines d'arrêts Tab ; la recherche sert à ouvrir un pays.
    if (!(e instanceof HTMLElement) && !(e instanceof SVGGElement)) continue;
    if (e.matches(DEJA) || e.closest("button,a[href],label,.leaflet-overlay-pane")) continue;
    const style = getComputedStyle(e);
    if (style.cursor !== "pointer" || (e.parentElement && getComputedStyle(e.parentElement).cursor === "pointer")) continue;
    e.setAttribute("tabindex", "0");
    e.setAttribute(AJOUT, "");
    if (!e.hasAttribute("role")) e.setAttribute("role", "button");
  }
}

function programmer(e: Element): void {
  aExaminer.add(e);
  if (attente) return;
  attente = window.setTimeout(() => {
    attente = 0;
    const lot = [...aExaminer];
    aExaminer.clear();
    for (const x of lot) if (x.isConnected) examiner(x);
  }, 250);
}

function touche(e: KeyboardEvent): void {
  if (e.defaultPrevented) return;
  const cible = e.target as HTMLElement;
  if ((e.key === "Enter" || e.key === " ") && cible.hasAttribute?.(AJOUT)) {
    e.preventDefault();
    cible.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  } else if (e.key === "Escape" && !document.querySelector("dialog[open]")) {
    const ouverts = [...document.querySelectorAll<HTMLElement>(".panel.open:not(#settings-panel), .side-panel.open:not(#settings-panel)")];
    ouverts.at(-1)?.querySelector<HTMLElement>(".close-x, .close-btn, [aria-label^='Fermer']")?.click();
  }
}

/** Volet qui s'ouvre : le clavier y entre ; qui se ferme : il revient d'où il venait. */
function suivreVolet(volet: HTMLElement, ouvert: boolean): void {
  if (ouvert && !volet.contains(document.activeElement)) {
    if (document.activeElement instanceof HTMLElement) retour.set(volet, document.activeElement);
    window.setTimeout(() => {
      if (!volet.contains(document.activeElement)) volet.querySelector<HTMLElement>("button, a[href], input, select")?.focus();
    }, 50);
  } else if (!ouvert && retour.has(volet)) {
    const avant = retour.get(volet)!;
    retour.delete(volet);
    if (avant.isConnected && (volet.contains(document.activeElement) || document.activeElement === document.body)) avant.focus();
  }
}

export function activerClavier(oui: boolean): void {
  if (oui === actif) return;
  actif = oui;
  if (!oui) {
    observateur?.disconnect();
    document.removeEventListener("keydown", touche);
    document.querySelectorAll(`[${AJOUT}]`).forEach((e) => {
      e.removeAttribute("tabindex");
      e.removeAttribute("role");
      e.removeAttribute(AJOUT);
    });
    return;
  }
  observateur = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.type === "childList") m.addedNodes.forEach((n) => n instanceof Element && programmer(n));
      else if (m.target instanceof HTMLElement && m.target.matches(".panel, .side-panel")) {
        const ouvert = m.target.classList.contains("open");
        if (ouvert !== (m.oldValue ?? "").split(" ").includes("open")) suivreVolet(m.target, ouvert);
      }
    }
  });
  observateur.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"], attributeOldValue: true });
  document.addEventListener("keydown", touche);
  programmer(document.body);
}
