// Bouton « PDF » de la vue historique. L'export lui-même (historiqueExport.ts) n'est téléchargé qu'au premier clic.
import type { VueAExporter } from "./historiqueExportModel";
import { exportPdfAutorise } from "./droitExport";

export function brancherExportHistorique(groupe: HTMLElement, vue: () => VueAExporter | null): void {
  const b = document.createElement("button");
  b.type = "button";
  b.id = "historical-export-pdf";
  b.textContent = "Exporter en PDF";
  b.title = "Télécharger la carte affichée en PDF";
  b.addEventListener("click", async () => {
    if (!exportPdfAutorise()) return;
    const v = vue(); // lu au clic : la lecture ou le curseur peuvent continuer, le PDF garde cette année-là
    if (!v) return;
    b.disabled = true;
    b.textContent = "Préparation…";
    let echec = false;
    try {
      await (await import("./historiqueExport")).exporterHistorique(v);
    } catch (e) {
      console.error("Export PDF de la carte historique échoué", e);
      echec = true;
    }
    b.disabled = false;
    b.textContent = echec ? "Export impossible, réessayer" : "Exporter en PDF";
  });
  groupe.appendChild(b);
}
