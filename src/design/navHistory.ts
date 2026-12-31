// Bouton « Retour » du navigateur : il referme la couche du dessus (fiche d'un pays, niveau du dossier, arbre, frise, panneau…)
// au lieu de quitter le site.
//
// POURQUOI cette méthode : le site n'a qu'une seule vraie page, donc « Retour » sortait du site même juste après l'ouverture d'un dossier.
// On garde l'historique du navigateur à la même hauteur que le nombre de couches ouvertes (une entrée par couche) :
//  - ouvrir une couche ajoute une entrée ;
//  - « Retour » ferme la couche du dessus en cliquant sur SON bouton de fermeture (même chemin qu'un clic de la personne : mêmes nettoyages) ;
//  - fermer une couche avec les boutons du site retire l'entrée correspondante (sinon il faudrait appuyer plusieurs fois sur « Retour »).
// Rien n'est changé dans les autres modules ni dans l'adresse du site : tout se déduit de l'état de la page (classes, affichage).
// Logique pure (pile, niveaux du dossier) : navStack.ts.

import { PANNEAUX } from "./shell";
import { actualiserPile, clesDossier, ecartHistorique, niveauxDossier, type Cle } from "./navStack";

type Marque = { atlas: true; sid: string; d: number };

type Options = {
  /** Message court affiché quand « Retour » est refusé (texte en cours de rédaction). */
  avertir?: (message: string) => void;
};

const ouvert = (id: string): boolean => document.getElementById(id)?.classList.contains("open") ?? false;
const affiche = (id: string): boolean => {
  const e = document.getElementById(id);
  return !!e && getComputedStyle(e).display !== "none";
};
const cliquer = (id: string): void => {
  document.getElementById(id)?.click();
};

/** Toutes les couches ouvertes en ce moment, dans l'ordre du site. */
function lireCouchesOuvertes(): Cle[] {
  const res: Cle[] = [];
  // Entré dans la carte depuis l'accueil : la carte est elle-même une couche, « Retour » ramène à l'accueil (src/accueil/).
  const accueil = document.getElementById("accueil");
  if (accueil?.childElementCount && (accueil.hidden || accueil.classList.contains("sort"))) res.push("carte");
  for (const p of PANNEAUX) if (ouvert(p.id)) res.push("panneau:" + p.id);
  const connexion = document.getElementById("auth-panel");
  if (connexion && !connexion.hidden) res.push("dialogue:auth-panel");
  const niveaux = niveauxDossier({
    ouvert: ouvert("dossier-view"),
    categorie: affiche("dossier-theme-view"),
    lecture: affiche("dossier-entry-read-view"),
    titre: document.getElementById("dossier-theme-heading")?.textContent ?? "",
  });
  res.push(...clesDossier(niveaux));
  if (ouvert("genealogy-view")) res.push("arbre");
  if (ouvert("timeline-view")) res.push("frise");
  if (document.getElementById("historical-toggle-btn")?.classList.contains("active")) res.push("historique");
  if (ouvert("comparaison-view")) res.push("comparaison"); // comparaison de deux cartes (par-dessus la carte historique)
  if (ouvert("fiche-etat-view")) res.push("fiche-etat"); // fiche d'un État historique (par-dessus la carte historique et la comparaison)
  if (ouvert("fiche-element-view")) res.push("fiche-element"); // fiche d'un élément de la carte (port, détroit…)
  if (ouvert("devises-view")) res.push("devises"); // comparaison de monnaies, par-dessus la carte du pays
  if (ouvert("plan-ville")) res.push("plan"); // plan détaillé d'une ville, par-dessus la carte
  if (ouvert("astro-view")) res.push("astro"); // système solaire, par-dessus le dossier Astronomie
  if (document.getElementById("astro-fiche")) res.push("astro-fiche");
  return res;
}

