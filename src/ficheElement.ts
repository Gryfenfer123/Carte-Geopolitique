// Écran « fiche » d'un élément de la carte — même langage graphique que la fiche d'un État historique (classes .fe de
// design/fiche-etat.css). Chargé à la demande (ficheElementLien.ts). Tout texte venant des données passe par textContent.

import { drapeauxTerritoire } from "./drapeauxTerritoires";
import { editeurFiche } from "./ficheEditionUi";
import { chargerFiche, enregistrerFiche, retablirFiche } from "./ficheEditionStore";
import { sectionsDepart } from "./ficheEditionModel";
import type { SectionEd } from "./ficheEditionModel";
import { boutonFavori, fermerTableauFavoris } from "./favoris";
import { CATEGORIES } from "./ficheElementModel";
import type { Categorie, ContenuCategorie, ContenuFiche, ElementCarte, Section } from "./ficheElementModel";
import { noteCorrigee, preparerNotes } from "./notesCarte";

/** Ce que la carte fournit à l'écran. */
export type CarteFiches = {
  trouver: (categorie: Categorie, slug: string) => ElementCarte | null;
  lister: (categorie: Categorie) => { slug: string; nom: string }[];
  voir: (element: ElementCarte) => void;
  /** Contenu fourni par la carte elle-même (métropoles, capitales, territoires) au lieu d'un fichier par catégorie. */
  contenu?: (categorie: Categorie, slug: string) => Promise<ContenuFiche | undefined>;
  /** Blocs propres à une catégorie : en tête de fiche (photo) et après les sources (liens). */
  complement?: (element: ElementCarte) => { avant?: Node; apres?: Node } | null;
};

type Ref = { categorie: Categorie; slug: string };

const caches = new Map<Categorie, Promise<ContenuCategorie>>();

function chargerContenu(categorie: Categorie): Promise<ContenuCategorie> {
  if (!CATEGORIES[categorie].contenu) return Promise.resolve({});
  let p = caches.get(categorie);
  if (!p) {
    p = fetch(import.meta.env.BASE_URL + "data/fiches/" + categorie + ".json").then((r) => {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json() as Promise<ContenuCategorie>;
    });
    p.catch(() => caches.delete(categorie)); // permet de réessayer
    caches.set(categorie, p);
  }
  return p;
}

type Enfant = Node | string | null | undefined | false;
function el<K extends keyof HTMLElementTagNameMap>(balise: K, classe: string | null, ...enfants: Enfant[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(balise);
  if (classe) e.className = classe;
  for (const c of enfants) if (c) e.append(c);
  return e;
}
function bouton(texte: string, classe: string, surClic: () => void): HTMLButtonElement {
  const b = el("button", classe, texte);
  b.type = "button";
  b.addEventListener("click", surClic);
  return b;
}
function dateLisible(iso: string): string {
  const d = new Date(iso + "T12:00:00");
  return Number.isNaN(d.getTime()) ? iso : (globalThis.atlasFormats?.instant(d) ?? d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }));
}

class EcranElement {
  private readonly racine = el("div", "fe");
  private readonly haut = el("header", "fe-haut");
  private readonly corps = el("div", "fe-contenu");
  private pile: Ref[] = [];
  private carte: CarteFiches | null = null;
  private declencheur: HTMLElement | null = null;
  private tour = 0; // une réponse en retard ne doit pas écraser la fiche demandée ensuite

  constructor() {
    this.racine.id = "fiche-element-view";
    this.racine.setAttribute("role", "dialog");
    this.racine.setAttribute("aria-modal", "true");
    this.racine.setAttribute("aria-label", "Fiche d'un élément de la carte");
    this.racine.tabIndex = -1;
    this.racine.append(this.haut, this.corps);
    document.body.append(this.racine);
    document.addEventListener(
      "keydown",
      (e) => {
        if (e.key === "Escape" && this.estOuverte()) {
          e.stopPropagation();
          this.fermer();
        }
      },
      true,
    );
  }

  private estOuverte(): boolean {
    return this.racine.classList.contains("open");
  }

  fermer(): void {
    const etait = this.estOuverte();
    this.racine.classList.remove("open");
    this.pile = [];
    this.tour++;
    if (etait) this.declencheur?.focus?.({ preventScroll: true });
    this.declencheur = null;
  }

  ouvrir(categorie: Categorie, slug: string, carte: CarteFiches): void {
    if (!this.estOuverte()) this.declencheur = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    this.carte = carte;
    this.pile = [{ categorie, slug }];
    this.racine.classList.add("open");
    this.racine.focus({ preventScroll: true });
    void this.rendre();
  }

  private aller(ref: Ref): void {
    this.pile.push(ref);
    void this.rendre();
  }

