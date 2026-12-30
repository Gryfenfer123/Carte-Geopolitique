// Couches « énergie » sur la carte Leaflet : tracés des gazoducs/oléoducs et sites (terminaux, centrales, aciéries), choisis
// dans le panneau « Ressources et énergie ». Données chargées à la première activation (public/data/raw/energie/).
// Aperçu au clic (apercu.ts), pas de fiche pour l'instant.
import L from "leaflet";
import { montrerApercu } from "./apercu";
import type { CarteFiches } from "./ficheElement";
import { ANNEES_PASSAGES, CHOIX_NIVEAU, COUCHES_ENERGIE, FAMILLES_ENERGIE, capaciteTexte, epaisseurNiveau, niveauPipeline, niveauSite, nomAnnee, nomPipeline, rayonNiveau, rayonPassage, styleStatut } from "./energieModel";
import type { ChoixNiveau, CoucheEnergie, CoucheEnergieId, Passage, Pipeline, SiteEnergie } from "./energieModel";

export type OptionsEnergie = { survol: (event: MouseEvent, texte: string) => void; finSurvol: () => void; carte: CarteFiches };

const choisies = new Set<CoucheEnergieId>();
const donnees = new Map<CoucheEnergieId, (Pipeline | SiteEnergie | Passage)[]>();
const groupes = new Map<CoucheEnergieId, L.LayerGroup>();
let actif = true;
let niveau: ChoixNiveau = "principaux";
const compte: Partial<Record<CoucheEnergieId, number>> = {};
const NOM_NIVEAU = ["", "très important", "important", "local"];

