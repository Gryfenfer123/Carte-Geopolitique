// Coquille de navigation du site (direction artistique « Poste de l'Atlas »).
//
// POURQUOI ce fichier réorganise le DOM existant au lieu de réécrire le gabarit de main.ts :
// - tous les boutons (Indicateurs, Groupes, Comparer…) gardent leur identifiant et leurs écouteurs ;
//   on les DÉPLACE dans le menu de gauche, on ne les recrée pas → aucune fonction existante n'est touchée ;
// - le gabarit de main.ts reste identique : pas de conflit avec les autres chantiers qui y ajoutent des lignes.
//
// Règle de navigation (une seule porte d'entrée par fonction) :
//   menu de gauche   = les « endroits » (Carte, Indicateurs, Groupes, Comparer, Historique, Encyclopédie, Favoris)
//                      + les outils (Exporter, Sources) ;
//   bas gauche       = réglages de la carte (zoom, légende des calques, Satellite/Vectoriel, Jour/Nuit) ;
//   haut droite      = mode lecture et compte ;
//   dossier d'un pays = frises et arbres vivent là, rangés dans leurs catégories (pas de doublon dans le menu).

import { toggleTheme, currentTheme, onThemeChange } from "./theme";

const SVG = (inner: string, size = 22) =>
  `<svg class="icon-svg" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;

const ICONES = {
  carte: SVG('<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.8 3 2.8 15 0 18"/><path d="M12 3c-2.8 3-2.8 15 0 18"/>'),
  calques: SVG('<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12.5 9 5 9-5"/><path d="m3 17 9 5 9-5"/>', 18),
  indicateurs: SVG('<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>'),
  groupes: SVG('<path d="M17 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'),
  comparer: SVG('<rect x="3" y="4" width="7" height="16" rx="1.5"/><rect x="14" y="4" width="7" height="16" rx="1.5"/><path d="M10 12h4"/><path d="m11.5 9.5 2.5 2.5-2.5 2.5"/>'),
  historique: SVG('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>'),
  encyclopedie: SVG('<path d="M2 4.5h7a3 3 0 0 1 3 3v13a2.5 2.5 0 0 0-2.5-2.5H2Z"/><path d="M22 4.5h-7a3 3 0 0 0-3 3v13a2.5 2.5 0 0 1 2.5-2.5H22Z"/>'),
  favoris: SVG('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z"/>'),
  exporter: SVG('<path d="M12 3v13"/><path d="m6 11 6 6 6-6"/><path d="M4 20h16"/>'),
  sources: SVG('<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/><path d="M9 13h7"/><path d="M9 17h5"/>'),
  lune: SVG('<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z"/>', 20),
  soleil: SVG('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>', 20),
  palette: SVG('<circle cx="13.5" cy="6.5" r=".6" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".6" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".6" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".6" fill="currentColor"/><path d="M12 2a10 10 0 1 0 0 20c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.3c1.8 0 3.2-1.4 3.2-3.2A9.7 9.7 0 0 0 12 2Z"/>', 16),
};

// Petit timbre : la marque du site (bord dentelé, trois strates de papier).
const MARQUE = `<svg class="brand-stamp" viewBox="0 0 28 32" width="28" height="32" aria-hidden="true">
  <rect x="1" y="1" width="26" height="30" rx="1.5" fill="var(--d-paper)" stroke="var(--d-ink)" stroke-width="1.2" stroke-dasharray="1.6 2.2" stroke-linecap="round"/>
  <rect x="5" y="5" width="18" height="22" rx="1" fill="var(--d-lilac)"/>
  <path d="M7 22c3-1 4-6 8-7s6 1 6 1v8H7Z" fill="var(--d-butter)"/>
  <path d="M7 24c4-1 7-3 9-5s4-1 5-1v7H7Z" fill="var(--d-coral)"/>
