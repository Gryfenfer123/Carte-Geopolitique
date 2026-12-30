// Relie les fiches d'éléments aux objets dessinés sur la carte : pour une catégorie et un identifiant, retrouve l'objet,
// ce que les données de la carte disent de lui, et permet de revenir le voir. Aucun DOM de fiche ici.

import * as d3 from "d3";
import type { CarteFiches } from "./ficheElement";
import { CATEGORIES } from "./ficheElementModel";
import type { Categorie, Champ, ElementCarte } from "./ficheElementModel";

type Point = [number, number];
type Geometrie = { type: string; coordinates: unknown };
export type DonneesCarte = {
  ports: { name: string; country: string; lon: number; lat: number }[];
  straits: { name: string; note: string; lon: number; lat: number }[];
  pipelines: { name: string; kind: string; note: string; points: Point[] }[];
  bases: { name: string; power: string; type: string; note: string; lon: number; lat: number }[];
  naturalFeatures: { name: string; type: string; note: string; lon: number; lat: number }[];
  cables: { name: string; owner: string; note: string; points: Point[] | Point[][] }[];
  rivers: { name: string; points: Point[] }[];
  lakes: (Geometrie & { name: string; type: string })[];
  pois: { id: string; name: string; note: string | null; lon: number; lat: number }[];
  typesBase: Record<string, string>;
  typesNature: Record<string, string>;
  /** Pays (nom français) qui contient ce point, d'après les frontières dessinées ; null en mer. */
  paysAuPoint: (lonlat: Point) => string | null;
};

export type OptionsCarte = {
  donnees: () => DonneesCarte;
  slug: (nom: string) => string;
  volVers: (lonlat: Point, zoom: number) => void;
};

/** Noms français des segments de fleuves (données Natural Earth en langues d'origine) : « Donau » et « Danube » sont le même fleuve → une seule fiche. */
let nomsFleuves: Record<string, string> = {};
export const nomsFleuvesPrets: Promise<void> = fetch(import.meta.env.BASE_URL + "data/fiches/noms_fleuves.json")
  .then((r) => (r.ok ? (r.json() as Promise<Record<string, string>>) : {}))
  .then((n) => void (nomsFleuves = n))
  .catch(() => {});

export const cleFleuve = (nom: string): string => nomsFleuves[nom] ?? nom;

/** Noms français des lacs : une seule table pour l'étiquette de la carte, le panneau et la fiche. */
let nomsLacs: Record<string, string> = {};
export const nomsLacsPrets: Promise<void> = fetch(import.meta.env.BASE_URL + "data/fiches/noms_lacs.json")
  .then((r) => (r.ok ? (r.json() as Promise<Record<string, string>>) : {}))
  .then((n) => void (nomsLacs = n))
  .catch(() => {});
export const nomLac = (nom: string): string => nomsLacs[nom] ?? nom;

const milieu = (points: Point[]): Point => points[Math.floor(points.length / 2)] ?? points[0];
const aPlat = (points: Point[] | Point[][]): Point[] => (Array.isArray(points[0]?.[0]) ? (points as Point[][]).flat() : (points as Point[]));
const sansDoublons = <T extends { slug: string; nom: string }>(liste: T[]): T[] =>
  [...new Map(liste.map((x) => [x.slug, x])).values()].sort((a, b) => a.nom.localeCompare(b.nom, "fr"));

