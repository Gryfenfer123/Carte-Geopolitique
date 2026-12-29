// Qui peut exporter en PDF (demande de Martin, 2026-12-29). La règle de rôle est dans design/access.ts (peutExporterPdf) ;
// s'y ajoute le mode : en mode lecture, personne n'exporte. Tout export PDF passe par exportPdfAutorise(), au moment
// d'ouvrir la fenêtre ET au moment de télécharger ; le bouton, lui, est masqué par la classe body.export-pdf.
// Refus par défaut tant que main.ts n'a rien dit. Les PDF sont fabriqués dans le navigateur à partir de ce qui est déjà
// affiché : il n'y a aucun appel au serveur à protéger.
import { peutExporterPdf } from "./design/access";

export const REFUS_EXPORT_PDF = "L'export PDF est réservé au mode édition.";

let lireRole: () => unknown = () => null;

export function exportPdfAutorise(): boolean {
  return peutExporterPdf(lireRole()) && !document.body.classList.contains("read-only-mode");
}

/** Appelé par main.ts à chaque changement de compte ou de mode. */
export function actualiserDroitExport(role: () => unknown): void {
  lireRole = role;
  document.body.classList.toggle("export-pdf", exportPdfAutorise());
}
