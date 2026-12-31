// Écran « Classement et évolution » : tous les pays classés pour un indicateur, et les courbes des pays choisis.
import { classer, territoiresHorsCarte, type Points } from "./classementModel";
import { creerCroisement } from "./croisement";
import { flagSvgSpan, frenchCountryName } from "./countryNames";
import { owidCategories, owidData, type OwidCategory, type OwidData, type OwidIndicator } from "./design/owid";
import { dessinerEvolution } from "./evolution";
import { formatOwidNumber } from "./indicators";
import { inRegion, REGIONS } from "./mapRegions";
import { normalizeSearch } from "./search";

export type PaysClasse = { iso: string; nom: string; slug: string; iso2: string | null; props: Record<string, unknown> };
// places : rang du pays dans le comparateur (0 = A…), pour que sa couleur le suive jusqu'aux courbes.
export type Ouverture = { indicateur?: string | null; pays?: string[]; places?: number[]; vue?: "indicateurs"; couleurs?: string[] };

const MAX = 4; // au-delà, les courbes ne se distinguent plus

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = "", texte = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (texte) e.textContent = texte;
  return e;
}

export function initClassement(deps: { getPays: () => PaysClasse[] }, place?: ChildNode) {
  const series = new Map<string, Promise<Record<string, Points>>>();
  const teintes = new Map<string, number>(); // pays choisi → sa couleur, qu'il garde tant qu'il reste affiché
  let data: OwidData = {};
  let cats: OwidCategory[] = [];
  let courant = "";
  let croissant = false;

  const ecran = el("div");
  ecran.id = "classement";
  ecran.hidden = true;
  ecran.setAttribute("role", "dialog");
  ecran.setAttribute("aria-label", "Classement et évolution");
  const tete = el("div", "clt-tete");
  const choix = el("select", "clt-choix");
  choix.setAttribute("aria-label", "Indicateur");
  const region = el("select", "clt-region");
  region.setAttribute("aria-label", "Zone");
  REGIONS.forEach((r) => region.add(new Option(r.label, r.id)));
  const periode = el("select", "clt-periode");
  periode.setAttribute("aria-label", "Période");
  periode.add(new Option("Toutes les années", "0"));
  [50, 30, 10].forEach((n) => periode.add(new Option(`${n} dernières années`, String(n))));
  const sens = el("button", "clt-bouton");
  sens.type = "button";
  const fermer = el("button", "clt-bouton clt-fermer", "Fermer");
  fermer.type = "button";
  // Deux vues : un indicateur pour plusieurs pays (le classement), ou un pays pour plusieurs indicateurs.
  const vues = el("div", "clt-vues");
  const [vuePays, vueInd] = ["Classement des pays", "Croiser des indicateurs"].map((t) => vues.appendChild(el("button", "clt-bouton", t)));
  vuePays.type = vueInd.type = "button";
  // Les commandes restent groupées à droite du titre, à la même hauteur.
  const actions = el("div", "clt-actions");
  actions.append(vues, choix, region, periode, sens, fermer);
  tete.append(el("h2", "", "Classement et évolution"), actions);

  const corps = el("div", "clt-corps");
  const gauche = el("div", "clt-liste");
  const filtre = el("input", "clt-filtre");
  filtre.placeholder = "Trouver un pays…";
  const compte = el("p", "clt-compte");
  const lignes = el("div", "clt-lignes");
  gauche.append(filtre, compte, lignes);
  const droite = el("div", "clt-detail");
  const puces = el("div", "clt-puces");
  const graphe = el("div");
  const source = el("p", "clt-source");
  droite.append(el("h3"), puces, graphe, source);
  corps.append(gauche, droite);
  const chargerSeries = (id: string) => {
    let s = series.get(id);
    if (!s) {
      s = fetch(`${import.meta.env.BASE_URL}data/raw/series/${id}.json`).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
      series.set(id, s);
    }
    return s;
  };
  const croisement = creerCroisement({
    chargerSeries,
    getPays: () => tousLesPays().map((p) => ({ iso: p.iso, nom: nomPays(p) })),
    getPeriode: () => Number(periode.value),
  });
  ecran.append(tete, corps, croisement.element);
  if (place) place.before(ecran);
  else document.body.appendChild(ecran);

  // Les pays de la carte, plus (pour « Monde » seulement) les territoires sans tracé : mêmes rangs que sur la fiche.
  function tousLesPays(): PaysClasse[] {
    const carte = deps.getPays();
    const vus = new Set(carte.map((p) => p.iso));
    const autres = territoiresHorsCarte().filter((t) => !vus.has(t.iso));
    return [...carte, ...autres.map((t) => ({ iso: t.iso, nom: t.nom, slug: t.iso.toLowerCase(), iso2: t.iso2, props: {} }))];
  }
  const nomPays = (p: PaysClasse) => (Object.keys(p.props).length ? frenchCountryName(p.nom) : p.nom);

  const indicateur = (): OwidIndicator | undefined => cats.flatMap((c) => c.indicators).find((i) => i.id === courant);
  const format = (ind: OwidIndicator) => (v: number) => (ind.unit === "oui/non" ? (v ? "Oui" : "Non") : formatOwidNumber(v, ind.decimals));

  function basculer(iso: string) {
    if (teintes.has(iso)) teintes.delete(iso);
    else {
      if (teintes.size >= MAX) teintes.delete(teintes.keys().next().value as string);
      const prises = new Set(teintes.values());
      teintes.set(iso, [0, 1, 2, 3].find((t) => !prises.has(t))!);
    }
    liste();
    void detail();
  }

  function liste() {
    const ind = indicateur();
    if (!ind) return;
    const zone = REGIONS.find((r) => r.id === region.value)!;
    const pays = new Map(tousLesPays().filter((p) => zone.id === "monde" || inRegion(zone, p.props)).map((p) => [p.iso, p]));
    const ouiNon = ind.unit === "oui/non"; // pas de rang pour une réponse oui/non : les « Oui » d'abord
    const rangs = classer(data, courant, pays.keys(), croissant && !ouiNon);
    sens.hidden = ouiNon;
    const q = normalizeSearch(filtre.value.trim());
    sens.textContent = croissant ? "Du plus bas au plus haut" : "Du plus haut au plus bas";
    compte.textContent = `${rangs.length} pays et territoires avec un chiffre · ${pays.size - rangs.length} sans chiffre`;
    lignes.replaceChildren();
    for (const l of rangs) {
      const p = pays.get(l.iso)!;
      const nom = nomPays(p);
      if (q && !normalizeSearch(nom).includes(q)) continue;
      const b = el("button", "clt-ligne");
      b.type = "button";
      b.dataset.iso = l.iso;
      const t = teintes.get(l.iso);
      b.setAttribute("aria-pressed", String(t !== undefined));
      if (t !== undefined) b.classList.add(`clt-t${t}`);
      const n = el("span", "clt-nom");
      const drapeau = flagSvgSpan(p.slug, p.iso2);
      if (drapeau) n.appendChild(drapeau);
      n.append(nom);
      const v = el("span", "clt-val", format(ind)(l.v));
      b.title = `${l.y} · ${l.n > 1 ? l.n + " sources concordantes" : "source de référence"}`;
      b.append(el("span", "clt-rang", ouiNon ? "" : String(l.rang)), n, v, el("span", "clt-an", String(l.y)));
      b.addEventListener("click", () => basculer(l.iso));
      lignes.appendChild(b);
    }
  }

  async function detail() {
    const ind = indicateur();
    if (!ind) return;
    const id = courant;
    const points = await chargerSeries(id);
    if (id !== courant) return; // l'indicateur a changé pendant le chargement
    (droite.firstChild as HTMLElement).textContent = ind.unit === "oui/non" || ind.label.includes(ind.unit) ? ind.label : `${ind.label} (${ind.unit})`;
    const noms = new Map(tousLesPays().map((p) => [p.iso, nomPays(p)]));
    puces.replaceChildren();
    for (const [iso, t] of teintes) {
      const b = el("button", "clt-pays");
      b.type = "button";
      b.title = "Retirer";
      b.append(el("i", `clt-puce clt-t${t}`), `${noms.get(iso) ?? iso} ×`);
      b.addEventListener("click", () => basculer(iso));
      puces.appendChild(b);
    }
    const ouiNon = ind.unit === "oui/non";
    if (!teintes.size) puces.append(el("span", "clt-vide", `Cliquez sur un pays du classement pour voir son évolution (jusqu'à ${MAX}).`));
    graphe.replaceChildren();
    if (teintes.size && !ouiNon) {
      const courbes = [...teintes].map(([iso, t]) => ({ nom: noms.get(iso) ?? iso, teinte: t, points: points[iso] ?? [] }));
      // La période se compte à partir de la dernière année disponible parmi les pays affichés.
      const depuis = Number(periode.value) ? Math.max(...courbes.flatMap((c) => c.points.map((p) => p[0]))) - Number(periode.value) + 1 : 0;
      dessinerEvolution(graphe, courbes.map((c) => ({ ...c, points: c.points.filter((p) => p[0] >= depuis) })), format(ind));
    }
    source.replaceChildren();
    // La source n'est plus affichée ici : elle est dans la page « Sources » (demande de Martin, 2026-12-29).
    source.append(`${ouiNon ? "Liste à jour : pas d'évolution à tracer." : "Une année sans chiffre, ou contredite par une autre source, reste vide."}`);
  }

  function montrer(indicateurs: boolean, iso?: string, indicateur: string | null = courant) {
    corps.hidden = choix.hidden = region.hidden = indicateurs;
    croisement.element.hidden = !indicateurs;
    vuePays.setAttribute("aria-pressed", String(!indicateurs));
    vueInd.setAttribute("aria-pressed", String(indicateurs));
    if (indicateurs) {
      sens.hidden = true;
      croisement.afficher(cats, data, { pays: iso ?? teintes.keys().next().value, indicateur });
    } else {
      liste();
      void detail();
    }
  }
  vuePays.addEventListener("click", () => montrer(false));
  vueInd.addEventListener("click", () => montrer(true));
  choix.addEventListener("change", () => {
    courant = choix.value;
    liste();
    void detail();
  });
  region.addEventListener("change", liste);
  periode.addEventListener("change", () => (corps.hidden ? croisement.redessiner() : void detail()));
  filtre.addEventListener("input", liste);
  sens.addEventListener("click", () => {
    croissant = !croissant;
    liste();
  });
  const clore = () => (ecran.hidden = true);
  fermer.addEventListener("click", clore);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") clore();
  });

  async function ouvrir(o: Ouverture = {}) {
    const [c, d] = await Promise.all([owidCategories(), owidData()]);
    if (!c || !d) return;
    cats = c;
    data = d;
    if (!choix.options.length) {
      for (const cat of cats) {
        const g = el("optgroup");
        g.label = cat.label;
        cat.indicators.forEach((i) => g.appendChild(new Option(i.label, i.id)));
        choix.appendChild(g);
      }
    }
    courant = o.indicateur || courant || "population";
    choix.value = courant;
    if (o.pays) {
      teintes.clear();
      o.pays.slice(0, MAX).forEach((iso, i) => teintes.set(iso, o.places?.[i] ?? i));
    }
    // Le comparateur laisse choisir l'encre de chaque pays : les courbes la reprennent.
    for (let i = 0; i < MAX; i++) {
      if (o.couleurs?.[i]) ecran.style.setProperty(`--clt-${i}`, o.couleurs[i]);
      else ecran.style.removeProperty(`--clt-${i}`);
    }
    filtre.value = "";
    ecran.hidden = false;
    montrer(o.vue === "indicateurs", o.pays?.[0], o.indicateur ?? null);
  }

  return { ouvrir };
}
