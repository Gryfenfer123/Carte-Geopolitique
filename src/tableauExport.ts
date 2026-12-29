// Export PDF du tableau « Favoris » (demande de Martin, 2026-12-29). Lit l'écran, ne modifie ni le tableau ni la sauvegarde.
// Chaque carte, zone de texte et espace est photographié tel que le navigateur l'affiche (modern-screenshot),
// puis posé à sa place ; les liens sont redessinés à partir des tracés visibles.

import { domToCanvas } from "modern-screenshot";
import { ecrirePdf, type PagePdf } from "./pdfImages";
import { analyserCouleur, BANDE_MENTION_PT, couleurMention } from "./pdfProvenance";
import { englober, paginer, type Boite, type PageExport } from "./tableauPagination";
import type { Tableau } from "./tableauModel";
import { exportPdfAutorise, REFUS_EXPORT_PDF } from "./droitExport";

type Element = Boite & { dom: HTMLElement; genre: "espace" | "derriere" | "carte" | "devant" };
type Trait = { forme: Path2D; fond: string; trait: string; epaisseur: number; tirets: number[] };
export type SourceExport = { monde: HTMLElement; liens: SVGSVGElement; fond: string; encre: string; tableau: Tableau };

const PT = 0.75; // grande page : 1 pixel du tableau = 0,75 point (taille réelle à 100 %)
const PT_A4 = 0.62; // plusieurs pages : un peu réduit, le texte courant reste vers 9 points
const A4 = { long: 842, court: 595 };
const BORD = 28, PIED = 14, MARGE = 40;
const PDF_MAX = 14400;

const tactile = () => matchMedia("(pointer: coarse)").matches;
/** Les téléphones refusent les très grandes images. */
const aireMax = () => (tactile() ? 16_000_000 : 60_000_000);

export type Plan = {
  elements: Element[];
  traits: Trait[];
  cadre: { x: number; y: number; w: number; h: number };
  pages: PageExport[];
  paysage: boolean;
  /** Netteté de la grande page : sous 1, les petits textes deviennent difficiles à lire. */
  nettete: number;
};

function lireTraits(svg: SVGSVGElement): Trait[] {
  const out: Trait[] = [];
  for (const n of Array.from(svg.children) as SVGElement[]) {
    if (n.classList.contains("tb-cible") || n.classList.contains("tb-provisoire")) continue;
    const s = getComputedStyle(n);
    let forme: Path2D;
    if (n.tagName === "circle") {
      forme = new Path2D();
      forme.arc(Number(n.getAttribute("cx")), Number(n.getAttribute("cy")), Number(n.getAttribute("r")), 0, 2 * Math.PI);
    } else forme = new Path2D(n.getAttribute("d") ?? "");
    out.push({
      forme,
      fond: s.fill === "none" ? "" : s.fill,
      trait: s.stroke === "none" ? "" : s.stroke,
      epaisseur: parseFloat(s.strokeWidth) || 1,
      tirets: s.strokeDasharray === "none" ? [] : s.strokeDasharray.split(/[ ,]+/).map(parseFloat),
    });
  }
  return out;
}

/** Mesure ce qu'il y a à exporter et prévoit le découpage. */
export function preparer(src: SourceExport): Plan {
  const t = src.tableau;
  const rects = new Map([...t.espaces, ...t.cartes, ...t.textes].map((r) => [r.id, r]));
  const elements: Element[] = [];
  for (const dom of src.monde.querySelectorAll<HTMLElement>(".tb-espace, .tb-carte, .tb-texte")) {
    const r = rects.get(dom.dataset.id ?? "");
    if (!r) continue;
    const zone = t.textes.find((z) => z.id === r.id);
    if (zone && !zone.fond && !dom.querySelector(".tb-texte-corps")?.textContent?.trim()) continue; // zone vide : rien à montrer
    const genre = zone ? (zone.devant ? "devant" : "derriere") : dom.classList.contains("tb-espace") ? "espace" : "carte";
    elements.push({ id: r.id, x: r.x, y: r.y, w: r.w, h: r.h, dom, genre });
  }
  // Ordre d'empilement de l'écran : espaces, textes en arrière-plan, liens, cartes, textes au premier plan.
  const rang = { espace: 0, derriere: 1, carte: 2, devant: 3 };
  elements.sort((a, b) => rang[a.genre] - rang[b.genre] || Number(a.dom.style.zIndex || 0) - Number(b.dom.style.zIndex || 0));
  const boites: { x: number; y: number; w: number; h: number }[] = [...elements];
  if (src.liens.childElementCount) {
    const b = src.liens.getBBox();
    boites.push({ x: b.x, y: b.y, w: b.width, h: b.height });
  }
  const c = englober(boites);
  const cadre = { x: c.x - MARGE, y: c.y - MARGE, w: c.w + 2 * MARGE, h: c.h + 2 * MARGE };

  const decouper = (paysage: boolean) => {
    const { w, h } = utile(paysage);
    return paginer(
      // Un espace plus grand qu'une page continue d'une page à l'autre : seul son titre doit tenir quelque part.
      elements.map((e) => (e.genre === "espace" && (e.w > w || e.h > h) ? { id: e.id, x: e.x, y: e.y, w: Math.min(e.w, w), h: 60 } : e)),
      w, h,
    );
  };
  const large = decouper(true), haute = decouper(false);
  const paysage = large.length <= haute.length;
  return {
    elements, traits: lireTraits(src.liens), cadre,
    pages: paysage ? large : haute, paysage,
    nettete: Math.min(2, Math.sqrt(aireMax() / (cadre.w * cadre.h)), 16000 / Math.max(cadre.w, cadre.h)),
  };
}

