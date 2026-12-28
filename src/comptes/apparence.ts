// Thème clair / sombre rattaché au compte.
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
let enEchec = false;
const suivis = new Set<() => void>(); // écrans à rafraîchir
let branche = false;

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
  suivis.forEach((f) => f());
}

/** À appeler une fois au démarrage. */
export function suivreThemeDuCompte(supabase: SupabaseClient): void {
  onThemeChange((t) => {
    if (!compte) { retenirVisiteur(t); return; }
    if (t === voulu) return;
    voulu = t;
    enregistre = enregistre.then(async () => {
      const { error } = await supabase.auth.updateUser({ data: { [CLE_META]: t } });
      enEchec = !!error;
      if (error) console.error("Thème non enregistré dans le compte :", error.message);
      suivis.forEach((f) => f());
    }).catch(() => { enEchec = true; suivis.forEach((f) => f()); });
  });

  supabase.auth.onAuthStateChange((_evenement, session) => {
    if (!session) {
      // Déconnexion : la personne suivante ne doit pas hériter du choix du compte.
      if (compte) { compte = null; appliquer(themeVisiteur()); }
      return;
    }
    if (session.user.id === compte) return;
    compte = session.user.id;
    enEchec = false;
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

/** Bloc « Apparence » de la fenêtre « Mon compte ». */
export function blocApparence(): HTMLElement {
  const bloc = document.createElement("fieldset");
  bloc.className = "cpt-bloc cpt-apparence";
  const titre = document.createElement("legend");
  titre.textContent = "Apparence";
  bloc.appendChild(titre);
  const boutons = (["jour", "nuit"] as const).map((t) => {
    const l = document.createElement("label");
    const r = document.createElement("input");
    r.type = "radio";
    r.name = "apparence";
    r.value = t;
    r.addEventListener("change", () => setTheme(t));
    l.append(r, t === "jour" ? " Mode clair" : " Mode sombre");
    bloc.appendChild(l);
    return r;
  });
  const note = document.createElement("p");
  note.className = "cpt-aide";
  note.setAttribute("role", "status");
  bloc.appendChild(note);
  const maj = () => {
    boutons.forEach((r) => { r.checked = r.value === currentTheme(); });
    note.textContent = enEchec
      ? "Le choix n'a pas pu être enregistré dans votre compte : réessayez."
      : "Ce choix ne concerne que votre compte et vous suit sur vos appareils.";
  };
  maj();
  suivis.clear(); // un seul bloc affiché à la fois
  suivis.add(maj);
  if (!branche) { branche = true; onThemeChange(() => suivis.forEach((f) => f())); } // bouton lune / soleil
  return bloc;
}
