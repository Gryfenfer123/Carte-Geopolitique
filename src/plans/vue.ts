// Plan détaillé d'une ville : vue plein écran (docs/specs/plans-villes.md). Chargée seulement à l'ouverture.
// Les textes venus d'OpenStreetMap ou de Wikipédia sont toujours écrits avec textContent.
import L from "leaflet";
import "./plans.css";
import type { VillePlan } from "./villes";
import {
  CATEGORIES_PLAN, anneaux, cadre, douteux, lire, niveaux, partDedans, requeteDecoupage, requeteLimites, requeteQuartiers, requetes,
  type CategorieId, type Element as Lieu, type Niveau, type Tags,
} from "./modele";
import { ServiceOccupe, chercherAdresse, overpass, presenter } from "./donnees";
import { chargerBiens, ficheBien } from "../unescoDonnees";

function h<K extends keyof HTMLElementTagNameMap>(balise: K, classe = "", texte = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(balise);
  if (classe) e.className = classe;
  if (texte) e.textContent = texte;
  return e;
}
const bouton = (classe: string, texte: string, clic: () => void) => {
  const b = h("button", classe, texte);
  b.type = "button";
  b.addEventListener("click", clic);
  return b;
};
const lien = (texte: string, url: string) => {
  const a = h("a", "", texte);
  if (/^https:\/\//.test(url)) { a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer"; }
  return a;
};
const plat = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

let fermerCourant: (() => void) | null = null;

export function ouvrirPlan(ville: VillePlan): void {
  fermerCourant?.();
  const boite = cadre(ville.lat, ville.lon, ville.rayon);
  const racine = h("div");
  racine.id = "plan-ville";
  racine.className = "open";
  racine.setAttribute("role", "dialog");
  racine.setAttribute("aria-label", "Plan de " + ville.nom);

  const tete = h("header", "pv-tete");
  const retour = bouton("pv-btn", "← Retour à la carte", () => fermerCourant?.());
  retour.id = "plan-retour";
  const recherche = h("div", "pv-recherche");
  const champ = h("input");
  champ.type = "search";
  champ.placeholder = "Monument, quartier, rue…";
  champ.setAttribute("aria-label", "Chercher dans le plan");
  const resultats = h("ul", "pv-resultats");
  recherche.append(champ, resultats);
  tete.append(retour, h("h2", "", ville.nom), recherche, bouton("pv-btn", "Vue générale", () => vueGenerale()));

  const corps = h("div", "pv-corps");
  const fond = h("div", "pv-carte");
  const legende = h("details", "pv-legende");
  legende.open = window.innerWidth > 700;
  legende.append(h("summary", "", "Légende"));
  const fiche = h("aside", "pv-fiche");
  fiche.hidden = true;
  const etat = h("div", "pv-etat");
  etat.hidden = true;
  etat.setAttribute("role", "status");
  corps.append(fond, legende, fiche, etat);
  racine.append(tete, corps);
  document.body.append(racine);

  const carte = L.map(fond, { zoomControl: false, preferCanvas: true, zoomSnap: 0.5 });
  L.control.zoom({ position: "bottomright" }).addTo(carte);
  carte.attributionControl.setPrefix(false);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">contributeurs OpenStreetMap</a>' }).addTo(carte);
  const limites = L.latLngBounds([boite[0], boite[1]], [boite[2], boite[3]]);
  const vueGenerale = () => carte.fitBounds(limites);
  vueGenerale();
  // Le plan reste sur la ville (demande de Martin) : on ne dézoome pas au-delà de la vue générale et on ne glisse pas à côté.
  const borner = () => {
    carte.options.minZoom = 0; // sinon l'ancien minimum fausse le calcul après un changement de taille
    carte.setMinZoom(carte.getBoundsZoom(limites));
  };
  borner();
  carte.options.maxBoundsViscosity = 1;
  carte.setMaxBounds(limites.pad(0.05));
  carte.on("resize", borner);

  const connus = new Map<string, Lieu & { calque: L.LayerGroup }>(); // ce que la recherche sait retrouver
  let ouverte = true;

  function annoncer(texte: string, reessayer?: () => void): void {
    etat.replaceChildren(h("span", "", texte));
    if (reessayer) etat.append(bouton("", "Réessayer", () => { etat.hidden = true; reessayer(); }));
    etat.hidden = !texte;
  }
  const echec = (e: unknown, reessayer: () => void) => {
    console.error("Plan de ville :", e);
    annoncer(e instanceof ServiceOccupe ? "Le service OpenStreetMap est occupé. Attends une minute." : "Données non chargées : vérifie ta connexion.", reessayer);
  };

  // ---- Encadré de présentation
  function montrer(nom: string, type: string, tags: Tags, lignes: [string, string][] = [], osm?: string, unesco?: number): void {
    const corpsFiche = h("div");
    fiche.replaceChildren(bouton("pv-fermer", "×", () => (fiche.hidden = true)), h("h3", "", nom), h("p", "pv-type", type), corpsFiche);
    fiche.hidden = false;
    for (const [l, v] of lignes) corpsFiche.append(h("p", "", `${l} : ${v}`));
    const liens = h("p");
    if (osm) liens.append(lien("Voir sur OpenStreetMap", "https://www.openstreetmap.org/" + osm));
    fiche.append(liens);
    const attente = h("p", "pv-credit", "Recherche d'une présentation…");
    corpsFiche.append(attente);
    const aucune = () => (attente.textContent = "Aucune présentation disponible pour ce lieu.");
    if (unesco !== undefined) {
      void ficheBien(unesco).then((f) => {
        const texte = f?.presentation || f?.ouv?.synthese;
        if (!texte) return aucune();
        attente.textContent = "";
        corpsFiche.prepend(h("p", "", texte.length > 600 ? texte.slice(0, 600).replace(/\s+\S*$/, "") + "…" : texte));
      }, aucune);
      return;
    }
    void presenter(tags).then((p) => {
      if (!p) {
        if (!tags.description) return aucune();
        corpsFiche.prepend(h("p", "", tags["description:fr"] || tags.description));
        attente.textContent = "Description : OpenStreetMap";
        return;
      }
      attente.textContent = `Selon Wikipédia${p.langue === "en" ? " (article en anglais)" : ""}, CC BY-SA. `;
      attente.append(lien("Lire l'article", p.article));
      const morceaux: HTMLElement[] = [];
      if (p.photo) {
        const img = h("img");
        img.src = p.photo.src;
        img.alt = nom;
        morceaux.push(img);
      }
      corpsFiche.prepend(...morceaux, h("p", "", p.texte));
    }, aucune);
  }

  // ---- Lieux
  function dessiner(l: Lieu, couleur: string, calque: L.LayerGroup, unesco?: number): void {
    const forme: L.Path = l.lignes.length
      ? L.polyline(l.lignes, { color: l.tags.colour || couleur, weight: l.type === "Fleuve ou rivière" ? 5 : 3, opacity: 0.8 })
      : L.circleMarker(l.point, { radius: 6, color: "#fff", weight: 1.5, fillColor: couleur, fillOpacity: 1 });
    const nom = document.createElement("span");
    nom.textContent = l.nom;
    forme.bindTooltip(nom, { sticky: true });
    const osm = /^(node|way|relation)\/\d+$/.test(l.cle) ? l.cle : undefined;
    forme.on("click", (e) => {
      L.DomEvent.stopPropagation(e);
      montrer(l.nom, l.type, l.tags, [], osm, unesco);
    });
    calque.addLayer(forme);
    connus.set(l.cle, { ...l, calque });
  }

  type Entree = { case: HTMLInputElement; calque: L.LayerGroup; charger: () => Promise<number>; charge: Promise<void> | null; compte: HTMLElement };
  const entrees: Entree[] = [];

  function activer(e: Entree, oui: boolean): Promise<void> {
    e.case.checked = oui;
    if (!oui) { e.calque.remove(); return Promise.resolve(); }
    e.calque.addTo(carte);
    return (e.charge ??= (async () => {
      e.compte.textContent = "…";
      try {
        const n = await e.charger();
        e.compte.textContent = String(n);
        if (ouverte && !etat.querySelector("button")) annoncer("");
      } catch (err) {
        e.charge = null;
        e.compte.textContent = "";
        if (ouverte) echec(err, () => void chargerCochees());
      }
    })());
  }

  function entree(nom: string, couleur: string, charger: (calque: L.LayerGroup) => Promise<number>, dans: HTMLElement = legende): Entree {
    const label = h("label");
    const caseACocher = h("input");
    caseACocher.type = "checkbox";
    const pastille = h("i");
    pastille.style.background = couleur;
    const compte = h("small");
    label.append(caseACocher, pastille, h("span", "", nom), compte);
    dans.append(label);
    const calque = L.layerGroup();
    const e: Entree = { case: caseACocher, calque, compte, charge: null, charger: () => charger(calque) };
    caseACocher.addEventListener("change", () => void activer(e, caseACocher.checked));
    return e;
  }

  /** Charge l'une après l'autre les cases cochées ; s'arrête au premier refus pour ne pas insister auprès du service. */
  async function chargerCochees(): Promise<void> {
    for (const e of entrees) {
      if (!ouverte) return;
      if (!e.case.checked) continue;
      await activer(e, true);
      if (!e.charge) return;
    }
  }

  const toutes = h("div", "pv-tout");
  toutes.append(
    bouton("pv-btn", "Tout afficher", () => { entrees.forEach((e) => (e.case.checked = true)); void chargerCochees(); }),
    bouton("pv-btn", "Tout masquer", () => entrees.forEach((e) => void activer(e, false))),
  );
  legende.append(toutes);

  for (const c of CATEGORIES_PLAN) {
    entrees.push(entree(c.nom, c.couleur, async (calque) => {
      annoncer(`Chargement : ${c.nom}…`);
      const lieux: Lieu[] = [];
      for (const q of requetes(c.id as CategorieId, boite)) lieux.push(...lire(await overpass(q)));
      if (!ouverte) return 0;
      calque.clearLayers();
      for (const l of lieux) dessiner(l, c.couleur, calque);
      let n = lieux.length;
      if (c.id === "monuments") n += await patrimoineMondial(calque);
      return n;
    }));
  }

  /** Biens du patrimoine mondial situés dans le cadre (données UNESCO déjà présentes sur le site). */
  async function patrimoineMondial(calque: L.LayerGroup): Promise<number> {
    let n = 0;
    for (const b of await chargerBiens()) {
      const [lon, lat] = b.k.find(([x, y]) => y > boite[0] && y < boite[2] && x > boite[1] && x < boite[3]) ?? [];
      if (lon === undefined || lat === undefined) continue;
      dessiner({ cle: "unesco:" + b.i, nom: b.n, type: "Patrimoine mondial de l'UNESCO", tags: {}, point: [lat, lon], lignes: [] }, "#0ea5e9", calque, b.i);
      n++;
    }
    return n;
  }

  // ---- Découpage administratif
  const zoneDecoupage = h("div");
  legende.append(h("h3", "", "Découpage administratif"), zoneDecoupage);
  const quartiers = entree("Noms de quartiers (repères)", "#64748b", async (calque) => {
    annoncer("Chargement des quartiers…");
    const lieux = lire(await overpass(requeteQuartiers(boite)));
    for (const l of lieux) dessiner(l, "#64748b", calque);
    return lieux.length;
  });
  entrees.push(quartiers);

  function entreeNiveau(n: Niveau): Entree {
    return entree(`${n.libelle} (${n.zones.length})`, "#1d4ed8", async (calque) => {
      annoncer("Chargement des limites…");
      const limites = await overpass(requeteLimites(n.zones.slice(0, 400).map((z) => z.id)));
      let dessinees = 0;
      for (const r of limites) {
        const z = n.zones.find((x) => x.id === r.id);
        const contours = anneaux(r.members ?? []);
        if (!z || !contours.length) continue;
        const forme = L.polygon(contours, { color: "#1d4ed8", weight: 1.5, fillOpacity: 0.04 });
        const nom = document.createElement("span");
        nom.textContent = z.nom;
        forme.bindTooltip(nom, { sticky: true });
        forme.on("click", (e) => {
          L.DomEvent.stopPropagation(e);
          const lignes: [string, string][] = z.tags.population ? [["Population (OpenStreetMap)", z.tags.population]] : [];
          montrer(z.nom, n.libelle, z.tags, lignes, "relation/" + z.id);
        });
        calque.addLayer(forme);
        forme.bringToBack();
        connus.set("zone:" + z.id, { cle: "relation/" + z.id, nom: z.nom, type: n.libelle, tags: z.tags, point: [forme.getBounds().getCenter().lat, forme.getBounds().getCenter().lng], lignes: [], calque });
        dessinees++;
      }
      return dessinees;
    }, zoneDecoupage);
  }

  async function decoupage(): Promise<void> {
    zoneDecoupage.replaceChildren(h("small", "", "Recherche du découpage…"));
    try {
      const bruts = await overpass(requeteDecoupage(ville.wikidata));
      if (!ouverte) return;
      const laVille = bruts.find((r) => r.members);
      const autres = bruts.filter((r) => r.center);
      const aVerifier = laVille ? douteux(laVille, autres) : [];
      const repeches = new Set<number>();
      if (laVille && aVerifier.length) {
        const contours = anneaux(laVille.members ?? []);
        for (const r of await overpass(requeteLimites(aVerifier))) if (partDedans(anneaux(r.members ?? []), contours) > 0.7) repeches.add(r.id);
        if (!ouverte) return;
      }
      const liste = laVille ? niveaux(laVille, autres, repeches) : [];
      zoneDecoupage.replaceChildren();
      if (!liste.length) zoneDecoupage.append(h("small", "", "Découpage non disponible dans OpenStreetMap pour cette ville."));
      // Au-delà de 500 zones, le niveau serait affiché en partie seulement : on ne le propose pas.
      const proposables = liste.filter((n) => n.zones.length <= 500);
      const nouvelles = proposables.map(entreeNiveau);
      if (proposables.length < liste.length) zoneDecoupage.append(h("small", "", "Les découpages les plus fins (plus de 500 zones) ne sont pas proposés."));
      entrees.push(...nouvelles);
      const premiere = nouvelles[Math.max(0, proposables.findIndex((n) => n.zones.length >= 5))];
      if (premiere) void activer(premiere, true);
    } catch (e) {
      console.error("Plan de ville : découpage", e);
      zoneDecoupage.replaceChildren(h("small", "", "Découpage non chargé. "), bouton("pv-btn", "Réessayer", () => void decoupage()));
    }
  }

  // ---- Recherche
  function proposer(): void {
    const q = plat(champ.value.trim());
    resultats.replaceChildren();
    if (q.length < 2) return;
    const rang = (nom: string) => (plat(nom) === q ? 0 : plat(nom).startsWith(q) ? 1 : 2);
    for (const l of [...connus.values()].filter((x) => plat(x.nom).includes(q)).sort((a, b) => rang(a.nom) - rang(b.nom)).slice(0, 12)) {
      const li = h("li");
      li.append(bouton("", `${l.nom} · ${l.type}`, () => {
        resultats.replaceChildren();
        const e = entrees.find((x) => x.calque === l.calque);
        if (e) void activer(e, true);
        carte.setView(l.point, Math.max(carte.getZoom(), 16));
        montrer(l.nom, l.type, l.tags, [], /^(node|way|relation)\/\d+$/.test(l.cle) ? l.cle : undefined, l.cle.startsWith("unesco:") ? Number(l.cle.slice(7)) : undefined);
      }));
      resultats.append(li);
    }
    resultats.append(h("li", "pv-aide", "Entrée : chercher une rue ou une adresse dans la ville."));
  }
  champ.addEventListener("input", proposer);
  champ.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || champ.value.trim().length < 2) return;
    resultats.replaceChildren(h("li", "pv-aide", "Recherche…"));
    chercherAdresse(champ.value.trim(), boite).then((trouves) => {
      resultats.replaceChildren();
      if (!trouves.length) resultats.append(h("li", "pv-aide", "Aucun résultat dans cette ville."));
      for (const t of trouves) {
        const li = h("li");
        li.append(bouton("", t.nom, () => {
          resultats.replaceChildren();
          carte.setView([t.lat, t.lon], 17);
          L.popup().setLatLng([t.lat, t.lon]).setContent(h("span", "", t.nom)).openOn(carte);
        }));
        resultats.append(li);
      }
    }, () => resultats.replaceChildren(h("li", "pv-aide", "Recherche indisponible pour le moment.")));
  });

  const echap = (e: KeyboardEvent) => { if (e.key === "Escape") { if (!fiche.hidden) fiche.hidden = true; else fermerCourant?.(); e.stopPropagation(); } };
  document.addEventListener("keydown", echap, true);
  fermerCourant = () => {
    ouverte = false;
    fermerCourant = null;
    document.removeEventListener("keydown", echap, true);
    carte.remove();
    racine.remove();
  };

  void activer(entrees[0], true); // monuments
  void decoupage();
}

