// « Structure et fonctionnement d'un volcan » (Sciences de la Terre) : réglages de la mécanique commune des schémas,
// onglets et contenu des fiches autour du texte. Textes et sources : public/data/sciences/volcan.json.
import "../sciences/sciences.css";
import "./volcan.css";
import { ouvrirOutil, type Contexte, type Fiche } from "../outilScientifique";
import { installerZoom, type Vue as Zoom } from "../outilScientifiqueZoom";
import { creerAnimation } from "./animation";
import { DESSINS } from "./dessins";
import { DANGERS, ERUPTIONS, ESSENTIEL, LEGENDE, LIENS, lieux, STRUCTURES, TYPES, voisines, VUES, type Symbole, type Vue } from "./modele";
import { SCENE_VOLCAN } from "./scene";
import { creerPanneau } from "./vues";

function el<K extends keyof HTMLElementTagNameMap>(balise: K, classe: string, texte = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(balise);
  e.className = classe;
  if (texte) e.textContent = texte;
  return e;
}
function bouton(texte: string, classe: string, clic: () => void): HTMLButtonElement {
  const b = el("button", classe, texte);
  b.type = "button";
  b.addEventListener("click", clic);
  return b;
}

const SYMBOLES: Record<Symbole, (c: string) => string> = {
  aplat: (c) => `<rect x="2" y="5" width="20" height="14" rx="3" fill="${c}" stroke="#10243d" stroke-width="1"/>`,
  trait: (c) => `<path d="M3 18Q9 4 21 6" fill="none" stroke="${c}" stroke-width="5"/>`,
  points: (c) => `<g fill="${c}" stroke="#10243d" stroke-width="0.8"><circle cx="6" cy="8" r="3.4"/><circle cx="16" cy="6" r="2.6"/><circle cx="12" cy="15" r="4"/><circle cx="20" cy="16" r="2.6"/></g>`,
};
const NOMS_SYMBOLES: [Symbole, string][] = [["aplat", "volume ou zone"], ["trait", "passage, contour ou coulée"], ["points", "fragments ou dépôt meuble"]];

function legende(fiches: Record<string, Fiche>, choisir: (cle: string, b: HTMLButtonElement) => void): HTMLElement {
  const bloc = el("section", "bio-legende volc-legende");
  bloc.append(el("h2", "", "Légende"));
  const cle = el("p", "volc-cle");
  for (const [s, sens] of NOMS_SYMBOLES) {
    const e = el("span", "", sens);
    e.insertAdjacentHTML("afterbegin", `<svg viewBox="0 0 24 24" aria-hidden="true">${SYMBOLES[s]("#8f8a86")}</svg>`);
    cle.append(e);
  }
  bloc.append(cle);
  for (const [nom, liste] of LEGENDE) {
    const grille = el("div", "");
    for (const [c, couleur, symbole] of liste) {
      if (!fiches[c]) continue;
      const b = bouton(fiches[c].titre, "", () => choisir(c, b));
      b.insertAdjacentHTML("afterbegin", `<svg viewBox="0 0 24 24" aria-hidden="true">${SYMBOLES[symbole](couleur)}</svg>`);
      b.dataset.entree = c;
      b.setAttribute("aria-pressed", "false");
      grille.append(b);
    }
    bloc.append(el("h3", "", nom), grille);
  }
  return bloc;
}

