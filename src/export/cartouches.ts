// ---------------------------------------------------------------------------
// Titre, légende et loupes posés sur la carte exportée (dessin sur canvas).
// ---------------------------------------------------------------------------

import type { Block, LegendRow } from "../mapData";
import { DISPLAY, FONT, type Look } from "./modele";

export type Rect = { x: number; y: number; w: number; h: number };

const patterns = new Map<string, HTMLCanvasElement>();
function tile(size: number, width: number, color: string): HTMLCanvasElement {
  const key = size + color;
  let c = patterns.get(key);
  if (!c) {
    c = document.createElement("canvas");
    c.width = c.height = size;
    const t = c.getContext("2d")!;
    t.strokeStyle = color;
    t.lineWidth = width;
    for (const o of [-size, 0, size]) {
      t.beginPath();
      t.moveTo(o - size / 4, size * 1.25);
      t.lineTo(o + size * 1.25, -size / 4);
      t.stroke();
    }
    patterns.set(key, c);
  }
  return c;
}

/** Motif rayé ; `scale` annule le zoom de la carte pour que les rayures gardent la même épaisseur. */
function pattern(ctx: CanvasRenderingContext2D, size: number, width: number, color: string, scale: number): CanvasPattern {
  const p = ctx.createPattern(tile(size, width, color), "repeat")!;
  if (scale !== 1) p.setTransform(new DOMMatrix([scale, 0, 0, scale, 0, 0]));
  return p;
}
/** Hachures grises : « pas de donnée », à ne pas confondre avec le gris uni « hors zone ». */
export const hatch = (ctx: CanvasRenderingContext2D, color: string, scale = 1) => pattern(ctx, 12, 2.5, color, scale);
export const stripes = (ctx: CanvasRenderingContext2D, color: string, scale = 1) => pattern(ctx, 36, 11, color, scale);

