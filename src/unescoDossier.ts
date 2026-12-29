// Boutons du dossier de l'UNESCO : afficher sur la carte les biens du patrimoine mondial (par catégorie)
// et les éléments du patrimoine culturel immatériel (par liste). Branché depuis groupHero.ts. Styles : design/unesco.css.
import { changerUnesco, etatUnesco, surChangementUnesco } from "./unescoEtat";
import type { ModeBiens, ModePCI } from "./unescoModel";

const BIENS: [ModeBiens, string][] = [["C", "Biens culturels"], ["N", "Biens naturels"], ["M", "Biens mixtes"], ["tous", "Tous les biens"]];
const PCI: [ModePCI, string][] = [["toutes", "Toutes les listes"], ["RL", "Liste représentative"], ["USL", "Sauvegarde urgente"], ["Art18", "Bonnes pratiques"]];

// Pictogrammes des deux encadrés : un monument à colonnes (biens) ; deux personnes et une note (pratiques vivantes).
const MONUMENT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 3 8h18Z"/><path d="M5 10h2.5v8H5zM10.750 10h2.500v8h-2.500zM16.500 10H19v8h-2.500zM3 19.500h18V22H3z"/></svg>';
const VIVANT = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="7" cy="7" r="3"/><path d="M2 21v-4a5 5 0 0 1 10 0v4Z"/><path d="M15 4.500 21 3v10.500a2.500 2.500 0 1 1-1.600-2.300V7l-2.800.7v7.800a2.500 2.500 0 1 1-1.600-2.300Z"/></svg>';

export const estUnesco = (nom: string): boolean => /^UNESCO\b/.test(nom);

export function barreUnesco(): HTMLElement {
  const bar = document.createElement("section");
  bar.className = "unesco-barre";
  const boutons: { el: HTMLButtonElement; test: () => boolean }[] = [];

  function groupe(sorte: "mondial" | "immateriel", picto: string, titre: string, aide: string, defs: [string, string][], actif: (v: string) => boolean, agir: (v: string) => void) {
    // Encadré : en-tête (pictogramme + titre + « Sur la carte »), phrase d'explication, boutons.
    const g = document.createElement("section");
    g.className = `ub-groupe ub-${sorte}`;
    const entete = document.createElement("header");
    entete.className = "ub-entete";
    const rond = document.createElement("span");
    rond.className = "ub-picto";
    rond.setAttribute("aria-hidden", "true");
    rond.innerHTML = picto;
    const intitule = document.createElement("div");
    const sur = document.createElement("p");
    sur.className = "ub-sur";
    sur.textContent = "Sur la carte";
    const h = document.createElement("h3");
    h.textContent = titre;
    const p = document.createElement("p");
    p.className = "ub-intro";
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
    intitule.append(h, sur);
    entete.append(rond, intitule);
    g.append(entete, p, ligne);
    return g;
  }

  bar.append(
    groupe("mondial", MONUMENT, "Patrimoine mondial", "Chaque bien est un point ; les sites en plusieurs parties gardent tous leurs points.", BIENS,
      (v) => etatUnesco().biens === v, (v) => changerUnesco({ biens: (v || null) as ModeBiens | null })),
    groupe("immateriel", VIVANT, "Patrimoine culturel immatériel", "Une pastille par pays (ces éléments n'ont pas de coordonnées).", PCI,
      (v) => etatUnesco().pci === v, (v) => changerUnesco({ pci: (v || null) as ModePCI | null })),
  );
  const maj = () => boutons.forEach(({ el, test }) => { const on = test(); el.classList.toggle("on", on); el.setAttribute("aria-pressed", String(on)); });
  maj();
  const off = surChangementUnesco(maj);
  new MutationObserver(() => { if (!bar.isConnected) { off(); } }).observe(document.body, { childList: true, subtree: true });
  return bar;
}
