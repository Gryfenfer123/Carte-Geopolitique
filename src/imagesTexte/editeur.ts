// Les images dans l'écran de rédaction : insertion, réglages de l'image choisie, taille à la souris, dépôt de fichiers.
import "./images.css";
import { creerFigure, lireFigure, poserLegende, type Infos } from "./figure";
import { classeFigure, largeurBornee, positionDe, TAILLES, type Position } from "./regles";
import { choisirImages, demanderInfos, envoyerFichiers, type Acces } from "./dialogue";
import { confirmerSuppression } from "../confirmerSuppression";

export type Options = Acces & {
  /** À appeler après chaque changement : historique (annuler) et enregistrement. */
  modifie: () => void;
  prevenir: (message: string) => Promise<unknown>;
};

const BLOCS = /^(P|H2|H3|UL|OL|TABLE|BLOCKQUOTE|PRE|HR|FIGURE)$/;

export function initImagesTexte(form: HTMLElement, options: Options) {
  const texte = form.querySelector<HTMLElement>("#dossier-text-body")!;
  const barre = form.querySelector<HTMLElement>(".ed-barre")!;
  const panneau = document.createElement("div");
  panneau.className = "img-panneau";
  panneau.setAttribute("role", "toolbar");
  panneau.setAttribute("aria-label", "Réglages de l’image");
  panneau.hidden = true;
  barre.appendChild(panneau);
  const poignee = document.createElement("button");
  poignee.type = "button";
  poignee.className = "img-poignee";
  poignee.hidden = true;
  poignee.setAttribute("aria-label", "Redimensionner l’image (glisser, ou flèches gauche et droite)");
  texte.parentElement!.appendChild(poignee);

  let choisie: HTMLElement | null = null;
  const galerieDe = (f: Element) => f.closest<HTMLElement>(".img-galerie");

  // Une figure se manipule d'un bloc : on n'écrit pas dedans (la légende se modifie par son bouton).
  const figer = () =>
    texte.querySelectorAll<HTMLElement>("figure.img-bloc, .img-galerie").forEach((f) => {
      if (f.contentEditable !== "false") f.contentEditable = "false";
    });

  function poserPoignee() {
    if (!choisie || galerieDe(choisie)) {
      poignee.hidden = true;
      return;
    }
    const cadre = texte.parentElement!.getBoundingClientRect();
    const img = choisie.querySelector("img")!.getBoundingClientRect();
    const aGauche = choisie.classList.contains("img-droite") || choisie.classList.contains("img-flot-droite");
    poignee.classList.toggle("a-gauche", aGauche);
    poignee.style.left = (aGauche ? img.left : img.right) - cadre.left - 9 + "px";
    poignee.style.top = img.bottom - cadre.top - 9 + "px";
    poignee.hidden = false;
  }

  function choisir(f: HTMLElement | null) {
    choisie?.removeAttribute("data-choisie");
    choisie = f;
    choisie?.setAttribute("data-choisie", ""); // un attribut : retiré d’office à l’enregistrement
    dessinerPanneau();
    poserPoignee();
  }

  function change() {
    figer();
    options.modifie();
    if (choisie && !texte.contains(choisie)) choisie = null;
    dessinerPanneau();
    poserPoignee();
  }

  function dessinerPanneau() {
    panneau.replaceChildren();
    panneau.hidden = !choisie;
    const f = choisie;
    if (!f) return;
    const galerie = galerieDe(f);
    const groupe = (nom: string) => {
      const g = document.createElement("div");
      g.className = "img-groupe";
      g.setAttribute("role", "group");
      g.setAttribute("aria-label", nom);
      panneau.appendChild(g);
      return g;
    };
    const btn = (g: HTMLElement, libelle: string, agir: () => void, actif?: boolean, titre = libelle) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = libelle;
      b.title = titre;
      b.setAttribute("aria-label", titre);
      if (actif !== undefined) b.setAttribute("aria-pressed", String(actif));
      // mousedown bloqué : le texte ne perd pas le curseur et ne défile pas.
      b.addEventListener("mousedown", (e) => e.preventDefault());
      b.addEventListener("click", agir);
      g.appendChild(b);
      return b;
    };

    if (!galerie) {
      const position = positionDe(f.className);
      const placer = (p: Position) => {
        f.className = classeFigure(p);
        // Du texte à côté n'a de sens que si l'image laisse de la place.
        if (p.startsWith("flot-") && parseFloat(f.style.width) > 60) f.style.width = "45%";
        change();
      };
      const dispo = groupe("Disposition");
      btn(dispo, "Image seule", () => placer("centre"), !position.startsWith("flot-"));
      btn(dispo, "Texte à droite", () => placer("flot-gauche"), position === "flot-gauche", "Image à gauche, texte à droite");
      btn(dispo, "Texte à gauche", () => placer("flot-droite"), position === "flot-droite", "Image à droite, texte à gauche");
      if (!position.startsWith("flot-")) {
        const al = groupe("Alignement");
        btn(al, "Gauche", () => placer("gauche"), position === "gauche", "Aligner à gauche");
        btn(al, "Centre", () => placer("centre"), position === "centre", "Centrer");
        btn(al, "Droite", () => placer("droite"), position === "droite", "Aligner à droite");
      }
      const taille = groupe("Largeur");
      const actuelle = largeurBornee(parseFloat(f.style.width));
      for (const [nom, n] of TAILLES)
        btn(taille, nom, () => {
          f.style.width = n + "%";
          change();
        }, actuelle === n, "Largeur : " + nom.toLowerCase() + " (" + n + " %)");
      const curseur = document.createElement("input");
      curseur.type = "range";
      curseur.min = "15";
      curseur.max = "100";
      curseur.value = String(actuelle);
      curseur.setAttribute("aria-label", "Largeur précise, en pourcentage");
      curseur.addEventListener("input", (e) => {
        e.stopPropagation();
        f.style.width = curseur.value + "%";
        poserPoignee();
      });
      curseur.addEventListener("change", change);
      taille.appendChild(curseur);
    }

    const contenu = groupe("Contenu");
    btn(contenu, "Légende…", async () => {
      const infos = await demanderInfos(lireFigure(f));
      if (!infos) return;
      poserLegende(f, infos);
      change();
    }, undefined, "Titre, légende, crédit et texte alternatif");
    btn(contenu, "Remplacer…", async () => {
      const [nouvelle] = await choisirImages(options, false);
      if (!nouvelle) return;
      const infos = await demanderInfos({ ...nouvelle }, "Remplacer");
      if (!infos) return;
      const neuve = creerFigure(infos, positionDe(f.className), parseFloat(f.style.width) || 80);
      if (galerie) neuve.removeAttribute("style");
      f.replaceWith(neuve);
      choisir(neuve);
      change();
    });
    btn(contenu, galerie ? "Ajouter des images…" : "Faire une galerie…", async () => {
      const images = await choisirImages(options, true);
      if (!images.length || !texte.contains(f)) return;
      let g = galerie;
      if (!g) {
        g = document.createElement("div");
        g.className = "img-galerie";
        f.replaceWith(g);
        f.className = classeFigure("centre");
        f.removeAttribute("style");
        g.appendChild(f);
      }
      for (const i of images) g.appendChild(enVignette(i));
      change();
    });

    const ordre = groupe("Place");
    btn(ordre, galerie ? "←" : "↑", () => deplacer(f, -1), undefined, galerie ? "Placer avant dans la galerie" : "Monter d’un paragraphe");
    btn(ordre, galerie ? "→" : "↓", () => deplacer(f, 1), undefined, galerie ? "Placer après dans la galerie" : "Descendre d’un paragraphe");
    btn(ordre, "Supprimer", () => supprimer(f)).classList.add("img-danger");
    btn(ordre, "Terminé", () => choisir(null));
  }

  function deplacer(f: HTMLElement, sens: -1 | 1) {
    const voisin = sens < 0 ? f.previousElementSibling : f.nextElementSibling;
    if (!voisin) return;
    if (sens < 0) voisin.before(f);
    else voisin.after(f);
    assurerParagraphes();
    change();
  }

  async function supprimer(f: HTMLElement) {
    if (!(await confirmerSuppression({ titre: "Supprimer cette image du texte ?", retrait: true }))) return;
    const g = galerieDe(f);
    f.remove();
    if (g) {
      const restantes = g.querySelectorAll("figure");
      if (!restantes.length) g.remove();
      else if (restantes.length === 1) {
        // Une galerie d'une seule image redevient une image ordinaire.
        const seule = restantes[0] as HTMLElement;
        seule.style.width = "80%";
        g.replaceWith(seule);
      }
    }
    choisie = null;
    change();
  }

  const enVignette = (i: Infos) => {
    const f = creerFigure(i);
    f.removeAttribute("style");
    return f;
  };

  /** Il faut toujours pouvoir écrire après la dernière image. */
  function assurerParagraphes() {
    const dernier = texte.lastElementChild;
    if (dernier && dernier.matches("figure.img-bloc, .img-galerie")) texte.insertAdjacentHTML("beforeend", "<p><br></p>");
  }

  /** Pose le bloc avant le paragraphe si le curseur est à son début, sinon après. */
  function placerBloc(bloc: HTMLElement, plage: Range | null) {
    let n: Node | null = plage && texte.contains(plage.startContainer) ? plage.startContainer : null;
    if (n === texte) n = texte.childNodes[plage!.startOffset] ?? null;
    // Remonter jusqu'au paragraphe, même si le texte est emballé dans d'autres balises.
    let cible: Node | null = n;
    while (cible && cible !== texte && !(cible instanceof Element && BLOCS.test(cible.tagName) && !cible.parentElement!.closest("table,ul,ol,blockquote"))) cible = cible.parentNode;
    if (!cible || cible === texte) {
      cible = n;
      while (cible && cible.parentNode !== texte) cible = cible.parentNode;
    }
    if (!cible) texte.appendChild(bloc);
    else {
      const debut = document.createRange();
      debut.selectNodeContents(cible);
      debut.setEnd(plage!.startContainer, plage!.startOffset);
      const vide = !cible.textContent?.trim() && !(cible as Element).querySelector?.("img,table,hr");
      const avant = vide || (!debut.toString().trim() && !!cible.textContent?.trim());
      cible.parentNode!.insertBefore(bloc, avant ? cible : cible.nextSibling);
    }
    if (!bloc.nextElementSibling) bloc.insertAdjacentHTML("afterend", "<p><br></p>");
  }

  function inserer(images: Infos[], plage: Range | null) {
    let bloc: HTMLElement;
    if (images.length === 1) bloc = creerFigure(images[0]);
    else {
      bloc = document.createElement("div");
      bloc.className = "img-galerie";
      bloc.append(...images.map(enVignette));
    }
    placerBloc(bloc, plage);
    choisir(bloc.tagName === "FIGURE" ? bloc : bloc.querySelector<HTMLElement>("figure"));
    change();
    bloc.scrollIntoView({ block: "nearest" });
  }

  const plageActuelle = (): Range | null => {
    const s = window.getSelection();
    return s?.rangeCount && texte.contains(s.anchorNode) ? s.getRangeAt(0).cloneRange() : null;
  };

  async function commandeInserer() {
    const plage = plageActuelle();
    let images = await choisirImages(options, true);
    if (!images.length) return;
    if (images.length === 1) {
      const infos = await demanderInfos(images[0], "Insérer");
      if (!infos) return;
      images = [infos];
    }
    inserer(images, plage);
  }

  // Fichiers glissés ou collés : envoyés au stockage (sans cela le navigateur les écrirait en base64 dans le texte).
  async function recevoir(fichiers: File[], plage: Range | null) {
    const r = await envoyerFichiers(options, fichiers.slice(0, 12), () => {});
    if (r.images.length) inserer(r.images, plage);
    if (r.erreurs.length) await options.prevenir(r.erreurs.join("\n"));
  }
  texte.addEventListener("drop", (e) => {
    const fichiers = Array.from(e.dataTransfer?.files ?? []);
    if (!fichiers.length) return;
    e.preventDefault();
    const p = document.caretRangeFromPoint?.(e.clientX, e.clientY) ?? plageActuelle();
    void recevoir(fichiers, p);
  });
  texte.addEventListener(
    "paste",
    (e) => {
      const cd = e.clipboardData;
      const fichiers = Array.from(cd?.files ?? []).filter((f) => f.type.startsWith("image/"));
      if (!fichiers.length || cd?.getData("text/plain")) return; // du texte : collage habituel
      e.preventDefault();
      e.stopImmediatePropagation();
      void recevoir(fichiers, plageActuelle());
    },
    true,
  );

  texte.addEventListener("click", (e) => {
    const cible = e.target as Element;
    choisir(cible.closest<HTMLElement>("figure.img-bloc"));
  });
  texte.addEventListener("keydown", (e) => {
    if (e.key === "Escape") choisir(null);
    else if (choisie && (e.key === "Delete" || e.key === "Backspace")) {
      e.preventDefault();
      supprimer(choisie);
    } else if (choisie && e.key.length === 1) choisir(null);
  });
  texte.addEventListener("input", () => {
    if (choisie && !texte.contains(choisie)) choisir(null);
    else poserPoignee();
  });
  texte.addEventListener("load", poserPoignee, true);
  window.addEventListener("resize", poserPoignee);

  poignee.addEventListener("pointerdown", (e) => {
    const f = choisie;
    if (!f) return;
    e.preventDefault();
    poignee.setPointerCapture(e.pointerId);
    const depart = e.clientX;
    const largeur = f.getBoundingClientRect().width;
    const style = getComputedStyle(texte);
    const colonne = texte.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    // Centrée, l'image grandit des deux côtés : le mouvement compte double.
    const facteur = positionDe(f.className) === "centre" ? 2 : 1;
    const sens = poignee.classList.contains("a-gauche") ? -1 : 1;
    const bouger = (ev: PointerEvent) => {
      f.style.width = largeurBornee(((largeur + (ev.clientX - depart) * sens * facteur) / colonne) * 100) + "%";
      poserPoignee();
    };
    const lacher = () => {
      poignee.removeEventListener("pointermove", bouger);
      poignee.removeEventListener("pointerup", lacher);
      poignee.removeEventListener("pointercancel", lacher);
      change();
    };
    poignee.addEventListener("pointermove", bouger);
    poignee.addEventListener("pointerup", lacher);
    poignee.addEventListener("pointercancel", lacher);
  });
  poignee.addEventListener("keydown", (e) => {
    if (!choisie || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
    e.preventDefault();
    choisie.style.width = largeurBornee(parseFloat(choisie.style.width) + (e.key === "ArrowRight" ? 5 : -5)) + "%";
    change();
  });

  // Ouverture d'une fiche, annuler / rétablir : le contenu est remplacé, on fige de nouveau.
  new MutationObserver(() => {
    figer();
    if (choisie && !texte.contains(choisie)) choisir(null);
    texte.querySelectorAll("[data-choisie]").forEach((e) => e !== choisie && e.removeAttribute("data-choisie"));
  }).observe(texte, { childList: true, subtree: true });

  return { inserer: () => void commandeInserer() };
}
