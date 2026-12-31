// Mécanique commune des outils scientifiques (cycles, Terre, atmosphère, centrale, arbre du vivant) :
// schéma plein écran, une seule fiche à la fois au centre, titre / image / légende / textes modifiables par les modérateurs.
// Le dessin est une constante du code (protégé contre les modifications) ; les textes d'origine sont dans public/data/.
import "./biologie/biologie.css";
import { chargerFiches, enregistrerFiche, retablirFiche } from "./ficheEditionStore";
import { editeurFiche } from "./ficheEditionUi";
import type { SectionEd } from "./ficheEditionModel";
import { separerEntete, joindreEntete, imageSure } from "./outilScientifiqueModel";
import type { Entete } from "./outilScientifiqueModel";
import { envoyerImageFiche } from "./outilScientifiqueImage";
import { confirmerSuppression } from "./confirmerSuppression";
import { creerPleinEcran } from "./outilPleinEcran";

export type Fiche = { titre: string; sections: SectionEd[]; image?: string; legende?: string };
export type Contenu = { sources: { titre: string; url: string }[]; fiches: Record<string, Fiche> };

export type Contexte = {
  outil: HTMLElement;
  scene: HTMLElement;
  /** Fiches telles qu'affichées (versions modifiées comprises). */
  fiches: Record<string, Fiche>;
  /** Met l'élément en évidence et ouvre sa fiche. */
  ouvrir: (cle: string, origine?: HTMLElement | null) => void;
  /** Appelé après chaque enregistrement ou retour à l'origine (pour redessiner ce qui reprend les titres). */
  apresModification: (suite: () => void) => void;
  /** Remet la mise en évidence de l'élément choisi (après un changement de dessin). */
  marquer: () => void;
  /** Ajoute un bouton dans la barre du haut. */
  action: (texte: string, classe: string, clic: () => void) => HTMLButtonElement;
};

export type Reglage = {
  nom: string;
  retour: string;
  /** Chemin sous public/data/, sans extension. */
  donnees: string;
  categorie: string;
  scene: string;
  /** Bouton qui ouvre la fiche « reperes ». */
  plus?: string;
  aide?: string;
  /** Liste sous le schéma ; par défaut, un bouton par fiche. */
  legende?: (fiches: Record<string, Fiche>, choisir: (cle: string, bouton: HTMLButtonElement) => void) => HTMLElement;
  /** Pas de dessin animé : pas de bouton de pause. */
  sansAnimation?: boolean;
  apres?: (contexte: Contexte) => void;
  /** À chaque ouverture d'une fiche en lecture : ce qui entoure son texte (illustration, liens). `fin` : la fiche est quittée. */
  autour?: (cle: string, contexte: Contexte) => { avant?: Node[]; apres?: Node[]; fin?: () => void };
};

export function el<K extends keyof HTMLElementTagNameMap>(balise: K, classe: string, texte = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(balise);
  e.className = classe;
  if (texte) e.textContent = texte;
  return e;
}
export function bouton(texte: string, classe: string, clic: () => void): HTMLButtonElement {
  const b = el("button", classe, texte);
  b.type = "button";
  b.addEventListener("click", clic);
  return b;
}

const listeSimple: NonNullable<Reglage["legende"]> = (fiches, choisir) => {
  const liste = el("div", "bio-liste");
  for (const [cle, f] of Object.entries(fiches)) {
    if (cle === "reperes") continue;
    const b = bouton(f.titre, "btn-small", () => choisir(cle, b));
    b.dataset.entree = cle;
    b.setAttribute("aria-pressed", "false");
    liste.append(b);
  }
  return liste;
};

/** Liste rangée par groupes sous le schéma ; une fiche non rangée va dans « Autres » (aucune ne disparaît). */
export function legendeGroupee(
  titre: string,
  groupes: [string, string[]][],
  fiches: Record<string, Fiche>,
  choisir: (cle: string, bouton: HTMLButtonElement) => void,
): HTMLElement {
  const bloc = el("section", "bio-legende");
  bloc.append(el("h2", "", titre));
  const rangees = new Set(groupes.flatMap(([, cles]) => cles));
  const autres = Object.keys(fiches).filter((c) => c !== "reperes" && !rangees.has(c));
  for (const [nom, cles] of autres.length ? [...groupes, ["Autres", autres] as [string, string[]]] : groupes) {
    const liste = el("div", "");
    for (const cle of cles) {
      if (!fiches[cle]) continue;
      const b = bouton(fiches[cle].titre, "", () => choisir(cle, b));
      b.dataset.entree = cle;
      b.setAttribute("aria-pressed", "false");
      liste.append(b);
    }
    bloc.append(el("h3", "", nom), liste);
  }
  return bloc;
}

