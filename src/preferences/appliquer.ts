// Applique les préférences à l'affichage seulement : aucune donnée ni couleur enregistrée n'est modifiée.
import L from "leaflet";
import { ECHELLES, matriceCorrection, type Preferences } from "./modele";
import { activerClavier } from "./clavier";
import { creerFormats } from "./formats";
import { POLICES_SITE } from "./polices";
import "./preferences.css";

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
  const police = POLICES_SITE[p.police];
  void police.charger?.();
  // Les textes qui ont leur propre police (page de lecture des dossiers) suivent aussi le choix (preferences.css).
  if (police.famille) racine.dataset.police = p.police;
  else delete racine.dataset.police;
  for (const nom of ["--font-ui", "--font-display"]) {
    if (police.famille) racine.style.setProperty(nom, police.famille);
    else racine.style.removeProperty(nom);
  }
  activerClavier(p.clavier);
}
