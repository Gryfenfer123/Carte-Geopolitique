// Confirmation commune à TOUTES les suppressions (demande de Martin, 2026-12-29) : fenêtre, rappel de ce qui part, et bouton
// rouge à maintenir 3 secondes. Ne supprime rien : répond oui/non, et l'appelant garde sa logique et ses droits.
// TOUTE nouvelle suppression doit passer par confirmerSuppression() (docs/CONVENTIONS.md).
import "./confirmerSuppression.css";

export const DUREE_MAINTIEN = 3000;
/** Retirer un favori : geste plus court (demande de Martin, 2026-12-30). */
export const DUREE_MAINTIEN_FAVORI = 1500;

export type Suppression = {
  /** Ce qui va disparaître, nommé clairement. */
  titre: string;
  /** Étendue : ce qui part avec, ce qui reste. */
  details?: string;
  /** « retirer » quand l'élément existe encore ailleurs ou que le retrait peut s'annuler. */
  retrait?: boolean;
  /** Durée du maintien, en millisecondes (3 secondes par défaut). */
  duree?: number;
  /** Champ supplémentaire (ex. choix d'un thème d'accueil) ; `pret` dit si l'on peut confirmer. */
  champ?: HTMLElement;
  pret?: () => boolean;
};

let ouverte = false;
let confirmeeA = 0;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, classe?: string, texte?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texte !== undefined) e.textContent = texte;
  return e;
}

/** Retour visuel quand la base a bien effacé quelque chose après une confirmation (signal envoyé par dbGuard.ts). */
window.addEventListener("atlas:supprime", () => {
  if (Date.now() - confirmeeA > 15000) return; // suppression interne (annulation d'une création ratée…) : rien à annoncer
  confirmeeA = 0;
  const t = el("div", "sup-toast", "Suppression effectuée");
  t.setAttribute("role", "status");
  document.body.appendChild(t);
  window.setTimeout(() => t.remove(), 3000);
});

export function confirmerSuppression(s: Suppression): Promise<boolean> {
  if (ouverte) return Promise.resolve(false); // jamais deux fenêtres, donc jamais deux suppressions
  ouverte = true;
  const verbe = s.retrait ? "retirer" : "supprimer";
  const duree = s.duree ?? DUREE_MAINTIEN;
  const d = el("dialog", "sup-fenetre");
  d.style.setProperty("--sup-duree", `${duree}ms`);
  const titre = el("h3", undefined, s.titre);
  titre.id = "sup-titre";
  d.setAttribute("aria-labelledby", titre.id);
  d.appendChild(titre);
  if (s.details) d.appendChild(el("p", undefined, s.details));
  d.appendChild(el("p", "sup-alerte", s.retrait ? "Vérifiez avant de confirmer." : "Cette suppression peut être définitive."));
  if (s.champ) d.appendChild(s.champ);

  const texte = el("span", "sup-texte", `Maintenir pour ${verbe}`);
  const fort = el("button", "sup-maintenir");
  fort.type = "button";
  fort.append(el("span", "sup-jauge"), texte);
  const annuler = el("button", "sup-annuler", "Annuler");
  annuler.type = "button";
  const actions = el("div", "sup-actions");
  actions.append(annuler, fort);
  d.appendChild(actions);

  return new Promise((resoudre) => {
    let minuteur = 0;
    let compte = 0;
    let fini = false;
    const relacher = () => {
      if (fini) return;
      window.clearTimeout(minuteur);
      window.clearInterval(compte);
      minuteur = 0;
      fort.classList.remove("tenu");
      texte.textContent = `Maintenir pour ${verbe}`;
    };
    const terminer = (oui: boolean) => {
      if (fini) return;
      relacher();
      fini = true;
      ouverte = false;
      if (oui) confirmeeA = Date.now();
      window.removeEventListener("blur", relacher);
      d.close();
      d.remove();
      resoudre(oui);
    };
    const tenir = () => {
      if (fini || minuteur || fort.disabled) return;
      const debut = Date.now();
      fort.classList.add("tenu");
      const afficher = () => (texte.textContent = `Continuez… ${Math.max(1, Math.ceil((duree - (Date.now() - debut)) / 1000))} s`);
      afficher();
      compte = window.setInterval(afficher, 100);
      minuteur = window.setTimeout(() => terminer(true), duree);
    };

    fort.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      fort.focus();
      fort.setPointerCapture?.(e.pointerId);
      tenir();
    });
    fort.addEventListener("pointermove", (e) => {
      const r = fort.getBoundingClientRect(); // le doigt ou la souris sort du bouton : on abandonne
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) relacher();
    });
    for (const nom of ["pointerup", "pointercancel", "lostpointercapture", "blur"]) fort.addEventListener(nom, relacher);
    fort.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault(); // un appui bref ne doit jamais « cliquer »
      if (!e.repeat) tenir();
    });
    fort.addEventListener("keyup", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        relacher();
      }
    });
    fort.addEventListener("contextmenu", (e) => e.preventDefault()); // appui long sur écran tactile
    window.addEventListener("blur", relacher);
    annuler.addEventListener("click", () => terminer(false));
    d.addEventListener("cancel", (e) => {
      e.preventDefault();
      terminer(false);
    }); // Échap
    // La fenêtre ne doit pas déclencher les raccourcis ni les fermetures « clic à côté » de l'écran dessous.
    for (const nom of ["click", "pointerdown", "mousedown", "keydown", "keyup"]) d.addEventListener(nom, (e) => e.stopPropagation());
    if (s.champ && s.pret) {
      const maj = () => {
        relacher();
        fort.disabled = !s.pret!();
      };
      s.champ.addEventListener("change", maj);
      maj();
    }
    document.body.appendChild(d);
    d.showModal();
    annuler.focus();
  });
}
