// ---------------------------------------------------------------------------
// Comparaison de deux cartes historiques, côte à côte — demande de Martin (2026-11-12 : « comparer deux dates côte à côte »,
// puis 2026-12-26, 01 h 19 : « avec la possibilité de comparer des pays (un même pays aussi), des régions géographiques etc. »).
//
// Chaque côté (A et B) a SA date et SA zone :
//  - un même pays à deux dates : même zone, deux dates (cartes « liées ») ;
//  - deux pays : chacun cadré sur son territoire, au même moment ou à des moments différents (« indépendantes » ou « même échelle ») ;
//  - deux régions : deux cadres préréglés.
// Les calculs (zones, échelle réelle, recherche, étiquettes) sont dans historiqueComparaisonModel.ts ; la carte elle-même
// dans historiqueVue.ts. Ce fichier ne fait que l'écran et le lien entre les deux cartes.
// Ouvert depuis le bouton « Comparer » de la carte historique (historiqueComparaisonLien.ts).
// ---------------------------------------------------------------------------

import L from "leaflet";
import { ANNEE_MAX, ANNEE_MIN, bornerAnnee, formatAnnee, formatPeriode, nomAffiche, nomDeLigne, periodeEntite } from "./historiqueModel";
import type { Ligne } from "./historiqueModel";
import { assurerTraces } from "./historiqueData";
import { chargerDonnees, creerVue, decoderLigne } from "./historiqueVue";
import type { DonneesHistoriques, VueHistorique } from "./historiqueVue";
import {
  ZONES,
  anneeLaPlusProche,
  anneeParDefautDeB,
  boiteUnion,
  boiteTresEtendue,
  bornerBoite,
  bornesDeLignes,
  centreBoite,
  chercherUnites,
  detailUnite,
  elargirBoite,
  indexerEtatsRanges,
  indexerUnites,
  lignesALAnneeParmi,
  lignesDeCadrage,
  lignesPrincipales,
  listerUnites,
  zoneParId,
  zoomEquateur,
  zoomEquateurCommun,
  zoomLocal,
} from "./historiqueComparaisonModel";
import type { Boite, Cote, InfoUnite, ModeLiaison, Unite } from "./historiqueComparaisonModel";
import { lignesDeTexte } from "./historiqueInfos";
import type { DescriptionLigne } from "./historiqueInfos";
import { boutonFiche } from "./historiqueFicheLien";
import type { ActionsFiche } from "./historiqueFiche";

export type DepartComparaison = {
  /** Année de la carte A. */
  annee: number;
  /** Zone affichée au départ (par défaut : le monde). */
  bornes: Boite | null;
  /** Année de la carte B (par défaut : un peu plus tard que A, voir anneeParDefautDeB). Demandée par la fiche d'un État. */
  anneeB?: number;
  /** Clé d'un « pays » (« f:france », « e:Osroene », « s:Kingdom of Prussia »…) sur lequel cadrer les deux cartes au départ. */
  unite?: string;
};

/**
 * Ce que montre une carte : une région préréglée ou un « pays » (unité de couleur). `herite` : la personne l'a choisi sur l'AUTRE carte
 * et celle-ci le montre seulement parce que les deux cartes sont liées (elle n'a pas choisi ce lieu pour cette carte-ci).
 */
type Lieu = { cle: string; nom: string; herite?: boolean };

type EtatCote = {
  cote: Cote;
  racine: HTMLElement;
  vue: VueHistorique;
  annee: number;
  /** Dernière zone demandée pour ce côté (sert à régler l'échelle commune). */
  cadre: Boite;
  /** Région ou pays choisi pour ce côté (null au départ, et dès que la carte est déplacée à la main : seul un lieu choisi impose son échelle à l'autre carte). */
  lieu: Lieu | null;
  /** Numéro de la dernière demande de cadrage sur un pays : une réponse réseau en retard ne doit pas écraser une demande plus récente. */
  demande: number;
  curseur: HTMLInputElement;
  champAnnee: HTMLInputElement;
  etiquetteAnnee: HTMLElement;
  etiquetteLieu: HTMLElement;
  info: HTMLElement;
  message: HTMLElement;
  minuterie?: number;
  minuterieMessage?: number;
};