const feuille = (paysage: boolean) => (paysage ? { l: A4.long, h: A4.court } : { l: A4.court, h: A4.long });
const utile = (paysage: boolean) => {
  const f = feuille(paysage);
  return { w: (f.l - 2 * BORD) / PT_A4, h: (f.h - 2 * BORD - PIED) / PT_A4 };
};

async function photographier(e: Element, echelle: number): Promise<HTMLCanvasElement> {
  return domToCanvas(e.dom, {
    scale: echelle,
    width: e.w,
    height: e.h,
    // Posé à l'origine, sans l'ombre ni les poignées d'édition.
    style: { left: "0px", top: "0px", margin: "0px", boxShadow: "none" },
    filter: (n) => !(n instanceof HTMLElement && n.matches(".tb-port, .tb-taille, .tb-ouvrir")),
    timeout: 15000,
    fetchFn: async (url) => lues.get(url) ?? false,
  });
}

type Vues = Map<string, HTMLCanvasElement>;

/** Images des cartes, lues une seule fois : le PDF reçoit exactement ce que le contrôle a obtenu. */
const lues = new Map<string, string>();

/** Dessine la partie `zone` du tableau ; `montrer` dit quels éléments y figurent en entier. */
function dessiner(ctx: CanvasRenderingContext2D, plan: Plan, vues: Vues, montrer: (e: Element) => boolean): void {
  const poser = (e: Element) => {
    const v = vues.get(e.id);
    if (!v || !montrer(e)) return;
    ctx.save();
    if (e.genre === "carte") {
      ctx.shadowColor = "rgba(20, 24, 40, 0.16)";
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 2;
    }
    ctx.drawImage(v, e.x, e.y, e.w, e.h);
    ctx.restore();
  };
  for (const e of plan.elements) if (e.genre === "espace" || e.genre === "derriere") poser(e);
  for (const t of plan.traits) {
    ctx.save();
    if (t.fond) {
      ctx.fillStyle = t.fond;
      ctx.fill(t.forme);
    }
    if (t.trait) {
      ctx.strokeStyle = t.trait;
      ctx.lineWidth = t.epaisseur;
      ctx.setLineDash(t.tirets);
      ctx.lineCap = "round";
      ctx.stroke(t.forme);
    }
    ctx.restore();
  }
  for (const e of plan.elements) if (e.genre === "carte" || e.genre === "devant") poser(e);
}

function toile(l: number, h: number, fond: string): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = Math.round(l);
  c.height = Math.round(h);
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("Image trop grande pour cet appareil");
  ctx.fillStyle = fond;
  ctx.fillRect(0, 0, c.width, c.height);
  return [c, ctx];
}

async function jpeg(c: HTMLCanvasElement): Promise<Uint8Array> {
  const b = await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/jpeg", 0.92));
  if (!b) throw new Error("Image trop grande pour cet appareil");
  return new Uint8Array(await b.arrayBuffer());
}

