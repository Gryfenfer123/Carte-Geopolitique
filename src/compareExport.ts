// ---------------------------------------------------------------------------
// Comparateur de pays + export complet des données
// — nouveau système (session du 2026-10-02, voir PORT_STATUS.md). Trois
// fonctionnalités indépendantes regroupées dans un seul fichier (elles
// partagent peu de code mais sont toutes les trois de petits ajouts isolés,
// pas de raison de multiplier les modules) :
//
// 1. initCompareSystem() — panneau latéral #compare-panel : deux champs de
//    recherche de pays (même principe que #search mais local au panneau,
//    pas de réutilisation directe de src/search.ts qui est câblé sur sa
//    propre modale plein écran) + un tableau comparatif réutilisant les
//    indicateurs déjà chargés par src/indicators.ts (getCountryIndicatorRows,
//    ajouté dans ce fichier pour cette session) plutôt qu'un second modèle
//    de données.
// 2. L'export de la carte en image est dans src/mapExport.ts.
// 3. exportAllData() — un unique fichier JSON regroupant tout ce que
//    l'application connaît (groupes, liens, POI, dossiers, indicateurs),
//    via des requêtes Supabase fraîches plutôt qu'en allant lire les caches
//    internes (privés) des autres modules.
// ---------------------------------------------------------------------------

import { frenchCountryName, flagSvgSpan } from "./countryNames";
import { normalizeSearch } from "./search";

export type CompareCountry = { isoA3: string; slug: string; name: string; continent: string; iso2: string | null };

type IndicatorRow = { id: string; source: string; n: number; category: string; label: string; unit: string; decimals: number; value: number | null; year: number | null };

// ---------------------------------------------------------------------------
// 1. Comparateur
// ---------------------------------------------------------------------------

