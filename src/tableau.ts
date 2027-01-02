// Espace « Favoris » : un tableau blanc infini et personnel (demande de Martin, 2026-12-27).
// Calculs dans tableauModel.ts, sauvegarde dans tableauStore.ts, pages du site dans tableauPages.ts.
//
// L'élément racine garde l'identifiant #favorites-panel, la classe .open et une croix .close-x : le menu
// de gauche (design/shell.ts) et le bouton Retour (design/navHistory.ts) le reconnaissent sans changement.

import "./tableau.css";
import {
  CARTE_MIN, ESPACE_MIN, NB_TEINTES, TEINTE_PAR_TYPE, TEXTE_MIN, cadrer, contenu, identifiant, lier, noeuds, placeLibre, retirer, tracer, vide, zoomer,
  type Carte, type Espace, type Lien, type Rect, type Tableau, type Texte,
} from "./tableauModel";
import { favoris } from "./favoris";
import type { Etat } from "./tableauStore";
import { COULEURS, barreTexte, palette, commencerSaisie, contenuSaisi, corpsDe, creerZone, majZone } from "./tableauTexte";
import { poserVisuel, type Visuel } from "./tableauImages";
import { exportPdfAutorise } from "./droitExport";
import { confirmerSuppression } from "./confirmerSuppression";

export type Page = { ref: string; titre: string; type: string; contexte: string; extrait: string; surLaCarte?: boolean; ouvrir: () => unknown };
/** `horsCatalogue` : pages qui ne sont pas dans la recherche (fiches de la carte, États, événements). */
export type DepsTableau = { pages: () => Promise<Page[]>; horsCatalogue: (c: Carte) => Page | null;
  /** Images déjà présentes sur le site pour ces références de cartes. */
  visuels: (refs: string[]) => Promise<Map<string, Visuel | null>>;
  /** Fenêtre de quiz sur ces favoris ; les cartes sélectionnées sont cochées d'avance. */
  quiz: (tableau: Tableau, selection: Set<string>) => void };

const SVG_NS = "http://www.w3.org/2000/svg";
const sansAccents = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function el<K extends keyof HTMLElementTagNameMap>(tag: K, classe = "", texte = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texte) e.textContent = texte;
  return e;
}
function bouton(texte: string, titre: string, action: () => void, classe = "tb-btn"): HTMLButtonElement {
  const b = el("button", classe, texte);
  b.type = "button";
  b.title = titre;
  b.setAttribute("aria-label", titre);
  b.addEventListener("click", action);
  return b;
}

type Geste =
  | { genre: "fond"; px: number; py: number; vx: number; vy: number; bouge: boolean }
  | { genre: "cadre"; x0: number; y0: number }
  | { genre: "deplacer"; x0: number; y0: number; depart: Map<string, { x: number; y: number }>; id: string; bouge: boolean; avant: string }
  | { genre: "taille"; x0: number; y0: number; w: number; h: number; id: string; bouge: boolean; avant: string }
  | { genre: "lier"; de: string; x: number; y: number }
  | { genre: "pincer"; d: number; mx: number; my: number };

