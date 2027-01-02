// L'envol du globe vers la carte : calculs purs, sans DOM (test : npm run test:accueil).
// Le monde est une toile dessinée à plat, posée sur une grille. Chaque point de la grille est placé entre sa position
// sur le globe (u = 0) et sa position sur la carte plane (u = 1, même projection que la carte du site, dite de Mercator).
import { geoEquirectangular, geoPath, type GeoContext, type GeoPermissibleObjects } from "d3";

const RAD = Math.PI / 180;
const LIMITE = 85 * RAD; // la carte plane s'arrête là : au-delà, la projection part à l'infini
/** Méridien placé au milieu de la carte à l'arrivée (centre de départ de la carte : 20° N, 10° E). */
export const LON_CENTRE = 10;

/** Une ligne prête à être dessinée : longitude (depuis LON_CENTRE) et latitude, en radians. */
export type Anneau = Float32Array;

/** Découpe une forme au méridien opposé à LON_CENTRE (le bord de la toile à plat) : sans ça, des pays la traverseraient. */
export function decouper(forme: GeoPermissibleObjects): Anneau[] {
  const anneaux: Anneau[] = [];
  let points: number[] = [];
  const finir = () => { if (points.length > 3) anneaux.push(Float32Array.from(points)); points = []; };
  const contexte = {
    beginPath() {},
    moveTo(x: number, y: number) { finir(); points.push(x, -y); },
    lineTo(x: number, y: number) { points.push(x, -y); },
    closePath() { points.push(points[0], points[1]); finir(); },
    arc() {},
  };
  const projection = geoEquirectangular().rotate([-LON_CENTRE, 0]).scale(1).translate([0, 0]).precision(0.02);
  geoPath(projection, contexte as unknown as GeoContext)(forme);
  finir();
  return anneaux;
}

export type Etat = {
  /** 0 : globe, 1 : carte plane. */
  u: number;
  /** Latitude vue de face sur le globe (radians). */
  bascule: number;
  /** Centre du globe, puis point 0° N du milieu de la carte (pixels). */
  x: number; y: number;
  rayon: number;
  /** Pixels par radian de longitude sur la carte. */
  echelle: number;
};

/** Pendant l'ouverture, les hautes latitudes sont retenues : sinon le monde monte plus vite qu'il ne s'élargit (forme de tonneau). */
function mercator(phi: number, u: number): number {
  const limite = LIMITE - (1 - u * u) * 20 * RAD;
  return Math.asinh(Math.tan(Math.max(-limite, Math.min(limite, phi))));
}

/**
 * Place à l'écran un point de longitude `l` (comptée depuis le milieu de la vue, −π à π) et de latitude `phi`.
 * La troisième valeur est la profondeur sur le globe : positive devant, négative derrière, nulle une fois à plat.
 */
export function placer(l: number, phi: number, e: Etat, sortie: [number, number, number]): void {
  const c = Math.cos(phi), s = Math.sin(phi), z = c * Math.cos(l);
  const y = Math.cos(e.bascule) * s - Math.sin(e.bascule) * z;
  const globe = (1 - e.u) * e.rayon;
  sortie[0] = e.x + globe * c * Math.sin(l) + e.u * e.echelle * l;
  sortie[1] = e.y - globe * y - e.u * e.echelle * mercator(phi, e.u);
  sortie[2] = (1 - e.u) * (Math.sin(e.bascule) * s + Math.cos(e.bascule) * z);
}

/** Avancement de 0 à 1 : une seule courbe pour tout le mouvement, départ franc et arrivée en douceur. */
export function rythme(t: number): number {
  const s = Math.max(0, Math.min(1, t)) ** 0.85;
  return s * s * (3 - 2 * s);
}
