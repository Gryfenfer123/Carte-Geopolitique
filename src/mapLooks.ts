// ---------------------------------------------------------------------------
// Les fonds de carte proposés à l'export. Uniquement des réglages (aucun dessin) : mer, terres, traits, textes.
// ---------------------------------------------------------------------------

export type Look = {
  id: string;
  label: string;
  sea: string; // mer, lacs et tour de la carte
  land: string; // pays sans couleur propre
  outside: string; // hors de la zone étudiée
  border: string;
  ink: string;
  ink2: string;
  halo: string; // cerne des noms posés sur la carte
  panel: string;
  line: string; // filet des cartouches
  hatch: string;
};

// « Clair » suit le modèle donné par Martin : mer blanche, pays gris, frontières blanches.
export const LOOKS: Look[] = [
  {
    id: "clair", label: "Clair", sea: "#ffffff", land: "#bdbdbd", outside: "#e3e3e3", border: "#ffffff",
    ink: "#111111", ink2: "#555555", halo: "rgba(255,255,255,0.85)", panel: "#ffffff", line: "#d9d9d9", hatch: "#8f8f8f",
  },
  {
    id: "bleu", label: "Mer bleue", sea: "#d3e6f2", land: "#c4c4c0", outside: "#e6e5e1", border: "#ffffff",
    ink: "#111111", ink2: "#4c5864", halo: "rgba(255,255,255,0.85)", panel: "#ffffff", line: "#c3d3de", hatch: "#8f8f8f",
  },
  {
    id: "nuit", label: "Nuit", sea: "#111a26", land: "#45505e", outside: "#28323f", border: "#111a26",
    ink: "#f1f3f5", ink2: "#b8c2cd", halo: "rgba(10,16,24,0.85)", panel: "#17212e", line: "#35445a", hatch: "#8b96a8",
  },
];

// Couleur des pays mis en avant (une organisation, ou un indicateur « membre / non membre »).
export const ACCENTS = [
  { id: "#d7141f", label: "Rouge" },
  { id: "#1f5fa8", label: "Bleu" },
  { id: "#1b7a4b", label: "Vert" },
  { id: "#e07b00", label: "Orange" },
  { id: "#6a3d9a", label: "Violet" },
];

export const FONT = "'Bricolage Grotesque Variable', system-ui, sans-serif";
export const DISPLAY = "'Bodoni Moda Variable', Georgia, serif";