</svg>`;

type Entree = { cle: string; id?: string; libelle: string; icone: string; titre: string };

// Panneaux qui se partagent le côté droit : un seul ouvert à la fois (la logique historique ne couvrait
// ni Sources ni Favoris). `cle` = valeur de data-rail du bouton qui les ouvre.
export const PANNEAUX: { id: string; rail: string }[] = [
  { id: "indicators-panel", rail: "indicateurs" },
  { id: "groups-panel", rail: "groupes" },
  { id: "compare-panel", rail: "comparer" },
  { id: "favorites-panel", rail: "favoris" },
  { id: "sources-panel", rail: "sources" },
  { id: "settings-panel", rail: "parametres" },
  { id: "appearance-panel", rail: "" },
  { id: "infra-panel", rail: "" },
  { id: "fiche-panel", rail: "" },
];

function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> & { class?: string } = {}, html = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  const { class: cls, ...rest } = props as Record<string, unknown>;
  if (cls) e.className = String(cls);
  Object.assign(e, rest);
  if (html) e.innerHTML = html;
  return e;
}

/** Transforme un bouton existant en entrée du menu de gauche (icône + libellé), sans toucher à ses écouteurs. */
function adopter(bouton: HTMLElement | null, e: Entree): HTMLElement | null {
  if (!bouton) return null;
  bouton.classList.add("rail-item");
  bouton.classList.remove("btn-small");
  bouton.dataset.rail = e.cle;
  bouton.setAttribute("aria-label", e.titre);
  bouton.title = e.titre;
  bouton.innerHTML = `${e.icone}<span class="rail-label">${e.libelle}</span>`;
  // Le petit panneau de connexion se referme quand on change d'endroit (il se masque par l'attribut `hidden`).
  bouton.addEventListener("click", () => document.getElementById("auth-panel")?.setAttribute("hidden", ""));
  return bouton;
}

export function initShell(): void {
  const stage = document.getElementById("stage");
  if (!stage || document.getElementById("rail")) return;

  // --- haut gauche : marque + recherche --------------------------------------------------------
  const haut = el("div", { id: "shell-top-left" });
  const marque = el("div", { id: "shell-brand" }, `${MARQUE}<span class="brand-name">Carte Géopolitique</span><span class="brand-tag">Aperçu</span>`);
  haut.appendChild(marque);
  const recherche = document.getElementById("search");
  if (recherche) haut.appendChild(recherche);
  stage.appendChild(haut);

  // --- haut droite : mode lecture + compte -----------------------------------------------------
  const droite = el("div", { id: "shell-top-right" });
  const lecture = document.getElementById("readonly-toggle");
  const compte = document.getElementById("auth-trigger");
  if (lecture) droite.appendChild(lecture);
  if (compte) droite.appendChild(compte);
  stage.appendChild(droite);

  // --- menu de gauche ----------------------------------------------------------------------------
  const rail = el("nav", { id: "rail" });
  rail.setAttribute("aria-label", "Navigation principale");
  const groupeA = el("div", { class: "rail-group" });
  const groupeB = el("div", { class: "rail-group rail-group-tools" });

  const accueil = el("button", { class: "rail-item active", type: "button" }, `${ICONES.carte}<span class="rail-label">Carte</span>`);
  accueil.dataset.rail = "carte";
  accueil.title = "Revenir à la carte (ferme les panneaux ouverts)";
  accueil.setAttribute("aria-label", "Carte");
  groupeA.appendChild(accueil);

  const aAdopter: [string, Entree, HTMLElement][] = [
    ["indicators-btn", { cle: "indicateurs", libelle: "Indicateurs", icone: ICONES.indicateurs, titre: "Indicateurs (Our World in Data)" }, groupeA],
    ["groups-btn", { cle: "groupes", libelle: "Groupes", icone: ICONES.groupes, titre: "Groupes de pays" }, groupeA],
    ["compare-btn", { cle: "comparer", libelle: "Comparer", icone: ICONES.comparer, titre: "Comparer deux pays" }, groupeA],
    ["historical-toggle-btn", { cle: "historique", libelle: "Historique", icone: ICONES.historique, titre: "Vue historique" }, groupeA],
    ["notions-btn", { cle: "encyclopedie", libelle: "Encyclopédie", icone: ICONES.encyclopedie, titre: "Encyclopédie" }, groupeA],
    ["favorites-toggle-btn", { cle: "favoris", libelle: "Favoris", icone: ICONES.favoris, titre: "Mes favoris" }, groupeA],
    ["export-png-btn", { cle: "exporter", libelle: "Exporter", icone: ICONES.exporter, titre: "Exporter la carte en image" }, groupeB],
    ["info-btn", { cle: "sources", libelle: "Sources", icone: ICONES.sources, titre: "Sources" }, groupeB],
  ];
  const enAttente: [string, Entree, HTMLElement][] = [];
  for (const [id, entree, groupe] of aAdopter) {
    const b = adopter(document.getElementById(id), entree);
    if (b) groupe.appendChild(b);
    else enAttente.push([id, entree, groupe]); // créé plus tard par un autre module (ex. vue historique)
  }
  rail.append(groupeA, groupeB);
  stage.appendChild(rail);

  // Les modules qui créent leur bouton après nous (la vue historique l'ajoute au <body>) : on l'adopte à l'arrivée.
  if (enAttente.length) {
    const obs = new MutationObserver(() => {
      for (let i = enAttente.length - 1; i >= 0; i--) {
        const [id, entree, groupe] = enAttente[i];
        const b = adopter(document.getElementById(id), entree);
        if (b) {
          // Respecte l'ordre voulu : avant « Encyclopédie » si elle est déjà là.
          const ref = groupe.querySelector('[data-rail="encyclopedie"]');
          if (ref && entree.cle === "historique") groupe.insertBefore(b, ref);
          else groupe.appendChild(b);
          enAttente.splice(i, 1);
        }
      }
      if (!enAttente.length) obs.disconnect();
    });
    // Pas de `subtree` : le module historique ajoute son bloc directement au <body> ; écouter tout l'arbre coûterait à chaque
    // tuile ou tracé ajouté à la carte (zoom, déplacement).
    obs.observe(document.body, { childList: true });
  }

  // --- bas gauche : légende des calques, fond de carte, Jour/Nuit ------------------------------------
  const dock = el("div", { id: "shell-dock" });
  const legendePanel = document.getElementById("bottom-panel");
  const pilule = el("button", { id: "legend-pill", class: "dock-pill", type: "button" }, `${ICONES.calques}<span>Légende</span>`);
  pilule.title = "Calques de la carte (ports, câbles, liens…)";
  pilule.setAttribute("aria-expanded", "false");
  const interrupteurLegende = (ouverte: boolean) => {
    legendePanel?.classList.toggle("legend-collapsed", !ouverte);
    pilule.classList.toggle("active", ouverte);
    pilule.setAttribute("aria-expanded", String(ouverte));
  };
  interrupteurLegende(false);
  pilule.addEventListener("click", () => interrupteurLegende(legendePanel?.classList.contains("legend-collapsed") ?? true));
  // La croix interne de l'ancienne légende referme aussi la pastille.
  document.getElementById("legend-collapse-btn")?.addEventListener("click", () => interrupteurLegende(false));
  dock.appendChild(pilule);

  const fond = document.getElementById("style-switch");
  if (fond) dock.appendChild(fond);

  const jourNuit = el("button", { id: "theme-toggle", class: "dock-round", type: "button" });
  const majBouton = () => {
    const nuit = currentTheme() === "nuit";
    jourNuit.innerHTML = nuit ? ICONES.soleil : ICONES.lune;
    jourNuit.title = nuit ? "Passer au thème Jour" : "Passer au thème Nuit";
    jourNuit.setAttribute("aria-label", jourNuit.title);
    jourNuit.setAttribute("aria-pressed", String(nuit));
  };
  majBouton();
  jourNuit.addEventListener("click", () => toggleTheme());
  onThemeChange(majBouton);
  dock.appendChild(jourNuit);
  stage.appendChild(dock);

  // « Apparence » (couleurs de la carte) : un réglage de calques, donc rangé avec la légende — plus de bouton à part.
  const apparence = document.getElementById("appearance-btn");
  if (apparence && legendePanel) {
    apparence.classList.add("legend-appearance");
    apparence.innerHTML = `${ICONES.palette}<span>Couleurs de la carte</span>`;
    legendePanel.querySelector("#legend")?.appendChild(apparence);
  }

  // --- retrait de l'ancienne coquille (les éléments utiles ont été déplacés ci-dessus) ----------------
  document.querySelector("header.app-header")?.remove();
  for (const id of ["export-toggle", "compare-toggle", "info-toggle", "groups-toggle", "indicators-toggle", "appearance-toggle", "notions-toggle", "historical-toggle"]) {
    const w = document.getElementById(id);
    if (w && !w.querySelector("button")) w.remove();
    else if (w && id !== "historical-toggle") w.classList.add("shell-hidden");
  }

  // --- état du menu : l'entrée active suit le panneau ouvert -----------------------------------------
  const boutonsRail = () => Array.from(rail.querySelectorAll<HTMLElement>(".rail-item"));
  let ordre: string[] = []; // panneaux ouverts, du plus ancien au plus récent
  let enCours = false;
  const synchroniser = () => {
    if (enCours) return;
    enCours = true;
    try {
      const ouverts = PANNEAUX.filter((p) => document.getElementById(p.id)?.classList.contains("open")).map((p) => p.id);
      ordre = ordre.filter((id) => ouverts.includes(id));
      for (const id of ouverts) if (!ordre.includes(id)) ordre.push(id);
      // Un seul panneau à droite : on ferme les plus anciens par leur croix (même chemin qu'un clic de l'utilisateur).
      while (ordre.length > 1) {
        const vieux = ordre.shift()!;
        const p = document.getElementById(vieux);
        const croix = p?.querySelector<HTMLElement>(".close-x, #fiche-close");
        if (croix) croix.click();
        else p?.classList.remove("open");
      }
      const actif = PANNEAUX.find((p) => p.id === ordre[0])?.rail ?? "";
      const historiqueOuvert = document.getElementById("historical-toggle-btn")?.classList.contains("active");
      for (const b of boutonsRail()) {
        const c = b.dataset.rail || "";
        const on = historiqueOuvert ? c === "historique" : ordre.length ? c === actif : c === "carte";
        b.classList.toggle("active", on);
        if (on) b.setAttribute("aria-current", "page");
        else b.removeAttribute("aria-current");
      }
    } finally {
      enCours = false;
    }
  };
  let programme = false;
  const planifier = () => {
    if (programme) return;
    programme = true;
    requestAnimationFrame(() => {
      programme = false;
      synchroniser();
    });
  };
  // On n'écoute QUE les panneaux et le bouton Historique (et non les classes de toute la page) : la carte change des milliers
  // de classes à chaque zoom ou survol, et ce surveillant se réveillait pour chacune — un des coûts de fluidité de la 1re version.
  const obsClasses = new MutationObserver(planifier);
  const surveilles = new Set<Element>();
  const surveillerPanneaux = () => {
    const cibles = [...PANNEAUX.map((p) => document.getElementById(p.id)), document.getElementById("historical-toggle-btn")];
    for (const c of cibles) {
      if (c && !surveilles.has(c)) {
        surveilles.add(c);
        obsClasses.observe(c, { attributes: true, attributeFilter: ["class"] });
      }
    }
  };
  surveillerPanneaux();
  // Certains panneaux sont créés après nous (la fiche pays par exemple) : on les prend quand ils arrivent au <body>.
  new MutationObserver(() => {
    surveillerPanneaux();
    planifier();
  }).observe(document.body, { childList: true });
  synchroniser();

  // « Carte » : referme tout ce qui est ouvert à droite et quitte la vue historique.
  accueil.addEventListener("click", () => {
    for (const p of PANNEAUX) {
      const e = document.getElementById(p.id);
      if (e?.classList.contains("open")) {
        const croix = e.querySelector<HTMLElement>(".close-x, #fiche-close");
        if (croix) croix.click();
        else e.classList.remove("open");
      }
    }
    const h = document.getElementById("historical-toggle-btn");
    if (h?.classList.contains("active")) h.click();
    interrupteurLegende(false);
  });
}
