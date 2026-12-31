// Coupe verticale de l'atmosphère (dessin constant, échelle non proportionnelle). La courbe rouge suit la façon
// dont la température change avec l'altitude (sources : public/data/sciences/atmosphere.json).
function couche(cle: string, nom: string, detail: string, y: number, h: number, couleur: string): string {
  return `<g class="bio-zone atmo-couche" data-fiche="${cle}" role="button" tabindex="0" aria-label="${nom}"><rect x="0" y="${y}" width="900" height="${h}" fill="${couleur}"/><text class="bio-etiquette atmo-nom" x="24" y="${y + h / 2}">${nom}</text><text class="atmo-detail" x="24" y="${y + h / 2 + 22}">${detail}</text></g>`;
}
const altitude = (texte: string, y: number): string => `<path class="atmo-pause" d="M0 ${y}H900"/><text class="atmo-altitude" x="888" y="${y - 6}">${texte}</text>`;
const degre = (texte: string, x: number, y: number): string => `<text class="atmo-temp" x="${x}" y="${y}">${texte}</text>`;
const objet = (cle: string, nom: string, dessin: string): string => `<g class="bio-zone" data-fiche="${cle}" role="button" tabindex="0" aria-label="${nom}">${dessin}</g>`;

export const SCENE_ATMOSPHERE = `<svg class="sci-svg" viewBox="0 0 900 840" role="group" aria-label="Coupe de l'atmosphère">
${couche("exosphere", "Exosphère", "600-700 à 10 000 km", 0, 150, "#0b1026")}
${couche("thermosphere", "Thermosphère", "80-85 à 600-700 km", 150, 220, "#1d2a5c")}
${couche("mesosphere", "Mésosphère", "50 à 80-85 km", 370, 150, "#33579c")}
${couche("stratosphere", "Stratosphère", "12 à 50 km", 520, 160, "#6fa8dc")}
${couche("troposphere", "Troposphère", "0 à 12 km", 680, 130, "#bfe4f8")}
<clipPath id="atmo-cadre"><rect width="900" height="840"/></clipPath>
<g aria-hidden="true" clip-path="url(#atmo-cadre)">
<path d="M0 810H900V840H0z" fill="#4c7a3d"/><path d="M560 810l70-55 45 35 40-30 75 50z" fill="#7d8a78"/>
<g class="atmo-nuage" fill="#fff"><ellipse cx="240" cy="725" rx="40" ry="16"/><ellipse cx="272" cy="716" rx="28" ry="18"/></g>
<g class="atmo-avion"><path d="M0 0l34-4 6-12h6l-3 13 17 2v4l-17 2 3 13h-6l-6-12-34-4z" fill="#33415c"/></g>
<g class="atmo-meteore"><path d="M700 385l-60 45" stroke="#ffd27a" stroke-width="3"/><circle cx="640" cy="430" r="4" fill="#fff3c4"/></g>
<path class="atmo-aurore" d="M330 240q30-80 60 0t60 0 60-20 60 10" fill="none" stroke="#56e39f" stroke-width="16" stroke-linecap="round"/>
<g class="atmo-satellite"><rect x="-8" y="-7" width="16" height="14" fill="#e8e8e8"/><path d="M-30 -5h18v10h-18zM12 -5h18v10H12z" fill="#4d8fd6"/></g>
<g fill="#fff"><circle cx="300" cy="40" r="1.5"/><circle cx="520" cy="95" r="1.5"/><circle cx="780" cy="30" r="1.5"/><circle cx="660" cy="120" r="1.5"/></g>
</g>
${altitude("environ 12 km (tropopause)", 680)}
${altitude("environ 50 km (stratopause)", 520)}
${altitude("80 à 85 km (mésopause)", 370)}
${altitude("600 à 700 km (thermopause)", 150)}
${objet("ozone", "Couche d'ozone", `<rect x="190" y="590" width="540" height="34" rx="17" fill="#b7a6e8" opacity="0.75"/><text class="bio-etiquette bio-nom-fleche" x="330" y="613">Couche d'ozone</text>`)}
${objet("karman", "Ligne de Kármán", `<path class="bio-prise" d="M180 345H900"/><path class="atmo-karman" d="M180 345H760"/><text class="bio-etiquette bio-nom-fleche" x="265" y="338">Ligne de Kármán · 100 km</text>`)}
<g aria-hidden="true" class="atmo-courbe">
<path d="M700 810L520 680L610 520L470 370C500 300 700 220 840 160" />
${degre("17 °C", 726, 802)}${degre("-51 °C", 490, 697)}${degre("-15 °C", 645, 517)}${degre("-85 à -90 °C", 408, 390)}${degre("jusqu'à 2 000 °C", 800, 188)}
</g>
</svg>`;
