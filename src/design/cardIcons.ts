// Pictogrammes de la petite carte du pays : tracés simples au trait, même famille que ceux du menu de gauche
// (24×24, trait 1,8, bouts arrondis). Dessinés pour ce projet : aucune image ni police d'icônes importée.
import type { GenreFait } from "./keyInfo";

const SVG = (inner: string, taille = 22) =>
  `<svg class="icon-svg" viewBox="0 0 24 24" width="${taille}" height="${taille}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;

/** Une icône par genre d'info clé (monnaie, fête nationale, langues, hymne). */
export const ICONE_FAIT: Record<GenreFait, string> = {
  monnaie: SVG('<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.8"/><path d="M6 9.5h.01M18 14.5h.01"/>'),
  fete: SVG('<path d="M5 21V4"/><path d="M5 5h12l-2.2 3.6L17 12H5"/>'),
  langues: SVG('<path d="M4 5.5h16v10.5H12l-4.5 3.5V16H4Z"/><path d="M8 9.5h8"/><path d="M8 12.5h5"/>'),
  hymne: SVG('<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>'),
  autre: SVG('<circle cx="12" cy="12" r="3.2"/><circle cx="12" cy="12" r="8.5"/>'),
};

/** Une icône par catégorie de chiffres (identifiants de OWID_CATEGORIES.json). */
export const ICONE_CATEGORIE: Record<string, string> = {
  demographie: SVG('<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.4 2.7-6 6-6s6 2.600 6 6"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14.200c2.800.2 5 2.400 5 5.300"/>'),
  refugies: SVG('<circle cx="9" cy="6" r="2.5"/><path d="M9 9.5v5l-2.5 6M9 14.5l3 6"/><path d="M13 11h8m-3-3 3 3-3 3"/>'),
  ressources: SVG('<path d="M6 4h12l3.5 5.5L12 20 2.5 9.5Z"/><path d="M2.5 9.5h19M9 4 7.5 9.5 12 20l4.5-10.5L15 4"/>'),
  conflits: SVG('<circle cx="12" cy="12" r="7"/><path d="M12 2.5v5M12 16.5v5M2.5 12h5M16.5 12h5"/>'),
  aide: SVG('<path d="M12 20s-8-4.7-8-10.5A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.5C20 15.300 12 20 12 20Z"/>'),
  economie: SVG('<ellipse cx="12" cy="6.500" rx="7" ry="3"/><path d="M5 6.500v5c0 1.700 3.100 3 7 3s7-1.300 7-3v-5"/><path d="M5 11.500v5c0 1.700 3.100 3 7 3s7-1.300 7-3v-5"/>'),
  energie: SVG('<path d="M13 2.500 5 13.500h6.500L10.500 21.500l8-11H12Z"/>'),
  militaire: SVG('<path d="M12 3 4.500 6v6c0 4.400 3.200 7.700 7.500 9 4.300-1.300 7.500-4.600 7.500-9V6Z"/>'),
  democratie: SVG('<path d="M3 9.500 12 4.500l9 5"/><path d="M5.500 9.500v8.500M10 9.500v8.500M14 9.500v8.500M18.500 9.500v8.500"/><path d="M3 20.500h18"/>'),
  commerce: SVG('<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.800 3 2.800 15 0 18"/><path d="M12 3c-2.800 3-2.800 15 0 18"/>'),
  sante: SVG('<rect x="4" y="4" width="16" height="16" rx="3.500"/><path d="M12 8v8M8 12h8"/>'),
  education: SVG('<path d="m2.500 9.500 9.500-4.500 9.500 4.500L12 14Z"/><path d="M6.500 11.500v4.500c0 1.400 2.500 2.700 5.500 2.700s5.500-1.300 5.500-2.700v-4.500"/><path d="M21.500 9.500V15"/>'),
  numerique: SVG('<rect x="7" y="2.500" width="10" height="19" rx="2.500"/><path d="M10.500 18.500h3"/>'),
};

/** Icône de repli pour une catégorie ajoutée plus tard dans le JSON. */
export const ICONE_CATEGORIE_DEFAUT = SVG('<circle cx="12" cy="12" r="8.500"/><path d="M12 8v8M8 12h8"/>');

/** Intitulés courts des catégories pour la planche (le titre complet vient du JSON et s'affiche au-dessus de la liste). */
export const NOM_COURT_CATEGORIE: Record<string, string> = {
  demographie: "Démographie",
  economie: "Économie",
  energie: "Énergie",
  militaire: "Militaire",
  democratie: "Démocratie",
  commerce: "Commerce",
  sante: "Santé",
  education: "Éducation",
  numerique: "Numérique",
  refugies: "Réfugiés",
  ressources: "Ressources",
  conflits: "Conflits",
  aide: "Aide",
};
