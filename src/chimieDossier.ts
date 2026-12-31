// Encyclopédie › Sciences › Chimie : la rubrique affiche une carte, qui ouvre le tableau périodique en plein écran (même principe
// que Biologie). Aucun autre accès à l'outil (demande de Martin, 2026-12-30).
// La rubrique elle-même est en base (supabase/chimie/chimie_v1.sql) : son identifiant est fixe.
import { creerPleinEcran, galerieCartes } from "./outilPleinEcran";

export const RUBRIQUE_CHIMIE = "63686d69-0000-4000-8000-000000000000";

// Miniature : la forme du tableau périodique (périodes 1 à 7, puis lanthanides et actinides).
const colonnes = (ligne: number): number[] =>
  Array.from({ length: 18 }, (_, i) => i + 1).filter((g) => (ligne === 0 ? g === 1 || g === 18 : ligne < 3 ? g <= 2 || g >= 13 : true));
const teinte = (g: number): string => (g === 1 ? "#f2a29a" : g === 2 ? "#f6c48a" : g <= 12 ? "#9cc3ea" : g <= 16 ? "#9fd3b5" : g === 17 ? "#f4aed0" : "#8fdcdc");
const caseSvg = (x: number, y: number, c: string): string => `<rect x="${x}" y="${y}" width="13" height="11" rx="2" fill="${c}"/>`;
const IMAGE =
  `<rect width="300" height="120" rx="8" fill="#f7f4ec"/>` +
  [0, 1, 2, 3, 4, 5, 6].map((l) => colonnes(l).map((g) => caseSvg(16 + (g - 1) * 15, 4 + l * 12.5, teinte(g))).join("")).join("") +
  [0, 1].map((l) => Array.from({ length: 14 }, (_, i) => caseSvg(61 + i * 15, 93 + l * 12, l ? "#b8bde0" : "#d9c7a1")).join("")).join("");

const IMAGE_CENTRALE = `<rect width="300" height="120" rx="8" fill="#eef4fb"/><path d="M20 110V55c0-48 100-48 100 0v55z" fill="#e9e3d6" stroke="#8b8272" stroke-width="4"/><path d="M45 90h45V55H70v35z" fill="none" stroke="#d9402b" stroke-width="6"/><path d="M80 55V32h85v55H95" fill="none" stroke="#7b5cc4" stroke-width="6"/><path d="M165 75h55v25h-55z" fill="none" stroke="#1f9d77" stroke-width="6"/><path d="M222 110q20-35 8-75h45q-12 40 8 75z" fill="#d9dde3" stroke="#33415c" stroke-width="2"/>`;

let fermerVue: (() => void) | null = null;

async function ouvrirTableau(): Promise<void> {
  if (document.getElementById("chimie-ecran")) return;
  const [{ monterChimie }, { fermerFiche }] = await Promise.all([import("./chimieOutil"), import("./chimieFiche")]);
  if (document.getElementById("chimie-ecran")) return;
  const quitter = (): void => {
    fermerFiche();
    fermer();
  };
  const { outil, fermer } = creerPleinEcran("chimie-ecran", "Tableau périodique des éléments", "← Chimie", quitter);
  // Échap ferme d'abord la fiche d'un élément (gérée par chimieFiche), puis la vue.
  const clavier = (e: KeyboardEvent): void => {
    if (e.key !== "Escape" || e.defaultPrevented || document.querySelector(".chi-fenetre, dialog[open]")) return;
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
    quitter();
  };
  document.addEventListener("keydown", clavier);
  fermerVue = quitter;
  new MutationObserver((_, o) => {
    if (outil.isConnected) return;
    document.removeEventListener("keydown", clavier);
    fermerFiche();
    fermerVue = null;
    o.disconnect();
  }).observe(document.body, { childList: true });
  const corps = document.createElement("div");
  corps.className = "po-corps";
  outil.append(corps);
  document.body.append(outil);
  await monterChimie(corps);
}

/** Appelé à chaque changement de rubrique d'un dossier : sans effet ailleurs que dans « Chimie ». */
export function decorerChimie(sectionId: string | null | undefined): void {
  document.getElementById("chimie-galerie")?.remove();
  if (sectionId !== RUBRIQUE_CHIMIE) return void fermerVue?.();
  galerieCartes("chimie-galerie", [
    {
      titre: "Tableau périodique des éléments",
      texte: "Explorez les 118 éléments chimiques grâce à un tableau périodique interactif. Découvrez leurs propriétés, leur classification, leur histoire et leurs applications.",
      image: IMAGE,
      action: "Ouvrir",
      ouvrir: ouvrirTableau,
    },
    {
      titre: "Fonctionnement d'une centrale nucléaire",
      texte: "Schéma animé d'un réacteur à eau sous pression : les trois circuits, les équipements et la production d'électricité.",
      image: IMAGE_CENTRALE,
      action: "Ouvrir le schéma",
      ouvrir: () => import("./sciences/outilCentrale").then((m) => m.ouvrirCentrale()),
    },
  ]);
}
