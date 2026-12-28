// ---------------------------------------------------------------------------
// Les fonds de carte proposés à l'export. Uniquement des réglages (aucun dessin) : mer, terres, traits, textes.
// ---------------------------------------------------------------------------

export type Look = {
  id: string;
  label: string;
  page: string; // autour du planisphère
  sea: string;
  seaInk: string; // noms des mers
  land: string; // pays étudié sans couleur propre (non membre, fond sous les cercles)
  outside: string; // hors de la zone étudiée
  lake: string;
  border: string;
  borderOutside: string;
  coast: [string, string] | null; // liserés le long des côtes (large puis étroit), comme dans un atlas
  grid: string | null; // méridiens et parallèles
  ink: string;
  ink2: string;
  halo: string; // cerne des noms posés sur la carte
  panel: string;
  line: string; // filet des cartouches
  hatch: string;
  grays?: boolean; // impression : indicateurs en niveaux de gris
};

export const LOOKS: Look[] = [
  {
    id: "atlas", label: "Atlas", page: "#f7f4ec", sea: "#c6dde8", seaInk: "#4d7688", land: "#f4efe0", outside: "#dedbd2",
    lake: "#c6dde8", border: "#8c8474", borderOutside: "#b9b4a8", coast: ["#b4d2e0", "#a0c5d6"], grid: "rgba(70,110,130,0.16)",
    ink: "#1d1b17", ink2: "#545047", halo: "rgba(255,252,244,0.85)", panel: "#fffdf7", line: "#c9c2b0", hatch: "#a29c8d",
  },
  {
    id: "presse", label: "Presse", page: "#ffffff", sea: "#ffffff", seaInk: "#8a9096", land: "#dcdcd8", outside: "#efefec",
    lake: "#ffffff", border: "#ffffff", borderOutside: "#ffffff", coast: null, grid: null,
    ink: "#111111", ink2: "#565656", halo: "rgba(255,255,255,0.8)", panel: "#ffffff", line: "#d4d4d0", hatch: "#a8a8a4",
  },
  {
    id: "doux", label: "Bleu doux", page: "#eaf1f5", sea: "#eaf1f5", seaInk: "#6d8797", land: "#fbf9f4", outside: "#e3e1db",
    lake: "#eaf1f5", border: "#9a9a96", borderOutside: "#c6c5bf", coast: ["#d8e6ee", "#c5dae6"], grid: null,
    ink: "#17202a", ink2: "#4c5864", halo: "rgba(255,255,255,0.85)", panel: "#ffffff", line: "#cfd8df", hatch: "#a3a8ab",
  },
  {
    id: "nuit", label: "Nuit", page: "#0e1621", sea: "#132133", seaInk: "#6f90ad", land: "#3a4656", outside: "#222d3b",
    lake: "#132133", border: "#0e1621", borderOutside: "#18222f", coast: ["#182a40", "#1e334d"], grid: "rgba(140,180,220,0.10)",
    ink: "#f1f3f5", ink2: "#b8c2cd", halo: "rgba(10,16,24,0.85)", panel: "#17212e", line: "#35445a", hatch: "#77839a",
  },
  {
    id: "ancien", label: "Ancien", page: "#efe4cb", sea: "#e3d8bc", seaInk: "#7d6a48", land: "#f6edd5", outside: "#e8dcbd",
    lake: "#e3d8bc", border: "#8a7551", borderOutside: "#b3a27d", coast: ["#d8caa6", "#c9b78d"], grid: "rgba(110,88,50,0.18)",
    ink: "#2f2616", ink2: "#5f5035", halo: "rgba(250,244,226,0.85)", panel: "#faf3df", line: "#bda978", hatch: "#a8946a",
  },
  {
    id: "impression", label: "Noir et blanc", page: "#ffffff", sea: "#ffffff", seaInk: "#555555", land: "#ffffff", outside: "#ececec",
    lake: "#ffffff", border: "#333333", borderOutside: "#9a9a9a", coast: ["#e6e6e6", "#cfcfcf"], grid: null,
    ink: "#000000", ink2: "#333333", halo: "rgba(255,255,255,0.9)", panel: "#ffffff", line: "#777777", hatch: "#777777", grays: true,
  },
];

export const FONT = "'Bricolage Grotesque Variable', system-ui, sans-serif";
export const DISPLAY = "'Bodoni Moda Variable', Georgia, serif";
