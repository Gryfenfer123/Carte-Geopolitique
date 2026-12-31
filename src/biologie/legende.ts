// Légende cliquable des cycles de l'eau et du carbone (même présentation, même fonctionnement) : les échanges et les réservoirs.
// Pictogrammes dessinés ici ; chaque cycle a ses titres, ses groupes et ses couleurs.
const PICTOS: Record<string, string> = {
  evaporation: "M4 19q4-3 8 0t8 0M8 14q-3-3 0-5t0-5M16 14q-3-3 0-5t0-5",
  transpiration: "M5 19C5 9 11 5 19 5c0 9-5 14-14 14zM5 19l8-8",
  evapotranspiration: "M3 20C3 13 7 11 12 11c0 6-4 9-9 9zM17 14q-3-3 0-5t0-5",
  condensation: "M7 18a4 4 0 0 1 0-8 6 6 0 0 1 11 1 3.5 3.5 0 0 1 0 7z",
  precipitations: "M7 14a4 4 0 0 1 0-8 6 6 0 0 1 11 1 3.5 3.5 0 0 1 0 7zM8 17l-1 3M13 17l-1 3M18 17l-1 3",
  ruissellement: "M3 6l18 9M3 12q3 0 4 3t4 3 4 2 6 0",
  infiltration: "M3 9h18M12 3v13M8 12l4 4 4-4M5 20h.1M19 20h.1",
  percolation: "M5 5h.1M12 4h.1M19 5h.1M7 10h.1M17 10h.1M12 11v9M9 17l3 3 3-3",
  souterraine: "M3 7h18M3 14q3-3 6 0t6 0 6 0M15 18h5M18 16l2 2-2 2",
  sublimation: "M4 20h16l-4-6H8zM12 11V3M8 7l4-4 4 4",
  depot: "M12 3v18M4 7l16 10M20 7L4 17",
  ocean: "M3 8q3-3 6 0t6 0 6 0M3 13q3-3 6 0t6 0 6 0M3 18q3-3 6 0t6 0 6 0",
  glaciers: "M2 20L10 5l4 7 2-3 6 11zM7 11l3 2 2-2",
  lac: "M3 13c0-3 4-5 9-5s9 2 9 5-4 5-9 5-9-2-9-5zM8 13q2-1.500 4 0t4 0",
  riviere: "M8 3c6 4-6 8 0 12s2 6 2 6M15 3c6 4-6 8 0 12s2 6 2 6",
  nappe: "M3 6h18M3 11h18v9H3zM6 15q3-2 6 0t6 0",
  atmosphere: "M3 8h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 18h7",
  sol: "M3 8h18M3 13h18M3 18h18M8 8V4M15 8V5",
  biosphere: "M12 3l6 9h-3l4 6H5l4-6H6zM12 18v3",
};
const GROUPES: [string, string[]][] = [
  ["Les échanges", ["evaporation", "transpiration", "evapotranspiration", "condensation", "precipitations", "ruissellement", "infiltration", "percolation", "souterraine", "sublimation", "depot"]],
  ["Le stockage de l'eau", ["ocean", "glaciers", "lac", "riviere", "nappe", "atmosphere", "sol", "biosphere"]],
];

type Legende = (fiches: Record<string, { titre: string }>, choisir: (cle: string, bouton: HTMLButtonElement) => void) => HTMLElement;

const legende = (entete: string, groupes: [string, string[]][], pictos: Record<string, string>, couleurs: Record<string, string> = {}): Legende => (fiches, choisir) => {
  const bloc = document.createElement("section");
  bloc.className = "bio-legende";
  const titre = document.createElement("h2");
  titre.textContent = entete;
  bloc.append(titre);
  const connues = new Set(groupes.flatMap(([, cles]) => cles));
  const autres = Object.keys(fiches).filter((c) => c !== "reperes" && !connues.has(c)); // aucune fiche ne doit disparaître
  for (const [nom, cles] of autres.length ? [...groupes, ["Autres", autres] as [string, string[]]] : groupes) {
    const h = document.createElement("h3");
    h.textContent = nom;
    const liste = document.createElement("div");
    for (const cle of cles) {
      if (!fiches[cle]) continue;
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.entree = cle;
      b.setAttribute("aria-pressed", "false");
      b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${pictos[cle] ?? ""}"/></svg>`;
      if (couleurs[cle]) b.querySelector("svg")!.style.stroke = couleurs[cle];
      b.append(fiches[cle].titre);
      b.addEventListener("click", () => choisir(cle, b));
      liste.append(b);
    }
    bloc.append(h, liste);
  }
  return bloc;
};

export const legendeEau = legende("Les phénomènes du cycle de l'eau", GROUPES, PICTOS);

