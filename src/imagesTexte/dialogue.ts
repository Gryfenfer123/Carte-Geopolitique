// Fenêtres « Insérer une image » (appareil ou bibliothèque) et « Légende et crédit ».
import type { Infos } from "./figure";
import { FONDS, type Fond, type Image } from "./bibliotheque";

export type Acces = {
  envoyer: (fichier: File) => Promise<string | null>;
  chercher: (fond: Fond, q: string) => Promise<Image[]>;
};

const FORMATS = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const POIDS_MAX = 25_000_000;
const POIDS_MAX_GIF = 5_000_000;

export function refusFichier(f: File): string | null {
  if (!FORMATS.includes(f.type)) return "« " + f.name + " » : format non pris en charge (JPEG, PNG, WebP ou GIF).";
  if (f.size > (f.type === "image/gif" ? POIDS_MAX_GIF : POIDS_MAX))
    return "« " + f.name + " » est trop lourde (25 Mo au plus, 5 Mo pour un GIF animé).";
  return null;
}

const el = <K extends keyof HTMLElementTagNameMap>(balise: K, classe = "", texte = ""): HTMLElementTagNameMap[K] => {
  const e = document.createElement(balise);
  if (classe) e.className = classe;
  if (texte) e.textContent = texte;
  return e;
};
const bouton = (texte: string, classe: string, agir: () => void): HTMLButtonElement => {
  const b = el("button", classe, texte);
  b.type = "button";
  b.addEventListener("click", agir);
  return b;
};

function ouvrirFenetre(titre: string, fermee: () => void) {
  const fond = el("div", "imgd-fond");
  const boite = el("div", "imgd-boite");
  boite.setAttribute("role", "dialog");
  boite.setAttribute("aria-modal", "true");
  boite.setAttribute("aria-label", titre);
  const retour = document.activeElement as HTMLElement | null;
  let ouverte = true;
  const fermer = () => {
    if (!ouverte) return;
    ouverte = false;
    fond.remove();
    document.removeEventListener("keydown", touche, true);
    retour?.focus?.();
    fermee();
  };
  const touche = (e: KeyboardEvent) => {
    if (e.key !== "Escape") return;
    e.stopPropagation();
    fermer();
  };
  document.addEventListener("keydown", touche, true);
  const tete = el("div", "imgd-tete");
  const x = bouton("×", "imgd-x", fermer);
  x.setAttribute("aria-label", "Fermer");
  tete.append(el("h3", "", titre), x);
  boite.appendChild(tete);
  fond.appendChild(boite);
  document.body.appendChild(fond);
  return { boite, fermer };
}

function champ(libelle: string, valeur: string, aide: string): [HTMLElement, HTMLInputElement] {
  const l = el("label", "imgd-champ", libelle);
  const i = el("input");
  i.type = "text";
  i.value = valeur;
  i.placeholder = aide;
  l.appendChild(i);
  return [l, i];
}

/** Titre, légende, crédit et texte alternatif, tous facultatifs. Renvoie null si annulé. */
export function demanderInfos(infos: Infos, valider = "Enregistrer"): Promise<Infos | null> {
  return new Promise((fini) => {
    let resultat: Infos | null = null;
    const { boite, fermer } = ouvrirFenetre("Légende et crédit", () => fini(resultat));
    const apercu = el("img", "imgd-apercu");
    apercu.src = infos.src;
    apercu.alt = "";
    const [l1, titre] = champ("Titre (facultatif)", infos.titre, "");
    const [l2, legende] = champ("Légende", infos.legende, "Ce que montre l’image");
    const [l3, credit] = champ("Source ou crédit photographique", infos.credit, "Auteur, institution, licence, lien");
    const [l4, alt] = champ("Texte alternatif (accessibilité)", infos.alt, "Description pour qui ne voit pas l’image");
    const form = el("form", "imgd-corps");
    const actions = el("div", "imgd-actions");
    const ok = el("button", "btn-primary", valider);
    ok.type = "submit";
    actions.append(bouton("Annuler", "btn-small", fermer), ok);
    form.append(apercu, l1, l2, l3, l4, actions);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      resultat = { ...infos, titre: titre.value, legende: legende.value, credit: credit.value, alt: alt.value };
      fermer();
    });
    boite.appendChild(form);
    legende.focus();
  });
}

export function mesurer(src: string): Promise<{ l?: number; h?: number }> {
  return new Promise((fini) => {
    const img = new window.Image();
    img.onload = () => fini({ l: img.naturalWidth, h: img.naturalHeight });
    img.onerror = () => fini({});
    img.src = src;
  });
}

/** Envoie des fichiers vers le stockage du site. Les refus et échecs sont rendus en clair. */
export async function envoyerFichiers(acces: Acces, fichiers: File[], avance: (m: string) => void) {
  const images: Infos[] = [];
  const erreurs: string[] = [];
  for (const [i, f] of fichiers.entries()) {
    const refus = refusFichier(f);
    if (refus) {
      erreurs.push(refus);
      continue;
    }
    avance("Envoi de l’image " + (i + 1) + " sur " + fichiers.length + "…");
    const src = await acces.envoyer(f).catch(() => null);
    if (!src) erreurs.push("« " + f.name + " » n’a pas été envoyée : vérifiez la connexion et vos droits.");
    else images.push({ src, alt: "", titre: "", legende: "", credit: "", ...(await mesurer(src)) });
  }
  return { images, erreurs };
}

