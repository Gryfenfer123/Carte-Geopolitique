// Outils « cycle de l'eau » et « cycle du carbone » (indépendants, même mécanique) : schéma plein écran, fiches au centre (une seule à la fois), modifiables par les modérateurs.
// Textes d'origine : public/data/biologie/cycle-*.json (sources dans le même fichier). Versions modifiées : table carte_fiches.
import "./biologie.css";
import { chargerFiche, enregistrerFiche, retablirFiche } from "../ficheEditionStore";
import { editeurFiche } from "../ficheEditionUi";
import type { SectionEd } from "../ficheEditionModel";
import { confirmerSuppression } from "../confirmerSuppression";
import { SCENE_EAU } from "./scene";
import { CATEGORIES_CARBONE, RESERVOIRS_CARBONE, SCENE_CARBONE } from "./sceneCarbone";
import { brancherFiltres } from "./filtres";
import { legendeEau } from "./legende";
import { creerPleinEcran } from "../outilPleinEcran";

export type Contenu = { sources: { titre: string; url: string }[]; fiches: Record<string, { titre: string; sections: SectionEd[] }> };
const OUTILS = {
  eau: { nom: "Le cycle de l'eau", fichier: "cycle-eau", categorie: "biologie-eau", scene: SCENE_EAU, plus: "L'essentiel sur l'eau" },
  carbone: { nom: "Le cycle du carbone", fichier: "cycle-carbone", categorie: "biologie-carbone", scene: SCENE_CARBONE, plus: "Approfondir" },
};
export type CleOutil = keyof typeof OUTILS;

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

export async function ouvrirSchema(cleOutil: CleOutil): Promise<void> {
  if (document.getElementById("bio-outil")) return;
  const reglage = OUTILS[cleOutil];
  const CATEGORIE = reglage.categorie;
  const reponse = await fetch(`${import.meta.env.BASE_URL}data/biologie/${reglage.fichier}.json`);
  if (!reponse.ok) throw new Error(`Contenu introuvable : ${reglage.nom}.`);
  const contenu = (await reponse.json()) as Contenu;

  if (document.getElementById("bio-outil")) return; // un second clic pendant le chargement
  const { outil, barre, fermer } = creerPleinEcran("bio-outil", reglage.nom, "← Biologie", () => void quitter());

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
    // Depuis la légende (sous le dessin), on remonte jusqu'à la partie mise en évidence.
    if (origine?.dataset.entree) outil.querySelector(".bio-choisi .bio-etiquette")?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    return true;
  };

  const montrer = async (cle: string, edition = false): Promise<void> => {
    const base = contenu.fiches[cle];
    if (!base) return;
    const mon = ++tour;
    nonEnregistre = false;
    const fenetre = el("div", "bio-fenetre");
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

  const scene = el("div", "bio-scene");
  scene.innerHTML = reglage.scene; // dessin constant du code, jamais une saisie
  const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pause = bouton("", "btn-small", () => basculer(!outil.classList.contains("bio-pause")));
  const basculer = (arret: boolean): void => {
    outil.classList.toggle("bio-pause", arret);
    pause.textContent = arret ? "Relancer les animations" : "Mettre en pause";
  };
  basculer(reduit);
  const quitter = async (): Promise<void> => {
    if (!(await fermerFiche())) return;
    document.removeEventListener("keydown", clavier);
    fermer();
  };
  pause.classList.add("po-action");
  const actions = el("div", "po-actions"); // les deux boutons passent ensemble à la ligne, jamais l'un sans l'autre
  actions.append(pause, bouton(reglage.plus, "btn-primary po-action", () => void montrer("reperes")));
  barre.append(actions);
  const aide = el("p", "bio-aide", "Cliquez sur un élément du schéma ou de la liste ci-dessous.");
  // L'élément choisi reste mis en évidence sur le dessin et dans la légende.
  const choisir = (cle: string): void => {
    for (const z of scene.querySelectorAll<SVGElement>("[data-fiche]")) z.classList.toggle("bio-choisi", z.dataset.fiche === cle);
    for (const b of outil.querySelectorAll<HTMLElement>("[data-entree]")) b.setAttribute("aria-pressed", String(b.dataset.entree === cle));
  };
  let liste: HTMLElement;
  if (cleOutil === "eau")
    liste = legendeEau(contenu.fiches, (cle, b) => {
      choisir(cle);
      origine = b;
      void montrer(cle);
    });
  else {
    liste = el("div", "bio-liste");
    for (const [cle, f] of Object.entries(contenu.fiches)) if (cle !== "reperes") liste.append(bouton(f.titre, "btn-small", () => void montrer(cle)));
  }

  const activer = (cible: EventTarget | null): boolean => {
    const zone = (cible as Element | null)?.closest<SVGElement>("[data-fiche]");
    if (!zone) return false;
    origine = zone as unknown as HTMLElement;
    if (cleOutil === "eau") choisir(zone.dataset.fiche!);
    void montrer(zone.dataset.fiche!);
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

  outil.append(scene, aide, liste, voile);
  if (cleOutil === "carbone") scene.before(brancherFiltres(scene, CATEGORIES_CARBONE, RESERVOIRS_CARBONE));
  document.body.append(outil);
}
