// Fiche d'un astre : petite fenêtre centrée (jamais en plein écran), le système solaire reste visible derrière.
// Tout passe par textContent / value : aucun HTML venant de la saisie n'est interprété.
import { editeurFiche } from "../ficheEditionUi";
import { nettoyer } from "../ficheEditionModel";
import { refusFichier } from "../imagesTexte/dialogue";
import { dessinerAstre } from "./dessin";
import { adresseImage, associes, type Astre, type Retouche } from "./modele";
import { enregistrer, envoyerImage, retablir } from "./stockage";

type Options = {
  hote: HTMLElement; id: string; astres: () => Astre[]; editable: boolean; modifiee: (id: string) => boolean;
  recharger: () => Promise<void>; aller: (id: string) => void; fermee: () => void;
};

let courante: { fond: HTMLElement; enAttente: () => boolean; fermee: () => void } | null = null;

function el<K extends keyof HTMLElementTagNameMap>(balise: K, classe = "", texte = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(balise);
  if (classe) e.className = classe;
  if (texte) e.textContent = texte;
  return e;
}
function bouton(texte: string, classe: string, agir: () => void): HTMLButtonElement {
  const b = el("button", classe, texte);
  b.type = "button";
  b.addEventListener("click", agir);
  return b;
}

/** Ferme la fiche. Faux si la personne préfère garder ses modifications non enregistrées. */
export function fermerFiche(): boolean {
  if (!courante) return true;
  if (courante.enAttente() && !window.confirm("Abandonner les modifications non enregistrées de cette fiche ?")) return false;
  const { fond, fermee } = courante;
  courante = null;
  fond.remove();
  fermee();
  return true;
}