function wrap(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  const out: string[] = [];
  for (const part of text.split("\n")) {
    let line = "";
    for (const word of part.split(" ")) {
      const next = line ? line + " " + word : word;
      if (line && ctx.measureText(next).width > width) {
        out.push(line);
        line = word;
      } else line = next;
    }
    out.push(line);
  }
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

function swatch(ctx: CanvasRenderingContext2D, r: LegendRow, x: number, y: number, w: number, h: number, u: number, look: Look) {
  ctx.save();
  ctx.fillStyle = r.color;
  ctx.globalAlpha = r.rank > 1 ? 0.17 : r.rank > 0 ? 0.35 : 1;
  ctx.fillRect(x, y, w, h);
  ctx.globalAlpha = 1;
  if (r.hatch) {
    ctx.fillStyle = hatch(ctx, look.hatch);
    ctx.fillRect(x, y, w, h);
  }
  ctx.strokeStyle = r.hatch || r.color === look.outside || r.color === look.land ? look.hatch : r.color;
  ctx.lineWidth = u * 0.1;
  if (r.rank > 0) ctx.setLineDash(r.rank > 1 ? [u * 0.15, u * 0.25] : [u * 0.4, u * 0.2]);
  ctx.strokeRect(x, y, w, h);
  ctx.restore();
}

export type Legend = { w: number; h: number; draw: (ctx: CanvasRenderingContext2D, r: Rect) => void };

/**
 * Prépare la légende : en colonne, ou en bandeau horizontal (paliers côte à côte). Le texte rétrécit tant
 * qu'elle ne tient pas dans la hauteur ou la largeur disponibles.
 */
export function legend(blocks: Block[], size: number, flat: boolean, framed: boolean, maxW: number, maxH: number, look: Look): Legend {
  const probe = document.createElement("canvas").getContext("2d")!;
  let u = 36 * size;
  for (;;) {
    const made = flat ? layoutFlat(probe, blocks, u, look) : layoutColumn(probe, blocks, u, look);
    if (u <= 14 || (made.h <= maxH && made.w <= maxW)) {
      return {
        w: made.w,
        h: made.h,
        draw: (ctx, r) => {
          if (framed) panel(ctx, r, look);
          made.paint(ctx, r.x, r.y);
        },
      };
    }
    u -= 2;
  }
}

type Made = { w: number; h: number; paint: (ctx: CanvasRenderingContext2D, x: number, y: number) => void };
type Op = (ctx: CanvasRenderingContext2D, x: number, y: number) => void;
const textOp = (s: string, dx: number, dy: number, font: string, color: string, align: CanvasTextAlign = "left"): Op => (ctx, x, y) => {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "top";
  ctx.fillText(s, x + dx, y + dy);
};

function circlesOp(b: Block, dx: number, dy: number, u: number, look: Look): Op {
  // Cercles emboîtés, posés sur la même base, avec un trait vers chaque valeur.
  return (ctx, x, y) => {
    const big = b.circles![0].r;
    const bottom = y + dy + big * 2 + u * 0.6;
    ctx.strokeStyle = look.ink2;
    ctx.lineWidth = 2;
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.font = `${u * 0.85}px ${FONT}`;
    ctx.fillStyle = look.ink;
    for (const c of b.circles!) {
      const top = bottom - c.r * 2;
      ctx.beginPath();
      ctx.arc(x + dx + big, bottom - c.r, c.r, 0, 2 * Math.PI);
      ctx.moveTo(x + dx + big, top);
      ctx.lineTo(x + dx + big * 2 + 18, top);
      ctx.stroke();
      ctx.fillText(c.label, x + dx + big * 2 + 26, top);
    }
  };
}

/** Barre du dégradé et ses trois repères (début, milieu, fin). */
function barOp(b: Block, dx: number, dy: number, w: number, u: number, look: Look): Op {
  return (ctx, x, y) => {
    const g = ctx.createLinearGradient(x + dx, 0, x + dx + w, 0);
    b.bar!.stops.forEach((c, i, all) => g.addColorStop(i / (all.length - 1), c));
    ctx.fillStyle = g;
    ctx.fillRect(x + dx, y + dy, w, u);
    ctx.font = `${u * 0.85}px ${FONT}`;
    ctx.fillStyle = look.ink;
    ctx.textBaseline = "top";
    b.bar!.ticks.forEach((t, i) => {
      ctx.textAlign = (["left", "center", "right"] as const)[i];
      ctx.fillText(t, x + dx + (w * i) / 2, y + dy + u * 1.25);
    });
  };
}

function layoutColumn(probe: CanvasRenderingContext2D, blocks: Block[], u: number, look: Look): Made {
  const w = Math.round(u * 16);
  const pad = u * 1.2;
  const ops: Op[] = [];
  let y = pad;
  const text = (s: string, px: number, weight: number, color: string, dx = 0) => {
    probe.font = `${weight} ${px}px ${FONT}`;
    for (const l of wrap(probe, s, w - pad * 2 - dx)) {
      ops.push(textOp(l, pad + dx, y, probe.font, color));
      y += px * 1.35;
    }
  };
  for (const b of blocks) {
    if (b.title) {
      text(b.title, u * 1.1, 700, look.ink);
      y += u * 0.3;
    }
    if (b.circles?.length) {
      ops.push(circlesOp(b, pad, y, u, look));
      y += b.circles[0].r * 2 + u * 1.2;
    }
    if (b.bar) {
      ops.push(barOp(b, pad, y, w - pad * 2, u, look));
      y += u * 2.8;
    }
    for (const r of b.rows) {
      const at = y;
      ops.push((ctx, x, y0) => swatch(ctx, r, x + pad, y0 + at + u * 0.1, u * 1.6, u, u, look));
      text(r.label, u, 400, look.ink, u * 2.2);
    }
    if (b.lines.length) y += u * 0.3;
    for (const l of b.lines) text(l, u * 0.82, 400, look.ink2);
    y += u;
  }
  return { w, h: y + pad - u, paint: (ctx, x, y0) => ops.forEach((op) => op(ctx, x, y0)) };
}

function layoutFlat(probe: CanvasRenderingContext2D, blocks: Block[], u: number, look: Look): Made {
  const pad = u;
  const ops: Op[] = [];
  let y = pad;
  let w = u * 14;
  const text = (s: string, px: number, weight: number, color: string) => {
    probe.font = `${weight} ${px}px ${FONT}`;
    for (const l of s.split("\n")) {
      ops.push(textOp(l, pad, y, probe.font, color));
      w = Math.max(w, probe.measureText(l).width + pad * 2);
      y += px * 1.35;
    }
  };
  for (const b of blocks) {
    if (b.title) {
      text(b.title, u * 1.05, 700, look.ink);
      y += u * 0.2;
    }
    if (b.circles?.length) {
      ops.push(circlesOp(b, pad, y, u, look));
      y += b.circles[0].r * 2 + u * 1.2;
    }
    if (b.bar) {
      ops.push(barOp(b, pad, y, u * 18, u, look));
      w = Math.max(w, u * 18 + pad * 2);
      y += u * 2.8;
    }
    if (b.rows.length) {
      probe.font = `${u * 0.85}px ${FONT}`;
      const cells = b.rows.map((r) => Math.max(u * 3.4, probe.measureText(r.label).width + u * 0.7));
      let x = pad;
      b.rows.forEach((r, i) => {
        const at = y, dx = x, cell = cells[i];
        ops.push((ctx, x0, y0) => swatch(ctx, r, x0 + dx + 2, y0 + at, cell - 4, u, u, look));
        ops.push(textOp(r.label, x + cell / 2, y + u * 1.25, probe.font, look.ink, "center"));
        x += cell;
      });
      w = Math.max(w, x + pad);
      y += u * 2.6;
    }
    for (const l of b.lines) text(l, u * 0.78, 400, look.ink2);
    y += u * 0.5;
  }
  return { w: Math.ceil(w), h: y + pad - u * 0.5, paint: (ctx, x, y0) => ops.forEach((op) => op(ctx, x, y0)) };
}

export type TitleBox = { w: number; h: number; draw: (ctx: CanvasRenderingContext2D, r: Rect) => void };

export function titleBox(title: string, subtitle: string, scale: number, framed: boolean, maxW: number, look: Look): TitleBox {
  const probe = document.createElement("canvas").getContext("2d")!;
  let size = 84 * scale;
  const widest = () => Math.max(...title.split("\n").map((l) => probe.measureText(l).width));
  do probe.font = `700 ${size}px ${DISPLAY}`;
  while (widest() > maxW - 72 && (size -= 4) > 34);
  const lines = wrap(probe, title, maxW - 72);
  let w = Math.max(...lines.map((l) => probe.measureText(l).width));
  const sub = 36 * scale;
  probe.font = `${sub}px ${FONT}`;
  const subLines = subtitle ? wrap(probe, subtitle, maxW - 72) : [];
  for (const l of subLines) w = Math.max(w, probe.measureText(l).width);
  const h = 40 + lines.length * size * 1.12 + (subLines.length ? 18 + subLines.length * sub * 1.3 : 0) + 18;
  return {
    w: Math.ceil(w) + 72,
    h: Math.ceil(h),
    draw: (ctx, r) => {
      if (framed) panel(ctx, r, look);
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      let y = r.y + 34;
      ctx.fillStyle = look.ink;
      ctx.font = `700 ${size}px ${DISPLAY}`;
      for (const l of lines) {
        ctx.fillText(l, r.x + 36, y + 6); // place pour les accents des majuscules
        y += size * 1.12;
      }
      y += 18;
      ctx.font = `${sub}px ${FONT}`;
      ctx.fillStyle = look.ink2;
      for (const l of subLines) {
        ctx.fillText(l, r.x + 36, y);
        y += sub * 1.3;
      }
    },
  };
}
