// Légende cliquable du cycle de l'eau : les phénomènes, puis les réservoirs (le stockage de l'eau). Pictogrammes dessinés ici.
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

export function legendeEau(fiches: Record<string, { titre: string }>, choisir: (cle: string, bouton: HTMLButtonElement) => void): HTMLElement {
  const bloc = document.createElement("section");
  bloc.className = "bio-legende";
  const titre = document.createElement("h2");
  titre.textContent = "Les phénomènes du cycle de l'eau";
  bloc.append(titre);
  const connues = new Set(GROUPES.flatMap(([, cles]) => cles));
  const autres = Object.keys(fiches).filter((c) => c !== "reperes" && !connues.has(c)); // aucune fiche ne doit disparaître
  for (const [nom, cles] of autres.length ? [...GROUPES, ["Autres", autres] as [string, string[]]] : GROUPES) {
    const h = document.createElement("h3");
    h.textContent = nom;
    const liste = document.createElement("div");
    for (const cle of cles) {
      if (!fiches[cle]) continue;
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.entree = cle;
      b.setAttribute("aria-pressed", "false");
      b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${PICTOS[cle] ?? ""}"/></svg>`;
      b.append(fiches[cle].titre);
      b.addEventListener("click", () => choisir(cle, b));
      liste.append(b);
    }
    bloc.append(h, liste);
  }
  return bloc;
}
