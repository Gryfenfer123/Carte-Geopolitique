// Où sont rangés les choix de couleurs : dans le compte de la personne (métadonnées Supabase Auth, qu'elle
// seule peut modifier), ou dans le navigateur quand elle n'est pas connectée. Jamais partagé avec les autres.
import type { Session, SupabaseClient } from "@supabase/supabase-js";
import type { Perso } from "./couleursPersoModel";

const CLE_VISITEUR = "atlas-couleurs-carte";
const CLE_META = "couleurs_carte";

function lireVisiteur(): Perso {
  try { return JSON.parse(localStorage.getItem(CLE_VISITEUR) ?? "{}") as Perso; } catch { return {}; }
}

export function rangementCouleurs(supabase: SupabaseClient, changer: (perso: Perso) => void) {
  let compte: string | null = null;
  let courant: Perso = lireVisiteur();
  let attente: number | undefined;
  let file = Promise.resolve();

  const duCompte = (s: Session) => (s.user.user_metadata?.[CLE_META] ?? {}) as Perso;

  supabase.auth.onAuthStateChange((_evenement, session) => {
    const id = session?.user.id ?? null;
    if (id === compte) return; // même personne : nos propres enregistrements ne doivent rien redessiner
    window.clearTimeout(attente); // un réglage en attente ne doit pas partir dans un autre compte
    compte = id;
    courant = session ? duCompte(session) : lireVisiteur();
    changer(courant);
    if (!session) return;
    // La session gardée sur l'appareil peut dater : on relit le compte, hors du rappel d'authentification.
    window.setTimeout(async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user || data.user.id !== id || compte !== id) return;
      courant = (data.user.user_metadata?.[CLE_META] ?? {}) as Perso;
      changer(courant);
    }, 0);
  });

  return {
    lire: () => courant,
    enregistrer(perso: Perso) {
      courant = perso;
      if (!compte) {
        try { localStorage.setItem(CLE_VISITEUR, JSON.stringify(perso)); } catch { /* vaut pour cette visite */ }
        return;
      }
      const pour = compte;
      window.clearTimeout(attente); // la roue des couleurs envoie un changement à chaque mouvement
      attente = window.setTimeout(() => {
        file = file.then(async () => {
          if (compte !== pour) return;
          const { error } = await supabase.auth.updateUser({ data: { [CLE_META]: perso } });
          if (error) console.error("Couleurs non enregistrées dans le compte :", error.message);
        }).catch((e) => console.error("Couleurs non enregistrées dans le compte :", e));
      }, 600);
    },
  };
}
