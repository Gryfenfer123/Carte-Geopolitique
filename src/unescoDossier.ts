// Boutons du dossier de l'UNESCO : afficher sur la carte les biens du patrimoine mondial (par catégorie)
// et les éléments du patrimoine culturel immatériel (par liste). Branché depuis groupHero.ts. Styles : design/unesco.css.
import { changerUnesco, etatUnesco, surChangementUnesco } from "./unescoEtat";
import type { ModeBiens, ModePCI } from "./unescoModel";

const BIENS: [ModeBiens, string][] = [["C", "Biens culturels"], ["N", "Biens naturels"], ["M", "Biens mixtes"], ["tous", "Tous les biens"]];
const PCI: [ModePCI, string][] = [["toutes", "Toutes les listes"], ["RL", "Liste représentative"], ["USL", "Sauvegarde urgente"], ["Art18", "Bonnes pratiques"]];

export const estUnesco = (nom: string): boolean => /^UNESCO\b/.test(nom);

export function barreUnesco(): HTMLElement {
  const bar = document.createElement("section");
  bar.className = "unesco-barre";
  const boutons: { el: HTMLButtonElement; test: () => boolean }[] = [];

  function groupe(titre: string, aide: string, defs: [string, string][], actif: (v: string) => boolean, agir: (v: string) => void) {
    const g = document.createElement("div");
    g.className = "ub-groupe";
    const h = document.createElement("h3");
    h.textContent = titre;
    const p = document.createElement("p");
    p.textContent = aide;
    const ligne = document.createElement("div");
    ligne.className = "ub-boutons";
    for (const [v, nom] of defs) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = nom;
      b.addEventListener("click", () => {
        const deja = actif(v);
        agir(deja ? "" : v); // un second clic sur le bouton actif masque le calque
        if (!deja) document.getElementById("dossier-view")?.classList.remove("open"); // on veut voir la carte
      });
      boutons.push({ el: b, test: () => actif(v) });
      ligne.append(b);
    }
    g.append(h, p, ligne);
    return g;
  }

  bar.append(
    groupe("Patrimoine mondial sur la carte", "Chaque bien est un point ; les sites en plusieurs parties gardent tous leurs points.", BIENS,
      (v) => etatUnesco().biens === v, (v) => changerUnesco({ biens: (v || null) as ModeBiens | null })),
    groupe("Patrimoine immatériel sur la carte", "Une pastille par pays (ces éléments n'ont pas de coordonnées).", PCI,
      (v) => etatUnesco().pci === v, (v) => changerUnesco({ pci: (v || null) as ModePCI | null })),
  );
  const maj = () => boutons.forEach(({ el, test }) => { const on = test(); el.classList.toggle("on", on); el.setAttribute("aria-pressed", String(on)); });
  maj();
  const off = surChangementUnesco(maj);
  new MutationObserver(() => { if (!bar.isConnected) { off(); } }).observe(document.body, { childList: true, subtree: true });
  return bar;
}
