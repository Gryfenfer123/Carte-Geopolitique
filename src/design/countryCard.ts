// Carte « timbre » du pays cliqué : toute la fiche, rangée en rubriques lisibles (plus de volet « Fiche rapide »).
//
// POURQUOI on réarrange la fiche existante au lieu de la reconstruire :
// dossier.ts remplit #fiche-title, #fiche-keyinfo, #fiche-notes, la liste des dirigeants, les groupes, les liens… par leurs
// identifiants, et gère l'édition et l'enregistrement. On garde donc TOUS ces éléments (mêmes identifiants, mêmes écouteurs) :
// on les range dans des rubriques à titre commun, et on ajoute en tête une présentation courte (silhouette, nom, deux chiffres,
// tampon de source, bouton « Ouvrir le dossier »). Les infos clés sont AFFICHÉES en lignes lisibles ; le texte d'origine
// (une ligne « Libellé : valeur ») reste le champ de saisie de l'administrateur, derrière le bouton « Modifier ».
import { ICONE_FAIT } from "./cardIcons";
import { LIENS_ENTRE_PAYS_VISIBLES } from "../fonctionsMasquees";
import type { Dirigeant } from "./dirigeants";
import { estPrincipal } from "./dirigeants";
import { habillerLigne } from "./dirigeantsCarte";
import { lireInfosCles, type Fait } from "./keyInfo";
import { owidData } from "./owid";
import { formatOwidNumber } from "../indicators";
import { creerBoutonOutreMer } from "../outreMerFiche";
import { rendreRepliable } from "./repliRubrique";
import { continentInfo, postmarkSvg, silhouetteSvg } from "./stamp";

type Feature = GeoJSON.Feature<GeoJSON.Geometry, Record<string, unknown>>;

export interface CountryCardDeps {
  getFeature: (isoA3: string) => Feature | undefined;
}

export interface CountryCard {
  /** À appeler dès l'ouverture de la fiche : met à jour silhouette, région et chiffres, et vide les rubriques. */
  show(p: { isoA3: string; continent?: string }): void;
  /** À appeler quand l'ouverture est terminée : affiche les rubriques qui ont du contenu et masque les vides. */
  settled(): void;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, html = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  if (html) e.innerHTML = html;
  return e;
}

// Une rubrique = un titre (avec une zone d'actions à droite) et un corps.
function rubrique(id: string, titre: string) {
  const racine = el("section", "card-sec");
  racine.dataset.sec = id;
  const t = el("h3", "card-sec-titre");
  const nom = el("span", "card-sec-nom");
  nom.textContent = titre;
  const actions = el("span", "card-sec-actions");
  t.append(nom, actions);
  const corps = el("div", "card-sec-corps");
  racine.append(t, corps);
  return { racine, actions, corps };
}