export function initCompareSystem(deps: {
  getAllCountries: () => CompareCountry[];
  getCountryIndicatorRows: (c: { name: string; iso_a3: string }) => IndicatorRow[];
  formatIndicatorValue: (v: number | null, decimals: number, unit?: string) => string;
}) {
  const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

  const root = document.createElement("div");
  root.innerHTML = `
    <div id="compare-panel" class="panel side-panel">
      <button class="close-x" id="compare-close" aria-label="Fermer">&times;</button>
      <h2>Comparer des pays</h2>
      <p class="muted">Choisissez de deux à quatre pays. Sous chaque chiffre : son année. Cliquez sur un indicateur pour voir son évolution.</p>
      <div class="compare-pickers">
        ${["a", "b", "c", "d"]
          .map(
            (k, n) => `<div class="compare-picker">
          <input type="text" id="compare-input-${k}" placeholder="${["Premier pays…", "Second pays…", "Troisième (facultatif)", "Quatrième (facultatif)"][n]}" autocomplete="off">
          <div class="compare-results" id="compare-results-${k}"></div>
        </div>`
          )
          .join("")}
      </div>
      <div id="compare-table-wrap"></div>
    </div>
  `;
  while (root.firstChild) document.body.appendChild(root.firstChild);

  const choisis: (CompareCountry | null)[] = [null, null, null, null];

  function setupPicker(inputId: string, resultsId: string, onPick: (c: CompareCountry | null) => void) {
    const input = $(inputId) as HTMLInputElement;
    const results = $(resultsId);
    function render() {
      const q = normalizeSearch(input.value.trim());
      results.innerHTML = "";
      if (!q) {
        onPick(null);
        results.classList.remove("open");
        return;
      }
      const matches = deps
        .getAllCountries()
        .map((c) => ({ c, label: frenchCountryName(c.name) }))
        .filter(({ c, label }) => normalizeSearch(label).includes(q) || normalizeSearch(c.name).includes(q))
        .slice(0, 8);
      if (!matches.length) {
        results.classList.remove("open");
        return;
      }
      matches.forEach(({ c, label }) => {
        const btn = document.createElement("button");
        btn.type = "button";
        const flag = flagSvgSpan(c.slug, c.iso2);
        if (flag) btn.appendChild(flag);
        btn.appendChild(document.createTextNode(" " + label));
        btn.addEventListener("click", () => {
          input.value = label;
          results.classList.remove("open");
          onPick(c);
        });
        results.appendChild(btn);
      });
      results.classList.add("open");
    }
    input.addEventListener("input", render);
    input.addEventListener("focus", render);
    document.addEventListener("click", (e) => {
      if (!results.contains(e.target as Node) && e.target !== input) results.classList.remove("open");
    });
  }

  ["a", "b", "c", "d"].forEach((k, i) =>
    setupPicker(`compare-input-${k}`, `compare-results-${k}`, (c) => {
      choisis[i] = c;
      renderTable();
    })
  );

  function renderTable() {
    const wrap = $("compare-table-wrap");
    wrap.innerHTML = "";
    const pays = choisis.filter((c): c is CompareCountry => !!c);
    $("compare-panel").classList.toggle("compare-large", pays.length > 2);
    if (pays.length < 2) return;

    const colonnes = pays.map((c) => deps.getCountryIndicatorRows({ name: c.name, iso_a3: c.isoA3 }));
    const table = document.createElement("table");
    table.className = "compare-table";
    const head = document.createElement("tr");
    head.innerHTML = "<th></th>" + pays.map((c) => `<th>${escapeHtml(frenchCountryName(c.name))}</th>`).join("");
    table.appendChild(head);

    let lastCategory = "";
    colonnes[0].forEach((row, i) => {
      if (row.category !== lastCategory) {
        lastCategory = row.category;
        const catTr = document.createElement("tr");
        catTr.className = "compare-cat-row";
        const td = document.createElement("td");
        td.colSpan = pays.length + 1;
        td.textContent = row.category;
        catTr.appendChild(td);
        table.appendChild(catTr);
      }
      const tr = document.createElement("tr");
      const labelTd = document.createElement("td");
      const lien = document.createElement("button");
      lien.type = "button";
      lien.className = "compare-lien";
      // L'unité n'est pas répétée quand le nom la contient déjà, ni pour les oui/non.
      lien.textContent = row.label + (row.unit && row.unit !== "oui/non" && !row.label.includes(row.unit) ? " (" + row.unit + ")" : "");
      lien.title = "Source : " + row.source + " — voir le classement et l'évolution";
      lien.addEventListener("click", () =>
        document.dispatchEvent(new CustomEvent("classement:ouvrir", { detail: { indicateur: row.id, pays: pays.map((c) => c.isoA3) } }))
      );
      labelTd.appendChild(lien);
      tr.appendChild(labelTd);

      const valeurs = colonnes.map((col) => col[i].value);
      const nombres = valeurs.filter((v): v is number => v !== null);
      const barres = row.unit !== "oui/non" && nombres.length > 1 && nombres.every((v) => v >= 0);
      const max = Math.max(...nombres, 0) || 1;
      colonnes.forEach((col) => {
        const r = col[i];
        const td = document.createElement("td");
        td.textContent = deps.formatIndicatorValue(r.value, r.decimals, r.unit);
        if (r.value !== null) {
          const an = document.createElement("div");
          an.className = "compare-annee";
          an.textContent = String(r.year);
          an.title = r.n > 1 ? `${r.n} sources concordantes` : "source de référence";
          td.appendChild(an);
          if (barres) td.appendChild(compareBar(r.value / max));
        }
        tr.appendChild(td);
      });
      table.appendChild(tr);
    });

    wrap.appendChild(table);
  }

  function compareBar(ratio: number): HTMLElement {
    const bar = document.createElement("div");
    bar.className = "compare-bar";
    const fill = document.createElement("div");
    fill.className = "compare-bar-fill";
    fill.style.width = Math.max(2, Math.round(ratio * 100)) + "%";
    bar.appendChild(fill);
    return bar;
  }

  $("compare-close").addEventListener("click", () => $("compare-panel").classList.remove("open"));

  return {
    openPanel: () => $("compare-panel").classList.add("open"),
    closePanel: () => $("compare-panel").classList.remove("open"),
  };
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

