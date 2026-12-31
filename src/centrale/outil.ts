// Outil « Fonctionnement d'une centrale nucléaire » (Encyclopédie › Sciences › Chimie) : schéma plein écran animé, fiches au centre
// (une seule à la fois), modifiables par les modérateurs. Même mécanique que le cycle de l'eau (biologie/outil.ts), module séparé.
// Textes d'origine et sources : public/data/chimie/centrale-nucleaire.json. Versions modifiées : table carte_fiches (catégorie « chimie-centrale »).
import "../biologie/biologie.css";
import "./centrale.css";
import { chargerFiche, enregistrerFiche, retablirFiche } from "../ficheEditionStore";
import { editeurFiche } from "../ficheEditionUi";
import type { SectionEd } from "../ficheEditionModel";
import { confirmerSuppression } from "../confirmerSuppression";
import { creerPleinEcran } from "../outilPleinEcran";
import { CIRCUITS, EQUIPEMENTS, SCENE_CENTRALE } from "./scene";

type Contenu = { sources: { titre: string; url: string }[]; fiches: Record<string, { titre: string; sections: SectionEd[] }> };
const CATEGORIE = "chimie-centrale";
const NOM = "Fonctionnement d'une centrale nucléaire";

function el<K extends keyof HTMLElementTagNameMap>(balise: K, classe: string, texte = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(balise);
  e.className = classe;
  if (texte) e.textContent = texte;
  return e;
}
function bouton(texte: string, classe: string, clic: () => void): HTMLButtonElement {
  const b = el("button", classe, texte);
  b.type = "button";
  b.addEventListener("click", clic);
  return b;
}

/** Zoom d'une fiche : une copie du morceau de schéma concerné (copie du dessin constant, sans interaction). */
function zoom(scene: HTMLElement, cle: string): SVGSVGElement | null {
  const svg = scene.querySelector("svg");
  const zone = scene.querySelector<SVGGraphicsElement>(`[data-fiche="${cle}"]`);
  if (!svg || !zone) return null;
  const b = zone.getBBox();
  if (!b.width || !b.height) return null;
  const m = 22;
  const copie = svg.cloneNode(false) as SVGSVGElement;
  copie.removeAttribute("aria-label");
  copie.setAttribute("viewBox", `${b.x - m} ${b.y - m} ${b.width + 2 * m} ${b.height + 2 * m}`);
  copie.setAttribute("aria-hidden", "true");
  copie.setAttribute("class", "cen-zoom");
  const fond = document.createElementNS("http://www.w3.org/2000/svg", "rect");
  for (const [k, v] of Object.entries({ x: b.x - m, y: b.y - m, width: b.width + 2 * m, height: b.height + 2 * m, fill: "#e6f0f7" })) fond.setAttribute(k, String(v));
  const dessin = zone.cloneNode(true) as SVGGraphicsElement;
  for (const e of [dessin, ...dessin.querySelectorAll("[data-fiche]")]) for (const a of ["data-fiche", "tabindex", "role", "aria-label"]) e.removeAttribute(a);
  for (const e of [dessin, ...dessin.querySelectorAll(".bio-choisi")]) e.classList.remove("bio-choisi");
  copie.append(fond, dessin);
  return copie;
}

