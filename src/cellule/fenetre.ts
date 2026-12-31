// La petite fenêtre centrale de l'outil cellule : fiches (modifiables), gros plan et animations. Une seule à la fois.
import { chargerFiche, enregistrerFiche, retablirFiche } from "../ficheEditionStore";
import { editeurFiche } from "../ficheEditionUi";
import type { SectionEd } from "../ficheEditionModel";
import { confirmerSuppression } from "../confirmerSuppression";
// Titre, image et légende modifiables : même rangement que les autres outils scientifiques (chantier sciences).
import { imageSure, joindreEntete, separerEntete, type Entete } from "../outilScientifiqueModel";
import { envoyerImageFiche } from "../outilScientifiqueImage";

export const CATEGORIE = "biologie-cellule";
export type Fiche = { titre: string; sections: SectionEd[] };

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

/** Champs « titre, image, légende » de l'édition ; `lire` rend ce qui diffère de l'origine. */
function champsEntete(cle: string, actuel: Entete, titreBase: string, modifie: () => void) {
  const boite = el("div", "bio-entete-ed");
  const champ = (libelle: string, valeur: string): HTMLInputElement => {
    const l = el("label", "", libelle);
    const i = el("input", "fe-ed-titre");
    i.type = "text";
    i.value = valeur;
    i.addEventListener("input", modifie);
    l.append(i);
    boite.append(l);
    return i;
  };
  const titre = champ("Titre de la fiche", actuel.titre ?? titreBase);
  const image = champ("Image ajoutée (adresse https, ou choisir un fichier)", actuel.image ?? "");
  const fichier = el("input", "");
  fichier.type = "file";
  fichier.accept = "image/png,image/jpeg,image/webp";
  fichier.setAttribute("aria-label", "Envoyer une image");
  const etat = el("p", "fe-ed-message");
  fichier.addEventListener("change", () => {
    const f = fichier.files?.[0];
    if (!f) return;
    etat.textContent = "Envoi de l'image…";
    envoyerImageFiche(CATEGORIE, cle, f).then(
      (url) => {
        image.value = url;
        modifie();
        etat.textContent = "Image envoyée. Cliquez sur « Enregistrer ».";
      },
      (e: unknown) => (etat.textContent = "Envoi impossible : " + (e instanceof Error ? e.message : "droits ou connexion")),
    );
  });
  boite.append(fichier, etat);
  const legende = champ("Légende de l'image", actuel.legende ?? "");
  const lire = (): Entete => {
    const e: Entete = {};
    if (titre.value.trim() && titre.value.trim() !== titreBase) e.titre = titre.value.trim();
    if (image.value.trim()) e.image = image.value.trim();
    if (legende.value.trim()) e.legende = legende.value.trim();
    if (e.image && !imageSure(e.image)) throw new Error("L'adresse de l'image doit commencer par https://");
    return e;
  };
  return { boite, lire };
}

export function creerFenetre(fiches: Record<string, Fiche>, apresFermeture: () => void) {
  const voile = el("div", "bio-voile");
  voile.hidden = true;
  let tour = 0;
  let nonEnregistre = false;
  let nettoyage: (() => void) | null = null;

  const peutQuitter = async (): Promise<boolean> =>
    !nonEnregistre || (await confirmerSuppression({ titre: "Abandonner vos modifications ?", details: "Le texte saisi n'est pas enregistré." }));
  const vider = (): void => {
    nettoyage?.();
    nettoyage = null;
    nonEnregistre = false;
    tour++;
  };

  const fermer = async (): Promise<boolean> => {
    if (voile.hidden) return true;
    if (!(await peutQuitter())) return false;
    vider();
    voile.hidden = true;
    voile.replaceChildren();
    apresFermeture();
    return true;
  };
  voile.addEventListener("click", (e) => {
    if (e.target === voile) void fermer();
  });

  /** Affiche la coquille (titre + Fermer) et rend le corps à remplir. */
  const cadre = (titre: string): HTMLElement => {
    vider();
    const boite = el("div", "bio-fenetre");
    const tete = el("div", "bio-tete");
    const fin = bouton("Fermer", "btn-small bio-fermer", () => void fermer());
    tete.append(el("h2", "bio-titre", titre), fin);
    const corps = el("div", "bio-corps");
    boite.append(tete, corps);
    voile.replaceChildren(boite);
    voile.hidden = false;
    fin.focus({ preventScroll: true });
    return corps;
  };

  /** Une fiche : `avant` et `apres` (illustration, liens) restent affichés autour du texte. */
  const fiche = async (cle: string, avant: Node[] = [], apres: Node[] = [], edition = false): Promise<void> => {
    const base = fiches[cle];
    if (!base || !(await peutQuitter())) return;
    const corps = cadre(base.titre);
    const texte = el("div", "", "Chargement…");
    corps.append(...avant, texte, ...apres);
    const mon = tour;
    let perso: SectionEd[] | null = null;
    let echec = false;
    try {
      perso = await chargerFiche(CATEGORIE, cle);
    } catch {
      echec = true;
    }
    if (mon !== tour) return;
    texte.replaceChildren();
    const { entete, sections } = perso ? separerEntete(perso) : { entete: {} as Entete, sections: base.sections };
    corps.parentElement!.querySelector(".bio-titre")!.textContent = entete.titre ?? base.titre;
    const relire = async (mode: boolean): Promise<void> => {
      nonEnregistre = false;
      await fiche(cle, avant, apres, mode);
    };
    if (edition && !echec) {
      const champs = champsEntete(cle, entete, base.titre, () => (nonEnregistre = true));
      texte.append(
        champs.boite,
        editeurFiche({
          sections,
          modifiee: !!perso,
          surChangement: (v) => {
            if (v) nonEnregistre = true;
          },
          enregistrer: async (s) => void (await enregistrerFiche(CATEGORIE, cle, joindreEntete(champs.lire(), s)), await relire(false)),
          retablir: async () => void (await retablirFiche(CATEGORIE, cle), await relire(false)),
          annuler: () => void relire(false),
        }),
      );
      return;
    }
    if (echec) texte.append(el("p", "bio-alerte", "La version modifiée n'a pas pu être chargée (connexion ?). Texte d'origine affiché."));
    if (entete.image && imageSure(entete.image)) {
      const figure = el("figure", "bio-figure");
      const img = el("img", "");
      img.src = entete.image;
      img.alt = entete.legende ?? entete.titre ?? base.titre;
      figure.append(img);
      if (entete.legende) figure.append(el("figcaption", "", entete.legende));
      texte.append(figure);
    }
    for (const s of sections) {
      const bloc = el("section", "bio-rubrique");
      bloc.append(el("h3", "", s.titre));
      for (const lg of s.lignes) bloc.append(el("h4", "", lg.l), el("p", "", lg.t));
      texte.append(bloc);
    }
    if (!echec) texte.append(bouton("Modifier", "btn-small edit-control", () => void fiche(cle, avant, apres, true)));
  };

  return {
    voile,
    fermer,
    fiche,
    /** Fenêtre libre ; `fin` est appelé quand elle est quittée (arrêt d'un minuteur). */
    async libre(titre: string, contenu: Node[], fin?: () => void): Promise<void> {
      if (!(await peutQuitter())) return;
      cadre(titre).append(...contenu);
      nettoyage = fin ?? null;
    },
  };
}
