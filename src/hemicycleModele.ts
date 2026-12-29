// Calculs de l'hémicycle (chantier « hemicycles ») : aucune dépendance, aucun DOM.

// « membres » : noms saisis à la main (représentants d'un groupe ou d'une délégation).
export type HemicycleParty = { name: string; color: string; seats: number; membres?: string[] };
export type HemicycleData = {
  title?: string;
  parties: HemicycleParty[];
  totalSeats?: number | null;
  source?: string;
  president?: string;
  // Date à laquelle la composition représentée est valable (texte libre).
  dateRef?: string;
  // Clé d'une liste d'élus (public/data/hemicycles/<clé>.json).
  elus?: string;
};

export type ListeElus = {
  source: string;
  maj: string;
  // Nom officiel du groupe -> élus, par ordre alphabétique.
  groupes: Record<string, string[]>;
  // Libellé utilisé dans la fiche -> nom officiel, quand ils diffèrent.
  alias?: Record<string, string>;
};

const simplifier = (t: string) =>
  t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

// Élus du parti affiché sous ce nom ; liste vide si on ne les connaît pas.
export function elusDuGroupe(liste: ListeElus, nom: string): string[] {
  const voulu = simplifier(nom);
  const alias = Object.entries(liste.alias || {}).find(([a]) => simplifier(a) === voulu)?.[1];
  const officiel = simplifier(alias || nom);
  return Object.entries(liste.groupes).find(([g]) => simplifier(g) === officiel)?.[1] || [];
}

export const HEMICYCLE_PALETTE = [
  "#5b9fe0", "#e35c50", "#3fbf8f", "#f2a63c", "#7d6fd9",
  "#c283e0", "#4fa7e8", "#c94a63", "#249469", "#d4831c",
];

export function defaultHemicyclePartyRow(idx: number): HemicycleParty {
  return { name: "", color: HEMICYCLE_PALETTE[idx % HEMICYCLE_PALETTE.length], seats: 0 };
}

export const RAYON_EXTERIEUR = 100;
const RAYON_INTERIEUR = 40;

export type Siege = { x: number; y: number };

// Place n sièges en arcs concentriques, de gauche à droite (centre en 0,0 ;
// y négatif vers le haut). On prend le plus petit nombre de rangées qui
// suffit, pour que les points soient les plus gros possible et que le dessin
// occupe toujours toute la largeur, qu'il y ait 30 ou 700 sièges.
export function disposerSieges(n: number): { sieges: Siege[]; rayon: number } {
  if (!Number.isFinite(n) || n <= 0) return { sieges: [], rayon: 0 };
  const largeur = RAYON_EXTERIEUR - RAYON_INTERIEUR;
  let rangees: { r: number; capacite: number }[] = [];
  let pas = largeur;
  for (let k = 1; ; k++) {
    pas = k === 1 ? Math.min(largeur, 16) : largeur / (k - 1);
    rangees = [];
    for (let i = 0; i < k; i++) {
      const r = k === 1 ? RAYON_EXTERIEUR : RAYON_INTERIEUR + i * pas;
      rangees.push({ r, capacite: Math.floor((Math.PI * r) / pas) + 1 });
    }
    if (rangees.reduce((a, x) => a + x.capacite, 0) >= n) break;
  }
  // Répartition proportionnelle à la place disponible (plus forts restes).
  const capaciteTotale = rangees.reduce((a, x) => a + x.capacite, 0);
  const parts = rangees.map((x) => (n * x.capacite) / capaciteTotale);
  const nombres = parts.map(Math.floor);
  const reste = n - nombres.reduce((a, b) => a + b, 0);
  parts
    .map((p, i) => ({ i, f: p - Math.floor(p) }))
    .sort((a, b) => b.f - a.f || b.i - a.i)
    .slice(0, reste)
    .forEach(({ i }) => nombres[i]++);

  const places: { angle: number; r: number }[] = [];
  rangees.forEach(({ r }, i) => {
    const m = nombres[i];
    for (let s = 0; s < m; s++) {
      places.push({ r, angle: m === 1 ? Math.PI / 2 : Math.PI - (s * Math.PI) / (m - 1) });
    }
  });
  places.sort((a, b) => b.angle - a.angle || a.r - b.r);
  return {
    sieges: places.map((p) => ({ x: p.r * Math.cos(p.angle), y: -p.r * Math.sin(p.angle) })),
    rayon: Math.min(pas * 0.42, 9),
  };
}

