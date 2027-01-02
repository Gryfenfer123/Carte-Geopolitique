// L'envol du globe vers la carte : calculs purs, sans DOM (test : npm run test:accueil).
// Chaque point du monde est placé entre sa position sur le globe (u = 0) et sa position sur la carte plane (u = 1, même
// projection que la carte du site, dite de Mercator) : le globe se déroule et devient la carte.
import { geoEquirectangular, geoPath, type GeoContext, type GeoPermissibleObjects } from "d3";

const RAD = Math.PI / 180;
const LIMITE = 85 * RAD; // la carte plane s'arrête là : au-delà, la projection part à l'infini
/** Méridien placé au milieu de la carte à l'arrivée (centre de départ de la carte : 20° N, 10° E). */
export const LON_CENTRE = 10;

/** Une ligne prête à être placée : longitude (depuis LON_CENTRE) et latitude, en radians. */
export type Anneau = Float32Array;

/** Découpe une forme au méridien opposé à LON_CENTRE (là où la carte plane s'ouvrira) : sans ça, des pays la traverseraient. */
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
  /** Rotation restant à faire avant d'arriver face à LON_CENTRE (radians) ; 0 dès que le globe se déroule. */
  ecart: number;
  /** Latitude vue de face (radians) ; 0 dès que le globe se déroule. */
  bascule: number;
  /** Centre du globe, puis point 0° N, LON_CENTRE de la carte (pixels). */
  x: number; y: number;
  rayon: number;
  /** Pixels par radian de longitude sur la carte. */
  echelle: number;
};

const mercator = (phi: number) => Math.asinh(Math.tan(Math.max(-LIMITE, Math.min(LIMITE, phi))));

/** Place un point à l'écran. Renvoie vrai s'il est sur la face cachée du globe. */
export function placer(lambda: number, phi: number, e: Etat, sortie: [number, number]): boolean {
  // En se déroulant, la face cachée attend au bord du disque puis se déplie.
  const l = e.u > 0 ? Math.max(-Math.PI / 2, Math.min(Math.PI / 2, lambda)) : lambda + e.ecart;
  const c = Math.cos(phi), s = Math.sin(phi), z = c * Math.cos(l);
  let x = c * Math.sin(l);
  let y = Math.cos(e.bascule) * s - Math.sin(e.bascule) * z;
  const cache = e.u > 0 ? Math.abs(lambda) > Math.PI / 2 : Math.sin(e.bascule) * s + Math.cos(e.bascule) * z < 0;
  if (cache && e.u === 0) { const n = Math.hypot(x, y) || 1; x /= n; y /= n; } // rabattu sur le bord du disque
  const u = e.u, globe = (1 - u) * e.rayon;
  sortie[0] = e.x + globe * x + (u ? u * e.echelle * lambda : 0);
  sortie[1] = e.y - globe * y - (u ? u * e.echelle * mercator(phi) : 0);
  return cache;
}
