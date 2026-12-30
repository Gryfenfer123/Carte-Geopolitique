// Illustrations scientifiques des fiches de chimie, dessinées par le code à partir des données de l'élément (aucune image
// externe, aucun texte saisi par l'utilisateur) : schéma de Bohr (couches électroniques) et maille cristalline schématique.
// Ces dessins sont des SCHÉMAS : la fiche les annonce comme tels, jamais comme des photographies.

const NOMS_COUCHES = ["K", "L", "M", "N", "O", "P", "Q"];

/** Schéma de Bohr : noyau au centre, une orbite par couche, électrons répartis régulièrement. */
export function svgBohr(symbole: string, protons: number, couches: number[]): string {
  const n = Math.max(couches.length, 1);
  const R = 96, r0 = 20;
  const pas = n > 1 ? (R - r0) / (n - 1) : 0;
  let s = `<svg viewBox="-110 -110 220 220" role="img" aria-label="Schéma de Bohr : ${couches.join(", ")} électrons par couche" xmlns="http://www.w3.org/2000/svg">`;
  s += `<circle class="chi-noyau" r="${r0 - 6}"/><text class="chi-noyau-txt" y="4" text-anchor="middle">${symbole}</text>`;
  couches.forEach((nb, i) => {
    const r = n === 1 ? 52 : r0 + 10 + i * ((R - r0 - 10) / Math.max(n - 1, 1));
    void pas;
    s += `<circle class="chi-orbite" r="${r.toFixed(1)}"/>`;
    for (let k = 0; k < nb; k++) {
      const a = (2 * Math.PI * k) / nb - Math.PI / 2 + i * 0.35;
      s += `<circle class="chi-electron" r="${nb > 18 ? 2.6 : 3.4}" cx="${(r * Math.cos(a)).toFixed(1)}" cy="${(r * Math.sin(a)).toFixed(1)}"/>`;
    }
  });
  s += `</svg>`;
  void protons;
  return s;
}
export const legendeBohr = (protons: number, couches: number[]): string =>
  `Schéma de Bohr simplifié : ${protons} électrons répartis en ${couches.map((n, i) => `${n} (${NOMS_COUCHES[i] ?? "?"})`).join(", ")}. Le modèle moderne décrit des orbitales, pas des orbites.`;

type P = [number, number, number];
/** Projection oblique simple d'un point 3D vers le plan du dessin. */
const proj = ([x, y, z]: P): [number, number] => [x * 70 + z * 34 - 52, -y * 70 - z * 26 + 52];
const ARETES: [number, number][] = [[0, 1], [1, 3], [3, 2], [2, 0], [4, 5], [5, 7], [7, 6], [6, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
const SOMMETS: P[] = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];

function atome(p: P, r = 6): string {
  const [x, y] = proj(p);
  return `<circle class="chi-atome" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"/>`;
}
function aretes(): string {
  return ARETES.map(([a, b]) => {
    const [x1, y1] = proj(SOMMETS[a]);
    const [x2, y2] = proj(SOMMETS[b]);
    return `<line class="chi-arete" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
  }).join("");
}

/** Maille schématique pour les réseaux les plus courants ; `null` pour les autres (la fiche le dit au lieu d'inventer un dessin). */
export function svgReseau(code: string | null): string | null {
  const cadre = (corps: string) => `<svg viewBox="-60 -70 150 140" role="img" aria-label="Maille cristalline schématique" xmlns="http://www.w3.org/2000/svg">${corps}</svg>`;
  if (code === "SC" || code === "CUB") return cadre(aretes() + SOMMETS.map((p) => atome(p)).join(""));
  if (code === "BCC") return cadre(aretes() + SOMMETS.map((p) => atome(p, 5)).join("") + atome([0.5, 0.5, 0.5], 8));
  if (code === "FCC" || code === "DIA") {
    const faces: P[] = [[0.5, 0.5, 0], [0.5, 0.5, 1], [0.5, 0, 0.5], [0.5, 1, 0.5], [0, 0.5, 0.5], [1, 0.5, 0.5]];
    return cadre(aretes() + SOMMETS.map((p) => atome(p, 5)).join("") + faces.map((p) => atome(p, 6.5)).join(""));
  }
  if (code === "HEX") {
    // prisme hexagonal : deux hexagones (bas et haut), atomes aux sommets et au centre des bases, trois atomes intermédiaires
    const hex = (y: number): [number, number][] => Array.from({ length: 6 }, (_, k) => { const a = (Math.PI / 3) * k; return [Math.cos(a) * 44, y + Math.sin(a) * 14]; });
    const bas = hex(38), haut = hex(-38);
    const poly = (pts: [number, number][]) => `<polygon class="chi-arete chi-remplit" points="${pts.map((p) => p.join(",")).join(" ")}"/>`;
    let s = poly(bas) + poly(haut);
    for (let k = 0; k < 6; k++) s += `<line class="chi-arete" x1="${bas[k][0]}" y1="${bas[k][1]}" x2="${haut[k][0]}" y2="${haut[k][1]}"/>`;
    [...bas, ...haut].forEach(([x, y]) => (s += `<circle class="chi-atome" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5"/>`));
    s += `<circle class="chi-atome" cx="0" cy="38" r="5"/><circle class="chi-atome" cx="0" cy="-38" r="5"/>`;
    [[-22, 4], [22, 4], [0, -8]].forEach(([x, y]) => (s += `<circle class="chi-atome" cx="${x}" cy="${y}" r="5"/>`));
    return `<svg viewBox="-60 -60 120 120" role="img" aria-label="Maille hexagonale schématique" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
  }
  return null;
}
export const legendeReseau = (nom: string): string => `Maille ${nom} : schéma simplifié (les atomes sont réduits à des points et la taille relative n'est pas à l'échelle).`;
