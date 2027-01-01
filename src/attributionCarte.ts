// La seule ligne en bas à droite d'une carte : le minimum que les fournisseurs obligent à afficher
// (Esri : « Powered by Esri » + noms des fournisseurs d'images ; les autres crédits sont dans la page « Sources »,
// voir sourcesIntegrees.ts). Un crédit qui ne vaut que pour une couche s'ajoute quand elle est affichée.
import type L from "leaflet";
import "./attributionCarte.css";

export const CREDIT_IMAGERIE = '<a href="https://www.esri.com" target="_blank" rel="noopener">Esri</a>, Vantor, Earthstar Geographics, GIS User Community';
export const CREDIT_OSM = '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';
export const CREDIT_EUROGEOGRAPHICS = "© EuroGeographics (limites administratives)";

/** Remplace le préfixe « Leaflet » par « Powered by Esri », l'accès aux sources et les pages légales. */
export function attributionMinimale(carte: L.Map): void {
  const controle = carte.attributionControl;
  controle.setPrefix(
    '<a href="https://www.esri.com" target="_blank" rel="noopener">Powered by Esri</a> · ' +
    '<a href="#sources" class="attr-sources">Sources</a> · ' +
    '<a href="#legal-mentions">Mentions légales</a> · ' +
    '<a href="#legal-confidentialite">Confidentialité</a> · ' +
    '<a href="#legal-conditions">Conditions</a> · ' +
    '<a href="#signaler">Signaler</a>'
  );
  controle.getContainer()?.addEventListener("click", (e) => {
    if (!(e.target as HTMLElement).closest(".attr-sources")) return;
    e.preventDefault();
    // Depuis la vue historique, on la referme d'abord : la page Sources est sur la carte, derrière elle.
    if (carte.getContainer().id !== "map") document.getElementById("historical-view-close")?.click();
    document.querySelector<HTMLElement>('[data-rail="sources"]')?.click();
  });
}
