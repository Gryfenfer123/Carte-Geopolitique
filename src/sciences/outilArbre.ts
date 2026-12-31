// « Arbre de l'évolution du vivant » (Biologie) : arbre dépliable avec zoom et recherche, frise des temps
// géologiques avec les extinctions, comparateur de parenté.
import "./sciences.css";
import { ouvrirOutil } from "../outilScientifique";
import type { Contexte } from "../outilScientifique";
import { frise } from "./arbreFrise";
import { comparateurParente } from "./arbreParente";
import { ARBRE, lignee, placer, toutes } from "./arbreModel";

const COLONNE = 215;
const LIGNE = 40;
const BOITE = 190;
const NS = "http://www.w3.org/2000/svg";
const COULEURS: [string, string][] = [["animaux", "#e8853c"], ["plantes-vertes", "#3c9b55"], ["champignons", "#9a6bbf"], ["bacteries", "#2f86c5"], ["archees", "#c4506d"]];
const sansAccent = (t: string): string => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function svg<K extends keyof SVGElementTagNameMap>(balise: K, attributs: Record<string, string | number> = {}, texte = ""): SVGElementTagNameMap[K] {
  const e = document.createElementNS(NS, balise);
  for (const [k, v] of Object.entries(attributs)) e.setAttribute(k, String(v));
  if (texte) e.textContent = texte;
  return e;
}

