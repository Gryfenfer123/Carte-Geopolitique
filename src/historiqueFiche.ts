// ---------------------------------------------------------------------------
// Fiche d'un État historique (écran) — demande de Martin, 2026-11-12 : quand on clique sur un État de la carte historique,
// « notre propre page » à la place des liens Wikipédia / Wikidata de Cliopatria ; puis 2026-12-26 : « pour les fiches propres,
// développe également l'outil, on verra comment on peut l'utiliser ensuite ».
//
// Ce que la fiche montre (tout vient des données déjà sur le site, rien n'est estimé) : l'existence de l'État, sa superficie année par
// année (graphique + tableau), la lignée de couleurs à laquelle la convention l'a rangé AVEC les sources qui la justifient, les États de la
// même lignée (on passe de l'un à l'autre), et, en bas seulement, les liens Wikipédia / Wikidata présentés comme des pistes non contrôlées.
// Pas de « dirigeant » : les données n'en ont pas (Martin, 2026-11-12).
//
// Les calculs sont dans historiqueFicheModel.ts (testé sur les 1 896 États par scripts/historique/tester-fiche.mjs) ; ce fichier ne fait que
// l'écran. Il est chargé à la demande (historiqueFicheLien.ts). Tout texte venant des données passe par textContent, jamais par du HTML.
// ---------------------------------------------------------------------------

import { assurerTraces } from "./historiqueData";
import { sectionFrises } from "./pontHistoire";
import { blocDrapeau, chargerDrapeaux } from "./historiqueDrapeau";
import { cleDrapeau } from "./historiqueDrapeauModel";
import type { Drapeaux } from "./historiqueDrapeauModel";
import { chargerDonnees, decoderLigne } from "./historiqueVue";
import { boutonFavori } from "./favoris";
import type { DonneesHistoriques } from "./historiqueVue";
import { chargerFicheEtat, editeurEtat, protegerSortie, sectionModifiee, sectionsDepartEtat } from "./historiqueFicheEdition";
import { cleEtat } from "./historiqueFicheEditionModel";
import type { SectionEd } from "./ficheEditionModel";
import { formatAnnee, formatExistence, formatPeriode } from "./historiqueModel";
import { anneeLaPlusProche, boiteUnion, bornerBoite, elargirBoite, lignesALAnneeParmi, lignesPrincipales } from "./historiqueComparaisonModel";
import type { Boite } from "./historiqueComparaisonModel";
import {
  choisirMeta,
  construireEtat,
  echelleAires,
  exclusionDe,
  formaterAire,
  indexerLignes,
  lienAcceptable,
  separerMembres,
  ticksAnnees,
  uniteDeCadrage,
  periodeDeLignes,
} from "./historiqueFicheModel";
import type { EtatFiche, FamillesSources, MembreLignee, Segment, SourceFamille } from "./historiqueFicheModel";

/** Ce qu'on veut voir : l'État (entité de Cliopatria) et l'année à laquelle la personne le regardait. */
export type DemandeFiche = { meta: number; annee: number };

/** Ce que la fiche demande de montrer : l'État à cette année, dans cette zone (celle qui contient son territoire de l'année ; null si on ne l'a pas). */
export type VueDemandee = { annee: number; boite: Boite | null; nom: string; unite: string | null };

/**
 * Ce que l'écran d'où l'on vient sait faire (la fiche n'affiche un bouton que si l'action existe). La fiche se ferme AVANT d'appeler l'action.
 *  - voirSurLaCarte : montrer l'État comme demandé ;
 *  - comparer : ouvrir la comparaison de deux cartes sur cet État, à ces deux années (`unite` : clé de cadrage de l'outil de comparaison).
 */
export type ActionsFiche = {
  voirSurLaCarte?: (vue: VueDemandee) => void;
  comparer?: (demande: { unite: string | null; anneeA: number; anneeB: number }) => void;
  /** Bouton qui referme simplement la fiche pour revenir à l'écran d'origine (ex. une frise). */
  retour?: { libelle: string };
};

const BASE = import.meta.env.BASE_URL + "data/historique/";
const URL_CLIOPATRIA = "https://github.com/Seshat-Global-History-Databank/cliopatria";
const URL_ARTICLE = "https://doi.org/10.1038/s41597-025-04516-9";
const URL_LICENCE = "https://creativecommons.org/licenses/by/4.0/";
const SVG_NS = "http://www.w3.org/2000/svg";

// ---------- Données propres à la fiche : les sources des lignées de couleurs ----------

let promesseSources: Promise<FamillesSources | null> | null = null;

