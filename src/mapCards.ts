// ---------------------------------------------------------------------------
// Cartouches posés sur la carte exportée : titre et légende (dessin sur canvas).
// ---------------------------------------------------------------------------

import type { Block } from "./mapData";
import { DISPLAY, FONT, type Look } from "./mapLooks";

export type Rect = { x: number; y: number; w: number; h: number };

/** Hachures grises : « pas de donnée », à ne pas confondre avec le gris uni « hors zone ». */
export function hatch(ctx: CanvasRenderingContext2D, color: string): CanvasPattern {
  const tile = document.createElement("canvas");
  tile.width = tile.height = 12;
  const t = tile.getContext("2d")!;
  t.strokeStyle = color;
  t.lineWidth = 2.5;
  for (const o of [-12, 0, 12]) {
    t.beginPath();
    t.moveTo(o - 3, 15);
    t.lineTo(o + 15, -3);
    t.stroke();
  }
  return ctx.createPattern(tile, "repeat")!;
}

function wrap(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  const out: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? line + " " + word : word;
    if (line && ctx.measureText(next).width > width) {
      out.push(line);
      line = word;
    } else line = next;
  }
  if (line) out.push(line);
  return out;
}

function panel(ctx: CanvasRenderingContext2D, r: Rect, look: Look) {
  ctx.fillStyle = look.panel;
  ctx.strokeStyle = look.line;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(r.x, r.y, r.w, r.h, 8);
  ctx.fill();
  ctx.stroke();
}

/** Dessine un bloc de légende à partir de (x, y) et renvoie sa hauteur. `u` = taille du texte. */
function block(ctx: CanvasRenderingContext2D, b: Block, x: number, y: number, w: number, u: number, look: Look): number {
  let cy = y;
  ctx.textBaseline = "top";
  ctx.textAlign = "left";
  const text = (s: string, font: string, color: string, dx = 0) => {
    ctx.font = font;
    ctx.fillStyle = color;
    for (const l of wrap(ctx, s, w - dx)) {
      ctx.fillText(l, x + dx, cy);
      cy += u * 1.35;
    }
  };
  if (b.title) {
    text(b.title, `700 ${u * 1.1}px ${FONT}`, look.ink);
    cy += u * 0.3;
  }
  if (b.circles?.length) {
    // Cercles emboîtés, posés sur la même base, avec un trait vers chaque valeur.
    const big = b.circles[0].r;
    const bottom = cy + big * 2 + u * 0.6;
    ctx.strokeStyle = look.ink2;
    ctx.lineWidth = 2;
    ctx.textBaseline = "middle";
    ctx.font = `${u * 0.85}px ${FONT}`;
    ctx.fillStyle = look.ink;
    for (const c of b.circles) {
      const top = bottom - c.r * 2;
      ctx.beginPath();
      ctx.arc(x + big, bottom - c.r, c.r, 0, 2 * Math.PI);
      ctx.moveTo(x + big, top);
      ctx.lineTo(x + big * 2 + 18, top);
      ctx.stroke();
      ctx.fillText(c.label, x + big * 2 + 26, top);
    }
    ctx.textBaseline = "top";
    cy = bottom + u * 0.6;
  }
  for (const r of b.rows) {
    ctx.save();
    ctx.fillStyle = r.color;
    ctx.globalAlpha = r.rank > 1 ? 0.17 : r.rank > 0 ? 0.35 : 1;
    ctx.fillRect(x, cy + u * 0.1, u * 1.6, u);
    ctx.globalAlpha = 1;
    if (r.hatch) {
      ctx.fillStyle = hatch(ctx, look.hatch);
      ctx.fillRect(x, cy + u * 0.1, u * 1.6, u);
    }
    ctx.strokeStyle = r.hatch || r.color === look.outside || r.color === look.land ? look.hatch : r.color;
    ctx.lineWidth = u * 0.14;
    if (r.rank > 0) ctx.setLineDash(r.rank > 1 ? [u * 0.15, u * 0.25] : [u * 0.4, u * 0.2]);
    ctx.strokeRect(x, cy + u * 0.1, u * 1.6, u);
    ctx.restore();
    text(r.label, `${u}px ${FONT}`, look.ink, u * 2.2);
  }
  if (b.lines.length) cy += u * 0.3;
  for (const l of b.lines) text(l, `${u * 0.82}px ${FONT}`, look.ink2);
  return cy - y;
}

const LEGEND_WIDTH = 580;

/** Taille de la légende ; le texte rétrécit si elle est très longue. */
export function legendLayout(blocks: Block[], maxHeight: number, look: Look): { w: number; h: number; u: number } {
  const probe = document.createElement("canvas").getContext("2d")!;
  let u = 36;
  let h = 0;
  for (; u >= 16; u -= 2) {
    h = blocks.reduce((sum, b) => sum + block(probe, b, 0, 0, LEGEND_WIDTH - u * 2.4, u, look) + u, u * 1.4);
    if (h <= maxHeight) break;
  }
  return { w: LEGEND_WIDTH, h, u: Math.max(u, 16) };
}

export function drawLegend(ctx: CanvasRenderingContext2D, blocks: Block[], r: Rect, u: number, look: Look) {
  panel(ctx, r, look);
  let y = r.y + u * 1.2;
  for (const b of blocks) y += block(ctx, b, r.x + u * 1.2, y, r.w - u * 2.4, u, look) + u;
}

export function titleLayout(title: string, subtitle: string): { w: number; h: number; size: number } {
  const probe = document.createElement("canvas").getContext("2d")!;
  let size = 84;
  do probe.font = `700 ${size}px ${DISPLAY}`;
  while (probe.measureText(title).width > 2000 && (size -= 4) > 34);
  let w = probe.measureText(title).width;
  probe.font = `36px ${FONT}`;
  w = Math.max(w, probe.measureText(subtitle).width);
  return { w: Math.ceil(w) + 72, h: subtitle ? size + 116 : size + 68, size };
}

export function drawTitle(ctx: CanvasRenderingContext2D, title: string, subtitle: string, r: Rect, size: number, look: Look) {
  panel(ctx, r, look);
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = look.ink;
  ctx.font = `700 ${size}px ${DISPLAY}`;
  ctx.fillText(title, r.x + 36, r.y + 40); // place pour les accents des majuscules
  ctx.font = `36px ${FONT}`;
  ctx.fillStyle = look.ink2;
  ctx.fillText(subtitle, r.x + 36, r.y + size + 58);
}