function monter({ outil, scene, fiches, ouvrir, action, apresModification }: Contexte): void {
  const ouverts = new Set(["vivant", "eucaryotes", "opisthochontes", "animaux"]);
  let zoom = window.matchMedia("(max-width: 600px)").matches ? 0.75 : 1;
  let trouve = "";
  const dessin = svg("svg", { role: "tree", "aria-label": "Arbre de l'évolution du vivant" });
  const cadre = document.createElement("div");
  cadre.className = "arbre-cadre";
  cadre.append(dessin);

  const dessiner = (): void => {
    const { places, largeur, hauteur } = placer(ouverts, COLONNE, LIGNE);
    const parCle = new Map(places.map((p) => [p.cle, p]));
    dessin.replaceChildren();
    dessin.setAttribute("viewBox", `0 0 ${largeur} ${hauteur}`);
    dessin.setAttribute("width", String(largeur * zoom));
    dessin.setAttribute("height", String(hauteur * zoom));
    // Taille en style : la feuille commune des schémas impose sinon la largeur de l'écran.
    dessin.style.width = `${largeur * zoom}px`;
    dessin.style.height = `${hauteur * zoom}px`;
    for (const p of places) {
      const chemin = lignee(p.cle);
      const couleur = COULEURS.find(([c]) => chemin.includes(c))?.[1] ?? "#6b7690";
      const parent = p.parent ? parCle.get(p.parent) : undefined;
      if (parent) {
        const x0 = parent.x + BOITE;
        dessin.append(svg("path", { class: "arbre-branche", stroke: couleur, d: `M${x0} ${parent.y}H${(x0 + p.x) / 2}V${p.y}H${p.x}` }));
      }
      const nom = fiches[p.cle]?.titre ?? p.cle;
      const court = nom.length > 27 ? nom.slice(0, 26) + "…" : nom;
      const g = svg("g", { class: "bio-zone arbre-noeud" + (p.cle === trouve ? " bio-choisi" : ""), "data-fiche": p.cle, role: "treeitem", tabindex: 0, "aria-label": nom });
      g.append(svg("title", {}, nom), svg("rect", { x: p.x, y: p.y - 15, width: BOITE, height: 30, rx: 8, stroke: couleur }), svg("text", { x: p.x + 9, y: p.y + 4 }, court));
      dessin.append(g);
      if (p.branches) {
        const b = svg("g", { class: "arbre-plier", role: "button", tabindex: 0, "data-plier": p.cle, "aria-expanded": String(p.ouvert), "aria-label": (p.ouvert ? "Replier " : "Déplier ") + nom });
        b.append(svg("circle", { cx: p.x + BOITE, cy: p.y, r: 11, fill: couleur }), svg("text", { x: p.x + BOITE, y: p.y + 5 }, p.ouvert ? "−" : "+"));
        dessin.append(b);
      }
    }
  };
  const plier = (cible: EventTarget | null): boolean => {
    const b = (cible as Element | null)?.closest<SVGElement>("[data-plier]");
    if (!b) return false;
    const cle = b.getAttribute("data-plier")!;
    if (!ouverts.delete(cle)) ouverts.add(cle);
    dessiner();
    dessin.querySelector<SVGElement>(`[data-plier="${cle}"]`)?.focus({ preventScroll: true });
    return true;
  };
  dessin.addEventListener("click", (e) => void plier(e.target));
  dessin.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && plier(e.target)) e.preventDefault();
  });

  const zoomer = (facteur: number): void => {
    zoom = Math.min(1.8, Math.max(0.4, zoom * facteur));
    dessiner();
  };
  cadre.addEventListener("wheel", (e) => {
    if (!e.ctrlKey) return;
    e.preventDefault();
    zoomer(e.deltaY < 0 ? 1.1 : 1 / 1.1);
  }, { passive: false });
  // Glisser à la souris pour se déplacer (au doigt, le défilement normal suffit).
  let prise: { x: number; y: number; g: number; h: number } | null = null;
  cadre.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && !(e.target as Element).closest("[data-fiche],[data-plier]")) prise = { x: e.clientX, y: e.clientY, g: cadre.scrollLeft, h: cadre.scrollTop };
  });
  window.addEventListener("pointerup", () => (prise = null));
  cadre.addEventListener("pointermove", (e) => {
    if (!prise) return;
    cadre.scrollLeft = prise.g - (e.clientX - prise.x);
    cadre.scrollTop = prise.h - (e.clientY - prise.y);
  });

  const outils = document.createElement("form");
  outils.className = "bio-filtres";
  outils.innerHTML = `<input type="search" class="arbre-recherche" list="arbre-noms" placeholder="Chercher un groupe" aria-label="Chercher un groupe"><datalist id="arbre-noms"></datalist><button type="submit" class="btn-small">Chercher</button><span class="arbre-message" role="status"></span>`;
  const champ = outils.querySelector("input")!;
  const message = outils.querySelector<HTMLElement>(".arbre-message")!;
  const noms = (): void => {
    outils.querySelector("datalist")!.replaceChildren(...toutes().map((c) => new Option(fiches[c]?.titre ?? c)));
  };
  const chercher = (): void => {
    const q = sansAccent(champ.value.trim());
    if (!q) return;
    const liste = toutes();
    const cle = liste.find((c) => sansAccent(fiches[c]?.titre ?? c) === q) ?? liste.find((c) => sansAccent(fiches[c]?.titre ?? c).includes(q));
    message.textContent = cle ? "" : "Aucun groupe trouvé.";
    if (!cle) return;
    lignee(cle).slice(0, -1).forEach((c) => ouverts.add(c));
    trouve = cle;
    dessiner();
    dessin.querySelector(`[data-fiche="${cle}"]`)?.scrollIntoView({ block: "center", inline: "center", behavior: "smooth" });
  };
  outils.addEventListener("submit", (e) => {
    e.preventDefault();
    chercher();
  });

  action("Zoom +", "btn-small", () => zoomer(1.2));
  action("Zoom −", "btn-small", () => zoomer(1 / 1.2));
  action("Tout déplier", "btn-small", () => {
    toutes().forEach((c) => ouverts.add(c));
    dessiner();
  });
  action("Replier", "btn-small", () => {
    ouverts.clear();
    ouverts.add(ARBRE.cle);
    trouve = "";
    dessiner();
  });

  scene.append(outils, cadre);
  const parente = comparateurParente(fiches);
  const temps = frise(fiches, ouvrir);
  outil.querySelector(".bio-voile")!.before(temps, parente.element);
  apresModification(() => {
    dessiner();
    noms();
    parente.redessiner();
  });
  noms();
  dessiner();
}

export const ouvrirArbre = (): Promise<void> =>
  ouvrirOutil({
    nom: "Arbre de l'évolution du vivant",
    retour: "← Biologie",
    donnees: "sciences/vivant",
    categorie: "sciences-vivant",
    scene: "",
    plus: "Comment lire l'arbre",
    aide: "Touchez un groupe pour sa fiche, le rond + pour déplier la branche.",
    sansAnimation: true,
    legende: () => document.createElement("div"),
    apres: monter,
  });
