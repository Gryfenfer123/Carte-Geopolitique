// Courbes d'évolution d'un indicateur pour quelques pays : un seul axe, survol par année, tableau des mêmes chiffres.
import * as d3 from "d3";
import { surAnnees, type Points } from "./classementModel";

export type Serie = { nom: string; teinte: number; points: Points };

const M = { haut: 12, droite: 22, bas: 28, gauche: 66 };

export function dessinerEvolution(hote: HTMLElement, series: Serie[], format: (v: number) => string): void {
  hote.replaceChildren();
  const { annees, valeurs } = surAnnees(series.map((s) => s.points));
  if (annees.length < 2) {
    const p = document.createElement("p");
    p.className = "clt-vide";
    p.textContent = "Pas assez d'années disponibles pour tracer une évolution.";
    hote.appendChild(p);
    return;
  }
  // Dessin à la largeur réelle : le texte des axes garde la même taille partout.
  const L = Math.max(300, (hote.clientWidth || 664) - 24);
  const H = Math.round(Math.max(240, Math.min(380, L * 0.48)));
  const tout = valeurs.flat().filter((v): v is number => v !== null);
  let [bas, haut] = d3.extent(tout) as [number, number];
  if (bas === haut) [bas, haut] = [bas - 1, haut + 1];
  const x = d3.scaleLinear([annees[0], annees[annees.length - 1]], [M.gauche, L - M.droite]);
  const y = d3.scaleLinear([bas, haut], [H - M.bas, M.haut]).nice();

  const cadre = document.createElement("div");
  cadre.className = "clt-graphe";
  hote.appendChild(cadre);
  const svg = d3.select(cadre).append("svg").attr("viewBox", `0 0 ${L} ${H}`).attr("role", "img").attr("aria-label", "Évolution par année");
  for (const t of y.ticks(5)) {
    svg.append("line").attr("class", "clt-grille").attr("x1", M.gauche).attr("x2", L - M.droite).attr("y1", y(t)).attr("y2", y(t));
    svg.append("text").attr("class", "clt-axe").attr("x", M.gauche - 8).attr("y", y(t) + 4).attr("text-anchor", "end").text(format(t));
  }
  // Sur une longue période, on n'écrit qu'une année sur 5 ou 10.
  const pas = annees.length <= (L < 500 ? 6 : 12) ? 1 : annees.length <= 30 ? 5 : L < 500 ? 20 : 10;
  for (const a of annees.filter((n) => n % pas === 0)) {
    svg.append("text").attr("class", "clt-axe").attr("x", x(a)).attr("y", H - 8).attr("text-anchor", "middle").text(a);
  }
  const trace = d3.line<number | null>().defined((v) => v !== null).x((_, i) => x(annees[i])).y((v) => y(v as number));
  series.forEach((s, i) => {
    svg.append("path").attr("class", `clt-courbe clt-t${s.teinte}`).attr("d", trace(valeurs[i]));
    valeurs[i].forEach((v, j) => {
      // Sur une longue période, seuls les chiffres isolés gardent un point (sans lui ils seraient invisibles).
      const isole = (valeurs[i][j - 1] ?? null) === null && (valeurs[i][j + 1] ?? null) === null;
      if (v !== null && (annees.length <= 25 || isole)) svg.append("circle").attr("class", `clt-point clt-t${s.teinte}`).attr("cx", x(annees[j])).attr("cy", y(v)).attr("r", 4);
    });
  });

  const repere = svg.append("line").attr("class", "clt-repere").attr("y1", M.haut).attr("y2", H - M.bas).style("display", "none");
  const bulle = document.createElement("div");
  bulle.className = "clt-bulle";
  bulle.hidden = true;
  cadre.appendChild(bulle);
  const quitter = () => {
    repere.style("display", "none");
    bulle.hidden = true;
  };
  svg.on("pointerleave", quitter).on("pointermove", (ev: PointerEvent) => {
    const [mx] = d3.pointer(ev);
    const j = Math.max(0, Math.min(annees.length - 1, Math.round(x.invert(mx)) - annees[0]));
    repere.style("display", null).attr("x1", x(annees[j])).attr("x2", x(annees[j]));
    bulle.hidden = false;
    bulle.replaceChildren();
    const titre = document.createElement("strong");
    titre.textContent = String(annees[j]);
    bulle.appendChild(titre);
    series.forEach((s, i) => {
      const l = document.createElement("div");
      const puce = document.createElement("i");
      puce.className = `clt-puce clt-t${s.teinte}`;
      const v = valeurs[i][j];
      l.append(puce, `${s.nom} : ${v === null ? "pas de chiffre" : format(v)}`);
      bulle.appendChild(l);
    });
    bulle.style.left = `${(x(annees[j]) / L) * 100}%`;
    bulle.classList.toggle("a-gauche", x(annees[j]) > L / 2);
  });

  const detail = document.createElement("details");
  detail.className = "clt-tableau";
  detail.open = annees.length <= 15;
  detail.appendChild(document.createElement("summary")).textContent = `Chiffres année par année (${annees[0]}–${annees[annees.length - 1]})`;
  const table = document.createElement("table");
  table.className = "clt-annees";
  const tete = table.insertRow();
  tete.appendChild(document.createElement("th")).textContent = "Année";
  series.forEach((s) => (tete.appendChild(document.createElement("th")).textContent = s.nom));
  [...annees].reverse().forEach((a) => {
    const j = a - annees[0];
    const tr = table.insertRow();
    tr.insertCell().textContent = String(a);
    valeurs.forEach((v) => (tr.insertCell().textContent = v[j] === null ? "—" : format(v[j] as number)));
  });
  const defile = document.createElement("div");
  defile.className = "clt-defile";
  defile.appendChild(table);
  detail.appendChild(defile);
  hote.appendChild(detail);
}