  private barre(titre: string): void {
    const fermer = el("button", "close-x");
    fermer.type = "button";
    fermer.id = "fiche-element-close";
    fermer.setAttribute("aria-label", "Fermer la fiche");
    fermer.addEventListener("click", () => this.fermer());
    const avant = this.pile.length > 1 ? this.pile[this.pile.length - 2] : null;
    const nomAvant = avant ? this.carte?.trouver(avant.categorie, avant.slug)?.nom : null;
    const retour = nomAvant
      ? bouton(`← ${nomAvant}`, "btn-small fe-retour", () => {
          this.pile.pop();
          void this.rendre();
        })
      : null;
    this.haut.replaceChildren(...[retour, el("span", "fe-haut-titre", titre), fermer].filter((n): n is HTMLElement => !!n));
  }

  private async rendre(edition = false): Promise<void> {
    const ref = this.pile[this.pile.length - 1];
    const carte = this.carte;
    if (!ref || !carte) return;
    const mon = ++this.tour;
    const info = CATEGORIES[ref.categorie];
    this.barre(`Fiche · ${info.singulier}`);
    const element = carte.trouver(ref.categorie, ref.slug);
    if (!element) {
      this.corps.replaceChildren(el("p", "fe-etat-vide", "Cet élément n'a pas été trouvé sur la carte."));
      return;
    }
    this.corps.replaceChildren(el("p", "fe-etat-vide", "Chargement de la fiche…"));
    let contenu: ContenuFiche | undefined;
    let echec = false;
    let perso: SectionEd[] | null = null;
    let persoEchec = false;
    try {
      await preparerNotes();
      perso = await chargerFiche(ref.categorie, ref.slug).catch(() => {
        persoEchec = true;
        return null;
      });
      contenu = carte.contenu ? await carte.contenu(ref.categorie, ref.slug) : (await chargerContenu(ref.categorie))[ref.slug];
    } catch {
      echec = true;
    }
    if (mon !== this.tour) return;

    const titre = el("h2", "fe-titre", element.nom);
    const drapeaux = drapeauxTerritoire(ref.categorie, ref.slug);
    if (drapeaux) titre.prepend(drapeaux);
    const identite = el("div", "fe-identite", el("p", "fe-surtitre", element.surtitre ?? info.singulier), titre);
    const actions = el("div", "fe-actions");
    if (element.lon !== null) {
      actions.append(
        bouton("Voir sur la carte", "btn-primary", () => {
          this.fermer();
          fermerTableauFavoris();
          document.getElementById("dossier-view")?.classList.remove("open"); // fiche ouverte depuis l'encyclopédie
          carte.voir(element);
        }),
      );
    }
    if (!edition) {
      const modifier = bouton("Modifier", "btn-small edit-control fe-modifier", () => void this.rendre(true));
      modifier.title = "Modifier cette fiche";
      actions.append(modifier);
    }
    actions.append(boutonFavori({ ref: `element:${ref.categorie}:${ref.slug}`, titre: element.nom, type: element.surtitre ?? info.singulier, contexte: "Fiche de la carte" }));
    const bandeau = el("div", "fe-bandeau", el("div", "fe-bandeau-in", identite, actions));
    bandeau.style.setProperty("--fe-couleur", info.couleur);

    const corps = el("div", "fe-corps");
    if (edition) {
      const depart = perso ?? sectionsDepart(element, noteCorrigee(ref.categorie, ref.slug) ?? element.note, contenu, info);
      const fin = () => {
        // on recharge depuis la base : ce qui s'affiche est ce qui est réellement enregistré
        void this.rendre(false);
      };
      corps.append(
        editeurFiche({
          sections: depart,
          modifiee: !!perso,
          enregistrer: async (sections) => void (await enregistrerFiche(ref.categorie, ref.slug, sections), fin()),
          retablir: async () => void (await retablirFiche(ref.categorie, ref.slug), fin()),
          annuler: fin,
        }),
      );
      if (contenu) corps.append(this.sources(contenu));
      this.corps.replaceChildren(bandeau, corps);
      this.racine.scrollTop = 0;
      return;
    }
    if (persoEchec) corps.append(el("p", "fe-ecarte", "La version modifiée de cette fiche n'a pas pu être chargée (connexion réseau ?)."));
    if (echec) corps.append(el("p", "fe-ecarte", "Le contenu sourcé n'a pas pu être chargé (connexion réseau ?)."));
    const plus = carte.complement?.(element);
    if (plus?.avant) corps.append(plus.avant);
    if (contenu?.avertissement) corps.append(el("p", "fe-ecarte", contenu.avertissement));
    if (perso) {
      for (const sec of perso) corps.append(this.sectionModifiee(sec));
    } else {
      const bref = this.enBref(element, noteCorrigee(ref.categorie, ref.slug) ?? element.note);
      if (bref) corps.append(bref);
      if (!contenu && !echec) {
        corps.append(el("p", "fe-ecarte", "Cette fiche n'est pas encore documentée. Les rubriques prévues sont listées ci-dessous ; elles seront remplies avec leurs sources."));
      }
      for (const section of info.sections) corps.append(this.section(section, contenu));
    }
    if (contenu) corps.append(this.sources(contenu));
    if (plus?.apres) corps.append(plus.apres);
    if (carte.lister(ref.categorie).length > 1) corps.append(this.voisins(ref, carte));
    this.corps.replaceChildren(bandeau, corps);
    this.racine.scrollTop = 0;
    titre.tabIndex = -1;
    if (this.pile.length > 1) titre.focus({ preventScroll: true });
  }

