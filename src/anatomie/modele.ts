// Atlas d'anatomie : forme des données et décodage des fichiers 3D (logique pure, sans écran).
// Les fichiers sont produits par scripts/anatomie/construire-modele.mjs.

export type Structure = {
  /** Identifiant stable. */
  c: string;
  /** Nom français, nom latin, synonymes. */
  n: string;
  l: string;
  y?: string[];
  /** Systèmes (couches) et régions. */
  s: string[];
  r: string[];
  /** Côtés présents : « d », « g » ou « dg ». */
  k?: string;
  /** Clé de la fiche quand elle diffère de « c ». */
  f?: string;
};

/** [pièce, nombre de sommets, nombre d'indices, octets par indice, minX, minY, minZ] */
export type EnTetePiece = [string, number, number, 2 | 4, number, number, number];
export type Catalogue = {
  echelle: number;
  fichiers: Record<string, { octets: number; pieces: EnTetePiece[] }>;
  structures: Structure[];
};

export type Geometrie = { cle: string; positions: Float32Array; indices: Uint32Array };

export function decoder(tampon: ArrayBuffer, pieces: EnTetePiece[], echelle: number): Geometrie[] {
  let position = 0;
  const avancer = (octets: number): number => {
    const debut = position;
    position += octets + ((4 - (octets % 4)) % 4);
    return debut;
  };
  return pieces.map(([cle, n, ni, taille, ...min]) => {
    const colonnes = new Uint16Array(tampon, avancer(n * 6), n * 3);
    const positions = new Float32Array(n * 3);
    for (let k = 0; k < 3; k++) {
      let v = 0;
      for (let i = 0; i < n; i++) {
        v = (v + colonnes[k * n + i]) & 0xffff;
        positions[i * 3 + k] = min[k] + v / echelle;
      }
    }
    const debut = avancer(ni * taille);
    const bruts = taille === 2 ? new Uint16Array(tampon, debut, ni) : new Uint32Array(tampon, debut, ni);
    const indices = new Uint32Array(ni);
    let v = 0;
    for (let i = 0; i < ni; i++) {
      v += (bruts[i] >>> 1) ^ -(bruts[i] & 1);
      indices[i] = v;
    }
    return { cle, positions, indices };
  });
}

/** Clé de structure et côté d'une pièce (« femur-g » → femur, g). */
export function lirePiece(cle: string): { structure: string; cote: "d" | "g" | "" } {
  const m = /^(.*)-([dg])$/.exec(cle);
  return m ? { structure: m[1], cote: m[2] as "d" | "g" } : { structure: cle, cote: "" };
}