/** Ouvre le schéma ; renvoie la fonction qui le ferme (appelée si l'on quitte la rubrique Chimie). */
export async function ouvrirCentrale(): Promise<(() => void) | undefined> {
  if (document.getElementById("cen-outil")) return;
  const reponse = await fetch(`${import.meta.env.BASE_URL}data/chimie/centrale-nucleaire.json`);
  if (!reponse.ok) throw new Error(`Contenu introuvable : ${NOM}.`);
  const contenu = (await reponse.json()) as Contenu;
  if (document.getElementById("cen-outil")) return; // un second clic pendant le chargement

  const { outil, barre, fermer } = creerPleinEcran("cen-outil", NOM, "← Chimie", () => void quitter());
  const voile = el("div", "bio-voile");
  voile.hidden = true;
  let tour = 0;
  let nonEnregistre = false;
  let origine: HTMLElement | null = null;

  const peutQuitter = async (): Promise<boolean> =>
    !nonEnregistre || (await confirmerSuppression({ titre: "Abandonner vos modifications ?", details: "Le texte saisi n'est pas enregistré." }));
  const fermerFiche = async (): Promise<boolean> => {
    if (!(await peutQuitter())) return false;
    nonEnregistre = false;
    tour++;
    voile.hidden = true;
    voile.replaceChildren();
    origine?.focus({ preventScroll: true });
    return true;
  };

  const scene = el("div", "bio-scene");
  scene.innerHTML = SCENE_CENTRALE; // dessin constant du code, jamais une saisie

  const montrer = async (cle: string, edition = false): Promise<void> => {
    const base = contenu.fiches[cle];
    if (!base) return;
    const mon = ++tour;
    nonEnregistre = false;
    const fenetre = el("div", "bio-fenetre");
    fenetre.setAttribute("role", "dialog");
    fenetre.setAttribute("aria-label", base.titre);
    const tete = el("div", "bio-tete");
    tete.append(el("h2", "bio-titre", base.titre), bouton("Fermer", "btn-small bio-fermer", () => void fermerFiche()));
    const corps = el("div", "bio-corps", "Chargement…");
    fenetre.append(tete, corps);
    voile.replaceChildren(fenetre);
    voile.hidden = false;

    let perso: SectionEd[] | null = null;
    let echec = false;
    try {
      perso = await chargerFiche(CATEGORIE, cle);
    } catch {
      echec = true;
    }
    if (mon !== tour) return;
    corps.replaceChildren();

    if (edition && !echec) {
      corps.append(
        editeurFiche({
          sections: perso ?? base.sections,
          modifiee: !!perso,
          surChangement: (v) => (nonEnregistre = v),
          enregistrer: async (s) => void (await enregistrerFiche(CATEGORIE, cle, s), await montrer(cle)),
          retablir: async () => void (await retablirFiche(CATEGORIE, cle), await montrer(cle)),
          annuler: () => void montrer(cle),
        }),
      );
    } else {
      if (echec) corps.append(el("p", "bio-alerte", "La version modifiée n'a pas pu être chargée (connexion ?). Texte d'origine affiché."));
      const image = zoom(scene, cle);
      if (image) corps.append(image);
      for (const s of perso ?? base.sections) {
        const bloc = el("section", "bio-rubrique");
        bloc.append(el("h3", "", s.titre));
        for (const lg of s.lignes) bloc.append(el("h4", "", lg.l), el("p", "", lg.t));
        corps.append(bloc);
      }
      if (!echec) corps.append(bouton("Modifier", "btn-small edit-control", () => void montrer(cle, true)));
    }
    (tete.lastElementChild as HTMLElement).focus({ preventScroll: true });
  };

  // --- Commandes : pause / reprise, recommencer, l'essentiel ---
  const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pause = bouton("", "btn-small po-action", () => basculer(!outil.classList.contains("bio-pause")));
  const basculer = (arret: boolean): void => {
    outil.classList.toggle("bio-pause", arret);
    pause.textContent = arret ? "Reprendre l'animation" : "Mettre en pause";
  };
  basculer(reduit);
  const recommencer = bouton("Recommencer", "btn-small po-action", () => {
    outil.classList.add("cen-relance");
    void outil.offsetWidth; // force le navigateur à relire les animations : elles repartent de zéro
    outil.classList.remove("cen-relance");
    basculer(false);
  });
  const quitter = async (): Promise<void> => {
    if (!(await fermerFiche())) return;
    document.removeEventListener("keydown", clavier);
    fermer();
  };
  const actions = el("div", "po-actions");
  actions.append(pause, recommencer, bouton("L'essentiel sur la centrale", "btn-primary po-action", () => void montrer("essentiel")));
  barre.append(actions);

  // --- Légende : les trois circuits (cliquables) puis les équipements ---
  const choisir = (cle: string): void => {
    for (const z of scene.querySelectorAll<SVGElement>("[data-fiche]")) z.classList.toggle("bio-choisi", z.dataset.fiche === cle);
    for (const b of outil.querySelectorAll<HTMLElement>("[data-entree]")) b.setAttribute("aria-pressed", String(b.dataset.entree === cle));
  };
  const ouvrir = (cle: string, source: HTMLElement): void => {
    choisir(cle);
    origine = source;
    void montrer(cle);
  };
  const entree = (cle: string, nom: string, couleur?: string): HTMLButtonElement => {
    const b = bouton("", "", () => {});
    b.dataset.entree = cle;
    b.setAttribute("aria-pressed", "false");
    if (couleur) {
      const trait = el("span", "cen-trait");
      trait.style.borderTopColor = couleur;
      b.append(trait);
    }
    b.append(el("span", "", nom));
    b.addEventListener("click", () => ouvrir(cle, b));
    return b;
  };
  const legende = el("section", "bio-legende");
  const circuits = el("ul", "cen-circuits");
  for (const c of CIRCUITS) {
    const li = el("li", "");
    li.append(entree(c.cle, c.nom, c.couleur));
    circuits.append(li);
  }
  const grille = el("div", "");
  for (const e of EQUIPEMENTS) grille.append(entree(e.cle, e.nom));
  legende.append(
    el("h2", "", "Légende"),
    el("h3", "", "Les trois circuits"),
    circuits,
    el("p", "cen-note", "Les trois circuits ne se mélangent jamais : la chaleur passe à travers les parois des tubes (générateur de vapeur, condenseur), jamais d'une eau à l'autre."),
    el("h3", "", "Équipements"),
    grille,
  );
  const aide = el("p", "bio-aide", "Cliquez sur un équipement du schéma ou de la légende pour ouvrir sa fiche.");

  const activer = (cible: EventTarget | null): boolean => {
    const zone = (cible as Element | null)?.closest<SVGElement>("[data-fiche]");
    if (!zone) return false;
    ouvrir(zone.dataset.fiche!, zone as unknown as HTMLElement);
    return true;
  };
  scene.addEventListener("click", (e) => void activer(e.target));
  scene.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && activer(e.target)) e.preventDefault();
  });
  voile.addEventListener("click", (e) => {
    if (e.target === voile) void fermerFiche();
  });
  function clavier(e: KeyboardEvent): void {
    if (e.key !== "Escape" || e.defaultPrevented) return;
    void (voile.hidden ? quitter() : fermerFiche());
  }
  document.addEventListener("keydown", clavier);

  outil.append(scene, aide, legende, voile);
  document.body.append(outil);
  return () => void quitter();
}
