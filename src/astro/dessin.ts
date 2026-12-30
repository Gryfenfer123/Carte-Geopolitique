// Dessin des astres : des représentations, pas des photographies.
import type { Astre } from "./modele";

const ombre = (hex: string, k: number): string => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
};

/** `lumiere` : direction (radians) d'où vient la lumière du Soleil. */
export function dessinerAstre(c: CanvasRenderingContext2D, a: Pick<Astre, "id" | "cat" | "couleur">, x: number, y: number, r: number, lumiere = -2.4): void {
  if (a.cat === "comete") {
    const dx = -Math.cos(lumiere), dy = -Math.sin(lumiere); // la queue s'écarte du Soleil
    const g = c.createLinearGradient(x, y, x + dx * r * 9, y + dy * r * 9);
    g.addColorStop(0, "rgba(190,230,255,0.75)");
    g.addColorStop(1, "rgba(190,230,255,0)");
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(x - dy * r, y + dx * r);
    c.lineTo(x + dx * r * 9, y + dy * r * 9);
    c.lineTo(x + dy * r, y - dx * r);
    c.fill();
  }
  if (a.cat === "etoile") {
    const halo = c.createRadialGradient(x, y, r * 0.8, x, y, r * 2.8);
    halo.addColorStop(0, "rgba(255,190,70,0.55)");
    halo.addColorStop(1, "rgba(255,160,40,0)");
    c.fillStyle = halo;
    c.beginPath();
    c.arc(x, y, r * 2.8, 0, 7);
    c.fill();
  }
  const anneau = (debut: number, fin: number) => {
    c.save();
    c.translate(x, y);
    c.rotate(a.id === "uranus" ? 1.35 : -0.35);
    for (const [k, alpha] of a.id === "saturne" ? [[2.25, 0.85], [1.95, 0.55], [1.65, 0.7]] : [[1.75, 0.45]]) {
      c.strokeStyle = `rgba(222,205,165,${alpha})`;
      c.lineWidth = Math.max(0.7, r * (a.id === "saturne" ? 0.2 : 0.07));
      c.beginPath();
      c.ellipse(0, 0, r * k!, r * k! * 0.32, 0, debut, fin);
      c.stroke();
    }
    c.restore();
  };
  const aAnneaux = a.id === "saturne" || a.id === "uranus";
  if (aAnneaux) anneau(Math.PI, 2 * Math.PI);
  const lx = a.cat === "etoile" ? 0 : Math.cos(lumiere) * r * 0.45;
  const ly = a.cat === "etoile" ? 0 : Math.sin(lumiere) * r * 0.45;
  const g = c.createRadialGradient(x + lx, y + ly, r * 0.1, x, y, r * 1.05);
  g.addColorStop(0, ombre(a.couleur, 0.45));
  g.addColorStop(0.55, a.couleur);
  g.addColorStop(1, ombre(a.couleur, a.cat === "etoile" ? -0.2 : -0.65));
  c.fillStyle = g;
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fill();
  if (r > 3.5) {
    c.save();
    c.clip();
    const bande = (dy: number, h: number, coul: string) => {
      c.fillStyle = coul;
      c.fillRect(x - r, y + dy * r, 2 * r, h * r);
    };
    if (a.id === "jupiter") {
      for (const d of [-0.62, -0.25, 0.12, 0.5]) bande(d, 0.16, "rgba(130,75,40,0.45)");
      c.fillStyle = "rgba(185,75,45,0.85)";
      c.beginPath();
      c.ellipse(x + r * 0.35, y + r * 0.34, r * 0.22, r * 0.13, 0, 0, 7);
      c.fill();
    } else if (a.id === "saturne") {
      for (const d of [-0.45, 0.05, 0.45]) bande(d, 0.14, "rgba(150,115,60,0.28)");
    } else if (a.id === "neptune") bande(-0.3, 0.1, "rgba(255,255,255,0.22)");
    else if (a.id === "terre" || a.id === "mars") {
      c.fillStyle = a.id === "terre" ? "rgba(96,150,80,0.85)" : "rgba(120,55,35,0.5)";
      for (const [px, py, k] of [[-0.35, -0.2, 0.36], [0.25, 0.3, 0.3], [0.45, -0.4, 0.2]]) {
        c.beginPath();
        c.arc(x + px! * r, y + py! * r, k! * r, 0, 7);
        c.fill();
      }
      bande(-1, 0.18, "rgba(255,255,255,0.75)");
    }
    c.restore();
  }
  if (aAnneaux) anneau(0, Math.PI);
}
