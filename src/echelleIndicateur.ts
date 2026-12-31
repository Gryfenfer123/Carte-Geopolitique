// ---------------------------------------------------------------------------
// Panneau Indicateurs : choix de l'échelle, légende correspondante et couleur de chaque valeur.
// ---------------------------------------------------------------------------

import * as d3 from "d3";
import { ECHELLES, echelleContinue, lireEchelle, logPossible, retenirEchelle, type Echelle } from "./echelleModel";
import { classBreaks, classIndex, classLabels, divergingBreaks, TOTALS } from "./mapLegendModel";

type Options = {
  id: string;
  values: number[];
  stops: string[]; // dégradé de la catégorie, du plus pâle au plus foncé
  ouiNon: boolean;
  format: (v: number) => string;
  redessiner: () => void;
};

const colors = (stops: string[]) => d3.piecewise(d3.interpolateRgb, stops);

function zone(): { choix: HTMLSelectElement; paliers: HTMLElement } {
  const gradient = document.getElementById("indicator-legend-gradient")!;
  let choix = document.getElementById("indicator-scale") as HTMLSelectElement | null;
  if (!choix) {
    choix = document.createElement("select");
    choix.id = "indicator-scale";
    choix.setAttribute("aria-label", "Échelle de couleurs");
    choix.style.marginTop = "8px";
    for (const [value, label] of ECHELLES) choix.add(new Option(label, value));
    const paliers = document.createElement("div");
    paliers.id = "indicator-legend-classes";
    paliers.style.cssText = "font-size:11.5px;margin:8px 0 4px;";
    gradient.before(choix, paliers);
  }
  return { choix, paliers: document.getElementById("indicator-legend-classes")! };
}

/** Met la légende à jour et renvoie la couleur d'une valeur. */
export function peindreEchelle(o: Options): (v: number) => string {
  const gradient = document.getElementById("indicator-legend-gradient")!;
  const ticks = document.getElementById("indicator-legend-ticks")!;
  const { choix, paliers } = zone();
  const couleur = colors(o.stops);
  const log = logPossible(o.values);
  let echelle: Echelle = lireEchelle(o.id) ?? "degrade";
  if (echelle === "log" && !log) echelle = "degrade";

  choix.hidden = o.ouiNon;
  choix.value = echelle;
  [...choix.options].find((x) => x.value === "log")!.disabled = !log;
  choix.onchange = () => {
    retenirEchelle(o.id, choix.value as Echelle);
    o.redessiner();
  };
  paliers.hidden = o.ouiNon || echelle !== "classes";
  gradient.hidden = !paliers.hidden;
  ticks.hidden = !paliers.hidden;
  ticks.replaceChildren();
  const repere = (text: string) => ticks.append(Object.assign(document.createElement("span"), { textContent: text }));

  if (o.ouiNon) {
    gradient.style.background = couleur(1);
    repere("Membre");
    return () => couleur(1);
  }
  if (echelle === "classes") {
    const signed = Math.min(...o.values) < 0 && Math.max(...o.values) > 0;
    const breaks = signed ? divergingBreaks(o.values, 6, "quantiles") : classBreaks(o.values, 6, TOTALS.has(o.id) ? "progressif" : "quantiles");
    const n = breaks.length + 1;
    const teintes = d3.range(n).map((i) => (signed ? d3.interpolateRdBu(0.08 + (0.84 * i) / Math.max(1, n - 1)) : couleur(n === 1 ? 1 : i / (n - 1))));
    paliers.replaceChildren(
      ...classLabels(breaks, o.format).map((label, i) => {
        const ligne = document.createElement("div");
        const carre = document.createElement("span");
        carre.style.cssText = `display:inline-block;width:16px;height:10px;border-radius:2px;margin-right:8px;background:${teintes[i]};`;
        ligne.append(carre, label);
        return ligne;
      })
    );
    return (v) => teintes[classIndex(v, breaks)];
  }
  const e = echelleContinue(o.values, echelle);
  gradient.style.background = "linear-gradient(90deg, " + o.stops.join(", ") + ")";
  for (const t of echelle === "log" ? [0, 0.5, 1] : [0, 1]) repere(o.format(t === 0.5 ? Number(e.valeur(t).toPrecision(2)) : e.valeur(t)));
  return (v) => couleur(e.t(v));
}