export type Groupe = HemicycleParty & { vacant?: boolean };

// Un nom par ligne ou séparés par « ; ».
export const lireMembres = (texte: string) => texte.split(/[;\n]/).map((n) => n.trim()).filter(Boolean);
const avecMembres = (p: HemicycleParty) => (p.membres?.length ? { membres: p.membres } : {});

// Partis réellement dessinés + « Non attribué » si le total saisi les dépasse.
export function composer(parties: HemicycleParty[], totalSaisi: number | null | undefined): { groupes: Groupe[]; total: number } {
  const groupes: Groupe[] = (parties || [])
    .map((p) => ({ name: (p.name || "").trim() || "Sans nom", color: p.color || "#999999", seats: Math.max(0, p.seats || 0), ...avecMembres(p) }))
    .filter((p) => p.seats > 0);
  const somme = groupes.reduce((a, p) => a + p.seats, 0);
  const total = totalSaisi && totalSaisi > somme ? totalSaisi : somme;
  if (total > somme) groupes.push({ name: "Non attribué", color: "#c9bfa9", seats: total - somme, vacant: true });
  return { groupes, total };
}

// Pourcentage à la française, sans afficher « 0 % » pour un parti qui a un siège.
export function pourcentage(sieges: number, total: number): string {
  if (!total) return "";
  const p = (sieges / total) * 100;
  const texte = p >= 10 ? String(Math.round(p)) : p.toFixed(1).replace(".", ",").replace(",0", "");
  return texte + "\u00a0%";
}

// Luminosité d'une couleur "#rrggbb" (0 = noir, 255 = blanc), pour cerner d'un
// trait les sièges qui se confondraient avec le fond clair ou le fond de nuit.
function luminosite(hex: string): number {
  const m = /^#([0-9a-f]{6})$/i.exec(hex || "");
  if (!m) return 128;
  const v = parseInt(m[1], 16);
  return 0.299 * (v >> 16) + 0.587 * ((v >> 8) & 255) + 0.114 * (v & 255);
}
export const couleurClaire = (hex: string) => luminosite(hex) > 225;
export const couleurSombre = (hex: string) => luminosite(hex) < 55;

// Vérifie une saisie avant enregistrement : rien ne doit disparaître en silence.
export function controlerSaisie(
  parties: HemicycleParty[],
  totalSaisi: number | null
): { erreur: string | null; parties: HemicycleParty[]; somme: number } {
  const remplies = parties
    .map((p) => ({ name: (p.name || "").trim(), color: p.color || "#999999", seats: Math.max(0, p.seats || 0), ...avecMembres(p) }))
    .filter((p) => p.name || p.seats);
  const somme = remplies.reduce((a, p) => a + p.seats, 0);
  let erreur: string | null = null;
  const sansNom = remplies.find((p) => !p.name);
  const sansSiege = remplies.find((p) => !p.seats);
  if (!remplies.length) erreur = "Ajoute au moins un parti avec son nombre de sièges.";
  else if (sansNom) erreur = `Un parti de ${sansNom.seats} siège(s) n'a pas de nom.`;
  else if (sansSiege) erreur = `« ${sansSiege.name} » n'a pas de nombre de sièges (complète-le ou retire la ligne).`;
  else if (remplies.some((p) => (p.membres?.length || 0) > p.seats)) {
    const p = remplies.find((x) => (x.membres?.length || 0) > x.seats)!;
    erreur = `« ${p.name} » compte plus de noms (${p.membres!.length}) que de sièges (${p.seats}).`;
  } else if (totalSaisi != null && totalSaisi < somme)
    erreur = `Le total indiqué (${totalSaisi}) est plus petit que la somme des partis (${somme}).`;
  return { erreur, parties: remplies, somme };
}

// Les anciennes fiches notaient « Président : X » dans le champ « source », faute
// de champ dédié : on le reconnaît à l'affichage, sans toucher à la base.
export function separerPresidence(data: { president?: string; source?: string }): { president: string; source: string } {
  const president = (data.president || "").trim();
  const source = (data.source || "").trim();
  const m = /^Présidente?\s*:\s*([^.;(]+?)\s*$/i.exec(source);
  if (!president && m) return { president: m[1], source: "" };
  return { president, source };
}
