// Sauvegarde automatique du tableau « Favoris ». Deux niveaux :
//  - toujours une copie sur l'appareil (rien n'est perdu si le réseau coupe) ;
//  - pour un compte connecté, la table favorite_boards (favoris_v1.sql), une ligne par compte.
// Règle : on n'écrase jamais un tableau du compte plus récent avec une copie ancienne de l'appareil.

import type { SupabaseClient } from "@supabase/supabase-js";
import { lire, vide, type Tableau } from "./tableauModel";

export type Etat = "enregistre" | "en-cours" | "appareil" | "hors-ligne" | "erreur";
type Local = { data: Tableau; base: string | null; enAttente: boolean };

const cle = (uid: string | null) => "atlas-tableau:" + (uid ?? "anonyme");

function lireLocal(uid: string | null): Local | null {
  try {
    const brut = localStorage.getItem(cle(uid));
    if (!brut) return null;
    const l = JSON.parse(brut) as Local;
    return { data: lire(l.data), base: l.base ?? null, enAttente: !!l.enAttente };
  } catch {
    return null;
  }
}
function ecrireLocal(uid: string | null, l: Local): boolean {
  try {
    localStorage.setItem(cle(uid), JSON.stringify(l));
    return true;
  } catch {
    return false;
  }
}

export function creerStockage(supabase: SupabaseClient, surEtat: (e: Etat, detail?: string) => void) {
  let uid: string | null = null;
  let local: Local = { data: vide(), base: null, enAttente: false };
  let minuterie: number | undefined;
  let file: Promise<void> = Promise.resolve(); // les envois se font un par un

  /** null = impossible de lire le compte et aucune copie ici : ne surtout rien enregistrer. */
  async function charger(utilisateur: string | null): Promise<Tableau | null> {
    await envoyer();
    uid = utilisateur;
    const ici = lireLocal(uid);
    local = ici ?? { data: vide(), base: null, enAttente: false };
    if (!uid) {
      surEtat("appareil");
      return local.data;
    }
    const { data: ligne, error } = await supabase.from("favorite_boards").select("data, updated_at").eq("user_id", uid).maybeSingle();
    if (error) {
      surEtat("hors-ligne");
      // Table pas encore créée (42P01 / PGRST205) : on travaille sur l'appareil, l'envoi se fera plus tard.
      const absente = error.code === "42P01" || error.code === "PGRST205";
      return ici || absente ? local.data : null;
    }
    const distant = ligne ? (ligne.updated_at as string) : null;
    if (ici?.enAttente && distant === ici.base) {
      programmer(0);
    } else if (ligne) {
      if (ici?.enAttente) {
        // Modifié ailleurs entre-temps : la version du compte gagne, celle d'ici est mise de côté.
        try {
          localStorage.setItem(cle(uid) + ":copie", JSON.stringify(ici.data));
        } catch {
          /* mémoire pleine : rien à faire de plus */
        }
      }
      local = { data: lire(ligne.data), base: distant, enAttente: false };
      ecrireLocal(uid, local);
      surEtat("enregistre");
    } else {
      // Premier passage sur ce compte : on reprend le tableau préparé avant la connexion, s'il y en a un.
      const anonyme = ici ? null : lireLocal(null);
      if (anonyme) {
        local = { data: anonyme.data, base: null, enAttente: true };
        if (ecrireLocal(uid, local)) localStorage.removeItem(cle(null));
      }
      if (local.enAttente) programmer(0);
      else surEtat("enregistre");
    }
    return local.data;
  }

  function programmer(delai = 900) {
    window.clearTimeout(minuterie);
    minuterie = window.setTimeout(() => void envoyer(), delai);
  }

  function enregistrer(t: Tableau) {
    local = { data: t, base: local.base, enAttente: true };
    const garde = ecrireLocal(uid, local);
    if (!uid) {
      surEtat(garde ? "appareil" : "erreur");
      return;
    }
    surEtat("en-cours");
    programmer();
  }

  /** Envoie tout de suite ce qui attend (fermeture du tableau, onglet masqué). */
  function envoyer(): Promise<void> {
    window.clearTimeout(minuterie);
    file = file.then(async () => {
      if (!uid || !local.enAttente) return;
      const moi = uid;
      const paquet = local;
      const { data, error } = await supabase
        .from("favorite_boards")
        .upsert({ user_id: moi, data: paquet.data, updated_at: new Date().toISOString() })
        .select("updated_at")
        .single();
      if (moi !== uid) return;
      if (error) {
        surEtat("hors-ligne");
        return;
      }
      // Une modification faite pendant l'envoi reste en attente.
      local = { data: local.data, base: data.updated_at as string, enAttente: local !== paquet };
      ecrireLocal(uid, local);
      surEtat(local.enAttente ? "en-cours" : "enregistre");
    });
    return file;
  }

  return { charger, enregistrer, envoyer, enAttente: () => !!uid && local.enAttente };
}
