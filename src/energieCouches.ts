// Couches « énergie » sur la carte Leaflet : tracés des gazoducs et oléoducs, choisis dans le panneau « Ressources et énergie ».
// Données chargées à la première activation (public/data/raw/energie/). Aperçu au clic (apercu.ts), pas de fiche pour l'instant.
import L from "leaflet";
import { montrerApercu } from "./apercu";
import type { CarteFiches } from "./ficheElement";
import { COUCHES_ENERGIE, FAMILLE_TRANSPORT, capaciteTexte, nomPipeline, styleStatut } from "./energieModel";
import type { CoucheEnergie, CoucheEnergieId, Pipeline } from "./energieModel";

export type OptionsEnergie = { survol: (event: MouseEvent, texte: string) => void; finSurvol: () => void; carte: CarteFiches };

const choisies = new Set<CoucheEnergieId>();
const donnees = new Map<CoucheEnergieId, Pipeline[]>();
const groupes = new Map<CoucheEnergieId, L.LayerGroup>();
let actif = true;
const compte: Partial<Record<CoucheEnergieId, number>> = {};

export function brancherEnergie(map: L.Map, o: OptionsEnergie): { remplirPanneau: (panneau: HTMLElement, redessiner: () => void) => void; toutMasquer: () => void; toutAfficher: () => void; montrer: (visible: boolean) => void } {
  const pane = map.createPane("energie");
  pane.style.zIndex = "620";
  const rendu = L.canvas({ pane: "energie", tolerance: 6 });

  function apercu(p: Pipeline): void {
    const lignes: [string, string][] = [["Statut", p.st], ["Pays", p.pays.join(", ") || "non précisé"]];
    if (p.de || p.vers) lignes.push(["Trajet", `${p.de || "?"} → ${p.vers || "?"}`]);
    if (p.km != null) lignes.push(["Longueur", `${p.km.toLocaleString("fr-FR")} km`]);
    const cap = capaciteTexte(p);
    if (cap) lignes.push(["Capacité", cap]);
    if (p.diam) lignes.push(["Diamètre", p.diam]);
    if (p.an) lignes.push(["Mise en service", p.an]);
    if (p.ex && !p.ex.startsWith("unknown")) lignes.push(["Exploitant", p.ex.length > 90 ? p.ex.slice(0, 88) + "…" : p.ex]);
    if (p.wiki) lignes.push(["Détail (GEM)", p.wiki]);
    montrerApercu({
      categorie: "pipeline",
      slug: p.k,
      nom: nomPipeline(p),
      type: p.fuel === "gaz" ? "Gazoduc" : p.fuel === "ngl" ? "Pipeline de liquides de gaz (NGL)" : "Oléoduc",
      lignes,
      sansFiche: true,
      note: "Source : Global Energy Monitor (Global Gas / Oil Infrastructure Tracker, CC BY 4.0). Tracé allégé par nos soins ; la précision du tracé d'origine varie selon les tronçons.",
      carte: o.carte,
    });
  }

  function dessiner(c: CoucheEnergie, l: Pipeline[]): L.LayerGroup {
    const g = L.layerGroup();
    for (const p of l) {
      const st = styleStatut(p.st);
      const couleur = p.fuel === "ngl" ? "#b07a3b" : c.couleur;
      const ligne = L.polyline(p.l.map((x) => x.map(([lon, lat]) => [lat, lon] as L.LatLngTuple)), { renderer: rendu, color: couleur, weight: st.weight, opacity: st.opacity, dashArray: st.dashArray, lineCap: "round" });
      ligne.on("mouseover", (e) => o.survol((e as L.LeafletMouseEvent).originalEvent, `${nomPipeline(p)} · ${p.st}`));
      ligne.on("mouseout", () => o.finSurvol());
      ligne.on("click", (e) => {
        L.DomEvent.stopPropagation(e);
        apercu(p);
      });
      g.addLayer(ligne);
    }
    return g;
  }

  async function appliquer(redessiner: () => void): Promise<void> {
    for (const c of COUCHES_ENERGIE) {
      const veut = actif && choisies.has(c.id);
      const g = groupes.get(c.id);
      if (veut && !g) {
        try {
          let l = donnees.get(c.id);
          if (!l) {
            l = (await (await fetch(import.meta.env.BASE_URL + "data/raw/energie/" + c.fichier)).json()) as Pipeline[];
            donnees.set(c.id, l);
            compte[c.id] = l.length;
          }
          if (choisies.has(c.id) && !groupes.has(c.id)) {
            const ng = dessiner(c, l);
            groupes.set(c.id, ng);
            ng.addTo(map);
          }
        } catch {
          choisies.delete(c.id);
        }
      } else if (!veut && g) {
        g.remove();
        groupes.delete(c.id);
      }
    }
    redessiner();
  }

  return {
    montrer: (visible) => {
      actif = visible;
      void appliquer(() => {});
    },
    toutAfficher: () => {
      COUCHES_ENERGIE.forEach((c) => choisies.add(c.id));
      void appliquer(() => {});
    },
    toutMasquer: () => {
      choisies.clear();
      void appliquer(() => {});
    },
    remplirPanneau: (panneau, redessiner) => {
      const t = document.createElement("h4");
      t.textContent = FAMILLE_TRANSPORT;
      const ul = document.createElement("ul");
      for (const c of COUCHES_ENERGIE) {
        const li = document.createElement("li");
        const lab = document.createElement("label");
        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.checked = choisies.has(c.id);
        cb.addEventListener("change", () => {
          if (cb.checked) choisies.add(c.id);
          else choisies.delete(c.id);
          void appliquer(redessiner);
        });
        const trait = document.createElement("span");
        trait.className = "res-trait";
        trait.style.borderTopColor = c.couleur;
        const nom = document.createElement("span");
        nom.className = "res-nom";
        nom.textContent = c.nom;
        const nb = document.createElement("span");
        nb.className = "res-nb";
        nb.textContent = compte[c.id] ? String(compte[c.id]) : c.note;
        lab.append(cb, trait, nom, nb);
        li.append(lab);
        ul.append(li);
      }
      panneau.append(t, ul);
    },
  };
}