/** Ferme UNE couche en cliquant sur son bouton de fermeture. */
function fermer(cle: Cle): void {
  const [genre, id] = cle.split(":");
  if (cle === "carte") {
    document.getElementById("accueil")?.dispatchEvent(new Event("accueil:ouvrir"));
  } else if (genre === "panneau") {
    const p = document.getElementById(id);
    const croix = p?.querySelector<HTMLElement>(".close-x, #fiche-close");
    if (croix) croix.click();
    else p?.classList.remove("open");
  } else if (genre === "dialogue") {
    cliquer("auth-close");
  } else if (genre === "dossier") {
    // Le niveau du dessus du dossier : le texte d'une entrée → sa catégorie ; une catégorie → le niveau d'au-dessus ou le sommaire ; le sommaire → la carte.
    if (affiche("dossier-entry-read-view")) cliquer("dossier-read-back");
    else if (affiche("dossier-theme-view")) cliquer("dossier-summary-back");
    else cliquer("dossier-back");
  } else if (cle === "arbre") {
    cliquer("genealogy-back");
  } else if (cle === "plan") {
    cliquer("plan-retour");
  } else if (cle === "frise") {
    cliquer("timeline-back");
  } else if (cle === "historique") {
    cliquer("historical-toggle-btn");
  } else if (cle === "comparaison") {
    cliquer("comparaison-close");
  } else if (cle === "fiche-etat") {
    cliquer("fiche-etat-close");
  } else if (cle === "fiche-element") {
    cliquer("fiche-element-close");
  } else if (cle === "devises") {
    cliquer("devises-close");
  } else if (cle === "astro") {
    cliquer("astro-close");
  } else if (cle === "astro-fiche") {
    cliquer("astro-fiche-close");
  }
}

/** Vrai si fermer cette couche ferait perdre un texte en cours de rédaction. */
const risquePerte = (cle: Cle): boolean => cle.startsWith("dossier:") && !!document.querySelector("#dossier-inner.dossier-inner-text-editing");