export function creerCarteFiches(o: OptionsCarte): CarteFiches {
  function lister(categorie: Categorie): { slug: string; nom: string }[] {
    const d = o.donnees();
    const parNom = (l: { name: string }[]) => sansDoublons(l.map((x) => ({ slug: o.slug(x.name), nom: x.name })));
    if (categorie === "port") return parNom(d.ports);
    if (categorie === "detroit") return parNom(d.straits);
    if (categorie === "pipeline") return parNom(d.pipelines);
    if (categorie === "base") return parNom(d.bases);
    if (categorie === "zone") return parNom(d.naturalFeatures);
    if (categorie === "cable") return parNom(d.cables);
    if (categorie === "lac") return parNom(d.lakes.map((l) => ({ name: nomLac(l.name) })));
    if (categorie === "fleuve") return parNom(d.rivers.map((r) => ({ name: cleFleuve(r.name) })));
    return sansDoublons(d.pois.map((p) => ({ slug: p.id, nom: p.name })));
  }

  function trouver(categorie: Categorie, slug: string): ElementCarte | null {
    const d = o.donnees();
    const meme = (x: { name: string }) => o.slug(x.name) === slug;
    const element = (nom: string, lonlat: Point | null, zoom: number, donnees: Champ[], note?: string | null): ElementCarte => ({
      categorie,
      slug,
      nom,
      lon: lonlat?.[0] ?? null,
      lat: lonlat?.[1] ?? null,
      zoom,
      donnees,
      note,
    });
    const pays = (lonlat: Point): Champ[] => {
      const nom = d.paysAuPoint(lonlat);
      return nom ? [["Pays (d'après la position sur la carte)", nom]] : [];
    };
    if (categorie === "port") {
      const i = d.ports.findIndex(meme);
      const p = d.ports[i];
      if (!p) return null;
      return element(p.name, [p.lon, p.lat], 7, [
        ["Pays", p.country],
        ["Rang mondial, conteneurs (classement 2024, Lloyd's List)", i === 0 ? "1er" : `${i + 1}e`],
      ]);
    }
    if (categorie === "detroit") {
      const x = d.straits.find(meme);
      return x ? element(x.name, [x.lon, x.lat], 7, [], x.note) : null;
    }
    if (categorie === "pipeline") {
      const x = d.pipelines.find(meme);
      return x ? element(x.name, milieu(x.points), 5, [["Ressource", x.kind === "gaz" ? "Gaz" : "Pétrole"]], x.note) : null;
    }
    if (categorie === "base") {
      const x = d.bases.find(meme);
      if (!x) return null;
      return element(x.name, [x.lon, x.lat], 7, [["Puissance", x.power], ["Type", d.typesBase[x.type] ?? x.type], ...pays([x.lon, x.lat])], x.note);
    }
    if (categorie === "zone") {
      const x = d.naturalFeatures.find(meme);
      return x ? element(x.name, [x.lon, x.lat], 5, [["Type", d.typesNature[x.type] ?? x.type]], x.note) : null;
    }
    if (categorie === "cable") {
      const x = d.cables.find(meme);
      return x ? element(x.name, milieu(aPlat(x.points)), 4, [["Propriétaire", x.owner]], x.note) : null;
    }
    if (categorie === "lac") {
      const x = d.lakes.find((l) => o.slug(nomLac(l.name)) === slug);
      if (!x) return null;
      const centre = d3.geoCentroid(x as unknown as GeoJSON.GeoJSON) as Point;
      return element(nomLac(x.name), centre, 7, []); // pas de pays déduit : un lac est souvent partagé
    }
    if (categorie === "fleuve") {
      const segments = d.rivers.filter((r) => o.slug(cleFleuve(r.name)) === slug);
      if (!segments.length) return null;
      const long = segments.reduce((a, b) => (b.points.length > a.points.length ? b : a));
      const noms = [...new Set(segments.map((r) => r.name))].join(" · ");
      return element(cleFleuve(segments[0].name), milieu(long.points), Math.max(5, (long as { z?: number }).z ?? 5), [["Noms d’origine dans les données", noms]]);
    }
    const p = d.pois.find((x) => x.id === slug);
    return p ? element(p.name, [p.lon, p.lat], 7, pays([p.lon, p.lat]), p.note) : null;
  }

  function voir(e: ElementCarte): void {
    const calque = CATEGORIES[e.categorie].calque;
    const caseCalque = calque ? (document.getElementById(calque) as HTMLInputElement | null) : null;
    if (caseCalque && !caseCalque.checked) caseCalque.click(); // affiche le calque, sinon l'élément serait invisible
    if (e.lon !== null && e.lat !== null) o.volVers([e.lon, e.lat], e.zoom);
  }

  return { trouver, lister, voir };
}
