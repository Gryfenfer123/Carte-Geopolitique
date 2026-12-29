// Contenu de la rubrique « Accessibilité » des Paramètres. Chaque changement s'applique et s'enregistre tout de suite.
import { DEFAUTS_ACCESSIBILITE, DALTONISMES, POLICES, TAILLES, type Preferences } from "./modele";
import { changerPreferences, suivrePreferences } from "./stockage";
import { animationsActives } from "./appliquer";

const NOMS = {
  daltonisme: { aucun: "Aucun", protan: "Protanopie / protanomalie (rouge)", deutan: "Deutéranopie / deutéranomalie (vert)", tritan: "Tritanopie / tritanomalie (bleu)", general: "Mode adapté général" },
  taille: { petite: "Petite", normale: "Normale", grande: "Grande" },
  police: { site: "Police du site", inter: "Inter", arial: "Arial", roboto: "Roboto", "open-sans": "Open Sans", lato: "Lato", "source-sans": "Source Sans 3" },
};

function el<K extends keyof HTMLElementTagNameMap>(tag: K, classe?: string, texte?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texte !== undefined) e.textContent = texte;
  return e;
}

export function rubriqueAccessibilite(): HTMLElement {
  const bloc = el("div", "set-section");
  bloc.append(el("h3", undefined, "Accessibilité"), el("p", "set-help", "Ces réglages ne changent que votre affichage. Ils vous suivent sur vos appareils si vous êtes connecté."));
  const majs: ((p: Preferences) => void)[] = [];

  const liste = <C extends "daltonisme" | "taille" | "police">(cle: C, titre: string, aide: string, valeurs: readonly Preferences[C][]) => {
    const champ = el("label", "pref-champ");
    const s = el("select");
    for (const v of valeurs) s.add(new Option((NOMS[cle] as Record<string, string>)[v], v));
    s.addEventListener("change", () => changerPreferences({ [cle]: s.value } as Partial<Preferences>));
    champ.append(el("strong", undefined, titre), el("span", "set-help", aide), s);
    bloc.appendChild(champ);
    majs.push((p) => (s.value = p[cle]));
  };
  const case_ = (titre: string, aide: string, lire: (p: Preferences) => boolean, ecrire: (v: boolean) => Partial<Preferences>) => {
    const champ = el("div", "pref-champ");
    const l = el("label", "pref-ligne");
    const c = el("input");
    c.type = "checkbox";
    c.addEventListener("change", () => changerPreferences(ecrire(c.checked)));
    l.append(c, el("span", undefined, titre));
    champ.append(l, el("span", "set-help", aide));
    bloc.appendChild(champ);
    majs.push((p) => (c.checked = lire(p)));
  };

  liste("daltonisme", "Mode daltonien", "Ajuste les couleurs de tout le site : cartes, légendes, graphiques, frises, hémicycles.", DALTONISMES);
  liste("taille", "Taille du texte", "Menus, fiches, fenêtres, tableaux et panneaux.", TAILLES);
  liste("police", "Police d’écriture", "Police de l’interface.", POLICES);
  case_("Animations", "Transitions, ouvertures de volets et déplacements animés.", animationsActives, (v) => ({ animations: v }));
  case_("Contraste renforcé", "Textes plus marqués, contours et sélections plus visibles.", (p) => p.contraste, (v) => ({ contraste: v }));
  case_("Navigation au clavier", "Tab et Maj+Tab pour avancer et reculer, Entrée ou Espace pour activer, Échap pour fermer.", (p) => p.clavier, (v) => ({ clavier: v }));

  const etat = el("p", "set-help");
  etat.setAttribute("role", "status");
  const reset = el("button", "btn-small", "Réinitialiser l’accessibilité");
  reset.type = "button";
  reset.addEventListener("click", () => changerPreferences(DEFAUTS_ACCESSIBILITE));
  bloc.append(reset, etat);
  suivrePreferences((p, erreur) => {
    majs.forEach((f) => f(p));
    etat.textContent = erreur ? "Le réglage n’a pas pu être enregistré dans votre compte : réessayez." : "";
  });
  return bloc;
}