export function initNavHistory(options: Options = {}): void {
  if (typeof history === "undefined" || typeof history.pushState !== "function") return;
  // Identifie CE chargement de la page : les entrées laissées par un chargement précédent (rechargement) ne nous concernent plus.
  const sid = Math.random().toString(36).slice(2) + Date.now().toString(36);
  const marque = (d: number): Marque => ({ atlas: true, sid, d });
  const lireMarque = (s: unknown): Marque | null => {
    const m = s as Partial<Marque> | null;
    return m && m.atlas === true && m.sid === sid && typeof m.d === "number" ? (m as Marque) : null;
  };

  let pile: Cle[] = [];
  /** Hauteur de l'entrée d'historique où l'on se trouve (0 = la carte seule). */
  let hauteur = 0;
  /** Déplacements d'historique que NOUS avons demandés (history.go) et dont l'événement « popstate » est à ignorer. */
  let attendus = 0;
  let enRetard = false;
  let veille: number | undefined;
  let planifie = false;

  try {
    const avant = typeof history.state === "object" && history.state ? history.state : {};
    history.replaceState({ ...avant, ...marque(0) }, "");
  } catch {
    return; // historique indisponible (page sandboxée…) : on ne change rien au comportement du navigateur
  }

  const demanderDeplacement = (ecart: number): void => {
    attendus++;
    // Garde-fou : si le navigateur ne répond pas (début d'historique…), on ne reste pas bloqué.
    window.clearTimeout(veille);
    veille = window.setTimeout(() => {
      attendus = 0;
      const m = lireMarque(history.state);
      if (m) hauteur = m.d;
      planifier();
    }, 1500);
    history.go(ecart);
  };

  const synchroniser = (): void => {
    planifie = false;
    if (attendus > 0) {
      enRetard = true; // un déplacement d'historique est en cours : on reprendra à son arrivée
      return;
    }
    pile = actualiserPile(pile, lireCouchesOuvertes());
    const ecart = ecartHistorique(hauteur, pile.length);
    if (ecart > 0) {
      for (let i = 1; i <= ecart; i++) history.pushState(marque(hauteur + i), "");
      hauteur = pile.length;
    } else if (ecart < 0) {
      hauteur = pile.length;
      demanderDeplacement(ecart);
    }
  };

  // On attend la fin de l'action en cours (un clic peut fermer un panneau et en ouvrir un autre d'un coup) avant de regarder la page.
  function planifier(): void {
    if (planifie) return;
    planifie = true;
    window.setTimeout(synchroniser, 0);
  }

  /** « Retour » : ferme les couches du dessus, une à une, jusqu'à la hauteur de l'entrée atteinte. */
  const refermerJusqua = (cible: number): void => {
    for (let tour = 0; tour < 16; tour++) {
      pile = actualiserPile(pile, lireCouchesOuvertes());
      if (pile.length <= cible) return;
      const haut = pile[pile.length - 1];
      if (risquePerte(haut)) {
        options.avertir?.("Un texte est en cours de rédaction : enregistrez-le ou fermez-le avant de revenir en arrière.");
        return;
      }
      fermer(haut);
      const apres = actualiserPile(pile, lireCouchesOuvertes());
      if (apres.length >= pile.length) return; // la couche ne s'est pas fermée : on ne boucle pas
    }
  };

  window.addEventListener("popstate", (e) => {
    const m = lireMarque(e.state);
    if (attendus > 0) {
      attendus--;
      if (m) hauteur = m.d;
      if (attendus === 0) {
        window.clearTimeout(veille);
        if (enRetard) {
          enRetard = false;
          planifier();
        }
      }
      return;
    }
    if (!m) return; // entrée d'un autre chargement de la page ou d'un autre site : le navigateur fait son travail
    if (m.d === hauteur) return;
    if (m.d > hauteur) {
      // « Avancer » vers une couche que l'on avait fermée : on ne la rouvre pas, on revient là où l'on était.
      demanderDeplacement(hauteur - m.d);
      return;
    }
    hauteur = m.d;
    refermerJusqua(m.d);
    planifier(); // si une couche a refusé de se fermer, l'historique se remet à sa hauteur
  });

  // --- surveillance : seulement les éléments qui disent ce qui est ouvert (jamais toute la page : la carte bouge sans cesse) ---
  const CLASSE: MutationObserverInit = { attributes: true, attributeFilter: ["class"] };
  const STYLE: MutationObserverInit = { attributes: true, attributeFilter: ["style"] };
  const CACHE: MutationObserverInit = { attributes: true, attributeFilter: ["hidden"] };
  const TEXTE: MutationObserverInit = { childList: true, characterData: true, subtree: true };
  const cibles: [string, MutationObserverInit][] = [
    ...PANNEAUX.map((p): [string, MutationObserverInit] => [p.id, CLASSE]),
    ["dossier-view", CLASSE],
    ["dossier-theme-view", STYLE],
    ["dossier-entry-read-view", STYLE],
    ["dossier-theme-heading", TEXTE],
    ["genealogy-view", CLASSE],
    ["timeline-view", CLASSE],
    ["historical-toggle-btn", CLASSE],
    ["comparaison-view", CLASSE],
    ["fiche-etat-view", CLASSE],
    ["devises-view", CLASSE],
    ["auth-panel", CACHE],
    ["accueil", { attributes: true, attributeFilter: ["class", "hidden"] }],
  ];
  const obs = new MutationObserver(planifier);
  const suivis = new Set<Element>();
  const suivre = (): void => {
    for (const [id, opts] of cibles) {
      const e = document.getElementById(id);
      if (e && !suivis.has(e)) {
        suivis.add(e);
        obs.observe(e, opts);
      }
    }
  };
  suivre();
  // Certains éléments (fiche, dossier, arbre, frise) sont créés après nous : on les prend quand ils arrivent dans le <body>.
  new MutationObserver(() => {
    suivre();
    planifier();
  }).observe(document.body, { childList: true });
  planifier();
}