export async function fabriquer(src: SourceExport, plan: Plan, plusieurs: boolean, avancer: (texte: string) => void): Promise<Uint8Array> {
  await document.fonts.ready;
  const echelle = plusieurs ? 2 : plan.nettete;
  const vues: Vues = new Map();
  for (const [i, e] of plan.elements.entries()) {
    avancer(`Préparation ${i + 1} / ${plan.elements.length}…`);
    vues.set(e.id, await photographier(e, Math.min(2, Math.max(1, echelle))));
  }
  const { cadre } = plan;
  if (!plusieurs) {
    avancer("Assemblage de la page…");
    const [c, ctx] = toile(cadre.w * echelle, cadre.h * echelle, src.fond);
    ctx.scale(echelle, echelle);
    ctx.translate(-cadre.x, -cadre.y);
    dessiner(ctx, plan, vues, () => true);
    const k = Math.min(PT, (PDF_MAX - BANDE_MENTION_PT) / Math.max(cadre.w, cadre.h));
    // Bande basse sous le tableau : la mention de provenance n'est jamais posée sur le contenu.
    const bande = { hauteur: BANDE_MENTION_PT, fond: analyserCouleur(src.fond) ?? ([1, 1, 1] as [number, number, number]) };
    return ecrirePdf([{ largeur: cadre.w * k, hauteur: cadre.h * k, jpeg: await jpeg(c), pxLargeur: c.width, pxHauteur: c.height, bande }], { couleur: couleurMention(src.encre, src.fond) });
  }

  const f = feuille(plan.paysage), zone = utile(plan.paysage);
  const RES = 2.2; // pixels par point
  const total = plan.pages.length + (plan.pages.length > 1 ? 1 : 0);
  const pages: PagePdf[] = [];
  const page = async (numero: number, titre: string, tracer: (ctx: CanvasRenderingContext2D) => void) => {
    avancer(`Page ${numero} / ${total}…`);
    const [c, ctx] = toile(f.l * RES, f.h * RES, src.fond);
    ctx.scale(RES, RES);
    ctx.save();
    ctx.beginPath();
    ctx.rect(BORD, BORD, f.l - 2 * BORD, f.h - 2 * BORD - PIED);
    ctx.clip();
    tracer(ctx);
    ctx.restore();
    ctx.fillStyle = src.encre;
    ctx.font = "9px sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(`${titre}${numero} / ${total}`, f.l - BORD, f.h - BORD + 4);
    pages.push({ largeur: f.l, hauteur: f.h, jpeg: await jpeg(c), pxLargeur: c.width, pxHauteur: c.height });
  };
  /** Place la zone `z` du tableau au centre de la page, à l'échelle `k` (points par unité). */
  const cadrer = (ctx: CanvasRenderingContext2D, z: { x: number; y: number; w: number; h: number }, k: number) => {
    ctx.translate(f.l / 2, (f.h - PIED) / 2);
    ctx.scale(k, k);
    ctx.translate(-(z.x + z.w / 2), -(z.y + z.h / 2));
  };
  const fenetres = plan.pages.map((p) => {
    const w = Math.max(zone.w, p.w), h = Math.max(zone.h, p.h);
    return { x: p.x + p.w / 2 - w / 2, y: p.y + p.h / 2 - h / 2, w, h, ids: new Set(p.ids) };
  });
  // Première page : tout le tableau en petit, avec le numéro de chaque page.
  if (total > plan.pages.length) {
    const k = Math.min((f.l - 2 * BORD) / cadre.w, (f.h - 2 * BORD - PIED) / cadre.h);
    await page(1, "Vue d'ensemble · ", (ctx) => {
      cadrer(ctx, cadre, k);
      dessiner(ctx, plan, vues, () => true);
      plan.pages.forEach((p, i) => {
        ctx.strokeStyle = ctx.fillStyle = src.encre;
        ctx.lineWidth = 1 / k;
        ctx.setLineDash([4 / k, 3 / k]);
        ctx.strokeRect(p.x - 8, p.y - 8, p.w + 16, p.h + 16);
        ctx.font = `bold ${11 / k}px sans-serif`;
        ctx.fillText(String(i + 2), p.x - 8, p.y - 12);
      });
    });
  }
  for (const v of fenetres) {
    const k = Math.min(PT_A4, (f.l - 2 * BORD) / v.w, (f.h - 2 * BORD - PIED) / v.h);
    const dedans = (e: Element) => e.x >= v.x && e.y >= v.y && e.x + e.w <= v.x + v.w && e.y + e.h <= v.y + v.h;
    await page(pages.length + 1, "", (ctx) => {
      cadrer(ctx, v, k);
      // Les espaces continuent d'une page à l'autre ; cartes et textes n'apparaissent qu'entiers.
      dessiner(ctx, plan, vues, (e) => e.genre === "espace" || v.ids.has(e.id) || dedans(e));
    });
  }
  return ecrirePdf(pages, { couleur: couleurMention(src.encre, src.fond) });
}

