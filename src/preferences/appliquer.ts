// Applique les préférences à l'affichage seulement : aucune donnée ni couleur enregistrée n'est modifiée.
import L from "leaflet";
import { ECHELLES, matriceCorrection, type Preferences } from "./modele";
import { activerClavier } from "./clavier";
import { creerFormats } from "./formats";
import "./preferences.css";

const POLICES: Record<Preferences["police"], { famille: string; charger?: () => Promise<unknown> }> = {
  site: { famille: "" },
  arial: { famille: "Arial, Helvetica, sans-serif" },
  inter: { famille: '"Inter Variable", sans-serif', charger: () => import("@fontsource-variable/inter/index.css") },
  roboto: { famille: '"Roboto Variable", sans-serif', charger: () => import("@fontsource-variable/roboto/index.css") },
  "open-sans": { famille: '"Open Sans Variable", sans-serif', charger: () => import("@fontsource-variable/open-sans/index.css") },
  lato: { famille: '"Lato", sans-serif', charger: () => Promise.all([import("@fontsource/lato/400.css"), import("@fontsource/lato/700.css")]) },
  "source-sans": { famille: '"Source Sans 3 Variable", sans-serif', charger: () => import("@fontsource-variable/source-sans-3/index.css") },
};

const mouvementReduitAppareil = window.matchMedia("(prefers-reduced-motion: reduce)");
export const animationsActives = (p: Preferences) => p.animations ?? !mouvementReduitAppareil.matches;

let sansAnimation = false;
let deplacementsPrets = false;

/** Cartes et défilements animés par le code (la CSS ne peut pas les arrêter). */
function freinerDeplacements(): void {
  if (deplacementsPrets) return;
  deplacementsPrets = true;
  const volOriginal = L.Map.prototype.flyTo;
  L.Map.prototype.flyTo = function (this: L.Map, centre, zoom, options) {
    return sansAnimation ? this.setView(centre, zoom ?? this.getZoom(), { animate: false }) : volOriginal.call(this, centre, zoom, options);
  };
  for (const nom of ["scrollIntoView", "scrollTo", "scrollBy"] as const) {
    const original = Element.prototype[nom] as (...a: unknown[]) => void;
    (Element.prototype as unknown as Record<string, unknown>)[nom] = function (this: Element, ...args: unknown[]) {
      const [o] = args;
      if (sansAnimation && o && typeof o === "object") args[0] = { ...o, behavior: "auto" };
      original.apply(this, args);
    };
  }
}

/** Filtre de couleurs posé sur la page entière (cartes, graphiques, légendes, boutons…). */
function filtreCouleurs(type: Preferences["daltonisme"]): void {
  const racine = document.documentElement;
  if (type === "aucun" || type === "general") {
    document.getElementById("pref-filtres")?.remove();
    return;
  }
  let svg = document.getElementById("pref-filtres");
  if (!svg) {
    const ns = "http://www.w3.org/2000/svg";
    svg = document.createElementNS(ns, "svg") as unknown as HTMLElement;
    svg.id = "pref-filtres";
    svg.setAttribute("aria-hidden", "true");
    const filtre = document.createElementNS(ns, "filter");
    filtre.id = "pref-daltonisme";
    filtre.appendChild(document.createElementNS(ns, "feColorMatrix"));
    svg.appendChild(filtre);
    racine.appendChild(svg);
  }
  svg.querySelector("feColorMatrix")!.setAttribute("values", matriceCorrection(type).join(" "));
}

export function appliquerPreferences(p: Preferences): void {
  const racine = document.documentElement;
  globalThis.atlasFormats = creerFormats(p);
  freinerDeplacements();
  sansAnimation = !animationsActives(p);
  filtreCouleurs(p.daltonisme);
  racine.dataset.daltonisme = p.daltonisme;
  racine.dataset.animations = sansAnimation ? "non" : "oui";
  racine.dataset.contraste = p.contraste ? "fort" : "normal";
  racine.dataset.clavier = p.clavier ? "oui" : "non";
  racine.style.setProperty("--echelle-texte", String(ECHELLES[p.taille]));
  const police = POLICES[p.police];
  void police.charger?.();
  for (const nom of ["--font-ui", "--font-display"]) {
    if (police.famille) racine.style.setProperty(nom, police.famille);
    else racine.style.removeProperty(nom);
  }
  activerClavier(p.clavier);
}