  private enBref(element: ElementCarte, note: string | null | undefined): HTMLElement | null {
    if (element.donnees.length === 0 && !note) return null;
    const dl = el("dl", "fe-bref");
    for (const [libelle, valeur] of element.donnees) dl.append(el("dt", null, libelle), el("dd", null, valeur));
    if (note) dl.append(el("dt", null, "Note de la carte"), el("dd", null, note));
    return el("section", "fe-section", el("h3", null, "Repères de la carte"), dl);
  }

  private section(section: Section, contenu: ContenuFiche | undefined): HTMLElement {
    const bloc = el("section", "fe-section", el("h3", null, section.titre));
    const dl = el("dl", "fe-bref");
    const manquants: string[] = [];
    for (const [cle, libelle] of section.champs) {
      const valeur = contenu?.champs[cle];
      if (!valeur) {
        manquants.push(libelle);
        continue;
      }
      const renvois = el("sup", "fe-renvoi", valeur.s.map((i) => `[${i + 1}]`).join(""));
      dl.append(el("dt", null, libelle), el("dd", null, valeur.texte, " ", renvois));
    }
    if (dl.childNodes.length > 0) bloc.append(dl);
    if (manquants.length > 0) bloc.append(el("p", "fe-note", `Pas encore documenté : ${manquants.join(" · ")}.`));
    return bloc;
  }

  /** Une rubrique de la version modifiée : mêmes lignes « libellé / texte », avec le renvoi de source quand il est gardé. */
  private sectionModifiee(sec: SectionEd): HTMLElement {
    const dl = el("dl", "fe-bref");
    for (const lg of sec.lignes) {
      const renvois = lg.s?.length ? el("sup", "fe-renvoi", lg.s.map((i) => `[${i + 1}]`).join("")) : null;
      dl.append(el("dt", null, lg.l), el("dd", "fe-ed-lecture", lg.t, renvois ? " " : null, renvois));
    }
    return el("section", "fe-section", el("h3", null, sec.titre), dl);
  }

  private sources(contenu: ContenuFiche): HTMLElement {
    const liste = el("ol", "fe-sources");
    contenu.sources.forEach((s, i) => {
      const lien = el("a", null, s.titre);
      lien.href = /^https?:\/\//.test(s.url) ? s.url : "#";
      lien.target = "_blank";
      lien.rel = "noopener noreferrer";
      liste.append(el("li", "fe-source", `[${i + 1}] `, lien, el("p", "fe-verifie", `Page consultée le ${dateLisible(s.consulte)}`)));
    });
    return el("section", "fe-section", el("h3", null, "Sources"), liste);
  }

  /** Les autres éléments de la même catégorie : on passe d'une fiche à l'autre sans revenir à la carte. */
  private voisins(ref: Ref, carte: CarteFiches): HTMLElement {
    const liste = el("ol", "fe-membres");
    const tous = carte.lister(ref.categorie);
    for (const v of tous) {
      if (v.slug === ref.slug) {
        const courant = el("li", "courant", el("span", "fe-membre-nom", v.nom));
        const sien = drapeauxTerritoire(ref.categorie, v.slug);
        if (sien) courant.firstElementChild!.prepend(sien);
        courant.setAttribute("aria-current", "true");
        liste.append(courant);
        continue;
      }
      const b = bouton("", "fe-membre", () => this.aller({ categorie: ref.categorie, slug: v.slug }));
      const nom = el("span", "fe-membre-nom", v.nom);
      const petit = drapeauxTerritoire(ref.categorie, v.slug);
      if (petit) nom.prepend(petit);
      b.append(nom);
      liste.append(el("li", null, b));
    }
    const pluriel = CATEGORIES[ref.categorie].pluriel;
    const details = el("details", "fe-details", el("summary", null, `${pluriel} sur la carte (${tous.length})`), liste);
    return el("section", "fe-section", el("h3", null, "Autres fiches"), details);
  }
}

let ecran: EcranElement | null = null;

export function ouvrirEcranElement(categorie: Categorie, slug: string, carte: CarteFiches): void {
  ecran ??= new EcranElement();
  ecran.ouvrir(categorie, slug, carte);
}
