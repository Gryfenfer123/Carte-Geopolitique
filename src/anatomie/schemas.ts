// Atlas d'anatomie : schémas pour ce que le modèle 3D ne montre pas (alvéole, néphron, tension d'un neurone, vues détaillées).
// Dessins constants du code, sans valeur à l'échelle.

import { DETAILS } from "./vuesDetaillees";

const fleche = (d: string, couleur: string): string => `<path d="${d}" fill="none" stroke="${couleur}" stroke-width="3" class="an-flux"/>`;
const nom = (x: number, y: number, t: string): string => `<text x="${x}" y="${y}" class="an-legende">${t}</text>`;

const ALVEOLE =
  `<circle cx="110" cy="65" r="48" fill="#cfe9f2" stroke="#6fb7c4" stroke-width="3"/>` +
  `<path d="M20 118C80 150 200 120 190 40" fill="none" stroke="#c0504d" stroke-width="16" opacity=".55"/>` +
  fleche("M125 70L178 92", "#d0342c") +
  fleche("M182 62L135 48", "#3567b5") +
  nom(82, 68, "Alvéole") + nom(184, 108, "O₂ → sang") + nom(182, 45, "CO₂ → air") + nom(36, 142, "Capillaire");

const nephron = (etape: "filtration" | "reabsorption" | "secretion"): string =>
  `<circle cx="45" cy="42" r="24" fill="none" stroke="#e6a23c" stroke-width="4"/>` +
  `<path d="M36 34q22-8 14 12t-14-2q20-4 10 10" fill="none" stroke="#d0342c" stroke-width="3"/>` +
  `<path d="M69 45q22-18 38 0t30-4q18-6 10 14l-22 18v55q-2 16-15 0V80M132 128V62q14-20 34-6t40 0V140" fill="none" stroke="#e6a23c" stroke-width="7" stroke-linecap="round" opacity=".8"/>` +
  (etape === "filtration" ? fleche("M45 12v22M55 46l22 2", "#1c7fbd") : "") +
  (etape === "reabsorption" ? fleche("M90 38l-6-24M121 100h-24M150 58l4-28", "#1f9d55") : "") +
  (etape === "secretion" ? fleche("M180 20l-4 30M232 100h-24", "#b0429a") : "") +
  nom(10, 82, "Glomérule") + nom(72, 148, "Anse") + nom(186, 150, "Tube collecteur") +
  nom(10, 120, etape === "filtration" ? "Filtration" : etape === "reabsorption" ? "Réabsorption" : "Sécrétion");

const POTENTIEL =
  `<path d="M20 15v120h215" fill="none" stroke="currentColor" opacity=".5"/>` +
  `<path d="M20 100h60l20-12 22-66 24 66 20 26 22-14h45" fill="none" stroke="#e08600" stroke-width="3" class="an-flux"/>` +
  `<path d="M20 88h215" stroke="#888" stroke-dasharray="3 4"/>` +
  nom(24, 113, "−70 mV (repos)") + nom(150, 84, "seuil −55 mV") + nom(130, 24, "+30 mV") + nom(190, 148, "temps");

export const SCHEMAS: Record<string, string> = {
  ...DETAILS,
  alveole: ALVEOLE,
  "nephron-filtration": nephron("filtration"),
  "nephron-reabsorption": nephron("reabsorption"),
  "nephron-secretion": nephron("secretion"),
  potentiel: POTENTIEL,
};
