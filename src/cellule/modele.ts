// Données pures de l'outil « cellule » (sans DOM) : structures, couleurs, présence par type de cellule, liens entre elles.
export type TypeCellule = "animale" | "vegetale";
export type Structure = { cle: string; nom: string; couleur: string; types: readonly TypeCellule[]; liens: readonly string[] };

const TOUTES: readonly TypeCellule[] = ["animale", "vegetale"];
const A: readonly TypeCellule[] = ["animale"];
const V: readonly TypeCellule[] = ["vegetale"];
const s = (cle: string, nom: string, couleur: string, types: readonly TypeCellule[], liens: string): Structure => ({ cle, nom, couleur, types, liens: liens.split(" ") });

export const GROUPES: readonly (readonly [string, readonly Structure[]])[] = [
  ["Limites de la cellule", [
    s("paroi", "Paroi cellulaire", "#6b8f3c", V, "membrane plasmodesmes vacuole"),
    s("membrane", "Membrane plasmique", "#e0663a", TOUTES, "vesicules golgi cytoplasme"),
    s("plasmodesmes", "Plasmodesmes", "#a0522d", V, "paroi cytoplasme"),
    s("cytoplasme", "Cytoplasme", "#f2d680", TOUTES, "cytosol cytosquelette membrane"),
    s("cytosol", "Cytosol", "#c9a93f", TOUTES, "cytoplasme ribosomes"),
  ]],
  ["Le noyau (information génétique)", [
    s("noyau", "Noyau", "#9b7fd1", TOUTES, "enveloppe nucleole chromatine rer"),
    s("enveloppe", "Enveloppe nucléaire", "#5b3f99", TOUTES, "noyau pores rer"),
    s("pores", "Pores nucléaires", "#f2b53a", TOUTES, "enveloppe ribosomes noyau"),
    s("nucleole", "Nucléole", "#4b2a77", TOUTES, "ribosomes noyau pores"),
    s("chromatine", "Chromatine et ADN", "#c064c8", TOUTES, "noyau ribosomes mitochondrie"),
  ]],
  ["Fabrication et transport", [
    s("ribosomes", "Ribosomes", "#3d4357", TOUTES, "rer nucleole cytosol"),
    s("rer", "Réticulum endoplasmique rugueux", "#3f7fcf", TOUTES, "ribosomes golgi enveloppe rel"),
    s("rel", "Réticulum endoplasmique lisse", "#2fb0a6", TOUTES, "rer golgi"),
    s("golgi", "Appareil de Golgi", "#e89a2c", TOUTES, "rer vesicules membrane lysosome"),
    s("vesicules", "Vésicules", "#ee8fb0", TOUTES, "golgi membrane rer"),
  ]],
  ["Énergie, recyclage et réserves", [
    s("mitochondrie", "Mitochondries", "#d9534f", TOUTES, "cytosol chloroplaste membrane"),
    s("chloroplaste", "Chloroplastes", "#2f9b45", V, "mitochondrie vacuole"),
    s("vacuole", "Vacuole centrale", "#8fcbee", V, "tonoplaste paroi"),
    s("tonoplaste", "Tonoplaste", "#1d7bb0", V, "vacuole cytosol"),
    s("lysosome", "Lysosomes", "#a8459a", A, "golgi vesicules membrane"),
    s("peroxysome", "Peroxysomes", "#8a8f2e", TOUTES, "mitochondrie cytosol"),
  ]],
  ["Soutien et division", [
    s("cytosquelette", "Cytosquelette", "#7f8794", TOUTES, "centrosome vesicules noyau"),
    s("centrosome", "Centrosome", "#14808f", A, "cytosquelette noyau"),
  ]],
];

export const STRUCTURES: readonly Structure[] = GROUPES.flatMap(([, liste]) => liste);
export const structure = (cle: string): Structure | undefined => STRUCTURES.find((x) => x.cle === cle);
export const duType = (type: TypeCellule): Structure[] => STRUCTURES.filter((x) => x.types.includes(type));
export const communes = (): Structure[] => STRUCTURES.filter((x) => x.types.length === 2);
export const propres = (type: TypeCellule): Structure[] => STRUCTURES.filter((x) => x.types.length === 1 && x.types[0] === type);

export const ZOOM_MIN = 1;
export const ZOOM_MAX = 4;
export const bornerZoom = (z: number): number => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Math.round(z * 4) / 4));
/** Sur un petit écran, le schéma entier serait illisible : on l'ouvre déjà agrandi (on le déplace du doigt). */
export const zoomInitial = (largeur: number): number => (largeur < 700 ? 2 : 1);