export function brancherEnergie(map: L.Map, o: OptionsEnergie): {
  remplirPanneau: (panneau: HTMLElement, redessiner: () => void) => void;
  toutMasquer: () => void;
  toutAfficher: () => void;
  montrer: (visible: boolean) => void;
} {
  const pane = map.createPane("energie");
  pane.style.zIndex = "620";
  const rendu = L.canvas({ pane: "energie", tolerance: 6 });
  const max = () => CHOIX_NIVEAU.find((x) => x.id === niveau)!.max;

  function apercuPipeline(p: Pipeline): void {
    const lignes: [string, string][] = [["Importance", NOM_NIVEAU[niveauPipeline(p)]], ["Statut", p.st], ["Pays", p.pays.join(", ") || "non précisé"]];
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

  function apercuPassage(p: Passage): void {
    const lignes: [string, string][] = ANNEES_PASSAGES.map((a) => [`Pétrole ${nomAnnee(a)}`, `${p.petrole[a]} millions de barils par jour`]);
    if (p.gnl) for (const a of ["2023", "2024", "1H25"]) lignes.push([`GNL ${nomAnnee(a)}`, `${p.gnl[a]} milliards de pieds cubes par jour`]);
    montrerApercu({
      categorie: "ressource",
      slug: "passage-" + p.n,
      nom: p.n,
      type: "Passage maritime stratégique",
      lignes,
      sansFiche: true,
      note: "Source : EIA (agence américaine de l'énergie), « World Oil Transit Chokepoints », mise à jour du 3 mars 2026, d'après le suivi des pétroliers Vortexa. Pétrole brut, condensats et produits pétroliers. Panama : année budgétaire (octobre–septembre) ; Danois : sans le canal de Kiel.",
      carte: o.carte,
    });
  }

  function apercuSite(c: CoucheEnergie, s: SiteEnergie): void {
    const lignes: [string, string][] = [["Statut", s.st], ["Pays", s.pays || "non précisé"]];
    if (s.cap != null) lignes.push(["Capacité", `${s.cap.toLocaleString("fr-FR")} ${s.capu}`]);
    if (s.t) lignes.push(["Détail", s.t]);
    if (s.an) lignes.push(["Mise en service", s.an]);
    if (s.ex) lignes.push(["Propriétaire ou exploitant", s.ex]);
    if (s.wiki) lignes.push(["Détail (GEM)", s.wiki]);
    montrerApercu({
      categorie: "ressource",
      slug: c.id + "-" + s.k,
      nom: s.n,
      type: c.points!.type,
      lignes,
      sansFiche: true,
      note: "Source : Global Energy Monitor (CC BY 4.0). Les unités d'une même centrale sont additionnées ; seul le statut le plus avancé est compté.",
      carte: o.carte,
    });
  }

  function dessiner(c: CoucheEnergie, l: (Pipeline | SiteEnergie | Passage)[]): L.LayerGroup {
    const g = L.layerGroup();
    const m = max();
    if (c.id === "passages") {
      for (const p of l as Passage[]) {
        const v = p.petrole["2024"];
        const cm = L.circleMarker(p.ll, { renderer: rendu, radius: rayonPassage(v), color: c.couleur, weight: 2, fillColor: c.couleur, fillOpacity: 0.3 });
        const texte = `${p.n} : ${v} millions de barils par jour (2024)`;
        cm.on("mouseover", (e) => o.survol((e as L.LeafletMouseEvent).originalEvent, texte));
        cm.on("mouseout", () => o.finSurvol());
        cm.on("click", (e) => {
          L.DomEvent.stopPropagation(e);
          apercuPassage(p);
        });
        g.addLayer(cm);
      }
      return g;
    }
    if (!c.points) {
      for (const p of l as Pipeline[]) {
        const nv = niveauPipeline(p);
        if (nv > m) continue;
        const st = { ...styleStatut(p.st), weight: epaisseurNiveau(nv) };
        const couleur = p.fuel === "ngl" ? "#b07a3b" : c.couleur;
        const ligne = L.polyline(p.l.map((x) => x.map(([lon, lat]) => [lat, lon] as L.LatLngTuple)), { renderer: rendu, color: couleur, weight: st.weight, opacity: st.opacity, dashArray: st.dashArray, lineCap: "round" });
        ligne.on("mouseover", (e) => o.survol((e as L.LeafletMouseEvent).originalEvent, `${nomPipeline(p)} · ${p.st}`));
        ligne.on("mouseout", () => o.finSurvol());
        ligne.on("click", (e) => {
          L.DomEvent.stopPropagation(e);
          apercuPipeline(p);
        });
        g.addLayer(ligne);
      }
      return g;
    }
    // Sites : disque plein = en service, anneau = en construction ou projet, pâle = à l'arrêt ; taille = importance.
    for (const s of l as SiteEnergie[]) {
      const nv = niveauSite(s, c.points.seuils);
      if (nv > m) continue;
      const plein = s.st === "en service";
      const cm = L.circleMarker(s.ll, {
        renderer: rendu,
        radius: rayonNiveau(nv),
        color: s.st === "à l'arrêt" ? "#888" : c.couleur,
        weight: plein ? 1 : 2,
        dashArray: s.st === "projet" ? "2 3" : undefined,
        fillColor: c.couleur,
        fillOpacity: plein ? 0.8 : s.st === "à l'arrêt" ? 0.15 : 0.12,
        opacity: 0.95,
      });
      cm.on("mouseover", (e) => o.survol((e as L.LeafletMouseEvent).originalEvent, `${s.n} (${s.pays}) · ${s.st}`));
      cm.on("mouseout", () => o.finSurvol());
      cm.on("click", (e) => {
        L.DomEvent.stopPropagation(e);
        apercuSite(c, s);
      });
      g.addLayer(cm);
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
            l = (await (await fetch(import.meta.env.BASE_URL + "data/raw/energie/" + c.fichier)).json()) as (Pipeline | SiteEnergie | Passage)[];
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

  /** Change le niveau de détail : redessine les couches déjà affichées. */
  function changerNiveau(n: ChoixNiveau, redessiner: () => void): void {
    niveau = n;
    for (const g of groupes.values()) g.remove();
    groupes.clear();
    void appliquer(redessiner);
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
      const choix = document.createElement("div");
      choix.className = "res-niveaux";
      for (const c of CHOIX_NIVEAU) {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = c.nom;
        b.className = c.id === niveau ? "res-niveau actif" : "res-niveau";
        b.title = "Niveau de détail des couches énergie (pipelines, terminaux, centrales, aciéries) : " + c.nom.toLowerCase();
        b.addEventListener("click", () => changerNiveau(c.id, redessiner));
        choix.append(b);
      }
      let premiere = true;
      for (const famille of FAMILLES_ENERGIE) {
        const t = document.createElement("h4");
        t.textContent = famille;
        panneau.append(t);
        if (premiere) {
          panneau.append(choix);
          premiere = false;
        }
        const ul = document.createElement("ul");
        for (const c of COUCHES_ENERGIE.filter((x) => x.famille === famille)) {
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
          const marque = document.createElement("span");
          marque.className = c.points ? "res-point" : "res-trait";
          if (c.points) marque.style.background = c.couleur;
          else marque.style.borderTopColor = c.couleur;
          const nom = document.createElement("span");
          nom.className = "res-nom";
          nom.textContent = c.nom;
          const nb = document.createElement("span");
          nb.className = "res-nb";
          nb.textContent = compte[c.id] ? String(compte[c.id]) : c.note;
          lab.append(cb, marque, nom, nb);
          li.append(lab);
          ul.append(li);
        }
        panneau.append(ul);
      }
    },
  };
}
