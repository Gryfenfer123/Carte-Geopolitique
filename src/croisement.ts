// Vue « un pays, plusieurs indicateurs » de l'écran « Classement et évolution » (src/classement.ts).
import * as d3 from "d3";
import { classer, surAnnees, type Points } from "./classementModel";
import { echelles } from "./croisementModel";
import type { OwidCategory, OwidData, OwidIndicator } from "./design/owid";
import { formatOwidNumber } from "./indicators";

export const MAX_COURBES = 5; // au-delà, les courbes ne se distinguent plus
const H = 320;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = "", texte = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (texte) e.textContent = texte;
  return e;
}

export function creerCroisement(deps: {
  chargerSeries: (indicateur: string) => Promise<Record<string, Points>>;
  getPays: () => { iso: string; nom: string }[];
  getPeriode: () => number; // 0 = toutes les années
}) {
  let cats: OwidCategory[] = [];
  let data: OwidData = {};
  let pays = "FRA";
  const choisis = new Map<string, number>(); // indicateur → sa couleur, gardée tant qu'il reste affiché
  let tour = 0;

  const racine = el("div", "crx");
  const outils = el("div", "crx-outils");
  const selPays = el("select");
  selPays.setAttribute("aria-label", "Pays");
  const ajout = el("select");
  ajout.setAttribute("aria-label", "Ajouter un indicateur");
  outils.append(selPays, ajout);
  const puces = el("div", "crx-puces");
  const note = el("p", "clt-vide");
  const graphe = el("div");
  const source = el("p", "clt-source");
  racine.append(outils, puces, note, graphe, source);

  const tous = () => cats.flatMap((c) => c.indicators);
  const fiche = (id: string) => tous().find((i) => i.id === id)!;
  const valeur = (ind: OwidIndicator, v: number) => {
    const n = formatOwidNumber(v, globalThis.atlasFormats?.decimales(ind.unit, ind.decimals) ?? ind.decimals);
    return globalThis.atlasFormats?.avecUnite(n, ind.unit) ?? `${n} ${ind.unit}`;
  };

  function remplirAjout() {
    ajout.replaceChildren(new Option(choisis.size < MAX_COURBES ? "+ Ajouter un indicateur…" : `${MAX_COURBES} courbes au plus : retirez-en une`, ""));
    ajout.disabled = choisis.size >= MAX_COURBES;
    for (const cat of cats) {
      const g = el("optgroup");
      g.label = cat.label;
      cat.indicators
        .filter((i) => i.unit !== "oui/non" && !choisis.has(i.id) && data[pays]?.[i.id])
        .forEach((i) => g.appendChild(new Option(i.label, i.id)));
      if (g.children.length) ajout.appendChild(g);
    }
  }

  function ajouter(id: string) {
    if (choisis.has(id) || choisis.size >= MAX_COURBES || !tous().some((i) => i.id === id && i.unit !== "oui/non")) return;
    const prises = new Set(choisis.values());
    choisis.set(id, [...Array(MAX_COURBES).keys()].find((t) => !prises.has(t))!);
  }

  async function dessiner() {
    const moi = ++tour;
    remplirAjout();
    const ids = [...choisis.keys()];
    const toutes = await Promise.all(ids.map((id) => deps.chargerSeries(id)));
    if (moi !== tour) return; // le choix a changé pendant le chargement
    const series = toutes.map((s) => s[pays] ?? []);
    const periode = deps.getPeriode();
    const fin = Math.max(...series.flatMap((s) => s.map((p) => p[0])), 0);
    const { annees, valeurs } = surAnnees(series.map((s) => s.filter((p) => !periode || p[0] > fin - periode)));
    const inds = ids.map(fiche);
    const { commune, hauteurs } = echelles(inds.map((i) => i.unit), valeurs);

    const surligner = (i: number | null) => racine.querySelectorAll<SVGElement | HTMLElement>("[data-serie]").forEach((e) => e.classList.toggle("crx-efface", i !== null && e.dataset.serie !== String(i)));

    // Liste des indicateurs affichés : dernière valeur, rang mondial, × pour retirer.
    puces.replaceChildren();
    inds.forEach((ind, i) => {
      const t = choisis.get(ind.id)!;
      const p = el("div", `crx-puce crx-t${t}`);
      p.dataset.serie = String(i);
      const x = el("button", "crx-x", "×");
      x.type = "button";
      x.title = x.ariaLabel = `Retirer ${ind.label}`;
      x.addEventListener("click", () => {
        choisis.delete(ind.id);
        void dessiner();
      });
      const e = data[pays]?.[ind.id];
      const ligne = e ? classer(data, ind.id, Object.keys(data)).find((l) => l.iso === pays) : null;
      const total = Object.values(data).filter((d) => d[ind.id]).length;
      const detail = e
        ? `${valeur(ind, e.v)} en ${e.y}${ligne ? ` · ${ligne.rang === 1 ? "1re" : ligne.rang + "e"} valeur la plus haute sur ${total}` : ""}${series[i].length < 2 ? " · pas d'évolution disponible" : ""}`
        : "pas de chiffre pour ce pays";
      p.append(el("i"), el("strong", "", ind.label), x, el("small", "", detail));
      p.addEventListener("pointerenter", () => surligner(i));
      p.addEventListener("pointerleave", () => surligner(null));
      puces.appendChild(p);
    });

    graphe.replaceChildren();
    source.replaceChildren();
    note.textContent = !ids.length
      ? "Ajoutez un indicateur pour tracer sa courbe."
      : commune
        ? ""
        : "Unités différentes : chaque courbe a sa propre échelle (en bas = son plus bas, en haut = son plus haut). Comparez les mouvements ; les vraies valeurs s'affichent au survol.";
    // Les sources des indicateurs ne s'affichent plus ici : elles sont dans la page « Sources » (demande de Martin, 2026-12-29).
    if (annees.length < 2) return;

    // Le dessin prend la largeur réelle de l'écran : texte lisible sur téléphone, pas géant sur ordinateur.
    const L = Math.max(320, Math.min(960, graphe.clientWidth || 640));
    const gauche = commune ? 80 : 70;
    const x = d3.scaleLinear([annees[0], annees[annees.length - 1]], [gauche, L - 14]);
    const nums = hauteurs.flat().filter((v): v is number => v !== null);
    let [bas, haut] = commune ? (d3.extent(nums) as [number, number]) : [0, 100];
    if (bas === haut) [bas, haut] = [bas - 1, haut + 1];
    const y = d3.scaleLinear([bas, haut], [H - 28, 12]);
    if (commune) y.nice();
    const cadre = el("div", "clt-graphe");
    graphe.appendChild(cadre);
    const svg = d3.select(cadre).append("svg").attr("viewBox", `0 0 ${L} ${H}`).attr("role", "img").attr("aria-label", "Évolution des indicateurs choisis");
    for (const t of commune ? y.ticks(5) : [0, 50, 100]) {
      svg.append("line").attr("class", "clt-grille").attr("x1", gauche).attr("x2", L - 14).attr("y1", y(t)).attr("y2", y(t));
      const texte = commune ? formatOwidNumber(t, inds[0].decimals) : t === 0 ? "plus bas" : t === 100 ? "plus haut" : "";
      svg.append("text").attr("class", "clt-axe").attr("x", gauche - 8).attr("y", y(t) + 4).attr("text-anchor", "end").text(texte);
    }
    const pas = annees.length <= 12 ? 1 : annees.length <= 30 ? 5 : 10;
    for (const a of annees.filter((n) => n % pas === 0)) svg.append("text").attr("class", "clt-axe").attr("x", x(a)).attr("y", H - 8).attr("text-anchor", "middle").text(a);
    const trace = d3.line<number | null>().defined((v) => v !== null).x((_, i) => x(annees[i])).y((v) => y(v as number));
    hauteurs.forEach((h, i) => {
      const g = svg.append("g").attr("class", `crx-serie crx-t${choisis.get(ids[i])}`).attr("data-serie", i);
      g.append("path").attr("d", trace(h));
      h.forEach((v, j) => {
        const isole = (h[j - 1] ?? null) === null && (h[j + 1] ?? null) === null;
        if (v !== null && (annees.length <= 25 || isole)) g.append("circle").attr("cx", x(annees[j])).attr("cy", y(v)).attr("r", 3.5);
      });
    });

    const repere = svg.append("line").attr("class", "clt-repere").attr("y1", 12).attr("y2", H - 28).style("display", "none");
    const bulle = el("div", "clt-bulle");
    bulle.hidden = true;
    cadre.appendChild(bulle);
    svg
      .on("pointerleave", () => {
        repere.style("display", "none");
        bulle.hidden = true;
        surligner(null);
      })
      .on("pointermove pointerdown", (ev: PointerEvent) => {
        const [mx, my] = d3.pointer(ev);
        const j = Math.max(0, Math.min(annees.length - 1, Math.round(x.invert(mx)) - annees[0]));
        // La courbe la plus proche du pointeur est mise en avant.
        let proche: number | null = null;
        let ecart = 24;
        hauteurs.forEach((h, i) => {
          if (h[j] !== null && Math.abs(y(h[j] as number) - my) < ecart) [proche, ecart] = [i, Math.abs(y(h[j] as number) - my)];
        });
        surligner(proche);
        repere.style("display", null).attr("x1", x(annees[j])).attr("x2", x(annees[j]));
        bulle.hidden = false;
        bulle.replaceChildren(el("strong", "", String(annees[j])));
        inds.forEach((ind, i) => {
          const l = el("div", `crx-t${choisis.get(ind.id)}${i === proche ? " crx-proche" : ""}`);
          const v = valeurs[i][j];
          l.append(el("i", "crx-point"), `${ind.label} : ${v === null ? "pas de chiffre" : valeur(ind, v)}`);
          bulle.appendChild(l);
        });
        bulle.style.left = `${(x(annees[j]) / L) * 100}%`;
        bulle.classList.toggle("a-gauche", x(annees[j]) > L / 2);
      });

    const detail = el("details", "clt-tableau");
    detail.appendChild(el("summary", "", `Chiffres année par année (${annees[0]}–${annees[annees.length - 1]})`));
    const table = el("table", "clt-annees");
    const tete = table.insertRow();
    tete.appendChild(el("th", "", "Année"));
    inds.forEach((ind) => tete.appendChild(el("th", "", `${ind.label} (${ind.unit})`)));
    [...annees].reverse().forEach((a) => {
      const j = a - annees[0];
      const tr = table.insertRow();
      tr.insertCell().textContent = String(a);
      inds.forEach((ind, i) => (tr.insertCell().textContent = valeurs[i][j] === null ? "—" : formatOwidNumber(valeurs[i][j] as number, ind.decimals)));
    });
    const defilement = el("div", "crx-defile");
    defilement.appendChild(table);
    detail.appendChild(defilement);
    graphe.appendChild(detail);
  }

  selPays.addEventListener("change", () => {
    pays = selPays.value;
    void dessiner();
  });
  ajout.addEventListener("change", () => {
    ajouter(ajout.value);
    void dessiner();
  });

  return {
    element: racine,
    redessiner: () => void dessiner(),
    afficher(c: OwidCategory[], d: OwidData, o: { pays?: string; indicateur?: string | null }) {
      cats = c;
      data = d;
      const liste = deps.getPays().filter((p) => data[p.iso]).sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
      selPays.replaceChildren(...liste.map((p) => new Option(p.nom, p.iso)));
      if (o.pays && data[o.pays]) pays = o.pays;
      selPays.value = pays;
      if (!choisis.size) ajouter(o.indicateur && data[pays]?.[o.indicateur] ? o.indicateur : "pib_par_habitant");
      void dessiner();
    },
  };
}
