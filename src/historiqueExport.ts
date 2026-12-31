// Export PDF de la carte historique : rassemble les données de l'année (sans toucher à la carte affichée),
// compose le document (historiqueExportModel.ts) et le télécharge.
import { PdfVectoriel, lirePolice } from "./pdfVectoriel";
import { cleUnite, couleurEntite, ensembleDeLigne } from "./historiqueCouleurs";
import { assurerTraces, chargerCouleurs, chargerIndex, chargerNomsFr, traceChargee } from "./historiqueData";
import { decoderTrace, groupeDeLigne, lignesALAnnee, nomAffiche, nomDeLigne } from "./historiqueModel";
import { composerCarte, nomFichier, type Anneau, type TerritoireAExporter, type VueAExporter } from "./historiqueExportModel";
import { exportPdfAutorise, REFUS_EXPORT_PDF } from "./droitExport";

const BASE = import.meta.env.BASE_URL;

async function lire(chemin: string): Promise<Response> {
  const r = await fetch(BASE + chemin);
  if (!r.ok) throw new Error(chemin + " : HTTP " + r.status);
  return r;
}

type Geometrie = { type: string; coordinates: unknown };
/** Contours GeoJSON ([longitude, latitude]) → polygones en [latitude, longitude]. */
function polygones(g: Geometrie): Anneau[][] {
  const liste = (g.type === "MultiPolygon" ? g.coordinates : [g.coordinates]) as [number, number][][][];
  return liste.map((p) => p.map((a) => a.map(([x, y]) => [y, x] as [number, number])));
}

export async function exporterHistorique(vue: VueAExporter): Promise<void> {
  const police = async (nom: string) => lirePolice(new Uint8Array(await (await lire(`fonts/${nom}.ttf`)).arrayBuffer()));
  const [index, noms, couleurs, regular, bold, pays, lacs] = await Promise.all([
    chargerIndex(),
    chargerNomsFr(),
    chargerCouleurs(),
    police("BricolageGrotesque-Regular"),
    police("BricolageGrotesque-Bold"),
    lire("data/countries.geojson").then((r) => r.json() as Promise<{ features: { geometry: Geometrie }[] }>),
    lire("data/raw/LAKES.json").then((r) => r.json() as Promise<Geometrie[]>),
  ]);
  const lignes = lignesALAnnee(index, vue.annee);
  await assurerTraces(index, lignes);
  const territoires: TerritoireAExporter[] = lignes.map((ligne) => {
    const brut = traceChargee(index, ligne[3]);
    if (!brut) throw new Error("tracé manquant");
    const nomSource = nomDeLigne(index, ligne);
    const groupe = groupeDeLigne(index, ligne);
    const ensemble = ensembleDeLigne(index, ligne);
    const unite = cleUnite(couleurs, nomSource, groupe, ensemble);
    const c = couleurEntite(couleurs, nomSource, groupe, ensemble);
    return {
      ...decoderTrace(brut),
      nom: nomAffiche(noms, nomSource, vue.annee),
      remplissage: c.remplissage,
      contour: c.contour,
      famille: unite.startsWith("f:") ? couleurs!.unites[unite] ?? null : null,
      selectionne: unite === vue.selection,
    };
  });
  const pdf = new PdfVectoriel([regular, bold]);
  composerCarte(pdf, vue, territoires, pays.features.flatMap((f) => polygones(f.geometry)), lacs.flatMap(polygones));
  if (!exportPdfAutorise()) throw new Error(REFUS_EXPORT_PDF); // le mode ou le compte a pu changer pendant la préparation
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([pdf.sortie() as BlobPart], { type: "application/pdf" }));
  a.download = nomFichier(vue);
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
