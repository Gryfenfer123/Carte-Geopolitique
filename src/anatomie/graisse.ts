// Atlas d'anatomie : variable « graisse ». Gonfle ou amincit la peau selon les zones de stockage (logique pure).
// Illustration des zones principales (homme : ventre ; femme : hanches, cuisses, poitrine), PAS une simulation
// médicale ni une mesure : les pourcentages ci-dessous sont des choix de dessin. Sources : docs/sources/anatomie.md.

export type Sexe = "h" | "f";

/** [hauteur (0 = pieds, 1 = sommet de la tête), épaisseur ajoutée en part du rayon pour un niveau de 1] */
type Profil = [number, number][];
const TRONC: Record<Sexe, Profil> = {
  h: [[0, 0], [0.06, 0.04], [0.25, 0.07], [0.44, 0.14], [0.52, 0.2], [0.6, 0.45], [0.67, 0.22], [0.74, 0.14], [0.82, 0.08], [0.88, 0.07], [1, 0]],
  f: [[0, 0], [0.06, 0.05], [0.25, 0.1], [0.42, 0.3], [0.5, 0.36], [0.59, 0.18], [0.66, 0.12], [0.71, 0.24], [0.77, 0.1], [0.88, 0.05], [1, 0]],
};
const BRAS: Record<Sexe, number> = { h: 0.1, f: 0.16 };

function lireProfil(p: Profil, h: number): number {
  for (let i = 1; i < p.length; i++) {
    if (h <= p[i][0]) return p[i - 1][1] + ((p[i][1] - p[i - 1][1]) * (h - p[i - 1][0])) / (p[i][0] - p[i - 1][0] || 1);
  }
  return 0;
}

const EPAISSEUR = 90; // mm ajoutés pour un poids de 1 au niveau 1 (choix de dessin)

/**
 * Prépare la peau une fois (direction « vers l'extérieur » et poids de chaque sommet), puis rend une fonction qui
 * calcule les positions pour un niveau donné (0 = silhouette de référence).
 */
export function preparer(origine: Float32Array, indices: ArrayLike<number>, sexe: Sexe): (niveau: number) => Float32Array {
  const n = origine.length / 3;
  const normales = new Float32Array(n * 3);
  for (let t = 0; t < indices.length; t += 3) {
    const [a, b, c] = [indices[t] * 3, indices[t + 1] * 3, indices[t + 2] * 3];
    const [ux, uy, uz] = [0, 1, 2].map((k) => origine[b + k] - origine[a + k]);
    const [vx, vy, vz] = [0, 1, 2].map((k) => origine[c + k] - origine[a + k]);
    const face = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    for (const s of [a, b, c]) for (let k = 0; k < 3; k++) normales[s + k] += face[k];
  }
  let bas = Infinity, haut = -Infinity;
  for (let i = 1; i < origine.length; i += 3) {
    bas = Math.min(bas, origine[i]);
    haut = Math.max(haut, origine[i]);
  }
  const poids = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const s = i * 3;
    const l = Math.hypot(normales[s], normales[s + 1], normales[s + 2]) || 1;
    for (let k = 0; k < 3; k++) normales[s + k] /= l;
    const h = (origine[s + 1] - bas) / (haut - bas);
    const bras = Math.abs(origine[s]) > 185 && h > 0.36 && h < 0.8;
    poids[i] = bras ? BRAS[sexe] * Math.min(1, (h - 0.36) / 0.2) : lireProfil(TRONC[sexe], h);
    // Les organes génitaux externes ne grossissent pas avec la graisse.
    if (sexe === "h" && h > 0.4 && h < 0.52) poids[i] *= Math.min(1, Math.max(0, (Math.abs(origine[s]) - 45) / 60));
  }
  return (niveau) => {
    const p = new Float32Array(origine);
    for (let i = 0; i < p.length; i++) p[i] += normales[i] * niveau * poids[(i / 3) | 0] * EPAISSEUR;
    return p;
  };
}
