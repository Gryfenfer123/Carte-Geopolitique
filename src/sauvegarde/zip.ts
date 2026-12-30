// Petit fichier .zip sans compression (les images sont déjà compressées) : évite d'ajouter une bibliothèque.
const TABLE_CRC = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n >>> 0;
});

function crc32(d: Uint8Array): number {
  let c = 0xffffffff;
  for (const o of d) c = TABLE_CRC[(c ^ o) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

export function zip(fichiers: { nom: string; contenu: Uint8Array }[]): Blob {
  if (fichiers.length > 65535) throw new Error("Trop de fichiers pour une seule archive.");
  const corps: Uint8Array[] = [];
  const index: Uint8Array[] = [];
  let position = 0;
  for (const f of fichiers) {
    const nom = new TextEncoder().encode(f.nom);
    const crc = crc32(f.contenu);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true);
    local.setUint16(6, 0x0800, true); // noms en UTF-8
    local.setUint16(12, 33, true); // date fixe valide (1980-01-01)
    local.setUint32(14, crc, true);
    local.setUint32(18, f.contenu.length, true);
    local.setUint32(22, f.contenu.length, true);
    local.setUint16(26, nom.length, true);
    corps.push(new Uint8Array(local.buffer), nom, f.contenu);
    const entree = new DataView(new ArrayBuffer(46));
    entree.setUint32(0, 0x02014b50, true);
    entree.setUint16(4, 20, true);
    entree.setUint16(6, 20, true);
    entree.setUint16(8, 0x0800, true);
    entree.setUint16(14, 33, true);
    entree.setUint32(16, crc, true);
    entree.setUint32(20, f.contenu.length, true);
    entree.setUint32(24, f.contenu.length, true);
    entree.setUint16(28, nom.length, true);
    entree.setUint32(42, position, true);
    index.push(new Uint8Array(entree.buffer), nom);
    position += 30 + nom.length + f.contenu.length;
  }
  const fin = new DataView(new ArrayBuffer(22));
  fin.setUint32(0, 0x06054b50, true);
  fin.setUint16(8, fichiers.length, true);
  fin.setUint16(10, fichiers.length, true);
  fin.setUint32(12, index.reduce((n, p) => n + p.length, 0), true);
  fin.setUint32(16, position, true);
  return new Blob([...corps, ...index, new Uint8Array(fin.buffer)] as BlobPart[], { type: "application/zip" });
}
