// Langues proposées. Ajouter une langue : une ligne ici + un fichier textes/<code>.json (voir docs/specs/langues.md).
export type Langue = { code: string; nom: string; sens?: "rtl" };

export const LANGUES: Langue[] = [
  { code: "fr", nom: "Français" },
  { code: "en", nom: "English" },
  { code: "es", nom: "Español" },
  { code: "it", nom: "Italiano" },
  { code: "pt", nom: "Português" },
  { code: "de", nom: "Deutsch" },
  { code: "nl", nom: "Nederlands" },
  { code: "ar", nom: "العربية", sens: "rtl" },
  { code: "zh", nom: "中文" },
  { code: "ru", nom: "Русский" },
];

export const connue = (code: unknown): code is string => LANGUES.some((l) => l.code === code);
