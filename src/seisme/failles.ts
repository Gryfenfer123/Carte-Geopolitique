// Les quatre types de failles : le même petit bloc, que l'on fait glisser avec un curseur. Schémas de principe, pas à l'échelle.
import { couches, type Coupe } from "./modele";

export type TypeFaille = "f-normale" | "f-inverse" | "f-chevauchement" | "f-decrochante";
const coupe = (xf: number, pente: number): Coupe => ({ largeur: 640, xf, ys: 110, pente, fonds: [142, 190, 238, 430], relief: () => 110 });
const COUPES: Record<Exclude<TypeFaille, "f-decrochante">, [Coupe, number]> = {
  "f-normale": [coupe(250, 60), 84],
  "f-inverse": [coupe(250, 55), -84],
  "f-chevauchement": [coupe(150, 20), -120],
};
const TEINTES = ["#8fbf6f", "#e6cf8f", "#c08a4e", "#8d7d77"];
const TEINTES_TOIT = ["#a6d184", "#f0dca4", "#d29c60", "#a3938c"];
const fleche = (x: number, y: number, angle: number, couleur = "#1b2447", taille = 1): string =>
  `<path transform="translate(${x} ${y}) rotate(${angle}) scale(${taille})" d="M-34 -6H12V-18L40 0L12 18V6H-34Z" fill="${couleur}" stroke="#fff" stroke-width="2.5"/>`;
const texte = (x: number, y: number, t: string): string => `<text class="sei-t sei-blanc" x="${x}" y="${y}" text-anchor="middle">${t}</text>`;

/** Dessin d'une faille ; `part` va de 0 (avant) à 1 (après le glissement). */
export function dessinFaille(type: TypeFaille, part: number): string {
  const ouvrir = `<svg viewBox="0 0 640 360" role="img" aria-label="Mouvement des deux blocs">`;
  if (type === "f-decrochante") {
    // Bloc vu de trois quarts : le compartiment du fond part vers la droite (faille dextre).
    const d = 75 * part;
    const bloc = (dx: number, y: number, haut: string, face: string[]): string => {
      const x = 60 + dx + (190 - y) * 0.55;
      const dessus = `M${x} ${y}h430l49.5 -90h-430z`;
      const couche = (i: number, h: number, y0: number): string => `<path d="M${x} ${y + y0}h430v${h}h-430z" fill="${face[i]}" stroke="#4a3b38"/><path d="M${x + 430} ${y + y0}l49.5 -90v${h}l-49.5 90z" fill="${face[i]}" stroke="#4a3b38"/>`;
      return `${couche(0, 26, 0)}${couche(1, 40, 26)}${couche(2, 58, 66)}<path d="${dessus}" fill="${haut}" stroke="#4a3b38"/><path d="M${x + 195} ${y}h34l49.5 -90h-34z" fill="#8a8f98"/><path d="M${x + 212} ${y}l49.5 -90" stroke="#fff" stroke-width="3" stroke-dasharray="12 9"/>`;
    };
    return `${ouvrir}${bloc(d / 2, 120, "#a6d184", ["#e6cf8f", "#c08a4e", "#8d7d77"])}${bloc(-d / 2, 210, "#8fbf6f", ["#f0dca4", "#d29c60", "#a3938c"])}${fleche(505 + d / 2, 76, 0)}${fleche(112 - d / 2, 168, 180)}${texte(320, 22, "La route traversait la faille en ligne droite")}</svg>`;
  }
  const [c, glissement] = COUPES[type];
  const g = glissement * part;
  const bloc = (cote: -1 | 1): string => couches(c, cote, g, 1, 1).map((d, i) => `<path d="${d}" fill="${(cote < 0 ? TEINTES : TEINTES_TOIT)[i]}" stroke="#4a3b38" stroke-width="1.2"/>`).join("");
  const a = (c.pente * Math.PI) / 180;
  const f = (y: number): string => `${(c.xf + (y - c.ys) / Math.tan(a)).toFixed(1)} ${y}`;
  const versBas = type === "f-normale";
  const milieu = type === "f-chevauchement" ? { x: 380, y: 194, e: 42 } : { x: c.xf + 84 / Math.tan(a), y: 194, e: 52 };
  const [toit, mur] = [versBas ? c.pente : c.pente + 180, versBas ? c.pente + 180 : c.pente];
  const cotes = versBas ? [180, 0] : [0, 180];
  return `${ouvrir}<rect width="640" height="360" fill="#dcecf6"/>${bloc(-1)}${bloc(1)}<path d="M${f(c.ys - (Math.abs(g) / 2) * Math.sin(a))}L${f(335)}" stroke="#c0261c" stroke-width="5"/>${fleche(milieu.x + milieu.e * Math.sin(a), milieu.y - milieu.e * Math.cos(a), toit, "#1b2447", 0.9)}${fleche(milieu.x - milieu.e * Math.sin(a), milieu.y + milieu.e * Math.cos(a), mur, "#1b2447", 0.9)}${fleche(70, 296, cotes[0], "#e07b00", 1.2)}${fleche(570, 296, cotes[1], "#e07b00", 1.2)}<rect y="330" width="640" height="30" fill="#dcecf6"/>${texte(320, 350, versBas ? "Extension : la croûte s'étire" : "Compression : la croûte se raccourcit")}</svg>`;
}
