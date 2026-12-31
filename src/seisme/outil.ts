// « Comprendre le fonctionnement d'un séisme » : le grand schéma et ses parties (ondes, failles, mesure, carte, conséquences).
// Fenêtres, édition et enregistrement viennent de outilScientifique.ts ; zoom et annotations, de outilScientifiqueZoom.ts.
import "../sciences/sciences.css";
import "./seisme.css";
import { bouton, el, legendeGroupee, ouvrirOutil, type Contexte, type Fiche } from "../outilScientifique";
import { installerZoom, type Vue } from "../outilScientifiqueZoom";
import { element, LEGENDE, partie, type Element as Elt, type TypeOnde } from "./modele";
import { SCENE_SEISME } from "./scene";
import { creerOnde } from "./ondes";
import { creerDeroulement } from "./deroulement";
import { dessinFaille, type TypeFaille } from "./failles";
import { creerCurseur, creerDegres, creerMagnitudes, creerSismogramme } from "./mesures";
import { remplirCarte } from "./monde";
import { vignette } from "./vignettes";
import { boucle } from "./boucle";

const ONDES: readonly (readonly [string, TypeOnde])[] = [["onde-p", "p"], ["onde-s", "s"], ["onde-love", "love"], ["onde-rayleigh", "rayleigh"]];
const reduit = (): boolean => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const puce = (cle: string): HTMLElement => {
  const p = el("span", "sei-puce");
  p.style.background = element(cle)?.couleur ?? "transparent";
  return p;
};
/** Nom court : le titre de la fiche sans article ni parenthèse. */
const court = (titre: string): string => {
  const n = titre.replace(/^(Le |La |Les |L')/, "").replace(/ \(.*\)$/, "");
  return n.charAt(0).toUpperCase() + n.slice(1);
};
const premiere = (f: Fiche | undefined): string => f?.sections[0]?.lignes[0]?.t ?? "";
const phrase = (texte: string): string => texte.split(/(?<=[.!?]) /)[0];

/** Illustration au-dessus du texte ; liens et navigation en dessous. */
function autour(cle: string, c: Contexte): { avant?: Node[]; apres?: Node[] } {
  const cadre = el("div", "sei-vignette");
  const onde = ONDES.find(([f]) => f === (cle === "onde-surface" ? "onde-rayleigh" : cle));
  if (onde) {
    const o = creerOnde(onde[1]);
    cadre.append(o.noeud);
    o.horloge.regler(reduit());
  } else if (cle.startsWith("z-")) remplirCarte(cadre, { choisie: cle });
  else cadre.innerHTML = vignette(cle);

  const apres: Node[] = [];
  const e = element(cle);
  if (e) {
    const liens = el("div", "sei-liens");
    liens.append(el("span", "", "Voir aussi :"));
    for (const l of e.liens.split(" ")) {
      if (!c.fiches[l]) continue;
      const b = bouton(court(c.fiches[l].titre), "", () => c.ouvrir(l));
      b.prepend(puce(l));
      liens.append(b);
    }
    apres.push(liens);
    const voisins = partie(cle);
    if (voisins.length > 1) {
      const i = voisins.indexOf(e);
      const suite = el("div", "sei-suite");
      const [avant, suivant] = [-1, 1].map((d) => voisins[(i + d + voisins.length) % voisins.length].cle);
      suite.append(bouton(`← ${court(c.fiches[avant].titre)}`, "btn-small", () => c.ouvrir(avant)), bouton(`${court(c.fiches[suivant].titre)} →`, "btn-small", () => c.ouvrir(suivant)));
      apres.push(suite);
    }
  }
  return { avant: cadre.childNodes.length ? [cadre] : [], apres };
}

function cartes(c: Contexte, cles: readonly string[], dessin = true): HTMLElement {
  const grille = el("div", "sei-cartes");
  for (const cle of cles) {
    const b = bouton("", "sei-carte", () => c.ouvrir(cle, b));
    b.dataset.entree = cle;
    b.setAttribute("aria-pressed", "false");
    if (dessin) {
      b.innerHTML = vignette(cle);
      b.querySelector("svg")?.setAttribute("preserveAspectRatio", "xMidYMid slice");
    }
    b.append(el("span", "", court(c.fiches[cle].titre)), el("small", "", phrase(premiere(c.fiches[cle]))));
    grille.append(b);
  }
  return grille;
}
const intro = (texte: string): HTMLElement => el("p", "sei-intro", texte);

// --- Les parties -----------------------------------------------------------------------------------------------------
type Partie = { nom: string; titre: string; remplir: (zone: HTMLElement, c: Contexte) => void };
const PARTIES: readonly Partie[] = [
  {
    nom: "Le déroulement",
    titre: "Le déroulement d'un séisme",
    remplir: (zone, c) => {
      zone.append(
        intro("De la contrainte lente des plaques jusqu'aux secousses. Lancez l'animation, arrêtez-la quand vous voulez, ou cliquez sur une étape."),
        creerDeroulement(() => c.fiches.deroulement.sections[0]?.lignes ?? [], () => c.ouvrir("reperes", null)),
        el("p", "sei-note", "Une faille normale, en coupe. Déformations très exagérées, durées et distances pas à l'échelle : tous les séismes ne se déroulent pas exactement ainsi."),
        bouton("En profondeur, en surface : lire la fiche", "btn-small", () => c.ouvrir("deroulement", null)),
      );
    },
  },
  {
    nom: "Les ondes",
    titre: "Comprendre les ondes sismiques",
    remplir: (zone, c) => {
      const o = creerOnde("p");
      const cadre = el("div", "sei-cadre");
      cadre.append(o.noeud);
      const choix = el("div", "sei-commandes");
      const lecture = el("div", "sei-lecture");
      const montrer = (cle: string, type: TypeOnde): void => {
        o.choisir(type);
        [...choix.children].forEach((b, i) => b.setAttribute("aria-pressed", String(ONDES[i][0] === cle)));
        const f = c.fiches[cle];
        lecture.replaceChildren(el("b", "", `${court(f.titre)} : ${(f.sections[0]?.lignes[0]?.l ?? "").toLowerCase()}`), el("span", "", premiere(f)), " ", bouton("Lire la fiche", "btn-small", () => c.ouvrir(cle, lecture)));
      };
      for (const [cle, type] of ONDES) choix.append(bouton(court(c.fiches[cle].titre), "btn-small", () => montrer(cle, type)));
      const marche = bouton("", "btn-primary", () => horloge(!o.horloge.enPause()));
      const horloge = (pause: boolean): void => {
        o.horloge.regler(pause);
        marche.textContent = pause ? "Reprendre l'animation" : "Mettre en pause";
      };
      const commandes = el("div", "sei-commandes");
      commandes.append(marche);
      const duo = el("div", "sei-duo");
      const gauche = el("div", "");
      gauche.append(cadre, commandes);
      duo.append(gauche, lecture);
      montrer(...ONDES[0]);
      horloge(reduit());
      zone.append(
        intro("Un bloc de terrain se déforme au passage de l'onde. Suivez les deux points rouges : chacun oscille autour de sa place, sans voyager avec l'onde. Celui du bas montre ce qui se passe plus en profondeur."),
        choix, duo,
        el("p", "sei-note", "Mouvements très exagérés et ralentis. L'ordre des vitesses est respecté : P, puis S, puis Love, puis Rayleigh."),
        el("h3", "", "Les grandes familles"),
        cartes(c, ["ondes", "onde-p", "onde-s", "onde-surface", "onde-love", "onde-rayleigh"], false),
      );
    },
  },
  {
    nom: "Les failles",
    titre: "Les différents types de failles",
    remplir: (zone, c) => {
      const TYPES: readonly TypeFaille[] = ["f-normale", "f-inverse", "f-chevauchement", "f-decrochante"];
      let type: TypeFaille = TYPES[0];
      let part = 0;
      const cadre = el("div", "sei-cadre");
      const choix = el("div", "sei-commandes");
      const lecture = el("div", "sei-lecture");
      const dessiner = (v: number): void => {
        part = v;
        cadre.innerHTML = dessinFaille(type, part);
      };
      const montrer = (t: TypeFaille): void => {
        type = t;
        [...choix.children].forEach((b, i) => b.setAttribute("aria-pressed", String(TYPES[i] === t)));
        const [mouvement, contexte] = c.fiches[t].sections;
        lecture.replaceChildren(el("b", "", court(c.fiches[t].titre)), el("span", "", mouvement?.lignes[0]?.t ?? ""), el("br", ""), el("span", "", contexte?.lignes[0] ? `${contexte.lignes[0].l} : ${contexte.lignes[0].t}` : ""), " ", bouton("Lire la fiche", "btn-small", () => c.ouvrir(t, lecture)));
        jouer();
      };
      for (const t of TYPES) choix.append(bouton(court(c.fiches[t].titre), "btn-small", () => montrer(t)));
      const [curseur, poser] = creerCurseur("Glissement", 0, 100, 1, 0, (v) => `${v} %`, (v) => (h.regler(true), dessiner(v / 100)));
      const h = boucle(cadre, (dt) => {
        const v = Math.min(1, part + dt / 1.8);
        dessiner(v);
        poser(Math.round(v * 100));
        if (v >= 1) h.regler(true);
      });
      const jouer = (): void => {
        dessiner(reduit() ? 1 : 0);
        poser(part * 100);
        h.regler(reduit());
      };
      const commandes = el("div", "sei-commandes");
      commandes.append(bouton("Rejouer le mouvement", "btn-primary", jouer), curseur);
      const duo = el("div", "sei-duo");
      const gauche = el("div", "");
      gauche.append(cadre, commandes);
      duo.append(gauche, lecture);
      montrer(type);
      zone.append(intro("Choisissez un type, puis faites glisser les blocs avec le curseur."), choix, duo, el("p", "sei-note", "Schémas de principe : les déplacements ne sont pas à l'échelle. Dans la réalité, un seul séisme décale les blocs de quelques centimètres à quelques mètres."));
    },
  },
  {
    nom: "Mesurer",
    titre: "Magnitude, intensité et mesure des séismes",
    remplir: (zone, c) => {
      zone.append(
        intro("La magnitude décrit le séisme à sa source : un seul nombre. L'intensité décrit ses effets : elle change d'un lieu à l'autre."),
        cartes(c, ["magnitude", "intensite", "sismometre", "sismogramme"]),
        el("h3", "", "Lire un sismogramme"), creerSismogramme(c.ouvrir),
        el("h3", "", "Comparer deux magnitudes"), intro("L'échelle est logarithmique : un petit écart de magnitude cache une énorme différence d'énergie."), creerMagnitudes(),
        el("h3", "", "L'échelle d'intensité EMS-98"), intro("Douze degrés, établis en observant les effets sur les personnes, les objets et les bâtiments."), creerDegres(() => c.fiches.ems98.sections[0]?.lignes ?? []),
      );
    },
  },
  {
    nom: "Où ?",
    titre: "Les grandes zones sismiques du monde",
    remplir: (zone, c) => {
      const cadre = el("div", "sei-cadre");
      remplirCarte(cadre, { ouvrir: c.ouvrir, marquer: c.marquer, nom: (cle) => court(c.fiches[cle].titre).replace(/["<>&]/g, "") });
      const zones = ["z-pacifique", "z-alpine", "z-dorsales", "z-transformantes", "z-rifts"];
      const liste = cartes(c, zones, false);
      [...liste.children].forEach((b, i) => {
        const s = b.querySelector("span")!;
        const p = puce(zones[i]);
        p.style.cssText += ";display:inline-block;margin-right:8px;vertical-align:-2px";
        s.prepend(p);
      });
      zone.append(
        intro("La plupart des séismes ont lieu le long des limites de plaques. Cliquez sur une limite de la carte ou sur une zone ci-dessous."),
        cadre,
        el("p", "sei-note", "Limites de plaques d'après le modèle de P. Bird (2003), simplifiées. Le rattachement aux deux grandes ceintures est schématique ; en gris, les autres limites où des plaques se rapprochent."),
        el("h3", "", "Les cinq grands contextes"), liste,
      );
    },
  },
  {
    nom: "Conséquences et prévention",
    titre: "Phénomènes associés, conséquences et prévention",
    remplir: (zone, c) => {
      zone.append(
        intro("Ces phénomènes n'accompagnent que certains séismes : chaque fiche précise les conditions nécessaires."),
        cartes(c, ["repliques", "liquefaction", "glissement", "tsunami", "escarpement", "paysage"]),
        el("h3", "", "Se protéger"), cartes(c, ["prevention", "surveillance", "construction", "preparation"], false),
      );
    },
  },
];

export const ouvrirSeisme = (): Promise<void> => {
  let vue: Vue | null = null;
  return ouvrirOutil({
    nom: "Comprendre le fonctionnement d'un séisme",
    retour: "← Sciences de la Terre",
    donnees: "sciences/seisme",
    categorie: "sciences-seisme",
    scene: SCENE_SEISME,
    plus: "L'essentiel sur les séismes",
    aide: "Cliquez sur un élément du schéma ou de la légende. Coupe pédagogique, pas à l'échelle : la faille, les ondes et les déplacements sont très exagérés.",
    legende: (fiches, choisir) => {
      const visibles = LEGENDE.flatMap(([, l]) => l).map((e: Elt) => [e.cle, fiches[e.cle]] as const);
      const bloc = legendeGroupee("Légende", LEGENDE.map(([nom, l]) => [nom, l.map((e) => e.cle)]), Object.fromEntries(visibles), (cle, b) => {
        vue?.montrer(cle);
        choisir(cle, b);
      });
      for (const b of bloc.querySelectorAll<HTMLElement>("[data-entree]")) {
        b.textContent = court(b.textContent ?? "");
        b.prepend(puce(b.dataset.entree!));
      }
      return bloc;
    },
    autour,
    apres: (c) => {
      vue = installerZoom(c.scene);
      const onglets = el("div", "sei-onglets");
      onglets.setAttribute("role", "tablist");
      const zone = el("section", "sei-partie");
      zone.hidden = true;
      c.outil.querySelector(".bio-voile")!.before(zone);
      let active = -1;
      const montrer = (i: number): void => {
        active = i;
        [...onglets.children].forEach((b, k) => b.setAttribute("aria-selected", String(k === i + 1)));
        c.outil.classList.toggle("sei-ailleurs", i >= 0);
        zone.hidden = i < 0;
        zone.replaceChildren();
        if (i >= 0) {
          zone.append(el("h2", "", PARTIES[i].titre));
          PARTIES[i].remplir(zone, c);
          c.marquer();
        }
        c.outil.scrollTop = 0;
      };
      ["Le schéma", ...PARTIES.map((p) => p.nom)].forEach((nom, i) => {
        const b = bouton(nom, "sei-onglet", () => montrer(i - 1));
        b.setAttribute("role", "tab");
        onglets.append(b);
      });
      c.outil.querySelector(".po-barre")!.after(onglets);
      montrer(-1);
      // Un texte modifié est repris aussitôt dans la partie affichée.
      c.apresModification(() => {
        if (active >= 0) montrer(active);
      });
    },
  });
};
