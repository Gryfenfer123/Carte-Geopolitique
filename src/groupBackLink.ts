// Barre « ← Retour à <organisation> » en haut de la fiche d'un pays.
//
// Cas visé : on regarde une organisation (ex. l'Union européenne), on clique la France sur la
// carte → le panneau Groupes se ferme et la fiche de la France s'ouvre. Sans cette barre, il
// fallait rouvrir « Groupes » à la main. Avec elle, un clic ramène à la page de l'organisation.
//
// Aucune dépendance au DOM des autres modules, sauf les trois identifiants de panneaux.
// La logique de décision (« vient-on d'une organisation ? ») est isolée dans `decideBackTarget`
// pour pouvoir être testée sans navigateur.

/** Délai max entre la fermeture du panneau Groupes et l'ouverture de la fiche pour dire « c'est le même geste ». */
export const BACK_WINDOW_MS = 600;

export interface BackState {
  /** Organisation affichée quand le panneau Groupes s'est fermé (null = aucune). */
  orgAtClose: string | null;
  /** Instant (ms) de la fermeture du panneau Groupes. */
  closedAt: number;
}

/** Renvoie l'organisation vers laquelle proposer un retour, ou null. Pure. */
export function decideBackTarget(state: BackState, now: number): string | null {
  if (!state.orgAtClose) return null;
  return now - state.closedAt <= BACK_WINDOW_MS ? state.orgAtClose : null;
}

export interface BackLinkApi {
  /** Organisation actuellement ouverte dans l'annuaire (null si on est sur la liste). */
  selectedOrg: () => string | null;
  /** Nom à afficher pour une organisation. */
  orgName: (id: string) => string | null;
  /** Rouvre le panneau Groupes sur cette organisation (et recadre la carte). */
  reopenOrg: (id: string) => void;
}

const BAR_ID = "fiche-back-to-org";

/** Retour armé par la petite fiche d'organisation : « on vient de cliquer un membre dans cette fiche ». */
let armed: { orgId: string; reopen: () => void; at: number } | null = null;

/** Appelé juste avant d'ouvrir la fiche d'un pays depuis la petite fiche d'une organisation. */
export function armBackLink(orgId: string, reopen: () => void): void {
  armed = { orgId, reopen, at: Date.now() };
}

/** Un retour armé ne vaut que pour l'ouverture de fiche qui suit immédiatement le clic. */
export const ARMED_WINDOW_MS = 1500;

export function initGroupBackLink(api: BackLinkApi): void {
  const groupsPanel = document.getElementById("groups-panel");
  const fichePanel = document.getElementById("fiche-panel");
  if (!groupsPanel || !fichePanel) return;

  const state: BackState = { orgAtClose: null, closedAt: 0 };

  function removeBar() {
    document.getElementById(BAR_ID)?.remove();
  }

  function showBar(orgId: string, reopen?: () => void) {
    const name = api.orgName(orgId);
    if (!name || !fichePanel) return;
    removeBar();
    const bar = document.createElement("button");
    bar.type = "button";
    bar.id = BAR_ID;
    bar.className = "gd-backbar";
    bar.textContent = `← Retour à ${name}`;
    bar.addEventListener("click", () => {
      removeBar();
      fichePanel.classList.remove("open");
      if (reopen) reopen();
      else api.reopenOrg(orgId);
    });
    const close = document.getElementById("fiche-close");
    // Juste après la croix de fermeture, avant le titre du pays.
    if (close && close.parentElement === fichePanel) close.after(bar);
    else fichePanel.prepend(bar);
  }

  // 1) On note l'organisation affichée au moment où le panneau Groupes se ferme.
  let groupsWasOpen = groupsPanel.classList.contains("open");
  new MutationObserver(() => {
    const open = groupsPanel.classList.contains("open");
    if (groupsWasOpen && !open) {
      state.orgAtClose = api.selectedOrg();
      state.closedAt = Date.now();
    }
    if (!groupsWasOpen && open) {
      state.orgAtClose = null;
      removeBar();
    }
    groupsWasOpen = open;
  }).observe(groupsPanel, { attributes: true, attributeFilter: ["class"] });

  // 2) Quand la fiche s'ouvre dans la foulée, on propose le retour ; sinon on enlève la barre.
  let ficheWasOpen = fichePanel.classList.contains("open");
  new MutationObserver(() => {
    const open = fichePanel.classList.contains("open");
    if (!ficheWasOpen && open) {
      const target = decideBackTarget(state, Date.now());
      const arm = armed && Date.now() - armed.at <= ARMED_WINDOW_MS ? armed : null;
      armed = null;
      if (arm) showBar(arm.orgId, arm.reopen);
      else if (target) showBar(target);
      else removeBar();
      state.orgAtClose = null;
    }
    if (ficheWasOpen && !open) removeBar();
    ficheWasOpen = open;
  }).observe(fichePanel, { attributes: true, attributeFilter: ["class"] });
}
