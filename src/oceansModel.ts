// Étiquettes des océans : logique pure (aucun DOM), pour pouvoir la tester.
// Pour chaque océan, plusieurs positions candidates en pleine eau. À chaque vue de la carte on garde,
// pour chaque océan, la meilleure position visible qui ne recouvre ni un autre élément ni une autre étiquette.

export type Ocean = { id: string; nom: string; ancres: [number, number][] };

/** Noms usuels en français (océan + nom propre) ; positions [longitude, latitude] choisies en pleine eau. */
export const OCEANS: Ocean[] = [
  { id: "pacifique", nom: "Océan Pacifique", ancres: [[-140, 0], [172, 12], [-125, -35], [-150, 38], [165, -25]] },
  { id: "atlantique", nom: "Océan Atlantique", ancres: [[-38, 32], [-14, -20], [-30, 8], [-38, -40]] },
  { id: "indien", nom: "Océan Indien", ancres: [[80, -17], [66, 6], [95, -35]] },
  { id: "arctique", nom: "Océan Arctique", ancres: [[10, 82], [-145, 77], [95, 80]] },
  { id: "austral", nom: "Océan Austral", ancres: [[20, -61], [100, -62], [-130, -62], [165, -63], [-60, -62]] },
];

export const ZOOM_MAX_OCEANS = 8;

/** Taille du texte (px) : petite sur le monde entier, plus grande quand on se rapproche, plafonnée. */
export function taillePolice(zoom: number): number {
  return Math.max(13, Math.min(30, 13 + (zoom - 2) * 3));
}

/** Largeur estimée du texte (px), lettres espacées comprises. */
export function largeurTexte(texte: string, taille: number): number {
  return texte.length * taille * 0.62;
}

export type Rect = { x: number; y: number; w: number; h: number };
export type Obstacle = { x: number; y: number; w: number; h: number };
export type Vue = { largeur: number; hauteur: number; marges: { haut: number; bas: number; gauche: number; droite: number } };
export type Placement = { id: string; nom: string; lonlat: [number, number]; taille: number; rect: Rect };

const seCoupent = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/**
 * `projeter` donne la position en pixels (dans la fenêtre de la carte) d'un point [lon, lat].
 * Les obstacles sont des rectangles déjà en pixels (marqueurs, noms de capitales…).
 * Un océan sans position libre n'est pas affiché : mieux vaut pas d'étiquette qu'une étiquette illisible.
 */
export function placerOceans(
  zoom: number,
  vue: Vue,
  projeter: (lonlat: [number, number]) => [number, number],
  obstacles: Obstacle[],
): Placement[] {
  if (zoom > ZOOM_MAX_OCEANS) return [];
  const taille = taillePolice(zoom);
  const zone: Rect = {
    x: vue.marges.gauche,
    y: vue.marges.haut,
    w: vue.largeur - vue.marges.gauche - vue.marges.droite,
    h: vue.hauteur - vue.marges.haut - vue.marges.bas,
  };
  const dedans = (r: Rect) => r.x >= zone.x && r.y >= zone.y && r.x + r.w <= zone.x + zone.w && r.y + r.h <= zone.y + zone.h;
  const posees: Placement[] = [];
  for (const o of OCEANS) {
    const w = largeurTexte(o.nom, taille);
    const h = taille * 1.3;
    for (const ancre of o.ancres) {
      const [px, py] = projeter(ancre);
      const rect: Rect = { x: px - w / 2, y: py - h / 2, w, h };
      if (!dedans(rect)) continue;
      if (obstacles.some((ob) => seCoupent(rect, ob))) continue;
      if (posees.some((p) => seCoupent(rect, p.rect))) continue;
      posees.push({ id: o.id, nom: o.nom, lonlat: ancre, taille, rect });
      break;
    }
  }
  return posees;
}
