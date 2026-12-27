// Flux de réfugiés pays à pays : colore la carte selon l'origine (ou la destination) des réfugiés d'un pays.
// Données : public/data/raw/flux_refugies.json (HCR, écrit par scripts/indicateurs/importer.py).
import * as d3 from "d3";
import "./flux.css";
import { frenchCountryName } from "./countryNames";
import { formatOwidNumber } from "./indicators";

type Trace = { properties: Record<string, unknown> };
type Flux = { annee: number; flux: Record<string, Record<string, number>> }; // accueil → origine → personnes
type Sens = "accueil" | "depart";

export function initFlux(deps: {
  gCalque: d3.Selection<SVGGElement, unknown, HTMLElement | null, unknown>;
  geoPath: (f: GeoJSON.GeoJSON) => string | null;
  getTraces: () => Trace[];
  getPays: () => { iso: string; nom: string }[];
  choisirAucunIndicateur: () => void;
}) {
  let donnees: Flux | null = null;
  let actif: { iso: string; sens: Sens } | null = null;

  const panneau = document.getElementById("indicators-panel")!;
  const bloc = document.createElement("div");
  bloc.id = "flux-bloc";
  bloc.hidden = true;
  bloc.innerHTML = `
    <h3>Flux de réfugiés, pays à pays</h3>
    <select id="flux-pays" aria-label="Pays"></select>
    <div class="flux-boutons">
      <button type="button" class="btn-small" data-sens="accueil">D'où viennent ceux qu'il accueille</button>
      <button type="button" class="btn-small" data-sens="depart">Où vont ceux qui en partent</button>
    </div>
    <ol id="flux-liste"></ol>`;
  panneau.appendChild(bloc);
  const choix = bloc.querySelector("select")!;
  const liste = bloc.querySelector("ol")!;

  const bandeau = document.createElement("div");
  bandeau.id = "flux-bandeau";
  bandeau.hidden = true;
  const texte = document.createElement("span");
  const fermer = document.createElement("button");
  fermer.type = "button";
  fermer.textContent = "×";
  fermer.title = "Retirer les flux de la carte";
  bandeau.append(texte, fermer);
  document.body.appendChild(bandeau);

  // Nom du pays d'après les tracés de la carte, à défaut le code.
  const noms = () => new Map(deps.getPays().map((p) => [p.iso, frenchCountryName(p.nom)]));

  async function charger() {
    if (!donnees) donnees = (await fetch(`${import.meta.env.BASE_URL}data/raw/flux_refugies.json`).then((r) => r.json())) as Flux;
    return donnees;
  }

  function valeurs(f: Flux, iso: string, sens: Sens): Map<string, number> {
    if (sens === "accueil") return new Map(Object.entries(f.flux[iso] ?? {}));
    return new Map(Object.entries(f.flux).flatMap(([accueil, d]) => (d[iso] ? [[accueil, d[iso]] as [string, number]] : [])));
  }

  async function dessiner() {
    if (!actif) return;
    const f = await charger();
    if (!actif) return;
    const { iso, sens } = actif;
    const v = valeurs(f, iso, sens);
    const nom = noms();
    const pays = deps.getPays();
    const isoDe = (i: number) => pays[i]?.iso;
    const max = Math.max(...v.values(), 1);
    // Échelle logarithmique : les flux vont de quelques personnes à plusieurs millions.
    const couleur = (n: number) => d3.interpolateRgb("#fde7c3", "#b03a0b")(Math.log10(n + 1) / Math.log10(max + 1));
    deps.gCalque
      .selectAll<SVGPathElement, Trace>("path")
      .data(deps.getTraces())
      .join("path")
      .classed("no-data", (_d, i) => isoDe(i) !== iso && !v.has(isoDe(i)))
      .attr("d", (d) => deps.geoPath(d as unknown as GeoJSON.GeoJSON) || "")
      .attr("fill", (_d, i) => (isoDe(i) === iso ? "#1b3c69" : v.has(isoDe(i)) ? couleur(v.get(isoDe(i))!) : null));
    deps.gCalque.style("display", null);

    const titre = sens === "accueil" ? "Réfugiés accueillis : d'où ils viennent" : "Réfugiés partis : où ils sont";
    const total = d3.sum(v.values());
    texte.textContent = `${nom.get(iso) ?? iso} (en bleu) — ${titre} · ${formatOwidNumber(total, 0)} en ${f.annee} · plus foncé = plus nombreux · HCR`;
    bandeau.hidden = false;
    liste.replaceChildren(
      ...[...v.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([autre, n]) => {
          const li = document.createElement("li");
          li.textContent = `${nom.get(autre) ?? autre} : ${formatOwidNumber(n, 0)}`;
          return li;
        })
    );
    if (!v.size) liste.textContent = "Aucun réfugié enregistré par le HCR dans ce sens.";
    bloc.querySelectorAll<HTMLButtonElement>("button[data-sens]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.sens === sens)));
  }

  function arreter() {
    if (!actif) return;
    actif = null;
    bandeau.hidden = true;
    liste.replaceChildren();
    bloc.querySelectorAll("button[data-sens]").forEach((b) => b.setAttribute("aria-pressed", "false"));
    deps.gCalque.style("display", "none");
  }

  function lancer(iso: string, sens: Sens) {
    deps.choisirAucunIndicateur(); // la carte ne montre qu'une chose à la fois
    actif = { iso, sens };
    choix.value = iso;
    void dessiner();
  }

  function remplirChoix() {
    if (choix.options.length > 1) return;
    const tries = [...noms()].sort((a, b) => a[1].localeCompare(b[1], "fr"));
    choix.replaceChildren(...tries.map(([iso, n]) => new Option(n, iso)));
    choix.value = "FRA";
  }

  bloc.querySelectorAll<HTMLButtonElement>("button[data-sens]").forEach((b) =>
    b.addEventListener("click", () => lancer(choix.value, b.dataset.sens as Sens))
  );
  choix.addEventListener("change", () => actif && lancer(choix.value, actif.sens));
  fermer.addEventListener("click", arreter);
  document.getElementById("indicator-clear")!.addEventListener("click", arreter);

  return {
    /** Le bloc n'apparaît que dans la catégorie « Migrations & réfugiés ». */
    surChoix(categorie: string | null, indicateur: string | null) {
      if (indicateur) arreter();
      bloc.hidden = categorie !== "refugies";
      if (!bloc.hidden) remplirChoix();
    },
    /** Un pays cliqué sur la carte devient le pays étudié, si les flux sont affichés. */
    paysOuvert(iso: string) {
      if (actif && actif.iso !== iso) {
        actif = { iso, sens: actif.sens };
        choix.value = iso;
        void dessiner();
      }
    },
    redessiner: () => void dessiner(),
  };
}