export function initTableau(deps: DepsTableau) {
  let t: Tableau = vide();
  let pret = false; // faux tant que le tableau n'est pas lu : rien ne doit être enregistré par-dessus
  let selection = new Set<string>();
  let relierDepuis: string | null = null;
  let geste: Geste | null = null;
  let annulations: string[] = [];
  let pages: Page[] = [];
  let parRef = new Map<string, Page>();
  let espacePresse = false;
  let dernierClic = { id: "", quand: 0 };
  const doigts = new Map<number, { x: number; y: number }>();
  let saisie: { id: string; avant: string } | null = null; // zone de texte en cours d'écriture
  let couleursDe: string | null = null; // lien dont les couleurs sont dépliées
  const images = new Map<string, Visuel | null>();
  const imagesDemandees = new Set<string>();

  // --- structure --------------------------------------------------------------
  const racine = el("div", "tableau");
  racine.id = "favorites-panel";
  const barre = el("div", "tb-barre");
  const titre = el("h2", "tb-titre", "★ Favoris");
  const etat = el("span", "tb-etat");
  etat.setAttribute("role", "status");
  const outils = el("div", "tb-outils");
  const bAjouter = bouton("+ Pages", "Ajouter des pages du site au tableau", () => tiroir(!tiroirEl.classList.contains("open")), "tb-btn tb-plein");
  const bEspace = bouton("+ Espace", "Créer un espace thématique", creerEspace);
  const bTexte = bouton("+ Texte", "Ajouter une zone de texte", creerTexte);
  const bAnnuler = bouton("Annuler", "Annuler la dernière modification (Ctrl+Z)", annuler);
  const bVoir = bouton("Tout voir", "Recadrer sur tout le tableau", toutVoir);
  const bMoins = bouton("−", "Dézoomer", () => zoomCentre(1 / 1.2));
  const niveau = bouton("100 %", "Revenir à 100 %", () => zoomCentre(1 / t.vue.z), "tb-btn tb-niveau");
  const bPlus = bouton("+", "Zoomer", () => zoomCentre(1.2));
  const fermer = bouton("", "Fermer les favoris", () => fermerTableau(), "tb-btn close-x");
  const bPdf = bouton("Exporter en PDF", "Télécharger le tableau en PDF", () => void exporter());
  bPdf.innerHTML = '<span class="tb-long">Exporter en </span>PDF';
  bPdf.classList.add("tb-export-pdf");
  const groupe = (...boutons: HTMLElement[]) => {
    const g = el("div", "tb-groupe");
    g.append(...boutons);
    return g;
  };
  const bQuiz = bouton("Quiz", "Réviser vos favoris avec un questionnaire", () => { quitterSaisie(); deps.quiz(t, new Set(selection)); });
  outils.append(groupe(bAjouter, bEspace, bTexte), groupe(bQuiz), groupe(bAnnuler, bPdf), groupe(bVoir, bMoins, niveau, bPlus), fermer);
  const identite = el("div", "tb-identite");
  identite.append(titre, etat);
  barre.append(identite, outils);

  const surface = el("div", "tb-surface");
  surface.tabIndex = 0;
  surface.setAttribute("aria-label", "Tableau blanc. Glisser le fond pour se déplacer, Ctrl + molette pour zoomer.");
  const monde = el("div", "tb-monde");
  const coucheEspaces = el("div");
  const liens = document.createElementNS(SVG_NS, "svg");
  liens.setAttribute("class", "tb-liens");
  liens.setAttribute("width", "1");
  liens.setAttribute("height", "1");
  const coucheCartes = el("div");
  const textesDerriere = el("div", "tb-couche");
  const textesDevant = el("div", "tb-couche");
  monde.append(coucheEspaces, textesDerriere, liens, coucheCartes, textesDevant);
  const rectangle = el("div", "tb-rectangle");
  const accueil = el("div", "tb-vide");
  surface.append(monde, rectangle, accueil);

  const inspecteur = el("div", "tb-inspecteur");
  const tiroirEl = el("aside", "tb-tiroir");
  const recherche = el("input", "tb-recherche");
  recherche.type = "search";
  recherche.placeholder = "Chercher une page du site…";
  recherche.setAttribute("aria-label", recherche.placeholder);
  const listePages = el("div", "tb-pages");
  tiroirEl.append(recherche, listePages);
  const corps = el("div", "tb-corps");
  corps.append(surface, tiroirEl, inspecteur);
  racine.append(barre, corps);
  document.body.appendChild(racine);

  const messages: Record<Etat, string> = {
    enregistre: "Enregistré sur votre compte",
    "en-cours": "Enregistrement…",
    deconnecte: "Non connecté",
    "hors-ligne": "Compte injoignable : enregistré sur cet appareil",
    erreur: "Impossible d'enregistrer",
  };
  favoris.surEtat((e) => {
    etat.textContent = messages[e];
    etat.dataset.etat = e;
  });

  // --- état -------------------------------------------------------------------
  const photo = () => JSON.stringify({ cartes: t.cartes, espaces: t.espaces, liens: t.liens, textes: t.textes });
  /** Tout ce qui se déplace sur le tableau. */
  const elements = (): (Rect & { id: string })[] => [...t.cartes, ...t.espaces, ...t.textes];
  function memoriser(avant = photo()) {
    annulations.push(avant);
    if (annulations.length > 60) annulations.shift();
  }
  function change() {
    if (pret) favoris.enregistrer();
    dessiner();
  }
  function annuler() {
    quitterSaisie();
    const avant = annulations.pop();
    if (!avant) return;
    Object.assign(t, JSON.parse(avant));
    selection.clear();
    change();
    inspecter();
  }
  let minuterieVue: number | undefined;
  function vueChangee() {
    appliquerVue();
    window.clearTimeout(minuterieVue);
    minuterieVue = window.setTimeout(() => pret && favoris.enregistrer(), 600);
  }

  const pageDe = (c: Carte): Page | null => parRef.get(c.ref) ?? deps.horsCatalogue(c);

  // --- dessin -----------------------------------------------------------------
  function appliquerVue() {
    const { x, y, z } = t.vue;
    monde.style.transform = `translate(${x}px, ${y}px) scale(${z})`;
    surface.style.backgroundSize = `${24 * z}px ${24 * z}px`;
    surface.style.backgroundPosition = `${x}px ${y}px`;
    niveau.textContent = Math.round(z * 100) + " %";
  }
  const placer = (e: HTMLElement, r: Rect) => {
    e.style.left = r.x + "px";
    e.style.top = r.y + "px";
    e.style.width = r.w + "px";
    e.style.height = r.h + "px";
  };
  /** Met à jour les éléments sans les recréer (le glisser reste fluide). */
  function synchroniser<T extends { id: string }>(couche: HTMLElement, liste: T[], creer: (x: T) => HTMLElement, majour: (e: HTMLElement, x: T) => void) {
    const existants = new Map(Array.from(couche.children).map((e) => [(e as HTMLElement).dataset.id!, e as HTMLElement]));
    for (const x of liste) {
      let e = existants.get(x.id);
      if (!e) {
        e = creer(x);
        e.dataset.id = x.id;
        couche.appendChild(e);
      }
      existants.delete(x.id);
      majour(e, x);
    }
    existants.forEach((e) => e.remove());
  }
  function creerCarte(c: Carte): HTMLElement {
    const e = el("article", "tb-carte");
    e.append(el("span", "tb-type"), el("strong", "tb-nom"), el("span", "tb-contexte"), el("p", "tb-extrait"), bouton("Ouvrir", "Ouvrir la page", () => ouvrir(c.id), "tb-ouvrir"));
    for (const cote of ["h", "b", "g", "d"]) {
      const p = el("span", "tb-port tb-port-" + cote);
      p.title = "Glisser vers une autre carte pour les relier";
      e.appendChild(p);
    }
    e.appendChild(el("span", "tb-taille"));
    return e;
  }
  function creerCadre(): HTMLElement {
    const e = el("section", "tb-espace");
    const tete = el("header", "tb-espace-tete");
    tete.append(el("strong"), el("span"));
    e.append(tete, el("span", "tb-taille"));
    return e;
  }
  function dessiner() {
    appliquerVue();
    synchroniser<Espace>(coucheEspaces, [...t.espaces].sort((a, b) => b.w * b.h - a.w * a.h), creerCadre, (e, s) => {
      placer(e, s);
      e.style.setProperty("--teinte", `var(--d-cat-${s.couleur})`);
      e.querySelector("strong")!.textContent = s.nom || "Sans nom";
      e.querySelector("header span")!.textContent = s.description;
      e.classList.toggle("choisi", selection.has(s.id));
    });
    synchroniser<Carte>(coucheCartes, t.cartes, creerCarte, (e, c) => {
      placer(e, c);
      const page = pageDe(c);
      e.style.setProperty("--teinte", `var(--d-cat-${c.teinte})`);
      e.querySelector(".tb-type")!.textContent = c.type;
      e.querySelector(".tb-nom")!.textContent = page?.titre ?? c.titre;
      e.querySelector(".tb-contexte")!.textContent = pages.length && !page ? "Page introuvable sur le site" : (page?.contexte ?? c.contexte);
      e.querySelector(".tb-extrait")!.textContent = page?.extrait ?? c.extrait;
      e.classList.toggle("choisi", selection.has(c.id));
      e.classList.toggle("source", relierDepuis === c.id);
      poserVisuel(e, images.get(c.ref));
    });
    for (const [couche, devant] of [[textesDerriere, false], [textesDevant, true]] as const) {
      synchroniser<Texte>(couche, t.textes.filter((z) => z.devant === devant), creerTexteDom, (e, z) => {
        placer(e, z);
        e.style.zIndex = String(t.textes.indexOf(z) + 1);
        majZone(e, z, saisie?.id === z.id);
        e.classList.toggle("choisi", selection.has(z.id));
        e.classList.toggle("source", relierDepuis === z.id);
      });
    }
    dessinerLiens();
    void illustrer();
    if (!favoris.compte()) {
      accueil.replaceChildren("Vos favoris sont personnels : connectez-vous pour retrouver les vôtres. ", bouton("Se connecter", "Se connecter", () => favoris.seConnecter(), "tb-btn tb-plein"));
    } else accueil.textContent = !pret ? "Chargement de votre tableau…" : "Votre espace de réflexion est vide. Ajoutez des pages avec « + Pages », puis déplacez-les, reliez-les et regroupez-les.";
    accueil.hidden = pret && (t.cartes.length > 0 || t.espaces.length > 0 || t.textes.length > 0);
    bAnnuler.disabled = !annulations.length;
    for (const b of [bAjouter, bEspace, bTexte]) b.disabled = !pret;
    racine.classList.toggle("relie", !!relierDepuis);
  }
  function chemin(classe: string, d: string, id?: string): SVGPathElement {
    const p = document.createElementNS(SVG_NS, "path");
    p.setAttribute("class", classe);
    p.setAttribute("d", d);
    if (id) p.dataset.id = id;
    return p;
  }
  function dessinerLiens() {
    liens.replaceChildren();
    const fleches = new Map(t.liens.map((l) => [l.id, l.fleche]));
    const couleurs = new Map(t.liens.map((l) => [l.id, l.couleur]));
    for (const tr of tracer(noeuds(t), t.liens)) {
      const choisi = selection.has(tr.id) ? " choisi" : "";
      // Un liseré couleur du fond sous chaque trait : au croisement, on voit lequel passe dessus.
      const couleur = couleurs.get(tr.id) ?? "";
      const trait = chemin("tb-trait" + choisi, tr.d);
      trait.style.stroke = couleur;
      liens.append(chemin("tb-lisere", tr.d), trait, chemin("tb-cible", tr.d, tr.id));
      for (const p of fleches.get(tr.id) ? [tr.depart] : [tr.depart, tr.arrivee]) {
        const rond = document.createElementNS(SVG_NS, "circle");
        rond.setAttribute("class", "tb-bout" + choisi);
        rond.setAttribute("cx", String(p.x));
        rond.setAttribute("cy", String(p.y));
        rond.setAttribute("r", "3.5");
        rond.style.fill = couleur;
        liens.appendChild(rond);
      }
      // La pointe reste hors de la carte (les traits passent sous les cartes).
      if (fleches.get(tr.id)) {
        const { x, y } = tr.arrivee, { x: nx, y: ny } = tr.sens;
        const pointe = chemin("tb-pointe" + choisi, `M${x} ${y}L${x + nx * 12 - ny * 6} ${y + ny * 12 + nx * 6}L${x + nx * 12 + ny * 6} ${y + ny * 12 - nx * 6}Z`);
        pointe.style.fill = couleur;
        liens.appendChild(pointe);
      }
    }
    if (geste?.genre === "lier") {
      const c = noeuds(t).find((x) => x.id === (geste as { de: string }).de);
      if (c) liens.appendChild(chemin("tb-trait tb-provisoire", `M${c.x + c.w / 2} ${c.y + c.h / 2}L${geste.x} ${geste.y}`));
    }
  }

  // --- inspecteur (ce qu'on peut faire avec la sélection) ------------------------
  function inspecter() {
    inspecteur.replaceChildren();
    const ids = [...selection];
    inspecteur.classList.toggle("open", ids.length > 0 || !!relierDepuis);
    if (relierDepuis) {
      inspecteur.append(el("span", "", "Cliquez la carte à relier"), bouton("Annuler", "Ne pas relier", () => { relierDepuis = null; dessiner(); inspecter(); }));
      return;
    }
    if (!ids.length) return;
    const carte = ids.length === 1 ? t.cartes.find((c) => c.id === ids[0]) : undefined;
    const espace = ids.length === 1 ? t.espaces.find((c) => c.id === ids[0]) : undefined;
    const lien = ids.length === 1 ? t.liens.find((c) => c.id === ids[0]) : undefined;
    const zone = ids.length === 1 ? t.textes.find((c) => c.id === ids[0]) : undefined;
    if (zone) {
      inspecteur.append(
        ...barreTexte(zone, {
          regler: (maj) => { memoriser(); maj(); change(); inspecter(); },
          formater: (commande) => {
            if (saisie?.id !== zone.id) {
              ecrire(zone.id);
              const corps = corpsDe(domTexte(zone.id)!);
              getSelection()?.selectAllChildren(corps);
            }
            document.execCommand(commande);
            noterSaisie();
          },
          modifier: () => ecrire(zone.id),
          devant: (oui) => {
            quitterSaisie();
            memoriser();
            zone.devant = oui;
            t.textes.splice(t.textes.indexOf(zone), 1);
            if (oui) t.textes.push(zone); else t.textes.unshift(zone);
            change();
          },
        }),
        bouton("Relier", "Relier à une carte ou à un texte", () => { quitterSaisie(); relierDepuis = zone.id; dessiner(); inspecter(); }),
      );
    } else if (carte) {
      inspecteur.append(
        bouton("Ouvrir", "Ouvrir la page", () => ouvrir(carte.id)),
        bouton("Relier", "Relier à une autre carte", () => { relierDepuis = carte.id; dessiner(); inspecter(); }),
      );
    } else if (espace) {
      const nom = el("input", "tb-champ");
      nom.value = espace.nom;
      nom.maxLength = 80;
      nom.placeholder = "Nom de l'espace";
      nom.setAttribute("aria-label", nom.placeholder);
      const desc = el("input", "tb-champ tb-champ-long");
      desc.value = espace.description;
      desc.maxLength = 400;
      desc.placeholder = "Description (facultative)";
      desc.setAttribute("aria-label", desc.placeholder);
      let avant = "";
      for (const [champ, maj] of [[nom, (v: string) => (espace.nom = v)], [desc, (v: string) => (espace.description = v)]] as const) {
        champ.addEventListener("focus", () => (avant = photo()));
        champ.addEventListener("input", () => { maj(champ.value); change(); });
        champ.addEventListener("change", () => { memoriser(avant); dessiner(); });
      }
      const couleurs = el("div", "tb-couleurs");
      for (let i = 1; i <= NB_TEINTES; i++) {
        const b = bouton("", "Couleur " + i, () => { memoriser(); espace.couleur = i; change(); inspecter(); }, "tb-pastille" + (espace.couleur === i ? " choisi" : ""));
        b.style.background = `var(--d-cat-${i})`;
        couleurs.appendChild(b);
      }
      inspecteur.append(nom, desc, couleurs);
    } else if (lien) {
      inspecteur.append(
        bouton(lien.fleche ? "Sans flèche" : "Avec flèche", "Afficher ou masquer le sens du lien", () => { memoriser(); lien.fleche = !lien.fleche; change(); inspecter(); }),
        boutonCouleur(lien),
        bouton("Inverser", "Inverser le sens du lien", () => { memoriser(); [lien.de, lien.vers] = [lien.vers, lien.de]; lien.fleche = true; change(); inspecter(); }),
      );
    } else {
      inspecteur.append(el("span", "", ids.length + " éléments"));
    }
    if (lien && couleursDe === lien.id) inspecteur.append(paletteLien(lien));
    inspecteur.append(bouton(lien && ids.length === 1 ? "Supprimer le lien" : "Retirer du tableau", "Retirer du tableau (la page reste sur le site)", retirerSelection, "tb-btn tb-danger"));
  }
  /** « Couleur » : ouvre les couleurs proposées et le choix libre, pour ce lien seulement. */
  function boutonCouleur(lien: Lien): HTMLButtonElement {
    const b = bouton("Couleur", "Changer la couleur de ce lien", () => { couleursDe = couleursDe === lien.id ? null : lien.id; inspecter(); });
    b.setAttribute("aria-expanded", String(couleursDe === lien.id));
    const temoin = el("span", "tb-temoin");
    temoin.style.background = lien.couleur;
    b.prepend(temoin);
    return b;
  }
  function paletteLien(lien: Lien): HTMLElement {
    let avant = "";
    return palette("Lien", lien.couleur, COULEURS, (c) => {
      memoriser(avant || photo());
      lien.couleur = c;
      change();
      inspecter();
    }, (c) => {
      // Aperçu pendant qu'on cherche sa teinte : le sélecteur reste ouvert.
      avant ||= photo();
      lien.couleur = c;
      dessinerLiens();
    });
  }
  async function retirerSelection() {
    if (!selection.size) return;
    const n = selection.size;
    if (!(await confirmerSuppression({ titre: n === 1 ? "Retirer cet élément du tableau ?" : "Retirer " + n + " éléments du tableau ?", details: "Cartes, zones de texte, groupes et liaisons choisis quittent le tableau. Les pages restent sur le site.", retrait: true }))) return;
    quitterSaisie();
    memoriser();
    retirer(t, selection);
    selection = new Set();
    change();
    inspecter();
  }

  // --- zones de texte -----------------------------------------------------------
  const domTexte = (id: string) => monde.querySelector<HTMLElement>(`.tb-texte[data-id="${id}"]`);
  function creerTexteDom(): HTMLElement {
    const e = creerZone();
    corpsDe(e).addEventListener("input", noterSaisie);
    return e;
  }
  function noterSaisie() {
    const zone = saisie && t.textes.find((z) => z.id === saisie!.id);
    const dom = zone && domTexte(zone.id);
    if (!zone || !dom) return;
    const html = contenuSaisi(corpsDe(dom));
    dom.classList.toggle("trop-long", html === null);
    if (html === null) return;
    zone.html = html;
    if (pret) favoris.enregistrer();
  }
  /** Passe en mode saisie : la zone ne se déplace plus, on écrit dedans. */
  function ecrire(id: string) {
    if (saisie?.id === id) return;
    quitterSaisie();
    selection = new Set([id]);
    saisie = { id, avant: photo() };
    dessiner();
    const dom = domTexte(id);
    if (dom) commencerSaisie(corpsDe(dom));
    inspecter();
    degager(id);
  }
  /** La barre de mise en forme ne doit pas cacher la zone où l'on écrit (petits écrans). */
  function degager(id: string) {
    const zone = domTexte(id)?.getBoundingClientRect();
    if (!zone) return;
    const barreRect = inspecteur.getBoundingClientRect(), fond = surface.getBoundingClientRect();
    const trop = Math.min(zone.bottom - barreRect.top + 10, zone.top - fond.top - 10);
    if (trop > 0) {
      t.vue = { ...t.vue, y: t.vue.y - trop };
      vueChangee();
    }
  }
  function quitterSaisie() {
    if (!saisie) return;
    noterSaisie();
    const { id, avant } = saisie;
    saisie = null;
    if (photo() !== avant) memoriser(avant);
    const dom = domTexte(id);
    if (dom) { corpsDe(dom).blur(); getSelection()?.removeAllRanges(); }
    dessiner();
  }
  function creerTexte() {
    if (!pret) return;
    quitterSaisie();
    tiroir(false);
    memoriser();
    const m = centre(), w = 260, h = 120;
    let x = Math.round(m.x - w / 2), y = Math.round(m.y - h / 2);
    // Une zone déjà exactement là : on décale pour qu'on voie la nouvelle.
    while (t.textes.some((z) => Math.abs(z.x - x) < 12 && Math.abs(z.y - y) < 12)) { x += 28; y += 28; }
    const z: Texte = { id: identifiant(), html: "", taille: 16, couleur: "", fond: "", align: "left", devant: true, x, y, w, h };
    t.textes.push(z);
    change();
    ecrire(z.id);
  }

  // --- images des cartes ----------------------------------------------------------
  async function illustrer() {
    const refs = [...new Set(t.cartes.map((c) => c.ref))].filter((r) => !images.has(r) && !imagesDemandees.has(r));
    if (!refs.length) return;
    for (const r of refs) imagesDemandees.add(r);
    try {
      const lues = await deps.visuels(refs);
      for (const [r, v] of lues) images.set(r, v);
      for (const r of refs) if (lues.has(r)) imagesDemandees.delete(r);
      if (lues.size && racine.classList.contains("open")) dessiner();
    } catch {
      /* sans image pour l'instant : on réessaiera à la prochaine ouverture */
    }
  }

  // --- export PDF -----------------------------------------------------------------
  async function exporter() {
    if (!exportPdfAutorise()) return;
    quitterSaisie();
    if (!pret || !elements().length) return;
    selection.clear(); // le PDF montre le tableau, pas la sélection en cours
    relierDepuis = null;
    dessiner();
    inspecter();
    bPdf.disabled = true;
    try {
      // Laisser aux images des cartes le temps d'arriver.
      for (let i = 0; i < 40 && (imagesDemandees.size || [...coucheCartes.querySelectorAll("img")].some((x) => !x.complete)); i++) await new Promise((ok) => setTimeout(ok, 200));
      const { ouvrirExport } = await import("./tableauExport");
      const style = getComputedStyle(racine);
      ouvrirExport({ monde, liens, tableau: t, fond: style.backgroundColor, encre: style.color });
    } finally {
      bPdf.disabled = false;
    }
  }

  // --- actions ----------------------------------------------------------------
  const versMonde = (cx: number, cy: number) => {
    const r = surface.getBoundingClientRect();
    return { x: (cx - r.left - t.vue.x) / t.vue.z, y: (cy - r.top - t.vue.y) / t.vue.z };
  };
  const centre = () => {
    const r = surface.getBoundingClientRect();
    return versMonde(r.left + r.width / 2, r.top + r.height / 2);
  };
  function zoomCentre(f: number) {
    t.vue = zoomer(t.vue, surface.clientWidth / 2, surface.clientHeight / 2, f);
    vueChangee();
  }
  function toutVoir() {
    t.vue = cadrer(elements(), surface.clientWidth, surface.clientHeight);
    vueChangee();
  }
  function creerEspace() {
    memoriser();
    const m = centre();
    const p = placeLibre(t.espaces, m.x - 260, m.y - 180, 520, 360);
    const e: Espace = { id: identifiant(), nom: "Nouvel espace", description: "", couleur: (t.espaces.length % NB_TEINTES) + 1, ...p, w: 520, h: 360 };
    t.espaces.push(e);
    selection = new Set([e.id]);
    change();
    inspecter();
    inspecteur.querySelector("input")?.select();
  }
  function montrer(r: Rect) {
    const x = r.x * t.vue.z + t.vue.x, y = r.y * t.vue.z + t.vue.y;
    if (x >= 0 && y >= 0 && x + r.w * t.vue.z <= surface.clientWidth && y + r.h * t.vue.z <= surface.clientHeight) return;
    t.vue = { z: t.vue.z, x: surface.clientWidth / 2 - (r.x + r.w / 2) * t.vue.z, y: surface.clientHeight / 2 - (r.y + r.h / 2) * t.vue.z };
    vueChangee();
  }
  function ajouter(page: Page, ou?: { x: number; y: number }) {
    if (!pret) return;
    // La même page peut être posée autant de fois qu'on veut : chaque exemplaire a son propre « id ».
    memoriser();
    const w = 240, h = page.extrait ? 160 : 112;
    const m = ou ?? centre();
    const p = placeLibre(t.cartes, m.x - w / 2, m.y - h / 2, w, h);
    const c: Carte = { id: identifiant(), ref: page.ref, titre: page.titre, type: page.type, contexte: page.contexte, extrait: page.extrait, teinte: TEINTE_PAR_TYPE[page.type] ?? 1, ...p, w, h };
    t.cartes.push(c);
    selection = new Set([c.id]);
    change();
    montrer(c);
    inspecter();
    listerPages();
  }
  function ouvrir(id: string) {
    const c = t.cartes.find((x) => x.id === id);
    const page = c && pageDe(c);
    if (!page) return;
    quitterSaisie();
    void favoris.envoyer();
    tiroir(false);
    if (page.surLaCarte) fermerTableau(); // le tableau est en plein écran : on le retire pour voir la carte
    void page.ouvrir();
  }

  // --- tiroir des pages ---------------------------------------------------------
  function listerPages() {
    listePages.replaceChildren();
    if (!pages.length) {
      listePages.appendChild(el("p", "muted", "Chargement des pages…"));
      return;
    }
    const q = sansAccents(recherche.value.trim());
    const poses = new Map<string, number>();
    for (const c of t.cartes) poses.set(c.ref, (poses.get(c.ref) ?? 0) + 1);
    const section = (nom: string, liste: Page[]) => {
      if (!liste.length) return;
      listePages.appendChild(el("h3", "", nom));
      for (const p of liste) {
        const b = bouton("", "Ajouter « " + p.titre + " »", () => ajouter(p), "tb-page" + (poses.has(p.ref) ? " posee" : ""));
        b.append(el("strong", "", p.titre), el("span", "", p.type + (p.contexte ? " · " + p.contexte : "") + (poses.has(p.ref) ? " · sur le tableau × " + poses.get(p.ref) : "")));
        b.draggable = true;
        b.addEventListener("dragstart", (e) => e.dataTransfer?.setData("text/x-atlas-page", p.ref));
        listePages.appendChild(b);
      }
    };
    const correspond = (p: Page) => !q || sansAccents(p.titre + " " + p.contexte + " " + p.type).includes(q);
    if (q) {
      const trouvees = pages.filter(correspond);
      trouvees.sort((a, b) => Number(!sansAccents(a.titre).startsWith(q)) - Number(!sansAccents(b.titre).startsWith(q)));
      section("Résultats", trouvees.slice(0, 60));
      if (!listePages.childElementCount) listePages.appendChild(el("p", "muted", "Aucune page trouvée."));
    } else {
      section("Pays", pages.filter((p) => p.type === "Pays").sort((a, b) => a.titre.localeCompare(b.titre, "fr")));
    }
  }
  async function chargerPages() {
    try {
      pages = await deps.pages();
      parRef = new Map(pages.map((p) => [p.ref, p]));
    } catch {
      listePages.replaceChildren(el("p", "muted", "Impossible de lire les pages du site. Fermez puis rouvrez les favoris."));
      return;
    }
    dessiner();
    listerPages();
  }
  function tiroir(ouvrirTiroir: boolean) {
    tiroirEl.classList.toggle("open", ouvrirTiroir);
    bAjouter.setAttribute("aria-expanded", String(ouvrirTiroir));
    if (ouvrirTiroir) {
      listerPages();
      recherche.focus();
    }
  }
  recherche.addEventListener("input", listerPages);
  surface.addEventListener("dragover", (e) => e.preventDefault());
  surface.addEventListener("drop", (e) => {
    e.preventDefault();
    const p = parRef.get(e.dataTransfer?.getData("text/x-atlas-page") ?? "");
    if (p) ajouter(p, versMonde(e.clientX, e.clientY));
  });

  // --- souris, pavé tactile, doigts ----------------------------------------------
  surface.addEventListener("wheel", (e) => {
    // Un long texte en cours d'écriture défile dans sa zone.
    const long = (e.target as Element).closest(".tb-texte.saisie .tb-texte-corps");
    if (long && !e.ctrlKey && !e.metaKey && long.scrollHeight > long.clientHeight) return;
    e.preventDefault();
    const r = surface.getBoundingClientRect();
    const pas = e.deltaMode === 1 ? 16 : 1;
    if (e.ctrlKey || e.metaKey) t.vue = zoomer(t.vue, e.clientX - r.left, e.clientY - r.top, Math.exp(-Math.max(-60, Math.min(60, e.deltaY * pas)) * 0.005));
    else t.vue = { ...t.vue, x: t.vue.x - (e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX) * pas, y: t.vue.y - (e.shiftKey && !e.deltaX ? 0 : e.deltaY) * pas };
    vueChangee();
  }, { passive: false });

  surface.addEventListener("pointerdown", (e) => {
    const cible = e.target as Element;
    if (cible.closest("button") || !pret) return;
    const dansZone = cible.closest<HTMLElement>(".tb-texte");
    if (saisie) {
      // Dans la zone en cours d'écriture, la souris et le doigt servent à placer le curseur et à sélectionner.
      if (dansZone?.dataset.id === saisie.id && cible.closest(".tb-texte-corps")) return;
      quitterSaisie();
      inspecter();
    }
    surface.focus({ preventScroll: true });
    doigts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    surface.setPointerCapture(e.pointerId);
    if (doigts.size === 2) {
      const [a, b] = [...doigts.values()];
      geste = { genre: "pincer", d: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
      return;
    }
    const m = versMonde(e.clientX, e.clientY);
    const fond = () => (geste = { genre: "fond", px: e.clientX, py: e.clientY, vx: t.vue.x, vy: t.vue.y, bouge: false });
    if (e.button === 1 || espacePresse) {
      e.preventDefault();
      fond();
      return;
    }
    if (e.button !== 0) return;
    const carte = cible.closest<HTMLElement>(".tb-carte, .tb-texte");
    const cadre = cible.closest<HTMLElement>(".tb-espace");
    const id = carte?.dataset.id ?? cadre?.dataset.id;
    if (relierDepuis && carte) {
      memoriser();
      const l = lier(t, relierDepuis, carte.dataset.id!);
      relierDepuis = null;
      selection = new Set(l ? [l.id] : []);
      change();
      inspecter();
    } else if (cible.classList.contains("tb-cible")) {
      selection = new Set([(cible as SVGPathElement).dataset.id!]);
      dessiner();
      inspecter();
    } else if (carte && cible.classList.contains("tb-port")) {
      geste = { genre: "lier", de: id!, x: m.x, y: m.y };
    } else if (id && cible.classList.contains("tb-taille")) {
      const r = elements().find((x) => x.id === id)!;
      geste = { genre: "taille", x0: m.x, y0: m.y, w: r.w, h: r.h, id, bouge: false, avant: photo() };
      selection = new Set([id]);
      dessiner();
      inspecter();
    } else if (carte || cible.closest(".tb-espace-tete")) {
      if (e.shiftKey) {
        if (!selection.delete(id!)) selection.add(id!);
        dessiner();
        inspecter();
        return;
      }
      if (!selection.has(id!)) selection = new Set([id!]);
      const ids = new Set(selection);
      for (const s of selection) for (const x of contenu(t, s)) ids.add(x);
      const depart = new Map(elements().filter((x) => ids.has(x.id)).map((x) => [x.id, { x: x.x, y: x.y }]));
      geste = { genre: "deplacer", x0: m.x, y0: m.y, depart, id: id!, bouge: false, avant: photo() };
      dessiner();
      inspecter();
    } else if (e.shiftKey) {
      geste = { genre: "cadre", x0: m.x, y0: m.y };
    } else {
      fond();
    }
  });

  surface.addEventListener("pointermove", (e) => {
    if (doigts.has(e.pointerId)) doigts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (!geste) return;
    const m = versMonde(e.clientX, e.clientY);
    if (geste.genre === "pincer") {
      if (doigts.size < 2) return;
      const [a, b] = [...doigts.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      const r = surface.getBoundingClientRect();
      t.vue = zoomer({ ...t.vue, x: t.vue.x + mx - geste.mx, y: t.vue.y + my - geste.my }, mx - r.left, my - r.top, d / (geste.d || d));
      Object.assign(geste, { d, mx, my });
      vueChangee();
    } else if (geste.genre === "fond") {
      if (Math.hypot(e.clientX - geste.px, e.clientY - geste.py) > 3) geste.bouge = true;
      t.vue = { ...t.vue, x: geste.vx + e.clientX - geste.px, y: geste.vy + e.clientY - geste.py };
      vueChangee();
    } else if (geste.genre === "deplacer" || geste.genre === "taille") {
      const dx = m.x - geste.x0, dy = m.y - geste.y0;
      if (!geste.bouge && Math.hypot(dx, dy) * t.vue.z < 4) return;
      geste.bouge = true;
      if (geste.genre === "deplacer") {
        for (const x of elements()) {
          const d = geste.depart.get(x.id);
          if (d) { x.x = Math.round(d.x + dx); x.y = Math.round(d.y + dy); }
        }
      } else {
        const id = geste.id;
        const x = elements().find((y) => y.id === id)!;
        const min = t.cartes.some((y) => y.id === id) ? CARTE_MIN : t.textes.some((y) => y.id === id) ? TEXTE_MIN : ESPACE_MIN;
        x.w = Math.max(min.w, Math.round(geste.w + dx));
        x.h = Math.max(min.h, Math.round(geste.h + dy));
      }
      dessiner();
    } else if (geste.genre === "cadre") {
      const r = { x: Math.min(m.x, geste.x0), y: Math.min(m.y, geste.y0), w: Math.abs(m.x - geste.x0), h: Math.abs(m.y - geste.y0) };
      placer(rectangle, { x: r.x * t.vue.z + t.vue.x, y: r.y * t.vue.z + t.vue.y, w: r.w * t.vue.z, h: r.h * t.vue.z });
      rectangle.classList.add("open");
      selection = new Set(elements().filter((c) => c.x >= r.x && c.y >= r.y && c.x + c.w <= r.x + r.w && c.y + c.h <= r.y + r.h).map((c) => c.id));
      dessiner();
    } else if (geste.genre === "lier") {
      geste.x = m.x;
      geste.y = m.y;
      dessinerLiens();
    }
  });

  function fin(e: PointerEvent) {
    doigts.delete(e.pointerId);
    const g = geste;
    if (!g) return;
    geste = null;
    rectangle.classList.remove("open");
    if (g.genre === "fond" && !g.bouge) {
      selection.clear();
      tiroir(false);
      dessiner();
      inspecter();
    } else if ((g.genre === "deplacer" || g.genre === "taille") && g.bouge) {
      memoriser(g.avant);
      change();
    } else if (g.genre === "deplacer") {
      // Deux clics rapprochés sur la même carte : ouvrir la page.
      if (dernierClic.id === g.id && e.timeStamp - dernierClic.quand < 400) {
        if (t.textes.some((z) => z.id === g.id)) ecrire(g.id);
        else ouvrir(g.id);
      }
      dernierClic = { id: g.id, quand: e.timeStamp };
    } else if (g.genre === "lier") {
      const sur = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>(".tb-carte, .tb-texte");
      if (sur && sur.dataset.id !== g.de) {
        const avant = photo();
        const l = lier(t, g.de, sur.dataset.id!);
        if (l) { memoriser(avant); selection = new Set([l.id]); }
      }
      change();
      inspecter();
    } else if (g.genre === "cadre") {
      inspecter();
    }
  }
  surface.addEventListener("pointerup", fin);
  surface.addEventListener("pointercancel", fin);

  document.addEventListener("keydown", (e) => {
    if (!racine.classList.contains("open")) return;
    // Une page ouverte par-dessus le tableau garde son clavier.
    if (document.querySelector("#quiz-panel, #dossier-view.open, #genealogy-view.open, #timeline-view.open")) return;
    const enChamp = (e.target as Element).matches("input, textarea, select, [contenteditable=true]");
    if (e.key === "Escape") {
      if (saisie) { quitterSaisie(); inspecter(); surface.focus({ preventScroll: true }); }
      else if (tiroirEl.classList.contains("open")) tiroir(false);
      else { relierDepuis = null; selection.clear(); dessiner(); inspecter(); }
      return;
    }
    if (enChamp) return;
    if (e.key === " " && e.target === surface) {
      espacePresse = true;
      e.preventDefault();
    } else if ((e.key === "Delete" || e.key === "Backspace") && selection.size) {
      e.preventDefault();
      retirerSelection();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      annuler();
    } else if (e.key.startsWith("Arrow") && selection.size) {
      e.preventDefault();
      const pas = e.shiftKey ? 40 : 8;
      const ids = new Set(selection);
      for (const s of selection) for (const x of contenu(t, s)) ids.add(x);
      memoriser();
      for (const x of elements()) {
        if (!ids.has(x.id)) continue;
        x.x += e.key === "ArrowLeft" ? -pas : e.key === "ArrowRight" ? pas : 0;
        x.y += e.key === "ArrowUp" ? -pas : e.key === "ArrowDown" ? pas : 0;
      }
      change();
    }
  });
  document.addEventListener("keyup", (e) => { if (e.key === " ") espacePresse = false; });

  // --- ouverture, fermeture, changements venus d'ailleurs --------------------------
  /** Reprend le tableau tel que les favoris le connaissent. */
  function reprendre() {
    if (t !== favoris.tableau()) {
      t = favoris.tableau();
      selection.clear();
      relierDepuis = null;
      saisie = null;
    }
    pret = favoris.pret();
  }
  favoris.surChangement((externe) => {
    if (!racine.classList.contains("open")) return;
    if (externe) {
      annulations = []; // annuler ne doit pas défaire un favori ajouté ou retiré ailleurs
      reprendre();
      selection = new Set([...selection].filter((id) => [...elements(), ...t.liens].some((x) => x.id === id)));
      if (saisie && !t.textes.some((z) => z.id === saisie!.id)) saisie = null;
      inspecter();
    }
    dessiner();
  });

  function fermerTableau() {
    quitterSaisie();
    racine.classList.remove("open");
    tiroir(false);
    void favoris.envoyer();
  }
  async function ouvrirTableau() {
    if (racine.classList.contains("open")) return;
    racine.classList.add("open");
    annulations = [];
    images.clear(); // les images du site ont pu changer depuis la dernière visite
    reprendre();
    dessiner();
    inspecter();
    void chargerPages();
    if (!(await favoris.charger())) {
      accueil.textContent = "Impossible de lire votre tableau pour le moment. Fermez puis rouvrez les favoris : rien n'a été modifié.";
      accueil.hidden = false;
      return;
    }
    await favoris.rafraichir();
    reprendre();
    dessiner();
    // Des cartes existent mais aucune n'est à l'écran (ajoutées depuis une page) : on les montre.
    const visible = elements().some((r) => {
      const x = r.x * t.vue.z + t.vue.x, y = r.y * t.vue.z + t.vue.y;
      return x < surface.clientWidth - 40 && y < surface.clientHeight - 40 && x + r.w * t.vue.z > 40 && y + r.h * t.vue.z > 40;
    });
    if (elements().length && !visible) toutVoir();
  }
  return { ouvrir: ouvrirTableau, fermer: fermerTableau };
}
