// ---------------------------------------------------------------------------
// Loupes (encadrés agrandis) : placement près du pays, sur la partie la plus vide de la carte, et dessin.
// ---------------------------------------------------------------------------

import type { Rect } from "./mapCards";
import { FONT, type Look } from "./mapLooks";

export const INSET = { w: 330, h: 290 };

const overlaps = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/**
 * Cherche autour du pays la place libre la plus proche, en évitant les autres cartouches et, autant que
 * possible, les pays étudiés (`busy` renvoie la part occupée d'un rectangle, de 0 à 1).
 */
export function placeInset(at: [number, number], taken: Rect[], busy: (r: Rect) => number, width: number, height: number): Rect {
  let best: Rect = { x: width - INSET.w - 30, y: 30, ...INSET };
  let score = Infinity;
  for (let d = 280; d <= 1300; d += 85) {
    for (let a = 0; a < 24; a++) {
      const angle = (a * Math.PI) / 12;
      const r: Rect = { x: at[0] + d * Math.cos(angle) - INSET.w / 2, y: at[1] + d * Math.sin(angle) - INSET.h / 2, ...INSET };
      if (r.x < 20 || r.y < 20 || r.x + r.w > width - 20 || r.y + r.h > height - 40) continue;
      if (taken.some((t) => overlaps(r, { x: t.x - 14, y: t.y - 14, w: t.w + 28, h: t.h + 28 }))) continue;
      const s = d + busy(r) * 700;
      if (s < score) [best, score] = [r, s];
    }
  }
  return best;
}

/** Trait court du pays au bord le plus proche de l'encadré, puis l'encadré lui-même. */
export function drawInset(ctx: CanvasRenderingContext2D, image: HTMLCanvasElement, r: Rect, at: [number, number], name: string, value: string, look: Look) {
  const end: [number, number] = [Math.max(r.x, Math.min(at[0], r.x + r.w)), Math.max(r.y, Math.min(at[1], r.y + r.h))];
  const angle = Math.atan2(end[1] - at[1], end[0] - at[0]);
  ctx.save();
  ctx.strokeStyle = look.ink;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(at[0], at[1], 12, 0, 2 * Math.PI);
  ctx.moveTo(at[0] + 12 * Math.cos(angle), at[1] + 12 * Math.sin(angle));
  ctx.lineTo(end[0], end[1]);
  ctx.stroke();
  ctx.drawImage(image, r.x, r.y);
  ctx.fillStyle = look.panel;
  ctx.fillRect(r.x, r.y + r.h - 82, r.w, 82);
  ctx.fillStyle = look.ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `700 28px ${FONT}`;
  ctx.fillText(name, r.x + r.w / 2, r.y + r.h - 56, r.w - 16);
  ctx.font = `26px ${FONT}`;
  ctx.fillText(value, r.x + r.w / 2, r.y + r.h - 24, r.w - 16);
  ctx.strokeRect(r.x, r.y, r.w, r.h);
  ctx.restore();
}
