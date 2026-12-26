// ---------------------------------------------------------------------------
// Choix facultatif des pays à agrandir en loupe, dans le menu d'export (src/mapExport.ts).
// Le choix est gardé tant que la page reste ouverte.
// ---------------------------------------------------------------------------

import { frenchCountryName } from "./countryNames";

const MAX = 4;

export function createInsetPicker(getFeatures: () => GeoJSON.Feature[]) {
  const chosen = new Map<string, string>(); // code pays → nom français
  const element = document.createElement("div");
  element.className = "export-menu-insets";
  const toggle = document.createElement("button");
  toggle.type = "button";
  const body = document.createElement("div");
  const input = document.createElement("input");
  input.type = "text";
  input.placeholder = "Ajouter un pays…";
  input.setAttribute("list", "export-inset-countries");
  const options = document.createElement("datalist");
  options.id = "export-inset-countries";
  const chips = document.createElement("div");
  body.append(input, options, chips);
  element.append(toggle, body);

  const render = () => {
    toggle.textContent = `Loupes${chosen.size ? ` (${chosen.size})` : ""} ${body.hidden ? "▸" : "▾"}`;
    input.disabled = chosen.size >= MAX;
    chips.replaceChildren(
      ...Array.from(chosen, ([iso, name]) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = `${name} ✕`;
        b.title = "Retirer la loupe";
        b.addEventListener("click", () => {
          chosen.delete(iso);
          render();
        });
        return b;
      })
    );
  };
  const countries = () =>
    getFeatures().map((f) => {
      const p = f.properties as { iso_a3: string; name: string };
      return { iso: p.iso_a3, name: frenchCountryName(p.name) };
    });
  toggle.addEventListener("click", () => {
    body.hidden = !body.hidden;
    if (!body.hidden) {
      const names = countries().map((c) => c.name).sort((a, b) => a.localeCompare(b, "fr"));
      options.replaceChildren(...names.map((n) => new Option(n)));
    }
    render();
  });
  input.addEventListener("input", () => {
    const hit = countries().find((c) => c.name.toLocaleLowerCase("fr") === input.value.trim().toLocaleLowerCase("fr"));
    if (!hit || chosen.size >= MAX) return;
    chosen.set(hit.iso, hit.name);
    input.value = "";
    render();
  });
  body.hidden = true;
  render();

  return {
    element,
    selected: () => Array.from(chosen.keys()),
    close: () => {
      body.hidden = true;
      render();
    },
  };
}
