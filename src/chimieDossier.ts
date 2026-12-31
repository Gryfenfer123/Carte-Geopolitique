// Encyclopédie › Sciences › Chimie : la rubrique affiche deux cartes indépendantes (tableau périodique ; fonctionnement d'une centrale
// nucléaire), chacune ouvrant son outil en plein écran (même principe que Biologie). Aucun autre accès aux outils (demandes de Martin, 2026-12-30 et 2026-12-31).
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
  [0, 1, 2, 3, 4, 5, 6].map((l) => colonnes(l).map((g) => caseSvg(16 + (g - 1) * 15, 8 + l * 12.5, teinte(g))).join("")).join("") +
  [0, 1].map((l) => Array.from({ length: 14 }, (_, i) => caseSvg(61 + i * 15, 97 + l * 12, l ? "#b8bde0" : "#d9c7a1")).join("")).join("");

// Miniature de la centrale : bâtiment réacteur, salle des machines, tour aéroréfrigérante et les trois circuits.
const IMAGE_CENTRALE =
  `<rect width="300" height="120" rx="8" fill="#e6f0f7"/><rect y="98" width="300" height="22" fill="#4aa3c7"/>` +
  `<path d="M18 98V58Q18 22 58 22Q98 22 98 58V98Z" fill="#dde2e8" stroke="#6b7480" stroke-width="2"/><rect x="40" y="52" width="14" height="46" rx="5" fill="#f7e6dc" stroke="#4b4f57" stroke-width="2.5"/><rect x="72" y="46" width="14" height="52" rx="6" fill="#d6e6f7" stroke="#3b6e8f" stroke-width="2"/>` +
  `<rect x="112" y="30" width="86" height="68" rx="5" fill="#eceff3" stroke="#8a93a0" stroke-width="2"/><polygon points="122,50 154,42 154,66 122,58" fill="#b8c2cf" stroke="#5c6673" stroke-width="1.5"/><rect x="162" y="46" width="22" height="18" rx="4" fill="#9fb7d8" stroke="#3d5a80" stroke-width="1.5"/><rect x="128" y="76" width="56" height="12" rx="6" fill="#d3e8f2" stroke="#3b6e8f" stroke-width="1.5"/>` +
  `<path d="M222 98C230 80 232 62 228 44H262C258 62 260 80 268 98Z" fill="#e5e7ea" stroke="#7b8491" stroke-width="2"/><g fill="#fff" stroke="#c6ccd3"><circle cx="240" cy="36" r="7"/><circle cx="252" cy="26" r="8"/><circle cx="244" cy="14" r="6"/></g>` +
  `<path d="M54 76H72M86 62H100V50H120M154 58V76M128 88H110V112M190 82H222" fill="none" stroke-width="3" stroke-linecap="round"/>` +
  `<path d="M40 76H72M86 80H100" stroke="#d9481c" stroke-width="3" fill="none"/><path d="M98 40H122M154 56V74" stroke="#1f6fb5" stroke-width="3" fill="none"/><path d="M190 82H222M110 88V112" stroke="#0f9d98" stroke-width="3" fill="none"/>`;

let fermerVue: (() => void) | null = null;

async function ouvrirCentraleVue(): Promise<void> {
  if (document.getElementById("cen-outil")) return;
  const { ouvrirCentrale } = await import("./centrale/outil");
  const fermer = await ouvrirCentrale();
  const outil = document.getElementById("cen-outil");
  if (!fermer || !outil) return;
  fermerVue = fermer;
  new MutationObserver((_, o) => {
    if (outil.isConnected) return;
    fermerVue = null;
    o.disconnect();
  }).observe(document.body, { childList: true });
}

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
      texte: "Suivez le trajet de la chaleur, de la fission de l'uranium jusqu'à l'électricité : réacteur, trois circuits d'eau, turbine, alternateur et refroidissement. Cliquez sur chaque équipement pour comprendre son rôle.",
      image: IMAGE_CENTRALE,
      action: "Ouvrir le schéma",
      ouvrir: ouvrirCentraleVue,
    },
  ]);
}
