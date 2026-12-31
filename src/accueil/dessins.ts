// Dessins des timbres de l'accueil, en papier découpé. Faits à la main pour le site (aucune image extérieure).
// Couleurs : uniquement les variables de design/tokens.css, pour suivre le Jour et la Nuit.
const T = "var(--d-trait)", P = "var(--d-sil-land)", ROUGE = "var(--d-tampon)", BLEU = "var(--d-bleu)";
const cadre = (l: number, h: number, contenu: string) =>
  `<svg viewBox="0 0 ${l} ${h}" aria-hidden="true" preserveAspectRatio="xMidYMid meet">${contenu}</svg>`;

type Objet = "globe" | "penche" | [largeur: number, hauteur: number];
const RELIURES: [fond: string, trait: string][] = [
  [BLEU, P], ["var(--d-coral)", T], [P, T], ["var(--d-sage)", T], ["var(--d-butter)", T], [T, P], ["var(--d-pink)", T], ["var(--d-sky)", T],
];

/** Une bibliothèque : une étagère par liste d'objets. */
function bibliotheque(largeur: number, etageres: Objet[][]): string {
  const HAUTEUR = 176;
  let s = "", n = 0;
  etageres.forEach((objets, rang) => {
    const y = HAUTEUR * (rang + 1) - 14;
    let x = 14;
    for (const o of objets) {
      if (o === "globe") {
        s += `<g fill="none" stroke="${T}" stroke-width="3"><circle cx="${x + 44}" cy="${y - 70}" r="33" fill="var(--d-sky)"/><path d="M${x + 20} ${y - 92}a33 33 0 0 1 30-10l8 14-14 12 4 16-18 6z" fill="var(--d-sage)" stroke-width="2"/><path d="M${x + 16} ${y - 107}A46 46 0 1 0 ${x + 88} ${y - 54}M${x + 44} ${y - 24}V${y - 6}M${x + 20} ${y - 4}h48" stroke-width="6" stroke-linecap="round"/></g>`;
        x += 104;
        continue;
      }
      const [fond, trait] = RELIURES[n++ % RELIURES.length];
      if (o === "penche") {
        s += `<g transform="rotate(14 ${x + 4} ${y})"><rect x="${x + 4}" y="${y - 122}" width="26" height="122" fill="${fond}"/><path d="M${x + 4} ${y - 102}h26M${x + 4} ${y - 22}h26" stroke="${trait}" stroke-width="3"/></g>`;
        x += 62;
        continue;
      }
      const [l, h] = o;
      s += `<rect x="${x}" y="${y - h}" width="${l}" height="${h}" fill="${fond}"/><path d="M${x} ${y - h + 16}h${l}M${x} ${y - h + 24}h${l}M${x} ${y - 20}h${l}" stroke="${trait}" stroke-width="3"/><rect x="${x + l * 0.28}" y="${y - h * 0.62}" width="${l * 0.44}" height="${h * 0.24}" fill="${trait}"/>`;
      x += l + 3;
    }
    s += `<rect y="${y}" width="${largeur}" height="11" fill="${P}"/>`;
  });
  return cadre(largeur, HAUTEUR * etageres.length, s);
}

export const DESSIN_ENCYCLOPEDIE = bibliotheque(560, [
  [[34, 138], [42, 150], [28, 124], "penche", "globe", [36, 146], [30, 128], [42, 150], [34, 136], [28, 122], [40, 148]],
  [[30, 130], "globe", [40, 150], [34, 140], [26, 120], [38, 146], "penche", [34, 142], [42, 150], [30, 128], [36, 138]],
]);

export const DESSIN_FORUM = cadre(300, 220,
  `<path d="M40 18h150a18 18 0 0 1 18 18v66a18 18 0 0 1-18 18H96l-34 30 4-30H40a18 18 0 0 1-18-18V36a18 18 0 0 1 18-18z" fill="${P}"/>` +
  `<path d="M124 86h138a18 18 0 0 1 18 18v58a18 18 0 0 1-18 18h-22l4 28-34-28h-86a18 18 0 0 1-18-18v-58a18 18 0 0 1 18-18z" fill="${BLEU}"/>` +
  `<g stroke-width="7" stroke-linecap="round"><path d="M48 46h132M48 68h52" stroke="${T}"/><path d="M134 118h118M134 142h78" stroke="${P}"/></g>`);

export const DESSIN_COMPTE = cadre(300, 220,
  `<rect x="26" y="24" width="248" height="172" rx="10" fill="${P}"/><rect x="44" y="44" width="92" height="116" fill="var(--d-pink)"/>` +
  `<circle cx="90" cy="86" r="21" fill="${T}"/><path d="M52 160c0-30 17-46 38-46s38 16 38 46z" fill="${T}"/>` +
  `<path d="M156 58h98M156 82h72M156 106h84" stroke="${T}" stroke-width="7" stroke-linecap="round"/><path d="M44 178h212" stroke="var(--d-lilac)" stroke-width="9" stroke-dasharray="14 7"/>` +
  `<g fill="none" stroke="${ROUGE}" stroke-width="4" transform="rotate(-14 226 146)"><circle cx="226" cy="146" r="30"/><circle cx="226" cy="146" r="21"/><path d="M198 146h56"/></g>`);
