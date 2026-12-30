// Préférences d'affichage propres à chaque personne : valeurs possibles et valeurs par défaut. Sans DOM.
export const DALTONISMES = ["aucun", "protan", "deutan", "tritan", "general"] as const;
export const TAILLES = ["petite", "normale", "grande"] as const;
export const POLICES = ["site", "inter", "arial", "roboto", "open-sans", "lato", "source-sans", "nunito-sans", "montserrat", "merriweather", "georgia", "libre-baskerville", "playfair"] as const;

export const FORMATS_DATE = ["site", "jma", "mja", "amj"] as const;
export const FORMATS_NOMBRE = ["fr", "en", "point"] as const;

export type Preferences = {
  daltonisme: (typeof DALTONISMES)[number];
  taille: (typeof TAILLES)[number];
  police: (typeof POLICES)[number];
  /** null = suivre le réglage « réduire les animations » de l'appareil. */
  animations: boolean | null;
  clavier: boolean;
  contraste: boolean;
  date: (typeof FORMATS_DATE)[number];
  nombre: (typeof FORMATS_NOMBRE)[number];
  symbole: "apres" | "avant";
  decimales: "auto" | "0" | "2";
  /** « auto » ou un nom de fuseau (« Europe/Paris ») : l'heure d'été suit toute seule. */
  fuseau: string;
  distance: "km" | "mi";
  surface: "km2" | "mi2";
};

export const DEFAUTS_ACCESSIBILITE = { daltonisme: "aucun", taille: "normale", animations: null, clavier: false, contraste: false } as const;
export const DEFAUTS_REGION = { date: "site", nombre: "fr", symbole: "apres", decimales: "auto", fuseau: "auto", distance: "km", surface: "km2" } as const;
export const DEFAUTS: Preferences = { police: "site", ...DEFAUTS_ACCESSIBILITE, ...DEFAUTS_REGION };

function fuseauConnu(v: unknown): string {
  if (typeof v !== "string" || v === "auto") return "auto";
  try {
    new Intl.DateTimeFormat("fr-FR", { timeZone: v });
    return v;
  } catch {
    return "auto";
  }
}

export const ECHELLES: Record<Preferences["taille"], number> = { petite: 0.9, normale: 1, grande: 1.15 };

/** Ne garde que des valeurs connues : un compte ou un navigateur abîmé retombe sur les valeurs par défaut. */
export function lirePreferences(brut: unknown): Preferences {
  const o = (brut && typeof brut === "object" ? brut : {}) as Record<string, unknown>;
  const parmi = <T extends string>(liste: readonly T[], v: unknown, d: T): T => (liste.includes(v as T) ? (v as T) : d);
  return {
    daltonisme: parmi(DALTONISMES, o.daltonisme, DEFAUTS.daltonisme),
    taille: parmi(TAILLES, o.taille, DEFAUTS.taille),
    police: parmi(POLICES, o.police, DEFAUTS.police),
    animations: typeof o.animations === "boolean" ? o.animations : null,
    clavier: o.clavier === true,
    contraste: o.contraste === true,
    date: parmi(FORMATS_DATE, o.date, "site"),
    nombre: parmi(FORMATS_NOMBRE, o.nombre, "fr"),
    symbole: o.symbole === "avant" ? "avant" : "apres",
    decimales: parmi(["auto", "0", "2"] as const, o.decimales, "auto"),
    fuseau: fuseauConnu(o.fuseau),
    distance: o.distance === "mi" ? "mi" : "km",
    surface: o.surface === "mi2" ? "mi2" : "km2",
  };
}

// Correction des couleurs (« daltonisation ») : on ajoute aux couleurs la part que la vision concernée ne perçoit pas.
// Matrices de simulation : Machado, Oliveira & Fernandes, IEEE TVCG 15(6), 2009, sévérité 1 (docs/sources/design.md).
const SIMULATION = {
  protan: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
  deutan: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182, 0.04294, 0.968881],
  tritan: [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.3039],
};
const REPORT = { protan: [0, 0, 0, 0.7, 1, 0, 0.7, 0, 1], deutan: [0, 0, 0, 0.7, 1, 0, 0.7, 0, 1], tritan: [1, 0, 0.7, 0, 1, 0.7, 0, 0, 0] };

/** Matrice 4×5 pour feColorMatrix : I + report × (I − simulation). Les gris restent identiques. */
export function matriceCorrection(type: "protan" | "deutan" | "tritan"): number[] {
  const s = SIMULATION[type], r = REPORT[type];
  const sortie: number[] = [];
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      let v = i === j ? 1 : 0;
      for (let k = 0; k < 3; k++) v += r[i * 3 + k] * ((k === j ? 1 : 0) - s[k * 3 + j]);
      sortie.push(Math.round(v * 1e6) / 1e6);
    }
    sortie.push(0, 0);
  }
  sortie.push(0, 0, 0, 1, 0);
  return sortie;
}