/** Sources des lignées (familles_sources.json). Jamais bloquant : sans lui, la fiche dit simplement que les sources n'ont pas pu être chargées. */
function chargerSources(): Promise<FamillesSources | null> {
  promesseSources ??= fetch(BASE + "familles_sources.json")
    .then((r) => {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json() as Promise<FamillesSources>;
    })
    .catch((e) => {
      console.warn("Fiche d'État : sources des lignées indisponibles", e);
      promesseSources = null; // permet de réessayer à la prochaine ouverture
      return null;
    });
  return promesseSources;
}

// ---------- Petits outils pour construire l'écran (jamais de innerHTML sur des données) ----------

type Enfant = Node | string | null | undefined | false;

function el<K extends keyof HTMLElementTagNameMap>(balise: K, classe: string | null, ...enfants: Enfant[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(balise);
  if (classe) e.className = classe;
  for (const c of enfants) if (c) e.append(c);
  return e;
}

function bouton(texte: string, classe: string, surClic: () => void, titre?: string): HTMLButtonElement {
  const b = el("button", classe, texte);
  b.type = "button";
  if (titre) b.title = titre;
  b.addEventListener("click", surClic);
  return b;
}

function svg<K extends keyof SVGElementTagNameMap>(balise: K, attributs: Record<string, string | number>, ...enfants: (Node | string)[]): SVGElementTagNameMap[K] {
  const e = document.createElementNS(SVG_NS, balise);
  for (const [k, v] of Object.entries(attributs)) e.setAttribute(k, String(v));
  for (const c of enfants) e.append(c);
  return e;
}

/** Un lien vers l'extérieur (nouvel onglet) ; si l'adresse n'est pas http(s), seulement le texte. */
function lien(texte: string, url: string): Node {
  if (!lienAcceptable(url)) return document.createTextNode(texte);
  const a = el("a", null, texte);
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  return a;
}

function pastille(couleur: string, contour: string, classe: string): HTMLElement {
  const p = el("span", classe);
  p.setAttribute("aria-hidden", "true");
  p.style.background = couleur;
  p.style.borderColor = contour;
  return p;
}

const nombreFr = (n: number): string => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u202f");

function dateLisible(iso: string): string {
  const d = new Date(iso + "T12:00:00");
  return Number.isNaN(d.getTime()) ? iso : (globalThis.atlasFormats?.instant(d) ?? d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }));
}

/** « ≈ 629 000 km² » : le signe « ≈ » rappelle que la valeur est arrondie (3 chiffres) et vient de contours simplifiés. */
const aireTexte = (km2: number): string => "≈\u00a0" + formaterAire(km2);

// ---------- L'écran ----------

type Etape = { meta: number; annee: number };

class EcranFiche {
  private readonly racine: HTMLElement;
  private readonly haut: HTMLElement;
  private readonly corps: HTMLElement;
  private donnees: DonneesHistoriques | null = null;
  private sources: FamillesSources | null = null;
  private drapeaux: Drapeaux | null = null;
  private actions: ActionsFiche = {};
  private pile: Etape[] = [];
  private declencheur: HTMLElement | null = null;
  private observateur: ResizeObserver | null = null;
  // Modification de la fiche (éditeur commun des fiches du site, voir historiqueFicheEdition.ts)
  private edition = false; // la fiche affichée est en cours de modification
  private nonEnregistre = false; // il y a des modifications pas encore enregistrées
  private confirmation = false; // afficher « modifications enregistrées » au prochain dessin
  private persos = new Map<string, SectionEd[] | null | "echec">(); // fiches modifiées déjà lues, par clé d'État
  private demande = 0; // numéro de la dernière demande « voir sur la carte » : une réponse en retard ne doit pas déclencher l'action

