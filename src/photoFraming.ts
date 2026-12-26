// Cadrage des photos de fiches personnages (logique pure, sans DOM).
//
// La zone photo d'une carte fait 300×160 (paysage). Une adresse d'image peut
// finir par un « cadrage » que le serveur ignore et que l'on lit ici :
//   …/photo.jpg#cadre=50,8       -> l'image remplit la zone, visée à 50 % / 8 %
//   …/photo.jpg#cadre=contain    -> l'image entière, sans coupe (pièces, scènes)
// Sans cadrage : comportement habituel (remplit la zone, visée à 50 % / 18 %).

export interface PhotoFraming {
  /** Adresse de l'image, sans la partie cadrage. */
  src: string;
  /** Style en ligne à poser sur l'image ("" = style par défaut). */
  style: string;
}

const RE = /#cadre=(contain|(\d{1,3}),(\d{1,3}))$/;

export function parsePhotoFraming(url: string): PhotoFraming {
  const m = RE.exec(url);
  if (!m) return { src: url, style: "" };
  const src = url.slice(0, m.index);
  if (m[1] === "contain") return { src, style: "object-fit:contain;object-position:50% 50%" };
  const x = Math.min(100, Number(m[2]));
  const y = Math.min(100, Number(m[3]));
  return { src, style: "object-position:" + x + "% " + y + "%" };
}

/** Cadrage conseillé d'après les dimensions de l'image et son nom de fichier. */
export function suggestFraming(width: number, height: number, fileName: string): string {
  const r = width / height;
  const objet = /coin|dinar|dirham|tanka|penny|denar|denier|sigill|seal|medal|monnaie|follaro|stavraton|solidus|obverse|reverse|sceau|stater|drachm|coin/i.test(fileName);
  if (objet || r >= 1.3) return "#cadre=contain";
  const y = r < 0.5 ? 0 : r < 0.65 ? 8 : r < 0.85 ? 15 : 20;
  return "#cadre=50," + y;
}

/** Balise <img> d'une photo avec son cadrage (même rendu pour la carte et l'aperçu de la fiche). */
export function photoImgHtml(url: string, esc: (s: string) => string): string {
  const f = parsePhotoFraming(url);
  return '<img src="' + esc(f.src) + '" alt=""' + (f.style ? ' style="' + f.style + '"' : "") + ">";
}