const PAS = [-100, -10, -1, 1, 10, 100];
const DELAI_CURSEUR_MS = 120;
const MARGE_CADRAGE = 16; // pixels laissés autour d'une zone cadrée

function htmlCote(cote: Cote): string {
  const L = cote.toUpperCase();
  return `
    <section class="cmp-cote" data-cote="${cote}" aria-label="Carte ${L}">
      <div class="cmp-commandes">
        <span class="cmp-pastille" aria-hidden="true">${L}</span>
        <input type="range" class="cmp-curseur" min="${ANNEE_MIN}" max="${ANNEE_MAX}" step="1" aria-label="Année de la carte ${L}">
        <label class="cmp-annee">Année <input type="number" class="cmp-annee-champ" min="${ANNEE_MIN}" max="${ANNEE_MAX}" step="1" title="Négatif = avant J.-C. (ex. −500)"></label>
        <span class="cmp-pas">${PAS.map((p) => `<button type="button" class="btn-small" data-pas="${p}" title="${p < 0 ? "Reculer" : "Avancer"} de ${Math.abs(p)} an${Math.abs(p) > 1 ? "s" : ""}">${p < 0 ? "−" : "+"}${Math.abs(p)}</button>`).join("")}</span>
      </div>
      <div class="cmp-commandes">
        <label class="cmp-zone">Région
          <select class="cmp-zone-select" aria-label="Aller à une région (carte ${L})">
            <option value="">Aller à…</option>
            ${ZONES.map((z) => `<option value="${z.id}">${z.nom}</option>`).join("")}
          </select>
        </label>
        <div class="cmp-recherche">
          <input type="search" class="cmp-recherche-champ" placeholder="Un pays, une lignée, un État…" autocomplete="off" spellcheck="false"
            role="combobox" aria-expanded="false" aria-autocomplete="list" aria-controls="cmp-liste-${cote}" aria-label="Chercher un pays, une lignée ou un État (carte ${L})">
          <ul class="cmp-resultats" id="cmp-liste-${cote}" role="listbox" hidden></ul>
        </div>
      </div>
      <div class="cmp-carte-zone">
        <div class="cmp-carte"></div>
        <div class="cmp-etiquette" aria-hidden="true"><span class="cmp-etiquette-annee"></span><span class="cmp-etiquette-lieu"></span></div>
        <div class="cmp-info" hidden></div>
        <p class="cmp-message" role="status" hidden></p>
      </div>
    </section>`;
}

const autre = (c: Cote): Cote => (c === "a" ? "b" : "a");

class EcranComparaison {
  private readonly racine: HTMLElement;
  private cotes: Record<Cote, EtatCote> | null = null;
  private donnees: DonneesHistoriques | null = null;
  private unites: Unite[] = [];
  private infos = new Map<string, InfoUnite>();
  private mode: ModeLiaison = "vue";
  private datesLiees = false;
  private verrou = false; // vrai pendant qu'une carte copie le mouvement de l'autre (évite l'écho)
  private cadrageProgramme = false; // vrai pendant un cadrage demandé par l'écran lui-même (ce n'est pas un déplacement « à la main »)
  private declencheur: HTMLElement | null = null; // l'élément qui avait le focus avant l'ouverture (on le lui rend à la fermeture)
  private observateur: ResizeObserver | null = null;