const FEUILLE = "M5 19C5 9 11 5 19 5c0 9-5 14-14 14zM5 19l8-8";
const PICTOS_CARBONE: Record<string, string> = {
  atmosphere: PICTOS.atmosphere,
  vegetaux: PICTOS.biosphere,
  animaux: "M7 11h.1M10 7h.1M14 7h.1M17 11h.1M8 18c0-3 2-5 4-5s4 2 4 5q-4 2-8 0z",
  micro: "M8 6a6 6 0 0 1 8 0c3 3 3 9 0 12a6 6 0 0 1-8 0C5 15 5 9 8 6zM10 10h.1M14 13h.1M11 16h.1",
  sols: PICTOS.sol,
  surface: PICTOS.ocean,
  profond: "M3 5q3-3 6 0t6 0 6 0M12 9v11M8 16l4 4 4-4",
  plancton: "M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM12 8V3M12 16v5M8 12H3M16 12h5",
  sediments: "M3 8q9-4 18 0M3 13q9-4 18 0M3 18h18",
  roches: "M3 20l4-9 5-3 6 4 3 8zM7 11l5 4 6-3M12 15v5",
  fossiles: "M7 3h10v18H7zM7 8h10M7 16h10M12 10q3 4 0 4t0-4z",
  activites: "M3 21V10l6 4v-4l6 4V3h5v18z",
  photosynthese: "M4 4l5 5M9 4v5H4M10 21c0-7 4-10 10-10 0 6-4 10-10 10zM10 21l6-6",
  respiration: "M12 3v9M12 12c-3-4-8-1-8 5 0 4 5 4 8 0M12 12c3-4 8-1 8 5 0 4-5 4-8 0",
  alimentation: FEUILLE + "M15 19h6M18 16l3 3-3 3",
  decomposition: "M5 14c0-6 5-9 11-9 0 6-4 9-11 9zM7 18h.1M11 20h.1M15 17h.1M18 21h.1M19 13h.1",
  fermentation: "M9 17a4 4 0 1 0 .1 0zM16 8a3 3 0 1 0 .1 0zM8 6a2 2 0 1 0 .1 0z",
  feux: "M12 3c1 5 7 6 7 12a7 7 0 0 1-14 0c0-3 2-5 3-6 0 2 1 3 2 3 1-3 0-6 2-9z",
  dissolution: "M12 3v10M8 9l4 4 4-4M3 18q3-3 6 0t6 0 6 0",
  degazage: "M12 13V3M8 7l4-4 4 4M3 18q3-3 6 0t6 0 6 0",
  marine: "M3 12c4-7 12-7 15 0-3 7-11 7-15 0zM18 12l3-4v8zM8 11h.1",
  melange: "M7 20V5M3 9l4-4 4 4M17 4v15M13 15l4 4 4-4",
  sedimentation: "M7 4h.1M12 6h.1M17 4h.1M9 10h.1M15 11h.1M3 16h18M3 20h18",
  formation: "M3 6h18M3 10h18M12 12v5M9 14l3 3 3-3M7 21l2-2h6l2 2z",
  enfouissement: "M3 8h18M12 2v11M8 9l4 4 4-4M6 17h.1M12 19h.1M18 17h.1",
  alteration: "M6 3l-1 3M12 3l-1 3M18 3l-1 3M3 20l5-9 4 3 3-4 6 10z",
  erosion: "M3 6l7 12h11M10 8h.1M14 12h.1M17 15h.1",
  volcanisme: "M3 21l6-10h6l6 10zM12 8V3M8 8L6 5M16 8l2-3",
  combustion: "M4 21V9h5v12M13 21V13h7v8M6.500 6q-3-2 0-4M16.500 10q-3-2 0-4",
  deforestation: "M8 3l5 8h-3l4 5H4l3-5H4zM9 16v5M15 6l6 6M21 6l-6 6",
};
// Couleurs : celles des flèches du schéma pour les échanges, celles des réservoirs (assombries) pour le stockage.
const BIO = "#2f8f4e", AIR = "#7b55b8", OCEAN = "#1273b8", GEO = "#8a6a3f", HUM = "#c4402c";
const ECHANGES_CARBONE: Record<string, string> = {
  photosynthese: BIO, respiration: BIO, alimentation: BIO, decomposition: BIO, marine: BIO, fermentation: AIR, feux: AIR,
  dissolution: OCEAN, degazage: OCEAN, melange: OCEAN, sedimentation: GEO, formation: GEO, enfouissement: GEO, volcanisme: GEO,
  alteration: GEO, erosion: GEO, combustion: HUM, deforestation: HUM,
};
const RESERVOIRS_LEGENDE: Record<string, string> = {
  atmosphere: "#3f86b8", vegetaux: "#4d8a3c", animaux: "#4d8a3c", sols: "#9a7236", micro: "#4d8a3c", surface: "#2a7ea8",
  plancton: "#4d8a3c", profond: "#1f5f8a", sediments: "#7a7166", roches: "#7a7166", fossiles: "#7d5f4a", activites: "#c4402c",
};

export const legendeCarbone = legende(
  "Les réservoirs et les processus du cycle du carbone",
  [["Les échanges", Object.keys(ECHANGES_CARBONE)], ["Les réservoirs de carbone", Object.keys(RESERVOIRS_LEGENDE)]],
  PICTOS_CARBONE,
  { ...ECHANGES_CARBONE, ...RESERVOIRS_LEGENDE },
);
