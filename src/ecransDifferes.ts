// Branchement des grands écrans chargés à la demande (arbres, frises, carte historique).
// Chaque écran garde sa place dans la page (une « ancre » posée au démarrage), pour que
// l'ordre d'empilement soit le même que s'il avait été créé tout de suite.
import { uneSeuleFois } from "./chargementDiffere";
import type { initGenealogySystem } from "./genealogy";
import type { initTimelineSystem } from "./frise";
import type { DepsPages } from "./tableauPages";

type Arbre = ReturnType<typeof initGenealogySystem>;
type Frise = ReturnType<typeof initTimelineSystem>;
const ancre = (nom: string) => document.body.appendChild(document.createComment(nom));

export function genealogieDifferee(deps: Parameters<typeof initGenealogySystem>[0], echec: () => void) {
  const place = ancre("arbres");
  let chargee: Arbre | null = null;
  let demande = 0; // une fermeture pendant le chargement annule l'ouverture en attente
  const charger = uneSeuleFois(async () => (chargee = (await import("./genealogy")).initGenealogySystem(deps, place)), echec);
  return {
    openForOwner: async (owner: Parameters<Arbre["openForOwner"]>[0]) => {
      const numero = ++demande;
      const systeme = await charger();
      if (numero === demande) await systeme.openForOwner(owner);
    },
    focusMember: (id: string) => chargee?.focusMember(id),
    closeView: () => {
      demande++;
      chargee?.closeView();
    },
  };
}

export function friseDifferee(deps: Parameters<typeof initTimelineSystem>[0], echec: () => void) {
  const place = ancre("frises");
  const charger = uneSeuleFois(async () => (await import("./frise")).initTimelineSystem(deps, place), echec);
  return {
    openForEntry: async (id: string) => (await charger()).openForEntry(id),
    openForFiche: async (id: string) => (await charger()).openForFiche(id),
    placeFiche: async (id: string, titre: Parameters<Frise["placeFiche"]>[1]) => (await charger()).placeFiche(id, titre),
  };
}

/** Tableau blanc « Favoris » : le code n'est téléchargé qu'au premier clic. */
export function tableauDiffere(deps: DepsPages, echec: () => void) {
  const charger = uneSeuleFois(async () => {
    const [{ initTableau }, { listerPages }] = await Promise.all([import("./tableau"), import("./tableauPages")]);
    return initTableau({ supabase: deps.supabase, pages: () => listerPages(deps) });
  }, echec);
  return () => void charger().then((t) => t.ouvrir()).catch(() => {});
}

/** Pose le bouton « Vue historique » (l'écran lui-même n'est créé qu'au premier clic). */
export function installerHistorique(echec: () => void) {
  const place = ancre("vue historique");
  const enveloppe = document.body.appendChild(document.createElement("div"));
  enveloppe.id = "historical-toggle";
  enveloppe.className = "panel";
  enveloppe.innerHTML = `<button id="historical-toggle-btn" title="Vue historique" aria-label="Vue historique"><svg class="icon-svg" style="width:17px;height:17px;" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg></button>`;
  const bouton = document.getElementById("historical-toggle-btn")!;
  const charger = uneSeuleFois(() => import("./historicalMap"), echec);
  let enCours = false;
  async function premiereOuverture() {
    if (enCours) return;
    enCours = true;
    try {
      const module = await charger();
      bouton.removeEventListener("click", premiereOuverture);
      module.initHistoricalMapSystem(place).ouvrir();
    } catch {
      enCours = false;
    }
  }
  bouton.addEventListener("click", premiereOuverture);
}

/** Une fois le site affiché et au calme, télécharge le code (sans rien exécuter ni afficher). */
export function prechargerEcransDifferes() {
  window.addEventListener("load", () => {
    setTimeout(() => {
      for (const precharger of [() => import("./genealogy"), () => import("./frise"), () => import("./historicalMap")]) void precharger().catch(() => {});
    }, 3000);
  });
}