  constructor() {
    this.racine = el("div", "fe");
    this.racine.id = "fiche-etat-view";
    this.racine.setAttribute("role", "dialog");
    this.racine.setAttribute("aria-modal", "true");
    this.racine.setAttribute("aria-label", "Fiche d'un État historique");
    this.racine.tabIndex = -1; // reçoit le focus à l'ouverture
    this.haut = el("header", "fe-haut");
    this.corps = el("div", "fe-contenu");
    this.racine.append(this.haut, this.corps);
    document.body.append(this.racine);
    // Le clavier reste dans la fiche (elle est annoncée comme une fenêtre modale) : Tab boucle du dernier élément au premier, et inversement.
    this.racine.addEventListener("keydown", (e) => {
      if (e.key !== "Tab") return;
      const elements = [...this.racine.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), summary, [tabindex='0']")].filter((x) => x.getClientRects().length > 0);
      const premier = elements[0];
      const dernier = elements[elements.length - 1];
      if (!premier || !dernier) return;
      const actif = document.activeElement;
      if (e.shiftKey && (actif === premier || actif === this.racine)) {
        e.preventDefault();
        dernier.focus();
      } else if (!e.shiftKey && actif === dernier) {
        e.preventDefault();
        premier.focus();
      }
    });
    // Capture : tant que la fiche est ouverte, « Échap » ne ferme QUE la fiche (pas la comparaison ni la carte historique en dessous).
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

  estOuverte(): boolean {
    return this.racine.classList.contains("open");
  }

  fermer(): void {
    // Modifications non enregistrées : on demande avant de les perdre
    if (this.estOuverte() && this.nonEnregistre && !window.confirm("Des modifications de cette fiche ne sont pas enregistrées. Quitter quand même et les perdre ?")) return;
    this.finEdition();
    const etait = this.estOuverte();
    this.racine.classList.remove("open");
    this.demande++;
    this.observateur?.disconnect();
    this.pile = [];
    if (etait) this.declencheur?.focus?.({ preventScroll: true });
    this.declencheur = null;
  }

  private finEdition(): void {
    this.edition = false;
    this.nonEnregistre = false;
    this.confirmation = false;
    protegerSortie(false);
  }

  async ouvrir(demande: DemandeFiche, actions: ActionsFiche): Promise<void> {
    if (this.estOuverte() && this.nonEnregistre) {
      if (!window.confirm("Des modifications de la fiche ouverte ne sont pas enregistrées. Ouvrir une autre fiche et les perdre ?")) return;
    }
    this.finEdition();
    if (!this.estOuverte()) this.declencheur = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    this.actions = actions;
    this.pile = [{ meta: demande.meta, annee: demande.annee }];
    this.racine.classList.add("open");
    this.racine.focus({ preventScroll: true });
    this.afficherMessage("Chargement de la fiche…");
    try {
      this.donnees ??= await chargerDonnees();
      this.sources ??= await chargerSources();
      this.drapeaux ??= await chargerDrapeaux(); // jamais bloquant (null si indisponible)
    } catch {
      this.afficherErreur(demande);
      return;
    }
    if (!this.estOuverte()) return; // fermée pendant le chargement
    this.rendre(false);
  }

  // ---------- navigation entre États ----------

  private aller(etape: Etape): void {
    this.pile.push(etape);
    this.rendre(true);
  }

  private retour(): void {
    if (this.pile.length < 2) return;
    this.pile.pop();
    this.rendre(true);
  }

  // ---------- messages ----------

  private afficherMessage(texte: string): void {
    this.haut.replaceChildren(this.boutonFermer());
    this.corps.replaceChildren(el("p", "fe-etat-vide", texte));
  }

  private afficherErreur(demande: DemandeFiche): void {
    this.haut.replaceChildren(this.boutonFermer());
    const p = el("p", "fe-etat-vide", "Impossible de charger les données de la carte historique (connexion réseau ?). ");
    p.setAttribute("role", "alert");
    p.append(bouton("Réessayer", "btn-small", () => void this.ouvrir(demande, this.actions)));
    this.corps.replaceChildren(p);
  }

  private boutonFermer(): HTMLButtonElement {
    const b = el("button", "close-x");
    b.type = "button";
    b.id = "fiche-etat-close";
    b.setAttribute("aria-label", "Fermer la fiche");
    b.addEventListener("click", () => this.fermer());
    return b;
  }

  // ---------- dessin d'une fiche ----------

  private rendre(deplacerFocus: boolean): void {
    const d = this.donnees;
    const etape = this.pile[this.pile.length - 1];
    if (!d || !etape) return;
    const etat = construireEtat(d.index, d.nomsFr, d.couleurs, etape.meta, etape.annee);
    this.observateur?.disconnect();
    if (!etat) {
      this.afficherMessage("Cet État n'a pas été trouvé dans les données.");
      return;
    }
    // Barre du haut : retour (si on a navigué dans la lignée), nom de l'écran, fermeture
    const precedent = this.pile.length > 1 ? construireEtat(d.index, d.nomsFr, d.couleurs, this.pile[this.pile.length - 2].meta, this.pile[this.pile.length - 2].annee) : null;
    const retour = precedent ? bouton(`← ${precedent.nom}`, "btn-small fe-retour", () => this.retour(), "Revenir à la fiche précédente") : null;
    this.haut.replaceChildren(...[retour, el("span", "fe-haut-titre", "Fiche d'État"), this.boutonFermer()].filter((n): n is HTMLElement => !!n));
    const titre = el("h2", "fe-titre", etat.nom);
    titre.tabIndex = -1;
    const zoneGraphique = el("div", "fe-graphique");
    // Fiche modifiée de CET État (clé : nom d'origine, identifiant, première année) — jamais celle d'un autre État ni d'une autre période
    const cle = cleEtat(etat.nomSource, d.index.meta[etat.meta][2] ?? "", etat.existence.debut);
    const perso = this.persos.get(cle);
    if (perso === undefined) {
      // pas encore lue : on la demande, puis on redessine cette même fiche (sans bloquer l'affichage)
      this.persos.set(cle, null);
      void chargerFicheEtat(cle).then(
        (lue) => this.apresChargement(cle, lue, etape),
        () => this.apresChargement(cle, "echec", etape),
      );
    }
    if (this.edition) {
      const bref = this.enBref(etat);
      const edit = editeurEtat({
        cle,
        depart: (perso && perso !== "echec" ? perso : null) ?? sectionsDepartEtat(bref),
        modifiee: !!perso && perso !== "echec",
        termine: (apres) => {
          this.persos.set(cle, apres);
          this.nonEnregistre = false;
          protegerSortie(false);
          this.edition = false;
          this.confirmation = true;
          this.rendre(false);
        },
        annuler: () => {
          this.finEdition();
          this.rendre(false);
        },
        surChangement: (modifie) => {
          this.nonEnregistre = modifie;
          protegerSortie(modifie);
        },
      });
      this.corps.replaceChildren(this.bandeau(etat, titre), el("div", "fe-corps", edit));
      this.racine.scrollTop = 0;
      return;
    }
    const brefAffiche = perso && perso !== "echec" ? el("div", null, ...perso.map(sectionModifiee)) : this.enBref(etat);
    const corps = el("div", "fe-corps", brefAffiche, this.auFilDuTemps(etat, zoneGraphique), this.couleurEtLignee(etat), this.references(etat));
    if (perso === "echec") corps.prepend(el("p", "fe-ecarte", "La version modifiée de cette fiche n'a pas pu être chargée (connexion réseau ?)."));
    this.corps.replaceChildren(this.bandeau(etat, titre, cle), corps);
    if (this.confirmation) {
      this.confirmation = false;
      const m = this.corps.querySelector<HTMLElement>(".fe-message");
      if (m) {
        m.textContent = "✓ Modifications enregistrées.";
        m.hidden = false;
      }
    }
    // Événements des frises du pays pendant l'existence de l'État (pontHistoire.ts).
    const frises = sectionFrises(etat.nomSource, etat.existence.debut, etat.existence.fin, () => this.fermer());
    if (frises) corps.children[1]?.before(frises);
    this.racine.scrollTop = 0;
    if (deplacerFocus) titre.focus({ preventScroll: true });
    // Le graphique suit la largeur de l'écran (fenêtre redimensionnée, téléphone tourné…)
    this.dessinerGraphiqueSiPresent(etat, zoneGraphique);
    if (zoneGraphique.isConnected) {
      let largeur = zoneGraphique.clientWidth;
      this.observateur = new ResizeObserver(() => {
        if (Math.abs(zoneGraphique.clientWidth - largeur) < 2) return;
        largeur = zoneGraphique.clientWidth;
        this.dessinerGraphiqueSiPresent(etat, zoneGraphique);
      });
      this.observateur.observe(zoneGraphique);
    }
  }

  /** Une fiche modifiée vient d'être lue : on redessine, seulement si c'est toujours la fiche affichée et qu'on n'est pas en train d'écrire. */
  private apresChargement(cle: string, lue: SectionEd[] | null | "echec", etape: Etape): void {
    this.persos.set(cle, lue);
    if (!this.estOuverte() || this.edition || this.pile[this.pile.length - 1] !== etape) return;
    if (lue !== null) this.rendre(false);
  }

  private bandeau(etat: EtatFiche, titre: HTMLElement, cle?: string): HTMLElement {
    const lignes = indexerLignes(this.donnees!.index).parMeta.get(etat.meta) ?? [];
    const anneeCarte = anneeLaPlusProche(lignes, etat.anneeReference) ?? etat.anneeReference;
    const identite = el("div", "fe-identite", el("p", "fe-surtitre", "État historique"), titre);
    identite.append(el("p", "fe-periode", formatExistence(etat.existence.debut, etat.existence.fin)));
    const actions = el("div", "fe-actions");
    const message = el("p", "fe-message");
    message.setAttribute("role", "status");
    message.hidden = true;
    if (this.actions.voirSurLaCarte) {
      actions.append(bouton(`Voir sur la carte en ${formatAnnee(anneeCarte)}`, "btn-primary", () => void this.voirSurLaCarte(etat, anneeCarte, message), "Ferme la fiche et montre cet État sur la carte historique"));
    }
    if (this.actions.comparer && etat.existence.debut < etat.existence.fin) {
      actions.append(
        bouton(`Comparer ${formatAnnee(etat.existence.debut)} et ${formatAnnee(etat.existence.fin)}`, "btn-small", () => this.comparer(etat), "Deux cartes côte à côte : cet État à sa première et à sa dernière année"),
      );
    }
    if (cle && !this.edition) {
      // Même bouton et même droits que les autres fiches modifiables (classe « edit-control » : visible pour qui peut modifier)
      const modifier = bouton("Modifier la fiche", "btn-small edit-control fe-modifier", () => {
        this.edition = true;
        this.rendre(false);
      }, "Modifier le contenu de la fiche de cet État");
      actions.append(modifier);
    }
    if (this.actions.retour) actions.append(bouton(this.actions.retour.libelle, "btn-small", () => this.fermer()));
    // Le drapeau en vigueur À L'ANNÉE de la fiche (jamais le drapeau actuel) : voir historiqueDrapeau.ts
    const drapeau = blocDrapeau(this.drapeaux, cleDrapeau(this.donnees!.index.meta[etat.meta][2], this.donnees!.index.noms[this.donnees!.index.meta[etat.meta][0]]), etat.anneeReference, etat.nom);
    // Favori : l'État est repéré par son nom d'origine et son identifiant (l'ordre des données peut changer).
    actions.append(boutonFavori({ ref: `etat:${etat.nomSource}|${this.donnees!.index.meta[etat.meta][2]}`, titre: etat.nom, type: "État historique", contexte: formatExistence(etat.existence.debut, etat.existence.fin) }));
    const interieur = el("div", "fe-bandeau-in", drapeau, pastille(etat.couleur, etat.contour, "fe-pastille"), identite);
    if (actions.childNodes.length > 0) interieur.append(actions);
    const bandeau = el("div", "fe-bandeau", interieur, message);
    bandeau.style.setProperty("--fe-couleur", etat.couleur);
    bandeau.style.setProperty("--fe-contour", etat.contour);
    return bandeau;
  }

  /** Les faits principaux, une ligne chacun. */
  private enBref(etat: EtatFiche): HTMLElement {
    const lignes = el("dl", "fe-bref");
    const ajouter = (libelle: string, ...valeur: Enfant[]) => lignes.append(el("dt", null, libelle), el("dd", null, ...valeur));
    ajouter("Existence sur la carte", formatPeriode(etat.existence.debut, etat.existence.fin) + (etat.existence.fin >= 2024 ? " (jusqu'à la fin des données)" : ""));
    const seg = this.segmentA(etat, etat.anneeReference);
    if (seg && etat.segments.length > 1) ajouter(`Superficie en ${formatAnnee(etat.anneeReference)}`, aireTexte(seg.aire));
    if (etat.segments.length === 1) ajouter("Superficie", aireTexte(etat.segments[0].aire));
    if (etat.segments.length > 1) {
      ajouter("Plus grande étendue", `${aireTexte(etat.aireMax.aire)} (dès ${formatAnnee(etat.aireMax.annee)})`);
      if (etat.aireMin.aire !== etat.aireMax.aire) ajouter("Plus petite étendue", `${aireTexte(etat.aireMin.aire)} (dès ${formatAnnee(etat.aireMin.annee)})`);
    }
    if (etat.appartenances.length > 0) {
      const liste = el("ul", "fe-liste-simple");
      for (const a of etat.appartenances) liste.append(el("li", null, `${a.nom} (${formatPeriode(a.debut, a.fin)})`));
      ajouter("Rangé par Cliopatria dans l'ensemble", liste);
    }
    const couleur = etat.lignee ? `lignée « ${etat.lignee.libelle} »` : etat.ensembleCouleur ? `ensemble « ${etat.ensembleCouleur} »` : "couleur propre à cet État";
    ajouter("Couleur sur la carte", el("span", "fe-couleur-ligne", pastille(etat.couleur, etat.contour, "fe-point"), couleur));
    if (etat.homonymes.length > 0) {
      const liste = el("ul", "fe-liste-simple");
      for (const h of etat.homonymes) {
        liste.append(
          el("li", null, bouton(`${etat.nom} (${formatPeriode(h.debut, h.fin)})`, "fe-lien-bouton", () => this.aller({ meta: h.meta, annee: h.debut }), "Ouvrir la fiche de cet autre État du même nom")),
        );
      }
      ajouter(
        "Autres États du même nom",
        liste,
        el("p", "fe-note", "Cliopatria découpe parfois un même royaume en plusieurs périodes, ou donne le même nom à des États différents : chacun a sa fiche."),
      );
    }
    return el("section", "fe-section", el("h3", null, "En bref"), lignes);
  }

  private segmentA(etat: EtatFiche, annee: number): Segment | undefined {
    return etat.segments.find((s) => s.debut <= annee && annee <= s.fin);
  }

  private auFilDuTemps(etat: EtatFiche, zoneGraphique: HTMLElement): HTMLElement {
    const section = el("section", "fe-section", el("h3", null, "Superficie au fil du temps"));
    if (etat.segments.length < 2) {
      section.append(
        el("p", null, etat.segments.length === 1 ? `Un seul contour sur toute l'existence de l'État : ${aireTexte(etat.segments[0].aire)}.` : "Aucun contour n'est dessiné pour cet État."),
        this.noteSuperficie(),
      );
      return section;
    }
    section.append(
      zoneGraphique,
      this.tableau(etat),
      this.noteSuperficie(),
    );
    return section;
  }

  private noteSuperficie(): HTMLElement {
    return el(
      "p",
      "fe-note-bas",
      "Superficie : valeur « Area » que Cliopatria donne pour chaque contour, arrondie à 3 chiffres ; ce site ne la recalcule pas. Quand l'État est dessiné en plusieurs morceaux la même année (par exemple des territoires éloignés), ils sont additionnés. C'est un ordre de grandeur issu de contours simplifiés, pas une mesure officielle.",
    );
  }

  private tableau(etat: EtatFiche): HTMLElement {
    const corps = el("tbody", null);
    for (const s of etat.segments) {
      const courant = s.debut <= etat.anneeReference && etat.anneeReference <= s.fin;
      const ligne = el("tr", courant ? "courant" : null);
      if (courant) ligne.setAttribute("aria-current", "true");
      ligne.append(el("th", null, formatPeriode(s.debut, s.fin)), el("td", null, aireTexte(s.aire)), el("td", "fe-num", String(s.morceaux)));
      const cellule = el("td", "fe-cell-action");
      if (this.actions.voirSurLaCarte) {
        cellule.append(bouton("Voir", "btn-small", () => void this.voirSurLaCarte(etat, s.debut, null), `Voir sur la carte en ${formatAnnee(s.debut)}`));
      }
      ligne.append(cellule);
      corps.append(ligne);
    }
    const tete = el("thead", null, el("tr", null, el("th", null, "Période"), el("th", null, "Superficie"), el("th", "fe-num", "Morceaux"), el("th", null, el("span", "fe-cache", "Action"))));
    const table = el("table", "fe-table", tete, corps);
    const defil = el("div", "fe-table-defil", table);
    defil.tabIndex = 0;
    defil.setAttribute("role", "region");
    defil.setAttribute("aria-label", `Détail des contours de ${etat.nom}`);
    return defil;
  }

  // ---------- graphique ----------

  private dessinerGraphiqueSiPresent(etat: EtatFiche, zone: HTMLElement): void {
    if (etat.segments.length < 2) return;
    zone.replaceChildren(this.graphique(etat, Math.max(300, Math.floor(zone.clientWidth || 700))));
  }

  private graphique(etat: EtatFiche, largeur: number): SVGElement {
    const hauteur = 230;
    const echelle = echelleAires(etat.aireMax.aire);
    const etiquettes = echelle.ticks.map((v) => nombreFr(v));
    const marge = { g: Math.max(...etiquettes.map((t) => t.length)) * 6.8 + 14, d: 12, h: 12, b: 28 };
    const x0 = etat.existence.debut;
    const x1 = Math.max(etat.existence.fin + 1, x0 + 1);
    const X = (a: number) => marge.g + ((a - x0) / (x1 - x0)) * (largeur - marge.g - marge.d);
    const bas = hauteur - marge.b;
    const Y = (v: number) => bas - (v / echelle.haut) * (bas - marge.h);
    const racine = svg("svg", { viewBox: `0 0 ${largeur} ${hauteur}`, width: largeur, height: hauteur, class: "fe-svg", role: "img" });
    racine.setAttribute(
      "aria-label",
      `Graphique de la superficie de ${etat.nom} de ${formatAnnee(x0)} à ${formatAnnee(etat.existence.fin)} : de ${aireTexte(etat.aireMin.aire)} à ${aireTexte(etat.aireMax.aire)}. Le détail est dans le tableau juste en dessous.`,
    );
    echelle.ticks.forEach((v, i) => {
      racine.append(
        svg("line", { x1: marge.g, x2: largeur - marge.d, y1: Y(v), y2: Y(v), class: v === 0 ? "fe-axe" : "fe-grille" }),
        svg("text", { x: marge.g - 6, y: Y(v) + 4, class: "fe-etiquette", "text-anchor": "end" }, etiquettes[i]),
      );
    });
    const nbAnnees = Math.max(2, Math.floor((largeur - marge.g - marge.d) / 96));
    for (const a of ticksAnnees(x0, x1 - 1, nbAnnees)) {
      racine.append(
        svg("line", { x1: X(a), x2: X(a), y1: bas, y2: bas + 4, class: "fe-axe" }),
        svg("text", { x: X(a), y: bas + 17, class: "fe-etiquette", "text-anchor": "middle" }, formatAnnee(a)),
      );
    }
    for (const s of etat.segments) {
      const x = X(s.debut);
      const rect = svg("rect", {
        x,
        y: Y(s.aire),
        width: Math.max(1, X(s.fin + 1) - x),
        height: Math.max(0, bas - Y(s.aire)),
        fill: s.couleur,
        stroke: s.contour,
        class: "fe-barre",
      });
      rect.append(svg("title", {}, `${formatPeriode(s.debut, s.fin)} : ${aireTexte(s.aire)}${s.morceaux > 1 ? ` (${s.morceaux} morceaux)` : ""}`));
      racine.append(rect);
    }
    const xr = X(etat.anneeReference + 0.5);
    racine.append(svg("line", { x1: xr, x2: xr, y1: marge.h, y2: bas, class: "fe-repere" }));
    return racine;
  }

  // ---------- couleur, lignée et sources ----------

  private couleurEtLignee(etat: EtatFiche): HTMLElement {
    const section = el("section", "fe-section", el("h3", null, "Couleur et lignée"));
    const exclu = exclusionDe(this.sources, etat.nomSource);
    if (!etat.lignee) {
      section.append(
        el(
          "p",
          null,
          etat.ensembleCouleur
            ? `Cet État n'est rangé dans aucune lignée de couleurs. Sa couleur vient de l'ensemble « ${etat.ensembleCouleur} » auquel Cliopatria le rattache.`
            : "Cet État n'est rangé dans aucune lignée de couleurs : sa couleur lui est propre.",
        ),
      );
      if (exclu) {
        section.append(el("p", "fe-ecarte", el("strong", null, `Écarté de la lignée « ${exclu.famille} » : `), exclu.raison));
      }
      return section;
    }
    const { libelle, cle, membres } = etat.lignee;
    const famille = this.sources?.familles[cle];
    section.append(
      el("p", null, "Les États de cette lignée (ce que le site appelle une « famille de couleurs ») partagent une même couleur de base sur la carte, avec une nuance par régime. ", el("strong", null, "C'est un regroupement de couleurs (convention enseignée) : ce n'est pas une affirmation de filiation juridique.")),
      el("p", "fe-lignee-nom", libelle),
    );
    const parts = famille ? separerMembres(membres, famille.principaux) : { principaux: membres, autres: [] as MembreLignee[] };
    section.append(this.listeMembres(parts.principaux, "Les régimes de la lignée, dans l'ordre où ils apparaissent"));
    if (parts.autres.length > 0) {
      const details = el("details", "fe-details", el("summary", null, `Autres États rangés dans cette lignée (${parts.autres.length})`), this.listeMembres(parts.autres, "Autres États rangés dans la lignée"));
      section.append(details);
    }
    if (famille?.note) section.append(el("p", "fe-note", el("strong", null, "Remarque de convention. "), famille.note));
    if (famille && famille.exclus.length > 0) {
      const liste = el("ul", "fe-liste-simple");
      const d = this.donnees!;
      for (const x of famille.exclus) liste.append(el("li", null, el("strong", null, `${d.nomsFr?.fr[x.nom] ?? x.nom} : `), x.raison));
      section.append(el("details", "fe-details", el("summary", null, `États écartés de cette lignée (${famille.exclus.length})`), liste));
    }
    // Les sources de la lignée sont regroupées dans la section « Sources » en bas de la fiche (demande de Martin, 2026-12-29).
    return section;
  }

  private listeMembres(membres: MembreLignee[], libelleListe: string): HTMLElement {
    const liste = el("ol", "fe-membres");
    liste.setAttribute("aria-label", libelleListe);
    const d = this.donnees!;
    for (const m of membres) {
      const contenu = [pastille(m.couleur, m.contour, "fe-point"), el("span", "fe-membre-nom", m.nom), el("span", "fe-membre-periode", formatPeriode(m.debut, m.fin))];
      if (m.courant) {
        const courant = el("li", "courant", ...contenu);
        courant.setAttribute("aria-current", "true");
        liste.append(courant);
        continue;
      }
      const b = el("button", "fe-membre", ...contenu);
      b.type = "button";
      b.title = "Ouvrir la fiche de cet État";
      b.addEventListener("click", () => {
        const meta = choisirMeta(d.index, m.nomSource, m.debut);
        if (meta !== null) this.aller({ meta, annee: m.debut });
      });
      liste.append(el("li", null, b));
    }
    return liste;
  }

  private blocSources(sources: SourceFamille[], libelle: string): HTMLElement {
    const nbUniv = sources.filter((s) => s.type === "universitaire").length;
    const liste = el("ol", "fe-sources");
    for (const s of sources) {
      liste.append(
        el(
          "li",
          "fe-source",
          el("span", `fe-type ${s.type === "universitaire" ? "univ" : "ref"}`, s.type === "universitaire" ? "Universitaire" : "Ouvrage de référence"),
          " ",
          lien(s.titre, s.url),
          el("p", "fe-constat", s.constat),
          el("p", "fe-verifie", `Page contrôlée le ${dateLisible(s.verifie)}`),
        ),
      );
    }
    return el(
      "details",
      "fe-details fe-details-sources",
      el("summary", null, `Sources qui justifient cette lignée (${sources.length}, dont ${nbUniv} universitaire${nbUniv > 1 ? "s" : ""})`),
      el("p", "fe-note", `Règle du site : une lignée n'est regroupée que si au moins une source universitaire ET un ouvrage de référence l'admettent. Wikipédia et Wikidata ne comptent jamais. Pour « ${libelle} » :`),
      liste,
    );
  }

  // ---------- références ----------

  private references(etat: EtatFiche): HTMLElement {
    const section = el("section", "fe-section", el("h3", null, "Sources"));
    if (etat.lignee) {
      const famille = this.sources?.familles[etat.lignee.cle];
      if (famille) section.append(this.blocSources(famille.sources, etat.lignee.libelle));
      else section.append(el("p", "fe-note", "Les sources de cette lignée n'ont pas pu être chargées (connexion réseau ?). Elles sont aussi dans le dépôt du site (docs/sources/historique_familles.md)."));
    }
    if (etat.wikipedia || etat.wikidata) {
      const liste = el("ul", "fe-liste-simple");
      if (etat.wikipedia) liste.append(el("li", null, lien("Wikipédia (en anglais)", etat.wikipedia)));
      if (etat.wikidata) liste.append(el("li", null, lien("Wikidata", etat.wikidata)));
      section.append(el("p", null, "Pistes de lecture, non contrôlées par ce site (Wikipédia et Wikidata ne servent jamais de preuve ici) :"), liste);
    }
    section.append(
      el(
        "p",
        "fe-note-bas",
        "Contours, dates et superficies : ",
        lien("Cliopatria", URL_CLIOPATRIA),
        " v0.2.1 — Seshat Global History Databank (Bennett et al., ",
        lien("Scientific Data, 2025", URL_ARTICLE),
        "), licence ",
        lien("CC BY 4.0", URL_LICENCE),
        ". Les frontières et les dates du passé sont débattues : ces données montrent une version possible, avec des contours simplifiés.",
      ),
    );
    return section;
  }

  // ---------- actions vers l'écran d'origine ----------

  /** Montre l'État sur la carte : charge son territoire de l'année pour savoir où cadrer, ferme la fiche, puis appelle l'écran d'origine. */
  private async voirSurLaCarte(etat: EtatFiche, annee: number, message: HTMLElement | null): Promise<void> {
    const voir = this.actions.voirSurLaCarte;
    const d = this.donnees;
    if (!voir || !d) return;
    const mon = ++this.demande;
    const presentes = lignesPrincipales(lignesALAnneeParmi(indexerLignes(d.index).parMeta.get(etat.meta) ?? [], annee));
    let boite: Boite | null = null;
    try {
      await assurerTraces(d.index, presentes);
      const boites = presentes.map((l) => decoderLigne(d.index, l)?.boite).filter((b): b is Boite => !!b);
      const union = boiteUnion(boites);
      boite = union ? bornerBoite(elargirBoite(union, 0.12)) : null;
    } catch {
      if (mon === this.demande && message) {
        message.hidden = false;
        message.textContent = "Impossible de charger le territoire de cet État (connexion réseau ?). La carte sera ouverte à cette date sans cadrage.";
      }
      boite = null;
    }
    if (mon !== this.demande || !this.estOuverte()) return; // la personne a fermé la fiche ou demandé autre chose entre-temps
    const unite = uniteDeCadrage(d.couleurs, etat.nomSource);
    this.fermer();
    voir({ annee, boite, nom: etat.nom, unite });
  }

  private comparer(etat: EtatFiche): void {
    const comparer = this.actions.comparer;
    if (!comparer) return;
    const unite = uniteDeCadrage(this.donnees?.couleurs ?? null, etat.nomSource);
    this.fermer();
    comparer({ unite, anneeA: etat.existence.debut, anneeB: etat.existence.fin });
  }
}

let ecran: EcranFiche | null = null;

/** Ouvre la fiche d'un État (crée l'écran à la première ouverture). */
export function ouvrirFiche(demande: DemandeFiche, actions: ActionsFiche = {}): Promise<void> {
  ecran ??= new EcranFiche();
  return ecran.ouvrir(demande, actions);
}

/** Rouvre une fiche depuis les favoris, à la première année de l'État. */
export async function ouvrirFicheParNom(nomSource: string, identifiant: string): Promise<void> {
  const { index } = await chargerDonnees();
  const { parNom, parMeta } = indexerLignes(index);
  const metas = [...new Set((parNom.get(nomSource) ?? []).map((l) => l[0]))];
  const meta = metas.find((m) => index.meta[m][2] === identifiant) ?? metas[0];
  if (meta === undefined) return;
  await ouvrirFiche({ meta, annee: periodeDeLignes(parMeta.get(meta)!).debut });
}
