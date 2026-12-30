// Les polices proposées : nom affiché, famille CSS et chargement du fichier (seulement quand on en a besoin). Sans DOM.
// Toutes les polices fournies avec le site sont sous licence libre OFL (docs/sources/design.md). Arial et Georgia ne sont
// pas redistribuables : on utilise celles de l'appareil, sinon Arimo et Gelasio, dessinées aux mêmes proportions.
import type { Preferences } from "./modele";

export type Police = { nom: string; famille: string; genre: "Sans empattement" | "Avec empattements" | "Police d’origine"; charger?: () => Promise<unknown> };

const sans = (nom: string) => `"${nom}", sans-serif`;
const serif = (nom: string) => `"${nom}", serif`;

export const POLICES_SITE: Record<Preferences["police"], Police> = {
  site: { nom: "Police du site (par défaut)", famille: "", genre: "Police d’origine" },
  inter: { nom: "Inter", famille: sans("Inter Variable"), genre: "Sans empattement", charger: () => import("@fontsource-variable/inter/index.css") },
  arial: { nom: "Arial", famille: 'Arial, Helvetica, "Arimo", sans-serif', genre: "Sans empattement", charger: () => Promise.all([import("@fontsource/arimo/400.css"), import("@fontsource/arimo/700.css")]) },
  roboto: { nom: "Roboto", famille: sans("Roboto Variable"), genre: "Sans empattement", charger: () => import("@fontsource-variable/roboto/index.css") },
  "open-sans": { nom: "Open Sans", famille: sans("Open Sans Variable"), genre: "Sans empattement", charger: () => import("@fontsource-variable/open-sans/index.css") },
  lato: { nom: "Lato", famille: sans("Lato"), genre: "Sans empattement", charger: () => Promise.all([import("@fontsource/lato/400.css"), import("@fontsource/lato/700.css")]) },
  "source-sans": { nom: "Source Sans 3", famille: sans("Source Sans 3 Variable"), genre: "Sans empattement", charger: () => import("@fontsource-variable/source-sans-3/index.css") },
  "nunito-sans": { nom: "Nunito Sans", famille: sans("Nunito Sans Variable"), genre: "Sans empattement", charger: () => import("@fontsource-variable/nunito-sans/index.css") },
  montserrat: { nom: "Montserrat", famille: sans("Montserrat Variable"), genre: "Sans empattement", charger: () => import("@fontsource-variable/montserrat/index.css") },
  merriweather: { nom: "Merriweather", famille: serif("Merriweather Variable"), genre: "Avec empattements", charger: () => import("@fontsource-variable/merriweather/index.css") },
  georgia: { nom: "Georgia", famille: 'Georgia, "Gelasio Variable", serif', genre: "Avec empattements", charger: () => import("@fontsource-variable/gelasio/index.css") },
  "libre-baskerville": { nom: "Libre Baskerville", famille: serif("Libre Baskerville Variable"), genre: "Avec empattements", charger: () => import("@fontsource-variable/libre-baskerville/index.css") },
  playfair: { nom: "Playfair Display", famille: serif("Playfair Display Variable"), genre: "Avec empattements", charger: () => import("@fontsource-variable/playfair-display/index.css") },
};
