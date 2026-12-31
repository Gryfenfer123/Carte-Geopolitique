// Système solaire interactif : types et règles (fusion des modifications, recherche, placement). Sans écran.
import type { SectionEd } from "../ficheEditionModel";

export type CatAstre = "etoile" | "planete" | "naine" | "satellite" | "asteroide" | "comete" | "autre" | "structure";
export type ImageAstre = { url: string; legende?: string; auteur?: string; licence?: string; page?: string };
/** Les photos fournies avec le site sont rangées dans public/data/astronomie/images/ ; les autres sont des adresses https. */
const DU_SITE = /^data\/astronomie\/images\/[a-z-]+\.webp$/;
export const adresseImage = (url: string): string => (DU_SITE.test(url) ? import.meta.env.BASE_URL + url : url);
export type Astre = {
  id: string; nom: string; cat: CatAstre; type: string; presentation: string; couleur: string;
  sections: SectionEd[]; liens: string[];
  parent?: string; /** demi-grand axe en UA (objets qui tournent autour du Soleil) */ a?: number; e?: number; rayon?: number; akm?: number;
  image?: ImageAstre;
};
/** Ce qu'une modification peut remplacer. Les données d'orbite (placement) ne se modifient pas ici. */
export type Retouche = Pick<Astre, "nom" | "type" | "presentation" | "sections" | "liens"> & { image: ImageAstre | null };

export const FILTRES: { id: string; nom: string; cats: CatAstre[]; couleur: string }[] = [
  { id: "planetes", nom: "Planètes", cats: ["planete"], couleur: "#6aa5ee" },
  { id: "naines", nom: "Planètes naines", cats: ["naine"], couleur: "#d8a5e8" },
  { id: "satellites", nom: "Satellites", cats: ["satellite"], couleur: "#d5d5d0" },
  { id: "asteroides", nom: "Astéroïdes", cats: ["asteroide"], couleur: "#c9a57b" },
  { id: "cometes", nom: "Comètes", cats: ["comete"], couleur: "#9fe0ff" },
  { id: "autres", nom: "Autres objets", cats: ["autre"], couleur: "#e08a6e" },
  { id: "zones", nom: "Ceintures et nuage", cats: ["structure"], couleur: "#8ea0b8" },
];
export const nomFiltre = (cat: CatAstre): string => FILTRES.find((f) => f.cats.includes(cat))?.nom ?? "Étoile";

const sansAccent = (s: string): string => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function chercher(astres: Astre[], texte: string, max = 8): Astre[] {
  const q = sansAccent(texte.trim());
  if (!q) return [];
  const rang = (a: Astre) => (sansAccent(a.nom).startsWith(q) ? 0 : sansAccent(a.nom).includes(q) ? 1 : 2);
  return astres.filter((a) => sansAccent(a.nom + " " + a.type).includes(q)).sort((x, y) => rang(x) - rang(y)).slice(0, max);
}

/** Applique les modifications enregistrées (ou rend la fiche d'origine). Tout ce qui n'a pas la bonne forme est ignoré. */
export function appliquer(origine: Astre, r: unknown): Astre {
  if (!r || typeof r !== "object") return origine;
  const m = r as Partial<Retouche>;
  const t = (v: unknown, d: string, max: number) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : d);
  const out: Astre = {
    ...origine,
    nom: t(m.nom, origine.nom, 80),
    type: t(m.type, origine.type, 120),
    presentation: typeof m.presentation === "string" ? m.presentation.slice(0, 4000) : origine.presentation,
    sections: Array.isArray(m.sections) ? m.sections : origine.sections,
    liens: Array.isArray(m.liens) ? m.liens.filter((x): x is string => typeof x === "string") : origine.liens,
  };
  if (m.image === null) delete out.image;
  else if (m.image && typeof m.image.url === "string" && (/^https:\/\//.test(m.image.url) || DU_SITE.test(m.image.url))) out.image = m.image;
  return out;
}

/** Corps associés : les liens de la fiche, puis les satellites d'une planète (sans doublon). */
export function associes(a: Astre, tous: Astre[]): Astre[] {
  const ids = [...a.liens, ...tous.filter((x) => x.parent === a.id).map((x) => x.id)];
  return [...new Set(ids)].filter((id) => id !== a.id).map((id) => tous.find((x) => x.id === id)).filter((x): x is Astre => !!x);
}

// ───────── Placement (unités du dessin). Les angles sont choisis pour la lisibilité : ce ne sont PAS les positions du jour.
const ANGLE: Record<string, number> = {
  mercure: 20, venus: 140, terre: 255, mars: 60, jupiter: 325, saturne: 205, uranus: 105, neptune: 15,
  ceres: 185, vesta: 290, pallas: 110, pluton: 235, haumea: 300, makemake: 75, eris: 160, arrokoth: 210, sedna: 345,
  halley: 215, "hale-bopp": 130, "67p": 350, hektor: 25,
};
export const angleDe = (id: string): number => ((ANGLE[id] ?? [...id].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 360, 7)) * Math.PI) / 180;

/** Vue pédagogique : distances régulières (volontairement hors échelle). */
export const RAYON_PEDAGOGIQUE: Record<string, number> = {
  soleil: 0, mercure: 70, venus: 108, terre: 146, mars: 184, ceres: 222, vesta: 240, pallas: 212, "67p": 262, jupiter: 305, hektor: 305,
  saturne: 375, halley: 410, uranus: 445, neptune: 510, pluton: 565, arrokoth: 590, haumea: 612, makemake: 638, eris: 680, "hale-bopp": 725,
  sedna: 750, "ceinture-asteroides": 228, troyens: 305, "ceinture-kuiper": 600, "nuage-oort": 815,
};
/** Vue à l'échelle des distances : unités du dessin par unité astronomique. */
export const PAR_UA = 20;
export const BANDES_UA: Record<string, [number, number]> = { "ceinture-asteroides": [2.1, 3.3], "ceinture-kuiper": [30, 50], "nuage-oort": [2000, 100000] };
export const BANDES_PEDA: Record<string, [number, number]> = { "ceinture-asteroides": [208, 250], "ceinture-kuiper": [545, 655], "nuage-oort": [790, 840] };
