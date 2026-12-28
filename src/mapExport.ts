// ---------------------------------------------------------------------------
// Bouton « Exporter » : rassemble ce qui est affiché puis ouvre l'éditeur (src/mapEditor.ts).
// ---------------------------------------------------------------------------

// L'outil d'export (données, dessin, éditeur) n'est téléchargé qu'au premier clic.
import type { MapExportDeps } from "./mapData";

export function initMapExport(deps: MapExportDeps) {
  let opening = false;
  deps.button.addEventListener("click", async () => {
    if (opening) return;
    opening = true;
    try {
      const [{ groupBlocks, groupItems, loadAtlas, loadIndicator, loadTerritories }, { loadFlags }, { openMapEditor }] =
        await Promise.all([import("./mapData"), import("./mapScene"), import("./mapEditor")]);
      const [lands, atlas] = await Promise.all([loadTerritories(), loadAtlas()]);
      // Les polices doivent être prêtes avant de dessiner sur l'image.
      await Promise.all(["600 30px 'Bricolage Grotesque Variable'", "italic 30px 'Bricolage Grotesque Variable'", "700 80px 'Bodoni Moda Variable'"].map((f) => document.fonts.load(f)));
      const indicator = await loadIndicator(deps, lands);
      const items = groupItems();
      const countries = deps.getCountries();
      const flags = await loadFlags(items, countries);
      openMapEditor({ lands, atlas, indicator, items, groups: groupBlocks(), countries, flags }, deps.showBanner);
    } catch (err) {
      console.error("Export de la carte échoué :", err);
      deps.showBanner("Export impossible : " + (err instanceof Error ? err.message : "erreur inconnue"));
    } finally {
      opening = false;
    }
  });
}
