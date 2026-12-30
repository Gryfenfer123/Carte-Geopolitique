// Paramètres → Apparence → « Police d'écriture » : une carte par police, avec aperçu. Le choix s'applique tout de suite
// à tout le site et s'enregistre comme les autres préférences (compte, sinon navigateur).
import { POLICES, type Preferences } from "./modele";
import { POLICES_SITE } from "./polices";
import { changerPreferences, suivrePreferences } from "./stockage";

const EXEMPLE = "La diplomatie façonne l’équilibre du monde — 1648, 1945, 2026.";

function el<K extends keyof HTMLElementTagNameMap>(tag: K, classe?: string, texte?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texte !== undefined) e.textContent = texte;
  return e;
}

export function rubriquePolice(): HTMLElement {
  const bloc = el("section", "set-section pref-polices");
  bloc.append(el("h3", undefined, "Police d’écriture"), el("p", "set-help", "Elle s’applique tout de suite à tout le site et ne change que votre affichage."));
  const grille = el("div", "pref-grille");
  grille.setAttribute("role", "radiogroup");
  grille.setAttribute("aria-label", "Police d’écriture");
  const radios: HTMLInputElement[] = [];
  for (const cle of POLICES) {
    const police = POLICES_SITE[cle];
    const carte = el("label", "pref-police");
    const radio = el("input");
    radio.type = "radio";
    radio.name = "pref-police";
    radio.value = cle;
    radio.addEventListener("change", () => changerPreferences({ police: cle }));
    radios.push(radio);
    const apercu = el("span", "pref-apercu");
    // La police d'origine est écrite en toutes lettres : les variables du site suivent, elles, la police choisie.
    apercu.style.fontFamily = police.famille || '"Bricolage Grotesque Variable", system-ui, sans-serif';
    apercu.append(el("span", "pref-aa", "Aa"), el("span", "pref-nom", police.nom), el("span", "pref-phrase", EXEMPLE));
    carte.append(radio, apercu, el("small", undefined, police.genre));
    grille.appendChild(carte);
  }
  const retour = el("button", "set-btn set-btn-quiet", "Rétablir la police par défaut");
  retour.type = "button";
  retour.addEventListener("click", () => changerPreferences({ police: "site" }));
  const etat = el("p", "set-help");
  etat.setAttribute("role", "status");
  bloc.append(grille, retour, etat);

  // Les fichiers des polices ne sont demandés que lorsque la liste est réellement affichée.
  const vu = new IntersectionObserver((entrees) => {
    if (!entrees.some((e) => e.isIntersecting)) return;
    vu.disconnect();
    for (const cle of POLICES) void POLICES_SITE[cle].charger?.();
  });
  vu.observe(grille);

  suivrePreferences((p: Preferences, erreur) => {
    for (const r of radios) r.checked = r.value === p.police;
    retour.disabled = p.police === "site";
    etat.textContent = erreur ? "Le réglage n’a pas pu être enregistré dans votre compte : réessayez." : "";
  });
  return bloc;
}
