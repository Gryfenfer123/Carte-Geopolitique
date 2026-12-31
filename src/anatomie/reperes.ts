// Atlas d'anatomie : couches, régions, vues et couleurs (constantes, sans écran).

export type Couche = { cle: string; nom: string; couleur: number; note?: string };

export const COUCHES: Couche[] = [
  { cle: "peau", nom: "Peau (silhouette)", couleur: 0xd9a88a },
  { cle: "muscle", nom: "Muscles superficiels", couleur: 0xb4483f },
  { cle: "muscle-profond", nom: "Muscles profonds", couleur: 0x8e3a3a, note: "Muscles de la face, droit de l'abdomen et muscles profonds de l'abdomen absents du modèle." },
  { cle: "os", nom: "Squelette", couleur: 0xe6ddc3 },
  { cle: "articulation", nom: "Cartilages et ligaments", couleur: 0x9fc3c9, note: "Partiel : la plupart des ligaments ne sont pas modélisés." },
  { cle: "nerf", nom: "Système nerveux", couleur: 0xe6c24a, note: "Encéphale et moelle ; presque tous les nerfs du corps manquent dans le modèle." },
  { cle: "coeur", nom: "Cœur", couleur: 0xa83248 },
  { cle: "artere", nom: "Artères", couleur: 0xd0342c },
  { cle: "veine", nom: "Veines", couleur: 0x3567b5 },
  { cle: "respiratoire", nom: "Respiratoire", couleur: 0x6fb7c4 },
  { cle: "digestif", nom: "Digestif", couleur: 0xc98a4b },
  { cle: "urinaire", nom: "Urinaire", couleur: 0x8a6bb5 },
  { cle: "endocrinien", nom: "Endocrinien", couleur: 0xc25c9a, note: "Partiel : thyroïde et parathyroïdes absentes du modèle." },
  { cle: "lymphatique", nom: "Lymphatique et immunitaire", couleur: 0x5f9e62, note: "Très incomplet : ni ganglions ni vaisseaux lymphatiques dans le modèle." },
  { cle: "sens", nom: "Organes des sens", couleur: 0x4f8f9b, note: "Partiel : oreille moyenne et interne absentes du modèle." },
  { cle: "reproducteur", nom: "Reproducteur masculin", couleur: 0xa9785f, note: "Le modèle est un homme adulte : aucun organe féminin." },
  { cle: "graisse", nom: "Tissu graisseux", couleur: 0xf2d675, note: "Seulement la graisse du ventre et le grand omentum." },
];

/** Notes propres au modèle féminin (elles remplacent celles du modèle masculin). */
export const NOTES_FEMME: Record<string, string> = {
  "muscle-profond": "Chez la femme, seuls les muscles de l'œil sont modélisés.",
  os: "Partiel : vertèbres, sternum, bassin et genoux.",
  articulation: "Disques et genoux seulement.",
  nerf: "Cerveau, moelle et nerfs de l'œil.",
  artere: "Vaisseaux de quelques organes, en une seule pièce.",
  lymphatique: "Rate, thymus, amygdales et un ganglion d'exemple.",
  reproducteur: "Femme adulte, hors grossesse.",
};

/** Étapes de l'exploration progressive : de la surface vers la profondeur. */
export const ETAPES: { nom: string; couches: string[] }[] = [
  { nom: "1. Silhouette", couches: ["peau"] },
  { nom: "2. Muscles", couches: ["os", "muscle", "muscle-profond"] },
  { nom: "3. Squelette", couches: ["os", "articulation"] },
  { nom: "4. Nerfs et vaisseaux", couches: ["os", "nerf", "coeur", "artere", "veine"] },
  { nom: "5. Organes", couches: ["coeur", "respiratoire", "digestif", "urinaire", "endocrinien", "lymphatique", "reproducteur"] },
];

/** Le sang pauvre en oxygène est dessiné en bleu : les artères pulmonaires le sont donc, et les veines pulmonaires en rouge. */
export const COULEURS_PROPRES: Record<string, number> = {
  "tronc-pulmonaire": 0x3567b5,
  "arteres-segmentaires-poumon": 0x3567b5,
  "veines-pulmonaires": 0xd0342c,
};

export type Boite = { min: [number, number, number]; max: [number, number, number] };
export type Region = { cle: string; nom: string; boite: Boite; filtre: string; cote?: "d" | "g"; vue?: Vue };
export type Vue = "face" | "dos" | "droit" | "gauche" | "trois-quarts";

export const VUES: { cle: Vue; nom: string; direction: [number, number, number] }[] = [
  { cle: "face", nom: "Face", direction: [0, 0, 1] },
  { cle: "dos", nom: "Dos", direction: [0, 0, -1] },
  { cle: "droit", nom: "Profil droit", direction: [-1, 0, 0] },
  { cle: "gauche", nom: "Profil gauche", direction: [1, 0, 0] },
  { cle: "trois-quarts", nom: "Trois quarts", direction: [-0.7, 0.15, 0.7] },
];

// Coordonnées en millimètres dans le repère du modèle (x : négatif = côté droit de la personne ; y : hauteur).
export const CORPS: Boite = { min: [-340, -80, -150], max: [340, 1645, 200] };
export const REGIONS: Region[] = [
  { cle: "tete", nom: "Tête", filtre: "tete", boite: { min: [-90, 1430, -120], max: [90, 1645, 110] } },
  { cle: "cou", nom: "Cou", filtre: "cou", boite: { min: [-90, 1340, -90], max: [90, 1500, 70] } },
  { cle: "thorax", nom: "Thorax", filtre: "thorax", boite: { min: [-180, 1090, -130], max: [180, 1400, 120] } },
  { cle: "abdomen", nom: "Abdomen", filtre: "abdomen", boite: { min: [-160, 930, -120], max: [160, 1210, 120] } },
  { cle: "bassin", nom: "Bassin", filtre: "bassin", boite: { min: [-170, 760, -120], max: [170, 1020, 110] } },
  { cle: "dos", nom: "Dos", filtre: "dos", vue: "dos", boite: { min: [-200, 940, -140], max: [200, 1450, 60] } },
  { cle: "bras-d", nom: "Membre supérieur droit", filtre: "bras", cote: "d", boite: { min: [-335, 650, -100], max: [-120, 1400, 90] } },
  { cle: "bras-g", nom: "Membre supérieur gauche", filtre: "bras", cote: "g", boite: { min: [120, 650, -100], max: [335, 1400, 90] } },
  { cle: "jambe-d", nom: "Membre inférieur droit", filtre: "jambe", cote: "d", boite: { min: [-200, -80, -120], max: [0, 900, 150] } },
  { cle: "jambe-g", nom: "Membre inférieur gauche", filtre: "jambe", cote: "g", boite: { min: [0, -80, -120], max: [200, 900, 150] } },
];

export const nomCouche = (cle: string): string => COUCHES.find((c) => c.cle === cle)?.nom ?? cle;
export const nomRegion = (cle: string): string =>
  cle === "bras" ? "Membre supérieur" : cle === "jambe" ? "Membre inférieur" : (REGIONS.find((r) => r.filtre === cle)?.nom ?? cle);