export function initCountryCard(deps: CountryCardDeps): CountryCard | null {
  const $ = (id: string) => document.getElementById(id);
  const panel = $("fiche-panel");
  const ouvrir = $("fiche-open-dossier");
  const titre = $("fiche-title");
  const sousTitre = $("fiche-subtitle");
  const fermer = $("fiche-close");
  const listeDirigeants = $("fiche-leaders-list");
  const ajoutDirigeant = $("fiche-leaders-add");
  const poi = $("fiche-extra-poi");
  const infos = $("fiche-keyinfo") as HTMLTextAreaElement | null;
  const chiffresConteneur = $("fiche-extra-indicator");
  const groupes = $("fiche-extra-groups");
  const notes = $("fiche-notes") as HTMLTextAreaElement | null;
  const statut = $("fiche-save-status");
  const liens = $("fiche-extra-links");
  if (!panel || !ouvrir || !titre || !sousTitre || !fermer || !listeDirigeants || !ajoutDirigeant || !poi || !infos || !chiffresConteneur || !groupes || !notes || !statut || !liens) return null;
  if (panel.querySelector(".card-stamp")) return null;

  // Les anciens intitulés « Dirigeants / Infos clés / Notes » : chaque rubrique a maintenant son propre titre.
  panel.querySelectorAll(":scope > label.field-label").forEach((l) => l.remove());

  // --- en-tête ------------------------------------------------------------------------------------------------
  const timbre = el("div", "card-stamp d-perfo");
  const tuile = el("div", "card-tile");
  const titres = el("div", "card-titles");
  titres.append(titre, sousTitre);
  const tete = el("div", "card-head");
  tete.append(tuile, titres);
  const chiffres = el("div", "card-stats");
  chiffres.hidden = true;

  ouvrir.classList.remove("btn-small");
  ouvrir.classList.add("card-open");
  ouvrir.innerHTML = `Ouvrir le dossier<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>`;
  ouvrir.removeAttribute("style");

  const haut = el("div", "card-top");
  const favori = $("fiche-favori"); // bouton « Favori » (src/favoris.ts)
  const outreMer = creerBoutonOutreMer(); // « Afficher les territoires d'outre-mer » (absent si le pays n'en a pas)
  haut.append(tete, chiffres, ouvrir, outreMer.el, ...(favori ? [favori] : []));

  // --- rubriques ----------------------------------------------------------------------------------------------
  const sInfos = rubrique("infos", "Infos clés");
  const faitsVue = el("div", "card-facts");
  const vide = el("p", "card-vide");
  vide.textContent = "Rien n'est encore renseigné pour ce pays.";
  const zoneEdition = el("div", "card-edit");
  const aideEdition = el("p", "card-aide");
  aideEdition.textContent = "Une information par ligne, sous la forme « Libellé : valeur ».";
  infos.placeholder = "Monnaie : …\nFête nationale : …\nLangue(s) parlée(s) : …\nHymne national : …";
  infos.rows = 5;
  zoneEdition.append(aideEdition, infos);
  const modifier = el("button", "card-act edit-control");
  modifier.type = "button";
  modifier.textContent = "Modifier";
  sInfos.actions.appendChild(modifier);
  sInfos.corps.append(faitsVue, vide, zoneEdition);

  const sDirigeants = rubrique("dirigeants", "Dirigeants");
  sDirigeants.corps.append(listeDirigeants, ajoutDirigeant);

  const sGroupes = rubrique("groupes", "Groupes");
  rendreRepliable(sGroupes.racine, sGroupes.racine.querySelector<HTMLElement>(".card-sec-titre")!, sGroupes.racine.querySelector<HTMLElement>(".card-sec-nom")!, sGroupes.actions);
  sGroupes.corps.appendChild(groupes);

  const sChiffres = rubrique("chiffres", "Chiffres");
  sChiffres.corps.appendChild(chiffresConteneur);

  const sLiens = rubrique("liens", LIENS_ENTRE_PAYS_VISIBLES ? "Liens" : "Subdivisions");
  sLiens.corps.appendChild(liens);

  const sPoi = rubrique("poi", "Points d'intérêt");
  sPoi.corps.appendChild(poi);

  const sNotes = rubrique("notes", "Notes");
  const notesVue = el("p", "card-notes-vue");
  sNotes.corps.append(notesVue, notes);

  const corps = el("div", "card-body");
  corps.append(sInfos.racine, sDirigeants.racine, sGroupes.racine, sChiffres.racine, sLiens.racine, sPoi.racine, sNotes.racine, statut);
  timbre.append(fermer, haut, corps);
  panel.appendChild(timbre);

  // --- états -------------------------------------------------------------------------------------------------
  // Peut-on modifier ? Même règle que dossier.ts : administrateur ET pas en mode lecture (les champs sont alors en lecture seule).
  const peutModifier = () => !document.body.classList.contains("read-only-mode") && !infos.readOnly;
  let edition = false;
  let faits: Fait[] = [];

  function ligneFait(f: Fait): HTMLElement {
    const r = el("div", "card-fact");
    r.dataset.genre = f.genre;
    const ico = el("span", "card-fact-ico d-perfo", ICONE_FAIT[f.genre]);
    const txt = el("span", "card-fact-txt");
    if (f.libelle) {
      const l = el("span", "card-fact-libelle");
      l.textContent = f.libelle;
      txt.appendChild(l);
    }
    const v = el("span", "card-fact-valeur");
    v.textContent = f.valeur;
    txt.appendChild(v);
    r.append(ico, txt);
    return r;
  }

  // Dirigeants (lecture seule) : fonction en pastille, nom en titre, photo au survol (src/design/dirigeantsCarte.ts).
  function habillerDirigeants() {
    const lignes = [...listeDirigeants!.querySelectorAll<HTMLElement>(".fiche-leader-readonly:not([data-habille])")];
    const donnees = lignes.map((r) => {
      try {
        return JSON.parse(r.dataset.ld ?? "") as Dirigeant;
      } catch {
        // Ligne sans données (ancien format « Statut — Nom ») : on retombe sur le texte.
        const t = r.textContent ?? "";
        const i = t.indexOf(" — ");
        return { id: null, status: i > 0 ? t.slice(0, i) : "", name: i > 0 ? t.slice(i + 3) : t, position: lignes.indexOf(r) } as Dirigeant;
      }
    });
    lignes.forEach((r, i) => {
      r.dataset.habille = "1";
      habillerLigne(r, donnees[i], estPrincipal(donnees[i], donnees));
    });
  }

  const masquer = (s: { racine: HTMLElement }, cache: boolean) => {
    s.racine.hidden = cache;
  };

  function majInfos() {
    const peut = peutModifier();
    if (!peut) edition = false;
    faits = lireInfosCles(infos!.value);
    faitsVue.replaceChildren(...faits.map(ligneFait));
    faitsVue.hidden = edition || !faits.length;
    vide.hidden = edition || !!faits.length || !peut;
    zoneEdition.hidden = !edition;
    modifier.hidden = !peut;
    modifier.textContent = edition ? "Terminer" : "Modifier";
    modifier.setAttribute("aria-expanded", String(edition));
  }

  function refresh() {
    const peut = peutModifier();
    habillerDirigeants();
    majInfos();
    masquer(sInfos, !peut && !faits.length);
    masquer(sDirigeants, !peut && !listeDirigeants!.querySelector(".fiche-leader-row"));
    masquer(sGroupes, !peut && !groupes!.querySelector(".member-chip"));
    masquer(sPoi, !peut && !poi!.querySelector(".fiche-poi-row"));
    const texte = notes!.value.trim();
    notesVue.textContent = texte;
    notesVue.hidden = peut || !texte;
    notes!.hidden = !peut;
    masquer(sNotes, !peut && !texte);
  }

  modifier.addEventListener("click", () => {
    edition = !edition;
    majInfos();
    if (edition) infos.focus();
  });
  // Pendant la saisie, les lignes affichées suivent (l'enregistrement, lui, est fait par dossier.ts).
  infos.addEventListener("input", () => {
    faits = lireInfosCles(infos.value);
  });
  notes.addEventListener("input", () => {
    notesVue.textContent = notes.value.trim();
  });
  // Passage en mode lecture (ou retour) pendant que la carte est ouverte.
  new MutationObserver(() => {
    if (panel.classList.contains("open")) refresh();
  }).observe(document.body, { attributes: true, attributeFilter: ["class"] });

  // --- ouverture d'un pays -------------------------------------------------------------------------------------
  let seq = 0; // une réponse tardive d'un pays précédent ne doit pas écraser le pays courant
  let garde: number | null = null;
  const finir = () => {
    if (garde) {
      window.clearTimeout(garde);
      garde = null;
    }
    delete corps.dataset.etat;
    refresh();
  };
  return {
    show({ isoA3, continent }) {
      const ma = ++seq;
      const info = continentInfo(continent);
      sousTitre.textContent = info.fr;
      panel.dataset.teinte = info.teinte;
      edition = false;
      outreMer.pour(isoA3);
      // Le contenu du pays précédent ne doit pas rester visible pendant le chargement du nouveau.
      corps.dataset.etat = "chargement";
      corps.scrollTop = 0;
      if (garde) window.clearTimeout(garde);
      garde = window.setTimeout(finir, 5000); // filet : si l'ouverture n'aboutit pas, on affiche ce qu'on a

      const f = deps.getFeature(isoA3);
      tuile.innerHTML = f ? silhouetteSvg(f, { largeur: 96, hauteur: 84 }) : "";
      tuile.hidden = !f;

      chiffres.hidden = true;
      chiffres.innerHTML = "";
      void owidData().then((data) => {
        if (ma !== seq || !data) return;
        const d = data[isoA3];
        const pop = d?.population;
        const pib = d?.pib_par_habitant;
        if (!pop && !pib) return;
        const cases: string[] = [];
        const annees: number[] = [];
        if (pop) {
          cases.push(`<div class="card-stat"><span class="v">${formatOwidNumber(pop.v, 0)}</span><span class="l">habitants · ${pop.y}</span></div>`);
          annees.push(pop.y);
        }
        if (pib) {
          cases.push(`<div class="card-stat"><span class="v">${formatOwidNumber(pib.v, 0)}\u202f$</span><span class="l">PIB par habitant<br>($ int.) · ${pib.y}</span></div>`);
          annees.push(pib.y);
        }
        const min = Math.min(...annees);
        const max = Math.max(...annees);
        chiffres.innerHTML =
          cases.join("") +
          `<div class="card-postmark" title="Source : Banque mondiale">${postmarkSvg({ haut: "BANQUE MONDIALE", bas: min === max ? String(max) : `${min}-${max}`, centre: "BM", taille: 70 })}</div>`;
        chiffres.hidden = false;
      });
    },
    settled: finir,
  };
}