  constructor() {
    this.racine = document.createElement("div");
    this.racine.id = "comparaison-view";
    this.racine.className = "cmp";
    this.racine.setAttribute("role", "dialog");
    this.racine.tabIndex = -1; // reçoit le focus à l'ouverture (le clavier reste dans la comparaison)
    this.racine.setAttribute("aria-label", "Comparer deux cartes historiques");
    this.racine.innerHTML = `
      <header class="cmp-haut">
        <h2 class="cmp-titre">Comparer deux cartes</h2>
        <div class="cmp-reglages">
          <label>Cartes
            <select id="cmp-liaison" title="Comment les deux cartes se suivent quand on les déplace ou qu'on zoome">
              <option value="vue">liées : même zone, même zoom</option>
              <option value="echelle">à la même échelle réelle (km)</option>
              <option value="libre">indépendantes</option>
            </select>
          </label>
          <label class="cmp-case"><input type="checkbox" id="cmp-dates-liees"> Mêmes dates</label>
          <button type="button" class="btn-small" id="cmp-inverser" title="Échanger la carte A et la carte B">⇄ Inverser A et B</button>
        </div>
        <button type="button" id="comparaison-close" class="close-x" aria-label="Fermer la comparaison"></button>
      </header>
      <div class="cmp-cotes">${htmlCote("a")}${htmlCote("b")}</div>
      <p class="cmp-source muted">Données : <a href="https://github.com/Seshat-Global-History-Databank/cliopatria" target="_blank" rel="noopener">Cliopatria</a> v0.2.1 — Seshat Global History Databank (Bennett et al., <a href="https://doi.org/10.1038/s41597-025-04516-9" target="_blank" rel="noopener">Scientific Data, 2025</a>), licence <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a> ; contours simplifiés et calés sur la côte actuelle ; couleurs regroupées par convention (voir la carte historique). Les frontières et les dates du passé sont débattues : ces cartes montrent une version possible.</p>`;
    document.body.append(this.racine);
    this.racine.querySelector("#comparaison-close")!.addEventListener("click", () => this.fermer());
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this.estOuvert() && !(e.target as HTMLElement | null)?.closest(".cmp-recherche")) this.fermer();
    });
  }

  estOuvert(): boolean {
    return this.racine.classList.contains("open");
  }

  fermer(): void {
    const etaitOuvert = this.estOuvert();
    this.racine.classList.remove("open");
    if (etaitOuvert) this.declencheur?.focus?.({ preventScroll: true });
    this.declencheur = null;
  }

  /** Ouvre l'écran (la première fois : crée les deux cartes et charge les données). */
  async ouvrir(depart: DepartComparaison): Promise<void> {
    if (!this.estOuvert()) this.declencheur = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    this.racine.classList.add("open");
    this.racine.focus({ preventScroll: true });
    const anneeA = bornerAnnee(depart.annee);
    const bornes = bornerBoite(depart.bornes ?? ZONES[0].bornes);
    if (!this.cotes) this.creerCotes(anneeA, bornes);
    else this.recommencer(anneeA, bornes);
    if (depart.anneeB !== undefined) this.appliquerAnnee("b", depart.anneeB, true);
    try {
      this.donnees ??= await chargerDonnees();
      if (this.unites.length === 0) {
        this.unites = listerUnites(this.donnees.couleurs, this.donnees.nomsFr);
        this.infos = new Map([...indexerUnites(this.donnees.index, this.donnees.couleurs), ...indexerEtatsRanges(this.donnees.index, this.donnees.couleurs)]);
      }
    } catch {
      // Les cartes affichent elles-mêmes leur message d'erreur (voir surErreur) ; la recherche de pays restera vide.
    }
    const voulue = depart.unite ? this.unites.find((u) => u.cle === depart.unite) : undefined;
    if (voulue && this.estOuvert()) {
      this.cotes!.a.racine.querySelector<HTMLInputElement>(".cmp-recherche-champ")!.value = voulue.libelle;
      await this.cadrerSurUnite("a", voulue);
    }
  }

  // ---------- création ----------

  private creerCotes(anneeA: number, bornes: Boite): void {
    const annees: Record<Cote, number> = { a: anneeA, b: anneeParDefautDeB(anneeA) };
    const faire = (cote: Cote): EtatCote => {
      const racine = this.racine.querySelector<HTMLElement>(`.cmp-cote[data-cote="${cote}"]`)!;
      const q = <T extends HTMLElement>(s: string) => racine.querySelector<T>(s)!;
      const etiquetteAnnee = q(".cmp-etiquette-annee");
      const info = q(".cmp-info");
      const message = q(".cmp-message");
      const etat: EtatCote = {
        cote,
        racine,
        annee: annees[cote],
        cadre: bornes,
        lieu: null,
        demande: 0,
        curseur: q<HTMLInputElement>(".cmp-curseur"),
        champAnnee: q<HTMLInputElement>(".cmp-annee-champ"),
        etiquetteAnnee,
        etiquetteLieu: q(".cmp-etiquette-lieu"),
        info,
        message,
        vue: creerVue(q(".cmp-carte"), {
          annee: annees[cote],
          bornes,
          surClic: (ligne, description) => this.afficherInfo(cote, ligne, description),
          surFond: () => this.fermerInfo(cote),
          surChargement: (enCours) => etiquetteAnnee.classList.toggle("loading", enCours),
          surErreur: (erreur) => this.signaler(cote, erreur ? "Impossible de charger les données de cette année (connexion réseau ?)." : null, true),
        }),
      };
      return etat;
    };
    this.cotes = { a: faire("a"), b: faire("b") };
    for (const cote of ["a", "b"] as const) {
      this.brancherCote(cote);
      this.afficherAnnee(cote);
      this.cotes[cote].etiquetteLieu.textContent = "";
      void this.cotes[cote].vue.definirAnnee(this.cotes[cote].annee);
    }
    this.brancherLiaison();
    this.brancherReglages();
    // Les cartes suivent la taille de leur zone (fenêtre redimensionnée, écran étroit qui passe les cartes l'une sous l'autre…).
    this.observateur = new ResizeObserver(() => this.invalider());
    for (const cote of ["a", "b"] as const) this.observateur.observe(this.cotes[cote].racine.querySelector(".cmp-carte")!);
  }

  /** Réouverture : on repart de l'état de la carte historique (année, zone), comme à la première ouverture. */
  private recommencer(anneeA: number, bornes: Boite): void {
    const cotes = this.cotes!;
    this.mode = "vue";
    (this.racine.querySelector("#cmp-liaison") as HTMLSelectElement).value = "vue";
    this.datesLiees = false;
    (this.racine.querySelector("#cmp-dates-liees") as HTMLInputElement).checked = false;
    const annees: Record<Cote, number> = { a: anneeA, b: anneeParDefautDeB(anneeA) };
    this.invalider();
    for (const cote of ["a", "b"] as const) {
      const c = cotes[cote];
      c.annee = annees[cote];
      c.cadre = bornes;
      c.lieu = null;
      c.demande++;
      c.etiquetteLieu.textContent = "";
      c.racine.querySelector<HTMLInputElement>(".cmp-recherche-champ")!.value = ""; // le lieu choisi a été oublié : on efface aussi sa saisie
      this.fermerInfo(cote);
      this.signaler(cote, null);
      this.afficherAnnee(cote);
      void c.vue.definirAnnee(c.annee);
    }
    this.verrouiller(() => {
      for (const cote of ["a", "b"] as const) cotes[cote].vue.carte.fitBounds(bornes, { animate: false, padding: [MARGE_CADRAGE, MARGE_CADRAGE] });
    });
  }

  private invalider(): void {
    if (!this.cotes) return;
    this.verrouiller(() => {
      for (const cote of ["a", "b"] as const) this.cotes![cote].vue.carte.invalidateSize({ animate: false });
    });
  }

  private verrouiller(action: () => void): void {
    const avant = this.verrou;
    this.verrou = true;
    try {
      action();
    } finally {
      this.verrou = avant;
    }
  }

  // ---------- dates ----------

  private afficherAnnee(cote: Cote): void {
    const c = this.cotes![cote];
    c.curseur.value = String(c.annee);
    c.champAnnee.value = String(c.annee);
    c.etiquetteAnnee.textContent = formatAnnee(c.annee);
  }

  private appliquerAnnee(cote: Cote, annee: number, immediat: boolean): void {
    const c = this.cotes![cote];
    c.annee = bornerAnnee(annee);
    this.afficherAnnee(cote);
    window.clearTimeout(c.minuterie);
    if (immediat) void c.vue.definirAnnee(c.annee);
    else c.minuterie = window.setTimeout(() => void c.vue.definirAnnee(c.annee), DELAI_CURSEUR_MS);
  }

  private definirAnnee(cote: Cote, annee: number, immediat: boolean): void {
    this.appliquerAnnee(cote, annee, immediat);
    if (this.datesLiees) this.appliquerAnnee(autre(cote), annee, immediat);
  }

  // ---------- commandes d'un côté ----------

  private brancherCote(cote: Cote): void {
    const c = this.cotes![cote];
    c.curseur.addEventListener("input", () => this.definirAnnee(cote, parseInt(c.curseur.value, 10), false));
    c.champAnnee.addEventListener("change", () => {
      const n = parseInt(c.champAnnee.value, 10);
      this.definirAnnee(cote, Number.isNaN(n) ? c.annee : n, true);
    });
    c.racine.querySelectorAll<HTMLButtonElement>("button[data-pas]").forEach((b) => b.addEventListener("click", () => this.definirAnnee(cote, c.annee + parseInt(b.dataset.pas!, 10), true)));
    const choixZone = c.racine.querySelector<HTMLSelectElement>(".cmp-zone-select")!;
    choixZone.addEventListener("change", () => {
      const zone = zoneParId(choixZone.value);
      choixZone.value = "";
      if (!zone) return;
      c.demande++; // annule un cadrage sur un pays encore en cours de chargement
      this.signaler(cote, this.cadrer(cote, zone.bornes, { cle: `zone:${zone.id}`, nom: zone.nom }));
    });
    this.brancherRecherche(cote);
  }

  private brancherRecherche(cote: Cote): void {
    const c = this.cotes![cote];
    const champ = c.racine.querySelector<HTMLInputElement>(".cmp-recherche-champ")!;
    const liste = c.racine.querySelector<HTMLUListElement>(".cmp-resultats")!;
    let resultats: Unite[] = [];
    let actif = -1;
    const fermerListe = () => {
      liste.hidden = true;
      champ.setAttribute("aria-expanded", "false");
      champ.removeAttribute("aria-activedescendant");
    };
    const marquerActif = (i: number) => {
      actif = i;
      liste.querySelectorAll("li").forEach((li, k) => li.classList.toggle("actif", k === i));
      const li = liste.children[i] as HTMLElement | undefined;
      if (li) {
        champ.setAttribute("aria-activedescendant", li.id);
        li.scrollIntoView({ block: "nearest" });
      } else champ.removeAttribute("aria-activedescendant");
    };
    const choisir = (i: number) => {
      const u = resultats[i];
      if (!u) return;
      champ.value = u.libelle;
      fermerListe();
      void this.cadrerSurUnite(cote, u);
    };
    const rafraichir = () => {
      resultats = chercherUnites(this.unites, champ.value, 10);
      liste.replaceChildren();
      resultats.forEach((u, i) => {
        const li = document.createElement("li");
        li.id = `cmp-${cote}-res-${i}`;
        li.setAttribute("role", "option");
        const nom = document.createElement("span");
        nom.className = "cmp-res-nom";
        nom.textContent = u.libelle;
        const detail = document.createElement("span");
        detail.className = "cmp-res-detail";
        const info = this.infos.get(u.cle);
        const b = info ? bornesDeLignes(lignesDeCadrage(info)) : null;
        detail.textContent = detailUnite(u, b ? formatPeriode(b.debut, b.fin) : null);
        li.append(nom, detail);
        li.addEventListener("mousedown", (e) => {
          e.preventDefault(); // garde le focus dans le champ jusqu'au choix
          choisir(i);
        });
        liste.append(li);
      });
      const ouverte = resultats.length > 0;
      liste.hidden = !ouverte;
      champ.setAttribute("aria-expanded", String(ouverte));
      actif = -1;
    };
    champ.addEventListener("input", rafraichir);
    champ.addEventListener("focus", () => {
      if (champ.value.trim().length >= 2) rafraichir();
    });
    champ.addEventListener("blur", () => window.setTimeout(fermerListe, 120));
    champ.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" && resultats.length) {
        e.preventDefault();
        marquerActif((actif + 1) % resultats.length);
      } else if (e.key === "ArrowUp" && resultats.length) {
        e.preventDefault();
        marquerActif((actif - 1 + resultats.length) % resultats.length);
      } else if (e.key === "Enter") {
        e.preventDefault();
        choisir(actif >= 0 ? actif : 0);
      } else if (e.key === "Escape") {
        if (!liste.hidden) {
          e.stopPropagation();
          fermerListe();
        }
      }
    });
  }

  // ---------- cadrage et liaison ----------

  /**
   * Cadre un côté sur une zone ; selon la liaison, l'autre carte suit ou s'ajuste. Rend un message à montrer quand la liaison a changé.
   * Deux cartes « liées » montrent la même zone : si la personne choisit un AUTRE lieu pour la seconde carte, on passe seul à
   * « même échelle réelle » (chaque carte sur son lieu, à la même échelle), sans qu'elle ait à connaître le réglage.
   */
  private cadrer(cote: Cote, bornes: Boite, lieu: Lieu): string | null {
    const c = this.cotes![cote];
    const o = this.cotes![autre(cote)];
    let message: string | null = null;
    if (this.mode === "vue" && o.lieu && !o.lieu.herite && o.lieu.cle !== lieu.cle) {
      this.mode = "echelle";
      this.racine.querySelector<HTMLSelectElement>("#cmp-liaison")!.value = "echelle";
      message = "Deux lieux différents : les cartes passent à « même échelle réelle » (chacune reste sur son lieu).";
    }
    this.poserLieu(c, bornes, lieu);
    if (this.mode === "echelle") {
      this.cadrerMemeEchelle(cote);
      return message;
    }
    // En mode « liées », les deux cartes montrent la même zone : le déplacement de celle-ci est recopié sur l'autre par brancherLiaison().
    if (this.mode === "vue") this.poserLieu(o, bornes, { ...lieu, herite: true });
    this.cadrageProgramme = true;
    try {
      c.vue.carte.fitBounds(bornes, { animate: false, padding: [MARGE_CADRAGE, MARGE_CADRAGE] });
    } finally {
      this.cadrageProgramme = false;
    }
    return message;
  }

  private poserLieu(c: EtatCote, bornes: Boite, lieu: Lieu | null): void {
    c.cadre = bornes;
    c.lieu = lieu;
    c.etiquetteLieu.textContent = lieu?.nom ?? "";
  }

  /**
   * Même échelle réelle pour les deux cartes. Chaque zone CHOISIE doit tenir dans sa carte : on retient l'échelle la plus large
   * des zones choisies. Une carte dont la personne n'a pas encore choisi la zone ne pèse pas dans ce calcul : elle prend l'échelle
   * commune et garde son centre.
   */
  private cadrerMemeEchelle(cote: Cote): void {
    const a = this.cotes![cote];
    const b = this.cotes![autre(cote)];
    // getBoundsZoom reçoit la marge TOTALE (les deux côtés), comme fitBounds avec une marge de MARGE_CADRAGE de chaque côté.
    const marge = L.point(2 * MARGE_CADRAGE, 2 * MARGE_CADRAGE);
    const contraintes = [{ zoom: a.vue.carte.getBoundsZoom(a.cadre, false, marge), latitude: centreBoite(a.cadre)[0] }];
    if (b.lieu) contraintes.push({ zoom: b.vue.carte.getBoundsZoom(b.cadre, false, marge), latitude: centreBoite(b.cadre)[0] });
    const commun = zoomEquateurCommun(contraintes);
    this.verrouiller(() => {
      const [laA, loA] = centreBoite(a.cadre);
      a.vue.carte.setView([laA, loA], zoomLocal(commun, laA), { animate: false });
      b.vue.carte.setZoom(zoomLocal(commun, b.vue.carte.getCenter().lat), { animate: false });
    });
  }

  private brancherLiaison(): void {
    for (const cote of ["a", "b"] as const) {
      const carte = this.cotes![cote].vue.carte;
      carte.on("move", () => this.suivre(cote, false));
      carte.on("zoomend", () => this.suivre(cote, true));
      carte.on("movestart", () => this.mouvementManuel(cote));
    }
  }

  /**
   * La carte a été déplacée à la main (glisser, molette, boutons + et −, clavier) : le lieu choisi n'est plus celui qu'on voit, donc
   * son nom disparaît et il ne compte plus dans le calcul de l'échelle commune. Quand les cartes se suivent, l'autre carte a bougé aussi.
   */
  private mouvementManuel(cote: Cote): void {
    if (this.verrou || this.cadrageProgramme || !this.cotes) return;
    this.poserLieu(this.cotes[cote], this.cotes[cote].cadre, null);
    if (this.mode !== "libre") this.poserLieu(this.cotes[autre(cote)], this.cotes[autre(cote)].cadre, null);
  }

  /** Une carte a bougé : l'autre la suit selon le mode de liaison. */
  private suivre(source: Cote, finDeZoom: boolean): void {
    if (this.verrou || !this.cotes) return;
    const ms = this.cotes[source].vue.carte;
    const mo = this.cotes[autre(source)].vue.carte;
    if (this.mode === "vue") {
      this.verrouiller(() => mo.setView(ms.getCenter(), ms.getZoom(), { animate: false }));
    } else if (this.mode === "echelle" && finDeZoom) {
      this.verrouiller(() => mo.setZoom(zoomLocal(zoomEquateur(ms.getZoom(), ms.getCenter().lat), mo.getCenter().lat), { animate: false }));
    }
  }

  private changerMode(mode: ModeLiaison): void {
    this.mode = mode;
    if (!this.cotes) return;
    const ma = this.cotes.a.vue.carte;
    const mb = this.cotes.b.vue.carte;
    this.verrouiller(() => {
      if (mode === "vue") mb.setView(ma.getCenter(), ma.getZoom(), { animate: false });
      else if (mode === "echelle") mb.setZoom(zoomLocal(zoomEquateur(ma.getZoom(), ma.getCenter().lat), mb.getCenter().lat), { animate: false });
    });
    // Des cartes liées montrent la même zone : B montre maintenant ce que montre A.
    if (mode === "vue") this.poserLieu(this.cotes.b, this.cotes.a.cadre, this.cotes.a.lieu && { ...this.cotes.a.lieu, herite: true });
  }

  private brancherReglages(): void {
    const choix = this.racine.querySelector<HTMLSelectElement>("#cmp-liaison")!;
    choix.addEventListener("change", () => this.changerMode(choix.value as ModeLiaison));
    const dates = this.racine.querySelector<HTMLInputElement>("#cmp-dates-liees")!;
    dates.addEventListener("change", () => {
      this.datesLiees = dates.checked;
      if (this.datesLiees) this.definirAnnee("a", this.cotes!.a.annee, true); // B prend la date de A
    });
    this.racine.querySelector("#cmp-inverser")!.addEventListener("click", () => this.inverser());
  }

  /** Échange A et B : dates, zones et vue. */
  private inverser(): void {
    const c = this.cotes!;
    const anneeA = c.a.annee;
    const anneeB = c.b.annee;
    const lieuA = c.a.lieu;
    const cadreA = c.a.cadre;
    this.poserLieu(c.a, c.b.cadre, c.b.lieu);
    this.poserLieu(c.b, cadreA, lieuA);
    const vueA = { centre: c.a.vue.carte.getCenter(), zoom: c.a.vue.carte.getZoom() };
    const vueB = { centre: c.b.vue.carte.getCenter(), zoom: c.b.vue.carte.getZoom() };
    this.verrouiller(() => {
      c.a.vue.carte.setView(vueB.centre, vueB.zoom, { animate: false });
      c.b.vue.carte.setView(vueA.centre, vueA.zoom, { animate: false });
    });
    this.appliquerAnnee("a", anneeB, true);
    this.appliquerAnnee("b", anneeA, true);
    this.fermerInfo("a");
    this.fermerInfo("b");
  }

  // ---------- un pays, une lignée, un État ----------

  /** Cadre un côté sur le territoire d'une unité de couleur, tel qu'il est à la date de ce côté (ou à la date la plus proche où elle existe). */
  private async cadrerSurUnite(cote: Cote, unite: Unite): Promise<void> {
    const info = this.infos.get(unite.cle);
    const d = this.donnees;
    if (!info || !d) return;
    const c = this.cotes![cote];
    const mon = ++c.demande;
    const lignes = lignesDeCadrage(info);
    const anneeCible = anneeLaPlusProche(lignes, c.annee);
    if (anneeCible === null) return;
    const presentes = lignesPrincipales(lignesALAnneeParmi(lignes, anneeCible));
    try {
      await assurerTraces(d.index, presentes);
    } catch {
      if (mon === c.demande) this.signaler(cote, "Impossible de charger le territoire demandé (connexion réseau ?).");
      return;
    }
    if (mon !== c.demande) return; // la personne a demandé autre chose entre-temps
    const boites = presentes.map((l) => decoderLigne(d.index, l)?.boite).filter((b): b is Boite => !!b);
    const union = boiteUnion(boites);
    if (!union) return;
    const message = this.cadrer(cote, elargirBoite(union, 0.12), { cle: unite.cle, nom: unite.libelle });
    const absence = anneeCible === c.annee ? null : `« ${unite.libelle} » n'apparaît pas sur la carte en ${formatAnnee(c.annee)} : elle est cadrée sur son territoire en ${formatAnnee(anneeCible)}.`;
    // Une lignée dont les États sont éparpillés (métropole et colonies) : on cadre sur tout, et on dit comment viser un seul État.
    let indice: string | null = null;
    const etats = new Set(presentes.map((l) => nomDeLigne(d.index, l)));
    if (unite.genre !== "etat" && etats.size >= 2 && boiteTresEtendue(union)) {
      const plusAncien = [...presentes].sort((x, y) => periodeEntite(d.index, x).debut - periodeEntite(d.index, y).debut)[0];
      indice = `Territoire très étendu à cette date : pour cadrer sur un seul État, cherche son nom (par exemple « ${nomAffiche(d.nomsFr, nomDeLigne(d.index, plusAncien))} »).`;
    }
    this.signaler(cote, [absence, message, indice].filter(Boolean).join(" ") || null);
  }

  // ---------- info-bulles et messages ----------

  private afficherInfo(cote: Cote, ligne: Ligne, description: DescriptionLigne): void {
    const c = this.cotes![cote];
    c.vue.selectionner(description.unite);
    c.info.replaceChildren();
    const titre = document.createElement("h3");
    titre.textContent = description.nom;
    c.info.append(titre);
    for (const t of lignesDeTexte(description)) {
      const p = document.createElement("p");
      p.textContent = t;
      c.info.append(p);
    }
    // Notre fiche de l'État (historiqueFiche.ts) : elle se superpose à la comparaison, qui reste telle quelle dessous.
    const actions = document.createElement("p");
    actions.append(boutonFiche({ meta: ligne[0], annee: c.annee }, this.actionsDeLaFiche(cote)));
    c.info.append(actions);
    const fermer = document.createElement("button");
    fermer.type = "button";
    fermer.className = "close-x";
    fermer.setAttribute("aria-label", "Fermer");
    fermer.addEventListener("click", () => this.fermerInfo(cote));
    c.info.append(fermer);
    c.info.hidden = false;
  }

  /** Ce que la fiche d'un État peut faire dans la comparaison : cadrer CE côté sur l'État à l'année voulue, ou repartir sur ses deux dates extrêmes. */
  private actionsDeLaFiche(cote: Cote): ActionsFiche {
    return {
      voirSurLaCarte: ({ annee, boite, nom, unite }) => {
        this.definirAnnee(cote, annee, true);
        if (boite) this.signaler(cote, this.cadrer(cote, boite, { cle: unite ?? "etat:" + nom, nom }));
      },
      comparer: ({ unite, anneeA, anneeB }) => void this.ouvrir({ annee: anneeA, anneeB, bornes: null, unite: unite ?? undefined }),
    };
  }

  private fermerInfo(cote: Cote): void {
    const c = this.cotes?.[cote];
    if (!c) return;
    c.vue.selectionner(null);
    c.info.hidden = true;
  }

  /** Petit message sur la carte (disparaît seul au bout de quelques secondes, sauf une erreur). */
  private signaler(cote: Cote, texte: string | null, durable = false): void {
    const c = this.cotes![cote];
    window.clearTimeout(c.minuterieMessage);
    c.message.hidden = !texte;
    c.message.textContent = texte ?? "";
    if (texte && !durable) c.minuterieMessage = window.setTimeout(() => (c.message.hidden = true), 8000);
  }
}

let ecran: EcranComparaison | null = null;

/** Ouvre la comparaison de deux cartes (crée l'écran à la première ouverture). */
export function ouvrirComparaison(depart: DepartComparaison): Promise<void> {
  ecran ??= new EcranComparaison();
  return ecran.ouvrir(depart);
}
