// Outil « Structure d'une cellule » : schémas interactifs, légende, comparaison, animations et fiches.
// Textes d'origine : public/data/cellule/cellule.json (sources dans le même fichier). Versions modifiées : table carte_fiches.
import "../biologie/biologie.css";
import "./cellule.css";
import { creerPleinEcran } from "../outilPleinEcran";
import { bornerZoom, communes, duType, GROUPES, propres, structure, zoomInitial, type Structure, type TypeCellule } from "./modele";
import { schema } from "./schemas";
import { BACTERIE, ILLUSTRATIONS } from "./illustrations";
import { bouton, creerFenetre, el, type Fiche } from "./fenetre";
import { lecteur, type Animation } from "./lecteur";

type Contenu = { sources: { titre: string; url: string }[]; fiches: Record<string, Fiche>; animations: Animation[] };
type Vue = TypeCellule | "comparer";
const puce = (couleur: string): HTMLElement => {
  const p = el("span", "cel-puce");
  p.style.background = couleur;
  return p;
};

export async function ouvrirCellule(): Promise<void> {
  if (document.getElementById("cel-outil")) return;
  const reponse = await fetch(`${import.meta.env.BASE_URL}data/cellule/cellule.json`);
  if (!reponse.ok) throw new Error("Contenu introuvable : la cellule.");
  const contenu = (await reponse.json()) as Contenu;
  if (document.getElementById("cel-outil")) return; // un second clic pendant le chargement

  const { outil, barre, fermer } = creerPleinEcran("cel-outil", "Structure d'une cellule", "← Biologie", () => void quitter());
  let vue: Vue = "animale";
  let choisie = "";
  let zoom = zoomInitial(window.innerWidth);
  let origine: HTMLElement | null = null;
  const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fenetre = creerFenetre(contenu.fiches, () => origine?.focus({ preventScroll: true }));

  const quitter = async (): Promise<void> => {
    if (!(await fenetre.fermer())) return;
    document.removeEventListener("keydown", clavier);
    fermer();
  };
  function clavier(e: KeyboardEvent): void {
    if (e.key !== "Escape" || e.defaultPrevented) return;
    void (fenetre.voile.hidden ? quitter() : fenetre.fermer());
  }
  document.addEventListener("keydown", clavier);

  // --- Barre du haut ---
  const pause = bouton("", "btn-small po-action", () => animer(outil.classList.contains("bio-pause")));
  const animer = (marche: boolean): void => {
    outil.classList.toggle("bio-pause", !marche);
    pause.textContent = marche ? "Mettre en pause" : "Reprendre l'animation";
  };
  animer(!reduit);
  const actions = el("div", "po-actions");
  actions.append(pause, bouton("L'essentiel sur la cellule", "btn-primary po-action", () => ouvrirEssentiel()));
  barre.append(actions);

  const onglets = el("div", "cel-onglets");
  onglets.setAttribute("role", "tablist");
  const NOMS: Record<Vue, string> = { animale: "Cellule animale", vegetale: "Cellule végétale", comparer: "Comparer les deux" };
  for (const v of Object.keys(NOMS) as Vue[]) {
    const b = bouton(NOMS[v], "cel-onglet", () => changer(v));
    b.setAttribute("role", "tab");
    b.dataset.vue = v;
    onglets.append(b);
  }
  const zone = el("div", "cel-contenu");
  outil.append(onglets, zone, fenetre.voile);

  // --- Sélection et fiches ---
  const marquer = (cle: string): void => {
    choisie = cle;
    for (const g of zone.querySelectorAll<SVGElement>(".cel-zone, .cel-nom")) g.classList.toggle("cel-choisi", g.dataset.fiche === cle);
    for (const b of zone.querySelectorAll<HTMLElement>("[data-entree]")) b.setAttribute("aria-pressed", String(b.dataset.entree === cle));
  };

  /** Gros plan : dessin dédié s'il existe, sinon la partie du schéma agrandie et mise en évidence. */
  const grosPlan = (cle: string, type: TypeCellule): HTMLElement => {
    const cadre = el("div", "cel-vignette");
    if (ILLUSTRATIONS[cle]) {
      cadre.innerHTML = ILLUSTRATIONS[cle];
      return cadre;
    }
    cadre.innerHTML = schema(type);
    const svg = cadre.querySelector("svg")!;
    svg.querySelector(".cel-noms")?.remove();
    const cibles = svg.querySelectorAll<SVGElement>(`[data-fiche="${cle}"]`);
    cibles.forEach((g) => g.classList.add("cel-choisi"));
    for (const g of svg.querySelectorAll("[role]")) ["role", "tabindex", "aria-label"].forEach((a) => g.removeAttribute(a));
    // Première forme de la structure : le cadrage se calcule une fois la fenêtre affichée.
    requestAnimationFrame(() => {
      const forme = cibles[0]?.querySelector<SVGGraphicsElement>(":scope > *");
      if (!forme || !forme.isConnected) return;
      const b = forme.getBBox();
      const l = Math.max(b.width + 60, 200);
      const h = Math.max(b.height + 40, l / 2);
      svg.setAttribute("viewBox", `${b.x + b.width / 2 - l / 2} ${b.y + b.height / 2 - h / 2} ${l} ${h}`);
    });
    return cadre;
  };

  const ouvrir = async (cle: string, depuis?: HTMLElement): Promise<void> => {
    const s = structure(cle);
    if (!s || vue === "comparer" && !s.types.length) return;
    if (depuis) origine = depuis;
    const type: TypeCellule = vue !== "comparer" && s.types.includes(vue) ? vue : s.types[0];
    marquer(cle);
    const ordre = duType(type);
    const i = ordre.findIndex((x) => x.cle === cle);
    const voisine = (pas: number): Structure => ordre[(i + pas + ordre.length) % ordre.length];
    const nav = el("div", "cel-nav");
    for (const [pas, fleche] of [[-1, "←"], [1, "→"]] as const) {
      const v = voisine(pas);
      nav.append(bouton(pas < 0 ? `${fleche} ${v.nom}` : `${v.nom} ${fleche}`, "btn-small", () => void ouvrir(v.cle)));
    }
    const liens = el("div", "cel-liens");
    liens.append(el("span", "", "Voir aussi :"));
    for (const l of s.liens) {
      const x = structure(l);
      if (!x || !x.types.includes(type)) continue;
      const b = bouton(x.nom, "cel-lien", () => void ouvrir(x.cle));
      b.prepend(puce(x.couleur));
      liens.append(b);
    }
    await fenetre.fiche(cle, [grosPlan(cle, type)], [liens, nav]);
  };

  const ouvrirAnimation = (a: Animation, depuis: HTMLElement): void => {
    origine = depuis;
    const l = lecteur(a, outil.classList.contains("bio-pause"));
    void fenetre.libre(a.titre, l.elements, l.arreter);
  };

  const dessinBacterie = (): HTMLElement => {
    const d = el("div", "cel-vignette");
    d.innerHTML = BACTERIE;
    return d;
  };
  const ouvrirProcaryote = (): void => void fenetre.fiche("procaryote", [dessinBacterie()]);
  const ouvrirEssentiel = (): void => {
    const b = bouton("Voir une cellule bactérienne (procaryote)", "btn-small", ouvrirProcaryote);
    void fenetre.fiche("reperes", [], [b]);
  };

  // --- Vue d'une cellule ---
  /** À 100 %, la cellule entière tient dans le cadre (68 % de la hauteur, proportions 10 × 7). */
  const largeurDessin = (): string => `calc(min(100%, 97vh) * ${zoom})`;
  const vueCellule = (type: TypeCellule): void => {
    const cadre = el("div", "cel-cadre");
    const scene = el("div", "cel-scene");
    scene.innerHTML = schema(type); // dessin constant du code
    const dessin = scene.querySelector("svg")!;
    const outils = el("div", "cel-outils");
    const niveau = el("output", "cel-niveau");
    const zoomer = (z: number): void => {
      // On garde le centre de la vue au même endroit du dessin.
      const cx = (scene.scrollLeft + scene.clientWidth / 2) / (dessin.clientWidth || 1);
      const cy = (scene.scrollTop + scene.clientHeight / 2) / (dessin.clientHeight || 1);
      zoom = bornerZoom(z);
      dessin.style.width = largeurDessin();
      niveau.textContent = `${Math.round(zoom * 100)} %`;
      scene.scrollLeft = cx * dessin.clientWidth - scene.clientWidth / 2;
      scene.scrollTop = cy * dessin.clientHeight - scene.clientHeight / 2;
    };
    const annotations = bouton("", "btn-small", () => noter(scene.classList.contains("cel-sans-noms")));
    const noter = (oui: boolean): void => {
      scene.classList.toggle("cel-sans-noms", !oui);
      annotations.textContent = oui ? "Masquer les noms" : "Afficher les noms";
    };
    noter(window.innerWidth >= 700); // petit écran : dessin agrandi, les noms tomberaient hors du cadre
    const moins = bouton("−", "btn-small cel-z", () => zoomer(zoom - 0.5));
    moins.setAttribute("aria-label", "Réduire");
    const plus = bouton("+", "btn-small cel-z", () => zoomer(zoom + 0.5));
    plus.setAttribute("aria-label", "Agrandir");
    outils.append(moins, niveau, plus, bouton("Vue générale", "btn-small", () => (zoomer(1), scene.scrollTo(0, 0))), annotations);
    cadre.append(outils, scene);

    const activer = (cible: EventTarget | null): boolean => {
      const g = (cible as Element | null)?.closest<SVGElement>("[data-fiche]");
      if (!g) return false;
      void ouvrir(g.dataset.fiche!, g as unknown as HTMLElement);
      return true;
    };
    scene.addEventListener("click", (e) => void activer(e.target));
    scene.addEventListener("keydown", (e) => {
      if ((e.key === "Enter" || e.key === " ") && activer(e.target)) e.preventDefault();
    });

    const mecanismes = el("section", "cel-bloc");
    mecanismes.append(el("h2", "", "Les mécanismes en mouvement"));
    const boutons = el("div", "cel-grille");
    for (const a of contenu.animations) {
      if (a.vegetale && type !== "vegetale") continue;
      const b = bouton(`▶ ${a.titre}`, "cel-entree", () => ouvrirAnimation(a, b));
      boutons.append(b);
    }
    mecanismes.append(boutons);

    const legende = el("section", "cel-bloc");
    legende.append(el("h2", "", "Légende"));
    for (const [nom, liste] of GROUPES) {
      const presentes = liste.filter((s) => s.types.includes(type));
      if (!presentes.length) continue;
      const grille = el("div", "cel-grille");
      for (const s of presentes) {
        const b = bouton(s.nom, "cel-entree", () => {
          zone.querySelector(`.cel-zone[data-fiche="${s.cle}"]`)?.scrollIntoView({ block: "nearest", inline: "center" });
          void ouvrir(s.cle, b);
        });
        b.prepend(puce(s.couleur));
        b.dataset.entree = s.cle;
        b.setAttribute("aria-pressed", "false");
        grille.append(b);
      }
      legende.append(el("h3", "", nom), grille);
    }
    zone.append(cadre, el("p", "cel-note", "Cliquez sur une partie de la cellule ou sur la légende. Schéma simplifié : ni les tailles ni le nombre d'organites ne sont à l'échelle."), legende, mecanismes);
    dessin.style.width = largeurDessin();
    niveau.textContent = `${Math.round(zoom * 100)} %`;
    requestAnimationFrame(() => (scene.scrollLeft = (dessin.clientWidth - scene.clientWidth) / 2));
  };

  // --- Comparaison ---
  const vueComparer = (): void => {
    const duo = el("div", "cel-duo");
    for (const type of ["animale", "vegetale"] as const) {
      const bloc = el("figure", `cel-comparee cel-${type}`);
      const d = el("div", "");
      d.innerHTML = schema(type);
      d.querySelector(".cel-noms")?.remove();
      d.querySelector("svg")!.setAttribute("viewBox", "150 20 700 660");
      // Ce qui est commun aux deux est estompé : ce qui reste vif est propre à cette cellule.
      for (const g of d.querySelectorAll<SVGElement>(".cel-zone")) if (structure(g.dataset.fiche!)!.types.length === 2) g.classList.add("cel-estompe");
      d.addEventListener("click", (e) => {
        const g = (e.target as Element).closest<SVGElement>("[data-fiche]");
        if (g) void ouvrir(g.dataset.fiche!);
      });
      bloc.append(el("figcaption", "", type === "animale" ? "Animale : forme souple" : "Végétale : forme fixée par la paroi"), d);
      duo.append(bloc);
    }
    const colonnes = el("div", "cel-colonnes");
    for (const [titre, liste, classe] of [
      ["Présentes dans les deux", communes(), "cel-commun"],
      ["Seulement chez l'animale", propres("animale"), "cel-animale"],
      ["Seulement chez la végétale", propres("vegetale"), "cel-vegetale"],
    ] as const) {
      const col = el("section", `cel-bloc ${classe}`);
      col.append(el("h2", "", titre));
      for (const s of liste) {
        const b = bouton(s.nom, "cel-entree", () => void ouvrir(s.cle, b));
        b.prepend(puce(s.couleur));
        col.append(b);
      }
      colonnes.append(col);
    }
    const detail = bouton("Différences de forme, d'organisation et de fonctionnement", "btn-primary cel-detail", () => {
      origine = detail;
      void fenetre.fiche("comparaison");
    });
    zone.append(el("p", "cel-note", "Les parties communes sont estompées : ce qui reste en couleur vive n'existe que dans cette cellule."), duo, detail, colonnes);
  };

  function changer(v: Vue): void {
    vue = v;
    for (const b of onglets.children) b.setAttribute("aria-selected", String((b as HTMLElement).dataset.vue === v));
    zone.replaceChildren();
    if (v === "comparer") vueComparer();
    else {
      vueCellule(v);
      if (choisie && structure(choisie)?.types.includes(v)) marquer(choisie);
    }
    outil.scrollTop = 0;
  }

  document.body.append(outil);
  changer("animale");
}
