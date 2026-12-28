// Liste « Affiché sur la carte » : l'indicateur, les flux de réfugiés et les organisations activés, chacun avec
// son × pour le retirer, et « Tout effacer » dès qu'il y en a plusieurs. Les couches de la « Légende »
// (capitales, ports, câbles…) sont indépendantes : ce module n'y touche pas, ni au zoom, ni aux données.
import "./couchesActives.css";

export function initCouchesActives(deps: {
  indicateurs: {
    getSelected: () => { cat: string | null; ind: string | null };
    getSelectedLabel: () => string | null;
    selectIndicator: (cat: string | null, ind: string | null) => void;
    onSelectionChange: (cb: () => void) => void;
  };
  flux: { resume: () => { titre: string; detail: string } | null; arreter: () => void; onChange: (cb: () => void) => void };
  groupes: { highlightedCount: () => number; clearHighlights: () => void };
}) {
  const boite = document.createElement("section");
  boite.id = "couches-actives";
  boite.setAttribute("aria-label", "Affiché sur la carte");
  boite.innerHTML = `
    <div class="couches-tete"><span>Affiché sur la carte</span><button type="button" class="couches-tout">Tout effacer</button></div>
    <div class="couches-donnees"></div>`;
  document.body.appendChild(boite);
  const tout = boite.querySelector<HTMLButtonElement>(".couches-tout")!;
  const donnees = boite.querySelector<HTMLElement>(".couches-donnees")!;
  // La légende des organisations (src/groups.ts, qui porte leurs ×) prend place dans la même boîte.
  const legendeGroupes = document.getElementById("group-legend");
  if (legendeGroupes) boite.appendChild(legendeGroupes);

  const retirerIndicateur = () => deps.indicateurs.selectIndicator(deps.indicateurs.getSelected().cat, null);

  function ligne(titre: string, detail: string | null, retirer: () => void): HTMLElement {
    const div = document.createElement("div");
    div.className = "couche";
    const nom = document.createElement("span");
    nom.textContent = titre;
    const x = document.createElement("button");
    x.type = "button";
    x.className = "couche-x";
    x.textContent = "×";
    x.title = x.ariaLabel = `Retirer ${titre} de la carte`;
    x.addEventListener("click", retirer);
    div.append(nom, x);
    if (detail) {
      const note = document.createElement("small");
      note.textContent = detail;
      div.appendChild(note);
    }
    return div;
  }

  function actualiser() {
    const indicateur = deps.indicateurs.getSelectedLabel();
    const flux = deps.flux.resume();
    const lignes: HTMLElement[] = [];
    if (indicateur) lignes.push(ligne(indicateur, null, retirerIndicateur));
    if (flux) lignes.push(ligne(flux.titre, flux.detail, deps.flux.arreter));
    donnees.replaceChildren(...lignes);
    const total = lignes.length + deps.groupes.highlightedCount();
    boite.hidden = total === 0;
    tout.hidden = total < 2;
  }

  tout.addEventListener("click", () => {
    deps.flux.arreter();
    if (deps.indicateurs.getSelected().ind) retirerIndicateur();
    deps.groupes.clearHighlights();
  });
  deps.indicateurs.onSelectionChange(actualiser);
  deps.flux.onChange(actualiser);
  actualiser();
  return { actualiser };
}
