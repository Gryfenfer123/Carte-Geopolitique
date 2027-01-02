// La toile de l'envol : le monde dessiné une fois, à plat (longitude et latitude régulières, LON_CENTRE au milieu).
import { range } from "d3";
import { decouper, type Anneau } from "./envolModel";
import { TEINTES } from "./globeDessin";
import { morceaux } from "./globeModel";
import type { PaysDuGlobe } from "./globe";

export type Sources = { terres: PaysDuGlobe[]; lacs: GeoJSON.Geometry[]; banquise: GeoJSON.Geometry | null; glaces: GeoJSON.Geometry | null };
export const COULEURS = ["--d-sky", "--d-sil-land", "--d-trait", "--d-glace", ...Object.values(TEINTES)];

export function dessinerMonde(sources: Sources, style: CSSStyleDeclaration, largeur: number): HTMLCanvasElement {
  const v = (n: string) => style.getPropertyValue(n).trim();
  const toile = document.createElement("canvas");
  toile.width = largeur; toile.height = largeur / 2;
  const ctx = toile.getContext("2d")!;
  const k = largeur / (2 * Math.PI), trait = largeur / 2048; // 1 pixel de la carte d'arrivée
  const X = (l: number) => (l + Math.PI) * k, Y = (phi: number) => (Math.PI / 2 - phi) * k;

  /** Remplit des formes ; `cotes` reçoit leurs bords, sans les coupures au bord de la toile. */
  function remplir(anneaux: Anneau[], couleur: string, cotes: Path2D | null = null): void {
    const plein = new Path2D();
    for (const a of anneaux) {
      let leve = true;
      for (let i = 0; i < a.length; i += 2) {
        if (i) plein.lineTo(X(a[i]), Y(a[i + 1])); else plein.moveTo(X(a[i]), Y(a[i + 1]));
        if (!cotes) continue;
        if (Math.abs(a[i]) > 3.138 && (leve || Math.abs(a[i - 2]) > 3.138)) { leve = true; continue; }
        if (leve) cotes.moveTo(X(a[i]), Y(a[i + 1])); else cotes.lineTo(X(a[i]), Y(a[i + 1]));
        leve = false;
      }
      plein.closePath();
    }
    ctx.fillStyle = couleur; ctx.fill(plein, "evenodd");
  }
  const anneauxDe = (g: GeoJSON.Geometry, tolerance?: number) => morceaux(g, tolerance).flatMap((m) => decouper(m.forme));

  ctx.fillStyle = v("--d-sky"); ctx.fillRect(0, 0, toile.width, toile.height);
  ctx.strokeStyle = v("--d-sil-land"); ctx.globalAlpha = 0.5; ctx.lineWidth = 1.4 * trait;
  const grille = new Path2D();
  for (const lon of range(-180, 180, 20)) { const x = (lon + 180) / 360 * largeur; grille.moveTo(x, 0); grille.lineTo(x, toile.height); }
  for (const lat of range(-80, 81, 20)) { const y = (90 - lat) / 180 * toile.height; grille.moveTo(0, y); grille.lineTo(largeur, y); }
  ctx.stroke(grille); ctx.globalAlpha = 1;

  const cotes = new Path2D();
  if (sources.banquise) remplir(anneauxDe(sources.banquise, 0), v("--d-glace"));
  for (const p of sources.terres) remplir(anneauxDe(p.geometrie, 0.05), v(TEINTES[p.continent] ?? "--d-sil-land"), cotes);
  if (sources.glaces) remplir(anneauxDe(sources.glaces, 0), v("--d-glace"));
  ctx.strokeStyle = v("--d-trait"); ctx.lineWidth = trait; ctx.lineJoin = "round"; ctx.stroke(cotes);
  for (const lac of sources.lacs) remplir(anneauxDe(lac), v("--d-sky")); // les lacs par-dessus les côtes
  return toile;
}