/** Choix d'une ou plusieurs images. Renvoie [] si annulé. */
export function choisirImages(acces: Acces, plusieurs: boolean): Promise<Infos[]> {
  return new Promise((fini) => {
    let choix: Infos[] = [];
    let ferme = false;
    const { boite, fermer } = ouvrirFenetre(plusieurs ? "Insérer une image" : "Choisir une image", () => {
      ferme = true;
      fini(choix);
    });
    const onglets = el("div", "imgd-onglets");
    const corps = el("div", "imgd-corps");
    const message = el("p", "imgd-message");
    message.setAttribute("role", "status");
    const terminer = (images: Infos[]) => {
      choix = images;
      fermer();
    };

    const appareil = () => {
      const zone = el("label", "imgd-depot", plusieurs ? "Choisir une ou plusieurs images, ou les glisser ici" : "Choisir une image, ou la glisser ici");
      const entree = el("input");
      entree.type = "file";
      entree.accept = FORMATS.join(",");
      entree.multiple = plusieurs;
      zone.append(el("small", "", "JPEG, PNG, WebP ou GIF. Les photos lourdes sont allégées avant l’envoi."), entree);
      const envoyer = async (liste: FileList | null) => {
        const fichiers = Array.from(liste ?? []).slice(0, plusieurs ? 12 : 1);
        if (!fichiers.length) return;
        entree.disabled = true;
        const r = await envoyerFichiers(acces, fichiers, (m) => (message.textContent = m));
        entree.disabled = false;
        message.textContent = r.erreurs.join(" ");
        if (r.images.length && !ferme) {
          if (r.erreurs.length) window.alert(r.erreurs.join("\n"));
          terminer(r.images);
        }
      };
      entree.addEventListener("change", () => void envoyer(entree.files));
      zone.addEventListener("dragover", (e) => e.preventDefault());
      zone.addEventListener("drop", (e) => {
        e.preventDefault();
        void envoyer(e.dataTransfer?.files ?? null);
      });
      corps.replaceChildren(zone, message);
    };

    const bibliotheque = () => {
      const barre = el("div", "imgd-filtres");
      const fonds = el("select");
      fonds.setAttribute("aria-label", "Fonds d’images");
      for (const [v, t] of FONDS) fonds.add(new Option(t, v));
      const recherche = el("input");
      recherche.type = "search";
      recherche.placeholder = "Rechercher…";
      recherche.setAttribute("aria-label", "Rechercher une image");
      barre.append(fonds, recherche);
      const grille = el("div", "imgd-grille");
      const retenues = new Map<string, Image>();
      const ajouter = bouton("Insérer", "btn-primary", async () => {
        ajouter.disabled = true;
        terminer(await Promise.all(Array.from(retenues.values(), async (i) => ({ ...i, ...(await mesurer(i.src)) }))));
      });
      const majBouton = () => {
        ajouter.disabled = !retenues.size;
        ajouter.textContent = retenues.size > 1 ? "Insérer " + retenues.size + " images" : "Insérer";
      };
      let tour = 0;
      const lister = async () => {
        const mien = ++tour;
        message.textContent = "Recherche…";
        let images: Image[];
        try {
          images = await acces.chercher(fonds.value as Fond, recherche.value);
        } catch {
          if (mien === tour) message.textContent = "La bibliothèque n’a pas pu être lue : vérifiez la connexion.";
          return;
        }
        if (mien !== tour) return;
        message.textContent = images.length ? "" : "Aucune image ici.";
        grille.replaceChildren(
          ...images.map((i) => {
            const b = bouton("", "imgd-vignette", () => {
              if (!plusieurs) retenues.clear();
              if (retenues.has(i.src)) retenues.delete(i.src);
              else retenues.set(i.src, i);
              grille.querySelectorAll<HTMLElement>(".imgd-vignette").forEach((v) => v.setAttribute("aria-pressed", String(retenues.has(v.dataset.src!))));
              majBouton();
            });
            b.dataset.src = i.src;
            b.setAttribute("aria-pressed", String(retenues.has(i.src)));
            const img = el("img");
            img.loading = "lazy";
            img.src = i.src;
            img.alt = "";
            const nom = i.titre || i.legende || "Sans titre";
            b.title = nom;
            b.append(img, el("span", "", nom));
            return b;
          }),
        );
      };
      let delai = 0;
      fonds.addEventListener("change", () => void lister());
      recherche.addEventListener("input", () => {
        window.clearTimeout(delai);
        delai = window.setTimeout(() => void lister(), 300);
      });
      const actions = el("div", "imgd-actions");
      actions.appendChild(ajouter);
      majBouton();
      corps.replaceChildren(barre, message, grille, actions);
      void lister();
    };

    const onglet = (texte: string, voir: () => void) => {
      const b = bouton(texte, "imgd-onglet", () => {
        onglets.querySelectorAll("button").forEach((o) => o.setAttribute("aria-selected", String(o === b)));
        message.textContent = "";
        voir();
      });
      b.setAttribute("role", "tab");
      onglets.appendChild(b);
      return b;
    };
    onglets.setAttribute("role", "tablist");
    const premier = onglet("Depuis mon appareil", appareil);
    onglet("Bibliothèque du site", bibliotheque);
    boite.append(onglets, corps);
    premier.click();
  });
}
