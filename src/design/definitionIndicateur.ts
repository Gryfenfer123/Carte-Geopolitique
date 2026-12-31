// « C'est quoi ? » sous la légende : la définition de l'indicateur affiché, avec sa source.
import "./definitionIndicateur.css";

type Definition = { texte: string; source: string; url: string };

let fichier: Promise<Record<string, Definition>> | null = null;
const charger = () =>
  (fichier ??= fetch(import.meta.env.BASE_URL + "data/definitions_indicateurs.json").then((r) => r.json()));

export function blocDefinition(): { element: HTMLElement; montrer: (id: string | null) => void } {
  const element = document.createElement("details");
  element.className = "pi-def";
  element.hidden = true;
  const titre = document.createElement("summary");
  titre.textContent = "C'est quoi ?";
  const texte = document.createElement("p");
  const lien = document.createElement("a");
  lien.target = "_blank";
  lien.rel = "noopener";
  element.append(titre, texte, lien);

  let courant: string | null = null;
  return {
    element,
    montrer(id) {
      if (id === courant) return;
      courant = id;
      element.hidden = true;
      element.open = false;
      if (!id) return;
      charger()
        .then((tout) => {
          const d = tout[id];
          if (!d || id !== courant) return; // pas encore de définition : pas de bouton
          texte.textContent = d.texte;
          lien.textContent = "Source : " + d.source;
          lien.href = d.url;
          element.hidden = false;
        })
        .catch(() => (fichier = null));
    },
  };
}