/** Gros plan d'une partie de la grande coupe, mise en évidence. */
function grosPlan(cle: string, scene: HTMLElement): HTMLElement {
  const cadre = el("div", "volc-vignette");
  if (DESSINS[cle]) {
    cadre.innerHTML = DESSINS[cle];
    return cadre;
  }
  const origine = scene.querySelector<SVGGraphicsElement>(`.bio-zone:not(.oz-nom)[data-fiche="${cle}"]:not(.volc-exterieur *)`);
  if (!origine) return cadre;
  cadre.innerHTML = SCENE_VOLCAN.replace(/(id="|url\(#)volc-/g, "$1gros-"); // dégradés à soi : ceux du schéma sont perdus quand il est masqué
  const svg = cadre.querySelector("svg")!;
  svg.querySelectorAll(".oz-nom, .volc-exterieur").forEach((g) => g.remove());
  svg.querySelectorAll(`[data-fiche="${cle}"]`).forEach((g) => g.classList.add("bio-choisi"));
  for (const g of svg.querySelectorAll("[role]")) for (const a of ["role", "tabindex", "aria-label"]) g.removeAttribute(a);
  svg.removeAttribute("role");
  svg.setAttribute("aria-hidden", "true");
  const b = origine.getBBox();
  const l = Math.min(1200, Math.max(b.width + 80, (b.height + 60) * 1.9, 240));
  const h = l / 1.9;
  const tenir = (centre: number, taille: number, max: number): number => Math.min(max - taille, Math.max(0, centre - taille / 2));
  svg.setAttribute("viewBox", `${tenir(b.x + b.width / 2, l, 1200)} ${tenir(b.y + b.height / 2, h, 880)} ${l} ${h}`);
  return cadre;
}

let vue: Vue = "schema";
let zoom: Zoom | null = null;

function autour(cle: string, { fiches, ouvrir, scene }: Contexte): { avant: Node[]; apres: Node[] } {
  const avant = DESSINS[cle] || STRUCTURES.includes(cle) ? [grosPlan(cle, scene)] : [];
  if (vue === "schema") zoom?.montrer(cle);
  const apres: Node[] = [];
  const rangee = (titre: string, boutons: HTMLElement[]): void => {
    if (!boutons.length) return;
    const r = el("div", "volc-liens");
    r.append(el("span", "", titre), ...boutons);
    apres.push(r);
  };
  rangee("Voir aussi :", (LIENS[cle] ?? []).filter((c) => fiches[c]).map((c) => bouton(fiches[c].titre, "volc-lien", () => ouvrir(c))));
  rangee(
    "Dans l'atlas (fiche UNESCO) :",
    lieux(cle).map(([id, nom]) => {
      const b = bouton(nom, "volc-lien", () => {
        b.disabled = true;
        import("../unescoFiches")
          .then((m) => m.ouvrirFicheBien(id))
          .catch((e: unknown) => {
            console.error("Fiche UNESCO : chargement impossible", e);
            b.textContent = "Chargement impossible, réessayer";
          })
          .finally(() => (b.disabled = false));
      });
      return b;
    }),
  );
  const v = voisines(cle);
  if (v) {
    const nav = el("div", "volc-nav");
    const [p, s] = v;
    nav.append(bouton(`← ${fiches[p].titre}`, "btn-small", () => ouvrir(p)), bouton(`${fiches[s].titre} →`, "btn-small", () => ouvrir(s)));
    apres.push(nav);
  }
  return { avant, apres };
}

const PANNEAUX = {
  types: {
    intro: "Ces types décrivent surtout la forme et la construction du volcan. La forme n'impose pas le style d'éruption, et un même volcan peut changer de comportement au cours de son histoire.",
    cles: TYPES,
    comparer: { titre: "Comparer deux types de volcans", choisis: ["type-bouclier", "type-strato"] as [string, string] },
  },
  eruptions: {
    intro: "« Effusif » et « explosif » sont deux grandes familles ; les autres noms décrivent des styles plus précis. Ces catégories ne sont pas étanches : une même éruption peut passer de l'une à l'autre.",
    cles: ERUPTIONS,
    comparer: { titre: "Comparer deux styles d'éruption", choisis: ["er-strombolienne", "er-plinienne"] as [string, string] },
  },
  dangers: { intro: "Comment ces phénomènes se forment, ce qu'ils peuvent provoquer et comment on s'en protège. Près d'un volcan actif, seules les consignes des autorités locales font foi.", cles: DANGERS },
  essentiel: { intro: "Dix questions pour comprendre les volcans.", cles: ESSENTIEL },
};

export const ouvrirVolcan = (): Promise<void> =>
  ouvrirOutil({
    nom: "Structure et fonctionnement d'un volcan",
    retour: "← Sciences de la Terre",
    donnees: "sciences/volcan",
    categorie: "sciences-volcan",
    scene: SCENE_VOLCAN,
    plus: "Lire le schéma",
    aide: "Cliquez sur une partie du volcan ou sur la légende. Schéma simplifié : ni les tailles ni les profondeurs ne sont à l'échelle, et tous ces éléments ne sont pas présents sur chaque volcan.",
    legende,
    autour,
    apres: (contexte) => {
      const { outil, scene, apresModification } = contexte;
      const lecteur = creerAnimation(contexte);
      const panneaux = Object.fromEntries(Object.entries(PANNEAUX).map(([v, p]) => [v, creerPanneau(contexte, p)]));
      const elements: Partial<Record<Vue, HTMLElement>> = { animation: lecteur.element };
      for (const [v, p] of Object.entries(panneaux)) elements[v as Vue] = p.element;

      const onglets = el("div", "volc-onglets");
      onglets.setAttribute("role", "group");
      onglets.setAttribute("aria-label", "Parties du module");
      const changer = (v: Vue): void => {
        if (vue === "animation" && v !== vue) lecteur.sortir();
        vue = v;
        outil.dataset.vue = v;
        for (const b of onglets.children) b.setAttribute("aria-pressed", String((b as HTMLElement).dataset.vue === v));
        for (const [nom, e] of Object.entries(elements)) e.hidden = nom !== v;
        if (v === "animation") lecteur.entrer();
        outil.scrollTop = 0;
      };
      for (const [v, nom] of Object.entries(VUES) as [Vue, string][]) {
        const b = bouton(nom, "volc-onglet", () => changer(v));
        b.dataset.vue = v;
        onglets.append(b);
      }
      scene.before(onglets);
      zoom = installerZoom(scene);
      const dehors = bouton("Voir l'extérieur", "btn-small", () => {
        dehors.textContent = scene.classList.toggle("volc-dehors") ? "Voir l'intérieur" : "Voir l'extérieur";
      });
      outil.querySelector(".oz-barre")?.append(dehors);
      outil.querySelector(".bio-voile")!.before(...Object.values(elements));
      apresModification(() => {
        lecteur.redessiner();
        for (const p of Object.values(panneaux)) p.redessiner();
      });
      changer("schema");
    },
  });