function telecharger(octets: Uint8Array): void {
  if (!exportPdfAutorise()) throw new Error(REFUS_EXPORT_PDF); // le mode ou le compte a pu changer fenêtre ouverte
  const url = URL.createObjectURL(new Blob([octets as BlobPart], { type: "application/pdf" }));
  const a = document.createElement("a");
  a.href = url;
  const d = new Date();
  a.download = `favoris-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** La fenêtre « Exporter en PDF » : choix du format, puis téléchargement. */
export function ouvrirExport(src: SourceExport): void {
  const plan = preparer(src);
  const d = document.createElement("dialog");
  d.className = "tb-export";
  const cm = (v: number) => Math.round((v * Math.min(PT, PDF_MAX / Math.max(plan.cadre.w, plan.cadre.h)) * 2.54) / 72);
  const n = plan.pages.length + (plan.pages.length > 1 ? 1 : 0);
  d.innerHTML = `<form method="dialog">
    <h2>Exporter en PDF</h2>
    <label><input type="radio" name="format" value="une" checked> <span><strong>Une seule grande page</strong><small></small></span></label>
    <label><input type="radio" name="format" value="plusieurs"> <span><strong>Plusieurs pages A4</strong><small></small></span></label>
    <p class="tb-export-etat" role="status"></p>
    <div class="tb-export-actions"><button type="submit" class="tb-btn">Fermer</button><button type="button" class="tb-btn plein">Télécharger</button></div>
  </form>`;
  const [une, plusieurs] = d.querySelectorAll("small");
  une.textContent = `${cm(plan.cadre.w)} × ${cm(plan.cadre.h)} cm, disposition exacte.` + (plan.nettete < 1 ? " Tableau très grand : pour bien lire les textes, préférez plusieurs pages." : "");
  plusieurs.textContent = `${n} page${n > 1 ? "s" : ""}, ${plan.paysage ? "en paysage" : "en portrait"}` + (n > 1 ? " (la première montre l'ensemble). Aucune carte coupée." : ".");
  const etat = d.querySelector<HTMLElement>(".tb-export-etat")!;
  const lancer = d.querySelector<HTMLButtonElement>("button.plein")!;
  lancer.addEventListener("click", async () => {
    lancer.disabled = true;
    try {
      const multi = d.querySelector<HTMLInputElement>('input[value="plusieurs"]')!.checked;
      const manquantes = await imagesInjoignables(src.monde);
      telecharger(await fabriquer(src, plan, multi, (x) => (etat.textContent = x)));
      etat.textContent = "PDF téléchargé." + (manquantes ? ` ${manquantes} image(s) n'ont pas pu être incluses.` : "");
    } catch (e) {
      console.error(e);
      etat.textContent = "L'export a échoué." + (d.querySelector<HTMLInputElement>('input[value="une"]')!.checked ? " Essayez « Plusieurs pages »." : "");
    }
    lancer.disabled = false;
  });
  // Les touches de la fenêtre ne doivent pas agir sur le tableau derrière.
  d.addEventListener("keydown", (e) => e.stopPropagation());
  d.addEventListener("close", () => d.remove());
  src.monde.closest(".tableau")!.appendChild(d);
  d.showModal();
}

async function imagesInjoignables(monde: HTMLElement): Promise<number> {
  const sources = [...new Set([...monde.querySelectorAll<HTMLImageElement>(".tb-carte img")].map((i) => i.src))];
  const ok = await Promise.all(
    sources.map(async (source) => {
      if (lues.has(source)) return true;
      try {
        const r = await fetch(source);
        if (!r.ok) return false;
        const blob = await r.blob();
        const donnees = await new Promise<string>((fini, rate) => {
          const lecteur = new FileReader();
          lecteur.onload = () => fini(String(lecteur.result));
          lecteur.onerror = () => rate(lecteur.error);
          lecteur.readAsDataURL(blob);
        });
        lues.set(source, donnees);
        return true;
      } catch {
        return false;
      }
    }),
  );
  return ok.filter((x) => !x).length;
}
