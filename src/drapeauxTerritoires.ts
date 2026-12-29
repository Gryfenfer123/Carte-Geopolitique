// Affiche les drapeaux d'un territoire à côté de son nom (aperçu, fiche, listes, favoris). Données : drapeauxTerritoiresModel.ts.
import "./drapeauxTerritoires.css";
import { drapeauxDe } from "./drapeauxTerritoiresModel";

/** Les drapeaux du territoire, ou null s'il n'en a pas. La légende est lue au survol et par les lecteurs d'écran. */
export function drapeauxTerritoire(categorie: string, slug: string): HTMLElement | null {
  const liste = drapeauxDe(categorie, slug);
  if (!liste.length) return null;
  const bloc = document.createElement("span");
  bloc.className = "dr-terr";
  for (const [fichier, legende] of liste) {
    const img = document.createElement("img");
    img.src = `${import.meta.env.BASE_URL}drapeaux/territoires/${fichier}.svg`;
    img.alt = img.title = legende;
    bloc.append(img);
  }
  return bloc;
}