export function ouvrirFiche(o: Options): void {
  if (!fermerFiche()) return;
  const astre = o.astres().find((a) => a.id === o.id);
  if (!astre) return;
  let enAttente = false;
  const fond = el("div", "astro-fond");
  const fiche = el("article", "astro-fiche");
  fiche.id = "astro-fiche";
  fiche.setAttribute("role", "dialog");
  fiche.setAttribute("aria-label", astre.nom);
  const tete = el("header", "astro-fiche-tete");
  const titres = el("div");
  titres.append(el("p", "astro-type", astre.type), el("h2", "", astre.nom));
  const croix = bouton("✕", "astro-croix", () => void fermerFiche());
  croix.id = "astro-fiche-close";
  croix.setAttribute("aria-label", "Fermer la fiche");
  tete.append(titres, croix);
  const corps = el("div", "astro-corps");
  fiche.append(tete, corps);
  fond.append(fiche);
  fond.addEventListener("pointerdown", (e) => {
    if (e.target === fond) fermerFiche();
  });
  o.hote.append(fond);
  courante = { fond, enAttente: () => enAttente, fermee: o.fermee };

  const lire = () => {
    corps.replaceChildren();
    const figure = el("figure", "astro-figure");
    const representation = () => {
      const toile = el("canvas");
      toile.width = 640;
      toile.height = 320;
      const c = toile.getContext("2d")!;
      dessinerAstre(c, astre, 320, 160, astre.id === "saturne" ? 85 : astre.cat === "comete" ? 24 : astre.cat === "etoile" ? 90 : 120);
      figure.replaceChildren(toile, el("figcaption", "", "Représentation (ce n'est pas une photographie)"));
    };
    if (astre.image) {
      const img = el("img");
      img.src = adresseImage(astre.image.url);
      img.alt = astre.image.legende || astre.nom;
      img.addEventListener("error", representation);
      figure.append(img);
      if (astre.image.legende) figure.append(el("figcaption", "", astre.image.legende));
    } else if (astre.cat !== "structure") representation();
    if (figure.childElementCount) corps.append(figure);
    if (astre.presentation) corps.append(el("p", "astro-presentation", astre.presentation));
    for (const s of astre.sections) {
      const bloc = el("section");
      const dl = el("dl");
      for (const l of s.lignes) {
        const rang = el("div");
        rang.append(el("dt", "", l.l), el("dd", "", l.t));
        dl.append(rang);
      }
      bloc.append(el("h3", "", s.titre), dl);
      corps.append(bloc);
    }
    const lies = associes(astre, o.astres());
    if (lies.length) {
      const bloc = el("section");
      const rang = el("div", "astro-lies");
      for (const a of lies) rang.append(bouton(a.nom, "astro-lien", () => o.aller(a.id)));
      bloc.append(el("h3", "", "Corps associés"), rang);
      corps.append(bloc);
    }
    if (o.editable) corps.append(bouton("Modifier la fiche", "btn-primary astro-modifier", modifier));
    corps.scrollTop = 0;
  };

  const modifier = () => {
    const champ = (libelle: string, saisie: HTMLInputElement | HTMLTextAreaElement, valeur: string) => {
      const l = el("label", "astro-champ");
      saisie.value = valeur;
      saisie.addEventListener("input", () => (enAttente = true));
      l.append(el("span", "", libelle), saisie);
      return l;
    };
    const titre = el("input"), type = el("input"), presentation = el("textarea"), adresse = el("input"), legende = el("input");
    presentation.rows = 4;
    adresse.type = "url";
    adresse.placeholder = "https://… (laisser vide pour la représentation dessinée)";
    const etatImage = el("p", "astro-etat");
    etatImage.setAttribute("role", "status");
    const depot = el("input");
    depot.type = "file";
    depot.accept = "image/jpeg,image/png,image/webp,image/gif";
    depot.setAttribute("aria-label", "Envoyer une image depuis l'appareil");
    depot.addEventListener("change", () => {
      const f = depot.files?.[0];
      if (!f) return;
      const refus = refusFichier(f);
      if (refus) return void (etatImage.textContent = refus);
      etatImage.textContent = "Envoi de l'image…";
      envoyerImage(f).then((url) => {
        adresse.value = url;
        enAttente = true;
        etatImage.textContent = "Image envoyée. Pensez à enregistrer, puis à noter sa provenance dans l'onglet Sources.";
      }).catch((e: unknown) => {
        console.error(e);
        etatImage.textContent = "Image non envoyée : vérifiez la connexion et vos droits.";
      });
    });
    const liens = el("details", "astro-champ");
    const cases = o.astres().filter((a) => a.id !== astre.id).map((a) => {
      const l = el("label");
      const k = el("input");
      k.type = "checkbox";
      k.checked = astre.liens.includes(a.id);
      k.value = a.id;
      k.addEventListener("change", () => (enAttente = true));
      l.append(k, a.nom);
      return l;
    });
    const grille = el("div", "astro-cases");
    grille.append(...cases);
    liens.append(el("summary", "", "Liens vers d'autres corps"), grille);
    const editeur = editeurFiche({
      sections: astre.sections,
      modifiee: o.modifiee(astre.id),
      surChangement: (v) => {
        if (v) enAttente = true;
      },
      enregistrer: async (sections) => {
        const url = adresse.value.trim();
        const meme = url === astre.image?.url;
        if (url && !meme && !url.startsWith("https://")) throw new Error("L'adresse de l'image doit commencer par https://.");
        const donnees: Retouche = {
          nom: titre.value, type: type.value, presentation: presentation.value, sections: nettoyer(sections),
          liens: [...grille.querySelectorAll<HTMLInputElement>("input:checked")].map((k) => k.value),
          image: url ? { ...(meme ? astre.image : {}), url, legende: legende.value.trim() } : null,
        };
        await enregistrer(astre.id, donnees);
        await rouvrir();
      },
      retablir: async () => {
        await retablir(astre.id);
        await rouvrir();
      },
      annuler: () => {
        enAttente = false;
        lire();
      },
    });
    corps.replaceChildren(
      champ("Titre", titre, astre.nom), champ("Type", type, astre.type), champ("Description", presentation, astre.presentation),
      champ("Image (adresse)", adresse, astre.image?.url ?? ""), depot, etatImage, champ("Légende de l'image", legende, astre.image?.legende ?? ""),
      liens, editeur,
    );
    corps.scrollTop = 0;
  };

  const rouvrir = async () => {
    enAttente = false;
    await o.recharger();
    ouvrirFiche(o);
  };
  lire();
  croix.focus();
}
