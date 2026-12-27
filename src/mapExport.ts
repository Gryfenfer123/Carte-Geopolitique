// ---------------------------------------------------------------------------
// Bouton « Exporter » : rassemble ce qui est affiché puis ouvre l'éditeur (src/mapEditor.ts).
// ---------------------------------------------------------------------------

import { groupBlocks, groupItems, loadIndicator, loadTerritories, type MapExportDeps } from "./mapData";
import { loadFlags } from "./mapScene";
import { openMapEditor } from "./mapEditor";

export function initMapExport(deps: MapExportDeps) {
  let opening = false;
  deps.button.addEventListener("click", async () => {
    if (opening) return;
    opening = true;
    try {
      const lands = await loadTerritories();
      const indicator = await loadIndicator(deps, lands);
      const items = groupItems();
      const countries = deps.getCountries();
      const flags = await loadFlags(items, countries);
      openMapEditor({ lands, indicator, items, groups: groupBlocks(), countries, flags }, deps.showBanner);
    } catch (err) {
      console.error("Export de la carte échoué :", err);
      deps.showBanner("Export impossible : " + (err instanceof Error ? err.message : "erreur inconnue"));
    } finally {
      opening = false;
    }
  });
}