export async function ouvrirOutil(reglage: Reglage): Promise<void> {
  if (document.getElementById("bio-outil")) return;
  const reponse = await fetch(`${import.meta.env.BASE_URL}data/${reglage.donnees}.json`);
  if (!reponse.ok) throw new Error(`Contenu introuvable : ${reglage.nom}.`);
  const contenu = (await reponse.json()) as Contenu;
  let modifs = new Map<string, SectionEd[]>();
  let echec = false;
  try {
    modifs = await chargerFiches(reglage.categorie);
  } catch {
    echec = true;
  }
  if (document.getElementById("bio-outil")) return; // un second clic pendant le chargement

  const fiches: Record<string, Fiche> = {};
  const composer = (cle: string): void => {
    const base = contenu.fiches[cle];
    const perso = modifs.get(cle);
    if (!perso) {
      fiches[cle] = base;
      return;
    }
    const { entete, sections } = separerEntete(perso);
    fiches[cle] = { titre: entete.titre ?? base.titre, image: entete.image ?? base.image, legende: entete.legende ?? base.legende, sections };
  };
  for (const cle of Object.keys(contenu.fiches)) composer(cle);

  const { outil, barre, fermer } = creerPleinEcran("bio-outil", reglage.nom, reglage.retour, () => void quitter());
  const voile = el("div", "bio-voile");
  voile.hidden = true;
  let tour = 0;
  let nonEnregistre = false;
  let origine: HTMLElement | null = null;
  let choisie = "";
  let quitterFiche: (() => void) | undefined;
  const finir = (): void => {
    quitterFiche?.();
    quitterFiche = undefined;
  };

  const peutQuitter = async (): Promise<boolean> =>
    !nonEnregistre || (await confirmerSuppression({ titre: "Abandonner vos modifications ?", details: "Le texte saisi n'est pas enregistré." }));

  const fermerFiche = async (): Promise<boolean> => {
    if (!(await peutQuitter())) return false;
    nonEnregistre = false;
    tour++;
    finir();
    voile.hidden = true;
    voile.replaceChildren();
    origine?.focus({ preventScroll: true });
    // Depuis la légende (sous le dessin), on remonte jusqu'à la partie mise en évidence.
    if (origine?.dataset.entree) outil.querySelector(".bio-choisi .bio-etiquette")?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    return true;
  };

  const marquer = (): void => {
    for (const z of outil.querySelectorAll<SVGElement>("[data-fiche]")) z.classList.toggle("bio-choisi", z.getAttribute("data-fiche") === choisie);
    for (const b of outil.querySelectorAll<HTMLElement>("[data-entree]")) b.setAttribute("aria-pressed", String(b.dataset.entree === choisie));
  };

  const editeur = (cle: string): HTMLElement => {
    const base = contenu.fiches[cle];
    const actuelle = fiches[cle];
    const champs = el("div", "bio-entete-ed");
    const champ = (libelle: string, valeur: string): HTMLInputElement => {
      const l = el("label", "", libelle);
      const i = el("input", "fe-ed-titre");
      i.type = "text";
      i.value = valeur;
      i.addEventListener("input", () => (nonEnregistre = true));
      l.append(i);
      champs.append(l);
      return i;
    };
    const titre = champ("Titre de la fiche", actuelle.titre);
    const image = champ("Image (adresse https, ou choisir un fichier)", actuelle.image ?? "");
    const fichier = el("input", "");
    fichier.type = "file";
    fichier.accept = "image/png,image/jpeg,image/webp";
    fichier.setAttribute("aria-label", "Envoyer une image");
    const etatImage = el("p", "fe-ed-message");
    fichier.addEventListener("change", () => {
      const f = fichier.files?.[0];
      if (!f) return;
      etatImage.textContent = "Envoi de l'image…";
      envoyerImageFiche(reglage.categorie, cle, f).then(
        (url) => {
          image.value = url;
          nonEnregistre = true;
          etatImage.textContent = "Image envoyée. Cliquez sur « Enregistrer ».";
        },
        (e: unknown) => (etatImage.textContent = "Envoi impossible : " + (e instanceof Error ? e.message : "droits ou connexion")),
      );
    });
    champs.append(fichier, etatImage);
    const legende = champ("Légende de l'image", actuelle.legende ?? "");

    const bloc = el("div", "");
    bloc.append(
      champs,
      editeurFiche({
        sections: actuelle.sections,
        modifiee: modifs.has(cle),
        surChangement: (v) => {
          if (v) nonEnregistre = true;
        },
        enregistrer: async (s) => {
          const entete: Entete = {};
          for (const [k, saisie] of [["titre", titre.value], ["image", image.value], ["legende", legende.value]] as const)
            if (saisie.trim() && saisie.trim() !== (base[k] ?? "")) entete[k] = saisie.trim();
          if (entete.image && !imageSure(entete.image)) throw new Error("L'adresse de l'image doit commencer par https://");
          const relu = await enregistrerFiche(reglage.categorie, cle, joindreEntete(entete, s));
          modifs.set(cle, relu);
          apresEcriture(cle);
        },
        retablir: async () => {
          await retablirFiche(reglage.categorie, cle);
          modifs.delete(cle);
          apresEcriture(cle);
        },
        annuler: () => {
          nonEnregistre = false;
          montrer(cle);
        },
      }),
    );
    return bloc;
  };

  const montrer = (cle: string, edition = false): void => {
    const fiche = fiches[cle];
    if (!fiche) return;
    tour++;
    finir();
    nonEnregistre = false;
    const fenetre = el("div", "bio-fenetre");
    const tete = el("div", "bio-tete");
    const clore = bouton("Fermer", "btn-small bio-fermer", () => void fermerFiche());
    tete.append(el("h2", "bio-titre", fiche.titre), clore);
    const corps = el("div", "bio-corps");
    fenetre.append(tete, corps);
    voile.replaceChildren(fenetre);
    voile.hidden = false;

    if (edition && !echec) corps.append(editeur(cle));
    else {
      if (echec) corps.append(el("p", "bio-alerte", "Les versions modifiées n'ont pas pu être chargées (connexion ?). Texte d'origine affiché."));
      const autour = reglage.autour?.(cle, contexte);
      quitterFiche = autour?.fin;
      if (autour?.avant) corps.append(...autour.avant);
      if (fiche.image && imageSure(fiche.image)) {
        const figure = el("figure", "bio-figure");
        const img = el("img", "");
        img.src = fiche.image;
        img.alt = fiche.legende ?? fiche.titre;
        figure.append(img);
        if (fiche.legende) figure.append(el("figcaption", "", fiche.legende));
        corps.append(figure);
      }
      if (!fiche.sections.length) corps.append(el("p", "bio-rubrique", "Fiche à compléter : les liens de parenté sont visibles dans l'arbre."));
      for (const s of fiche.sections) {
        const bloc = el("section", "bio-rubrique");
        bloc.append(el("h3", "", s.titre));
        for (const lg of s.lignes) bloc.append(el("h4", "", lg.l), el("p", "", lg.t));
        corps.append(bloc);
      }
      if (autour?.apres) corps.append(...autour.apres);
      if (!echec) corps.append(bouton("Modifier", "btn-small edit-control", () => montrer(cle, true)));
    }
    clore.focus({ preventScroll: true });
  };

  const ouvrir: Contexte["ouvrir"] = (cle, depuis) => {
    if (!fiches[cle]) return;
    origine = depuis ?? origine;
    choisie = cle;
    marquer();
    montrer(cle);
  };

  const scene = el("div", "bio-scene");
  scene.innerHTML = reglage.scene; // dessin constant du code, jamais une saisie
  const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pause = bouton("", "btn-small po-action", () => basculer(!outil.classList.contains("bio-pause")));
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
  const actions = el("div", "po-actions"); // les boutons passent ensemble à la ligne, jamais l'un sans l'autre
  if (!reglage.sansAnimation) actions.append(pause);
  const suites: (() => void)[] = [];
  const action: Contexte["action"] = (texte, classe, clic) => {
    const b = bouton(texte, classe + " po-action", clic);
    actions.append(b);
    return b;
  };
  if (reglage.plus && fiches.reperes) action(reglage.plus, "btn-primary", () => ouvrir("reperes", null));
  barre.append(actions);
  const aide = el("p", "bio-aide", reglage.aide ?? "Cliquez sur un élément du schéma ou de la liste ci-dessous.");

  let liste = el("div", "");
  const dessinerListe = (): void => {
    const neuve = (reglage.legende ?? listeSimple)(fiches, (cle, b) => ouvrir(cle, b));
    if (liste.parentElement) liste.replaceWith(neuve);
    liste = neuve as HTMLDivElement;
  };
  dessinerListe();
  function apresEcriture(cle: string): void {
    composer(cle);
    nonEnregistre = false;
    dessinerListe();
    for (const suite of suites) suite();
    marquer();
    montrer(cle);
  }

  const activer = (cible: EventTarget | null): boolean => {
    const zone = (cible as Element | null)?.closest<SVGElement>("[data-fiche]");
    if (!zone) return false;
    ouvrir(zone.getAttribute("data-fiche")!, zone as unknown as HTMLElement);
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
  const contexte: Contexte = { outil, scene, fiches, ouvrir, marquer, action, apresModification: (s) => void suites.push(s) };
  reglage.apres?.(contexte);
  document.body.append(outil);
}
