// Thème clair / sombre rattaché au compte (le choix se fait avec le bouton lune / soleil du site ; plus de réglage dans « Mon compte », demande de Martin le 2026-12-30).
// POURQUOI : le choix doit suivre la personne d'un appareil à l'autre sans toucher à l'affichage des autres.
// Il est rangé dans les « métadonnées » de son propre compte (Supabase Auth) : elle seule peut les modifier,
// et aucune table ni migration n'est nécessaire. Sans compte, le choix reste dans le navigateur.
import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { currentTheme, onThemeChange, setTheme, type ThemeName } from "../design/theme";

const CLE_VISITEUR = "atlas-theme-visiteur";
const CLE_META = "theme";

let compte: string | null = null;   // identifiant du compte connecté
let voulu: ThemeName = "jour";      // dernier thème connu du compte
let enregistre = Promise.resolve(); // les enregistrements se font l'un après l'autre

const lireTheme = (session: Session): ThemeName => (session.user.user_metadata?.[CLE_META] === "nuit" ? "nuit" : "jour");

function themeVisiteur(): ThemeName {
  try { return localStorage.getItem(CLE_VISITEUR) === "nuit" ? "nuit" : "jour"; } catch { return "jour"; }
}
function retenirVisiteur(t: ThemeName) {
  try { localStorage.setItem(CLE_VISITEUR, t); } catch { /* stockage bloqué : vaut pour cette visite */ }
}

function appliquer(t: ThemeName) {
  voulu = t; // posé avant setTheme : ce changement vient du compte, rien à réenregistrer
  if (currentTheme() !== t) setTheme(t);
}

/** À appeler une fois au démarrage. */
export function suivreThemeDuCompte(supabase: SupabaseClient): void {
  onThemeChange((t) => {
    if (!compte) { retenirVisiteur(t); return; }
    if (t === voulu) return;
    voulu = t;
    enregistre = enregistre.then(async () => {
      const { error } = await supabase.auth.updateUser({ data: { [CLE_META]: t } });
      if (error) console.error("Thème non enregistré dans le compte :", error.message);
    }).catch(() => { /* non enregistré : le choix reste valable sur cet appareil */ });
  });

  supabase.auth.onAuthStateChange((_evenement, session) => {
    if (!session) {
      // Déconnexion : la personne suivante ne doit pas hériter du choix du compte.
      if (compte) { compte = null; appliquer(themeVisiteur()); }
      return;
    }
    if (session.user.id === compte) return;
    compte = session.user.id;
    appliquer(lireTheme(session));
    // La session gardée sur l'appareil peut dater : on relit le compte (choix fait ailleurs).
    // Hors du rappel d'authentification (un appel direct ici bloquerait la bibliothèque).
    window.setTimeout(async () => {
      const id = compte;
      const { data } = await supabase.auth.getUser();
      if (data.user && data.user.id === id && compte === id) appliquer(data.user.user_metadata?.[CLE_META] === "nuit" ? "nuit" : "jour");
    }, 0);
  });
}
