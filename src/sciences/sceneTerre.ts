// Coupe de la Terre (dessin constant). Profondeurs à peu près à l'échelle (rayon 6 378 km = 540 px), sauf la croûte
// et la lithosphère, épaissies pour rester visibles. Deux découpages superposés : composition / comportement mécanique.
const CX = 330;
const CY = 590;
const DEBUT = 55; // ouverture de la tranche, en degrés
const FIN = 125;
const point = (r: number, angle: number): [number, number] => [CX + r * Math.cos((angle * Math.PI) / 180), CY - r * Math.sin((angle * Math.PI) / 180)];
const xy = (r: number, angle: number): string => point(r, angle).map((v) => v.toFixed(1)).join(" ");
const arc = (r: number): string => `M${xy(r, FIN)}A${r} ${r} 0 0 1 ${xy(r, DEBUT)}`;
const forme = (dehors: number, dedans: number): string =>
  dedans > 0 ? `${arc(dehors)}L${xy(dedans, DEBUT)}A${dedans} ${dedans} 0 0 0 ${xy(dedans, FIN)}Z` : `${arc(dehors)}L${CX} ${CY}Z`;
// Une couche = l'anneau cliquable et son étiquette reliée par un trait, à droite du dessin.
function couche(cle: string, nom: string, detail: string, dehors: number, dedans: number, couleur: string, y: number, angle: number): string {
  const [x, yc] = point((dehors + dedans) / 2, angle);
  return `<g class="bio-zone" data-fiche="${cle}" role="button" tabindex="0" aria-label="${nom}"><path d="${forme(dehors, dedans)}" fill="${couleur}" stroke="#fff" stroke-width="1.5"/></g>
<g class="bio-zone terre-nom" data-fiche="${cle}" aria-hidden="true"><path class="terre-trait" d="M${x.toFixed(0)} ${yc.toFixed(0)}L664 ${y - 6}H678"/><text class="bio-etiquette" x="686" y="${y}">${nom}</text><text class="terre-detail" x="686" y="${y + 20}">${detail}</text></g>`;
}
const limite = (cle: string, nom: string, r: number, angle: number): string => {
  const [x, y] = point(r, angle);
  return `<g class="bio-zone terre-limite" data-fiche="${cle}" role="button" tabindex="0" aria-label="Discontinuité de ${nom}"><path class="bio-prise" d="${arc(r)}" style="stroke-width:16"/><path class="terre-pointilles" d="${arc(r)}"/><text class="bio-etiquette bio-nom-fleche" x="${x.toFixed(0)}" y="${(y - 6).toFixed(0)}">${nom}</text></g>`;
};
const noyaux = (): string =>
  couche("noyau-ext", "Noyau externe", "liquide · 2 900 à 5 100 km", 295, 108, "#f0a020", 450, 68) +
  couche("noyau-int", "Noyau interne", "solide · jusqu'à 6 378 km", 108, 0, "#ffe27a", 540, 75);
const courant = (r: number, classe: string): string => `<path class="${classe}" d="${arc(r)}" aria-hidden="true"/>`;

export const SCENE_TERRE = `<svg class="sci-svg" viewBox="0 0 900 610" role="group" aria-label="Coupe de la Terre">
<rect width="900" height="610" rx="14" fill="#101c38"/>
<g data-mode="chimique">
${couche("croute", "Croûte", "solide · quelques km à 100 km", 540, 520, "#8d6748", 90, 62)}
${couche("manteau-sup", "Manteau supérieur", "jusqu'à environ 670 km", 520, 483, "#d4603a", 170, 60)}
${couche("manteau-inf", "Manteau inférieur", "670 à 2 900 km", 483, 295, "#a83a2c", 260, 62)}
${noyaux()}
</g>
<g data-mode="mecanique" style="display:none">
${couche("lithosphere", "Lithosphère", "rigide · découpée en plaques", 540, 512, "#6f7f8f", 90, 62)}
${couche("asthenosphere", "Asthénosphère", "solide qui se déforme", 512, 466, "#e8823c", 170, 60)}
${couche("manteau-profond", "Manteau profond", "solide, plus résistant", 466, 295, "#a83a2c", 260, 62)}
${noyaux()}
</g>
<g aria-hidden="true" class="terre-courants">${courant(445, "terre-conv")}${courant(350, "terre-conv terre-inverse")}${courant(215, "terre-metal")}${courant(160, "terre-metal terre-inverse")}</g>
<g data-mode="chimique">${limite("moho", "Moho", 520, 112)}</g>
${limite("gutenberg", "Gutenberg", 295, 108)}
${limite("lehmann", "Lehmann", 108, 95)}
</svg>`;
