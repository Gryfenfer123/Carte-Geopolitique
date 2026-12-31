// Frise des temps géologiques et des cinq grandes extinctions (dates : fiches de vivant.json).
import type { Fiche } from "../outilScientifique";

// Début de chaque période en millions d'années (Commission internationale de stratigraphie, 2024).
const PERIODES: [string, number, string][] = [
  ["ediacarien", 635, "#f4d38a"], ["cambrien", 538.8, "#8fb873"], ["ordovicien", 486.85, "#3fae8c"], ["silurien", 443.1, "#b3dcc8"],
  ["devonien", 419.62, "#d9a95b"], ["carbonifere", 358.86, "#79b0b0"], ["permien", 298.9, "#e8674e"], ["trias", 251.902, "#a57bc0"],
  ["jurassique", 201.4, "#4fb6dd"], ["cretace", 143.1, "#9ccc6a"], ["paleogene", 66, "#f4ad6b"], ["neogene", 23.04, "#f4dd5c"], ["quaternaire", 2.58, "#f5ee9e"],
];
const EXTINCTIONS: [string, number][] = [["ext-ordovicien", 443], ["ext-devonien", 372], ["ext-permien", 252], ["ext-trias", 201.4], ["ext-cretace", 66]];

export function frise(fiches: Record<string, Fiche>, ouvrir: (cle: string, origine?: HTMLElement | null) => void): HTMLElement {
  const bloc = document.createElement("section");
  bloc.className = "sci-comparateur";
  bloc.innerHTML = `<h2>Les temps géologiques</h2><p>Longueurs proportionnelles à la durée, sauf la première case, très raccourcie.</p>`;
  const bouton = (cle: string, classe: string, texte: string): HTMLButtonElement => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = classe;
    b.textContent = texte;
    b.title = fiches[cle]?.titre ?? "";
    b.addEventListener("click", () => ouvrir(cle, b));
    return b;
  };
  const piste = document.createElement("div");
  piste.className = "arbre-piste";
  const avant = bouton("precambrien", "arbre-periode arbre-avant", "4 567 → 635");
  piste.append(avant);
  PERIODES.forEach(([cle, debut, couleur], i) => {
    const b = bouton(cle, "arbre-periode", fiches[cle]?.titre ?? cle);
    b.style.flexGrow = String(debut - (PERIODES[i + 1]?.[1] ?? 0));
    b.style.background = couleur;
    piste.append(b);
  });
  const crises = document.createElement("div");
  crises.className = "arbre-crises";
  for (const [cle, age] of EXTINCTIONS) crises.append(bouton(cle, "btn-small arbre-crise", `✕ ${fiches[cle]?.titre.replace("Extinction de la fin d", "Fin d").replace("Extinction d", "D") ?? cle} (${String(age).replace(".", ",")} Ma)`));
  const titre = document.createElement("h3");
  titre.textContent = "Les cinq grandes extinctions";
  bloc.append(piste, titre, crises);
  return bloc;
}
