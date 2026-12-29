// Les préférences suivent le compte (métadonnées Supabase Auth, que seule la personne peut modifier : ni table ni
// migration, comme le thème jour/nuit). Sans compte, elles restent dans le navigateur.
import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { DEFAUTS, lirePreferences, type Preferences } from "./modele";

const CLE_VISITEUR = "atlas-preferences-visiteur";
const CLE_META = "preferences";

let courantes: Preferences = { ...DEFAUTS };
let compte: string | null = null;
let client: SupabaseClient | null = null;
let enregistre: Promise<unknown> = Promise.resolve();
const suivis = new Set<(p: Preferences, erreur: boolean) => void>();
let erreur = false;

function visiteur(): Preferences {
  try {
    return lirePreferences(JSON.parse(localStorage.getItem(CLE_VISITEUR) ?? "null"));
  } catch {
    return { ...DEFAUTS };
  }
}
const prevenir = () => suivis.forEach((f) => f(courantes, erreur));
function poser(p: Preferences) {
  courantes = p;
  prevenir();
}

export const preferences = () => courantes;
export function suivrePreferences(f: (p: Preferences, erreur: boolean) => void): void {
  suivis.add(f);
  f(courantes, erreur);
}

export function changerPreferences(partiel: Partial<Preferences>): void {
  erreur = false;
  poser({ ...courantes, ...partiel });
  const valeurs = courantes;
  if (!compte || !client) {
    try {
      localStorage.setItem(CLE_VISITEUR, JSON.stringify(valeurs));
    } catch {
      /* stockage bloqué : vaut pour cette visite */
    }
    return;
  }
  const c = client;
  enregistre = enregistre
    .then(() => c.auth.updateUser({ data: { [CLE_META]: valeurs } }))
    .then((r) => {
      erreur = !!(r as { error: unknown }).error;
      if (erreur) prevenir();
    })
    .catch(() => {
      erreur = true;
      prevenir();
    });
}

/** À appeler une fois au démarrage. */
export function suivreCompte(supabase: SupabaseClient): void {
  client = supabase;
  poser(visiteur());
  const duCompte = (s: Session) => lirePreferences(s.user.user_metadata?.[CLE_META]);
  supabase.auth.onAuthStateChange((_e, session) => {
    if (!session) {
      // Déconnexion : la personne suivante ne doit pas hériter des réglages du compte.
      if (compte) {
        compte = null;
        poser(visiteur());
      }
      return;
    }
    if (session.user.id === compte) return;
    compte = session.user.id;
    poser(duCompte(session));
    // La session gardée sur l'appareil peut dater : on relit le compte (hors du rappel d'authentification).
    window.setTimeout(async () => {
      const id = compte;
      const { data } = await supabase.auth.getUser();
      if (data.user && data.user.id === id && compte === id) poser(lirePreferences(data.user.user_metadata?.[CLE_META]));
    }, 0);
  });
}
