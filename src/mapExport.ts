// ---------------------------------------------------------------------------
// Bouton « Exporter » : rassemble ce qui est affiché puis ouvre l'éditeur (src/export/editeur.ts).
// ---------------------------------------------------------------------------

// L'outil d'export (données, dessin, éditeur) n'est téléchargé qu'au premier clic.
import type { MapExportDeps } from "./mapData";

import { estErreurMiseAJour, rechargerPourMiseAJour } from "./miseAJour";

export function initMapExport(deps: MapExportDeps) {
  let opening = false;
  deps.button.addEventListener("click", async () => {
    if (opening) return;
    opening = true;
    deps.showBanner("Préparation de l'export…");
    try {
      const [{ groupBlocks, groupItems, loadAtlas, loadIndicator, loadTerritories }, { loadFlags }, { openMapEditor }] =
        await Promise.all([import("./mapData"), import("./export/rendu"), import("./export/editeur")]);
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
      if (estErreurMiseAJour(err)) {
        // Le site a été mis à jour depuis l'ouverture de cette page : on recharge (une fois) au lieu d'afficher une erreur technique.
        deps.showBanner("Le site vient d'être mis à jour : la page se recharge, puis relancez l'export.");
        if (rechargerPourMiseAJour()) return;
        deps.showBanner("Le site a été mis à jour : rechargez la page avec Ctrl+F5, puis relancez l'export.");
        return;
      }
      deps.showBanner("Export impossible : " + (err instanceof Error ? err.message : "erreur inconnue"));
    } finally {
      opening = false;
    }
  });
}
