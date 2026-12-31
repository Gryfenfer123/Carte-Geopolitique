// Petite carte des grandes zones sismiques : vraies limites de plaques (Bird, 2003), rangées selon leur nature.
import { element } from "./modele";
import type { Contexte } from "../outilScientifique";

type Carte = { terres: string; limites: Record<string, string> };
const LIMITES: readonly (readonly [string, string])[] = [["autre", ""], ["dorsale", "z-dorsales"], ["transformante", "z-transformantes"], ["rift", "z-rifts"], ["alpine", "z-alpine"], ["pacifique", "z-pacifique"]];
let memoire: Promise<Carte> | null = null;
const charger = (): Promise<Carte> =>
  (memoire ??= fetch(`${import.meta.env.BASE_URL}data/sciences/seisme-carte.json`)
    .then((r) => {
      if (!r.ok) throw new Error("Carte des zones sismiques introuvable.");
      return r.json() as Promise<Carte>;
    })
    .catch((e: unknown) => {
      memoire = null; // un nouvel essai reste possible
      throw e;
    }));

const dessin = (c: Carte, choisie: string, nom: (cle: string) => string): string =>
  `<svg viewBox="0 20 1000 430" role="group" aria-label="Carte des limites de plaques"><rect y="20" width="1000" height="430" fill="#dcebf5"/><path d="${c.terres}" fill="#cfc8b6" pointer-events="none"/>${LIMITES.map(([cle, fiche]) => {
    const e = element(fiche);
    if (!e) return `<path d="${c.limites[cle]}" fill="none" stroke="#8a8f98" stroke-width="1.8"/>`;
    return `<g class="sei-lim${fiche === choisie ? " bio-choisi" : ""}" data-fiche="${fiche}"${choisie ? "" : ` role="button" tabindex="0" aria-label="${nom(fiche)}"`}><path class="sei-large" d="${c.limites[cle]}"/><path d="${c.limites[cle]}" stroke="${e.couleur}"/></g>`;
  }).join("")}</svg>`;

/** Remplit `cadre` avec la carte ; `choisie` : une seule zone mise en avant (illustration d'une fiche). */
export function remplirCarte(cadre: HTMLElement, options: { choisie?: string; ouvrir?: Contexte["ouvrir"]; marquer?: () => void; nom?: (cle: string) => string }): void {
  cadre.classList.add("sei-carte-monde");
  cadre.classList.toggle("sei-choix", !!options.choisie);
  cadre.textContent = "Chargement de la carte…";
  charger().then(
    (c) => {
      cadre.innerHTML = dessin(c, options.choisie ?? "", options.nom ?? (() => ""));
      options.marquer?.();
    },
    () => (cadre.textContent = "La carte n'a pas pu être chargée. Vérifiez la connexion puis rouvrez cette partie."),
  );
  const { ouvrir } = options;
  if (!ouvrir) return;
  const activer = (cible: EventTarget | null): boolean => {
    const z = (cible as Element).closest<SVGElement>("[data-fiche]");
    if (z) ouvrir(z.dataset.fiche!, z as unknown as HTMLElement);
    return !!z;
  };
  cadre.addEventListener("click", (e) => void activer(e.target));
  cadre.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && activer(e.target)) e.preventDefault();
  });
}
