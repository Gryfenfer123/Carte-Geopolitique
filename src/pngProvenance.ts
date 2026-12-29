// Mention de provenance des images PNG : « Source : <nom du site> », en bas à droite.
// Même texte et même couleur que pour les PDF (pdfProvenance.ts) ; le nom vient de siteConfig.ts.
// TOUT export PNG du site doit passer par ici (voir docs/CONVENTIONS.md).

import { MENTION_PDF } from "./pdfProvenance.js";

export const MENTION_PNG = MENTION_PDF;

/** Taille des lettres (pixels de l'image) : discrète, mais qui suit la largeur pour rester lisible sur une grande image. */
export const tailleMentionPng = (largeur: number): number => Math.round(Math.min(48, Math.max(18, largeur * 0.008)));
/** Hauteur d'une bande à ajouter sous une image qui n'a pas de marge basse : la mention ne recouvre alors rien. */
export const hauteurBandePng = (taille: number): number => Math.round(taille * 2.4);

export type Placement = { droite: number; bas: number; taille: number; couleur: string; police?: string; halo?: string };

/** Écrit la mention, alignée à droite sur `droite`, posée sur `bas`. Renvoie sa largeur. */
export function ecrireMentionPng(ctx: CanvasRenderingContext2D, p: Placement): number {
  ctx.save();
  ctx.font = `${p.taille}px ${p.police ?? "'IBM Plex Sans', sans-serif"}`;
  ctx.textAlign = "right";
  ctx.textBaseline = "bottom";
  if (p.halo) {
    ctx.strokeStyle = p.halo;
    ctx.lineWidth = p.taille * 0.3;
    ctx.lineJoin = "round";
    ctx.strokeText(MENTION_PNG, p.droite, p.bas);
  }
  ctx.fillStyle = p.couleur;
  ctx.fillText(MENTION_PNG, p.droite, p.bas);
  const largeur = ctx.measureText(MENTION_PNG).width;
  ctx.restore();
  return largeur;
}
