// Présente « Paramètres » et « Mon compte » comme deux fenêtres identiques. Leur contenu et leur façon de s'ouvrir ne
// changent pas (classe `open` pour l'un, attribut `hidden` pour l'autre) : ce module ne fait que l'habillage, le fond
// voilé et la fermeture commune (croix, clic à côté, touche Échap).
import "./fenetres.css";

export function initFenetres(parametres: HTMLElement): void {
  const compte = document.getElementById("auth-panel");
  if (!compte) return;
  parametres.classList.remove("side-panel");
  compte.classList.add("fenetre");
  parametres.classList.add("fenetre");
  for (const f of [parametres, compte]) {
    f.setAttribute("role", "dialog");
    f.setAttribute("aria-modal", "true");
  }
  compte.setAttribute("aria-label", "Mon compte");
  const titre = document.createElement("h2");
  titre.className = "fen-titre";
  titre.textContent = "Mon compte";
  document.getElementById("auth-panel-body")!.before(titre);
  const voile = document.createElement("div");
  voile.className = "fen-voile";
  document.body.append(voile, compte); // le compte sort du cadre de la carte, pour passer devant le voile

  const ouverte = () => (!compte.hidden ? compte : parametres.classList.contains("open") ? parametres : null);
  const fermer = () => ouverte()?.querySelector<HTMLButtonElement>(":scope > .close-x, :scope > .auth-close")?.click();
  const suivre = () => void (voile.hidden = !ouverte());
  new MutationObserver(suivre).observe(compte, { attributes: true, attributeFilter: ["hidden"] });
  new MutationObserver(suivre).observe(parametres, { attributes: true, attributeFilter: ["class"] });
  suivre();
  voile.addEventListener("click", fermer);
  document.addEventListener("keydown", (e) => {
    // Un texte légal ou une confirmation ouverts par-dessus gardent la main.
    const devant = document.querySelector(".lg-fond, dialog[open]") || document.getElementById("custom-dialog-overlay")?.offsetParent;
    if (e.key === "Escape" && !devant) fermer();
  }, true); // avant que le texte légal ne se ferme : sinon Échap fermerait les deux
}
