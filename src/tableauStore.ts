// Sauvegarde automatique du tableau « Favoris ». Deux niveaux :
//  - toujours une copie sur l'appareil (rien n'est perdu si le réseau coupe) ;
//  - pour un compte connecté, la table favorite_boards (favoris_v1.sql), une ligne par compte.
// Règle : on n'écrase jamais ce qui a changé ailleurs. Chaque envoi vérifie la date de la version du compte ;
// si elle a bougé, les deux versions sont réunies (tableauModel.fusion) puis renvoyées.

import type { SupabaseClient } from "@supabase/supabase-js";
import { fusion, lire, vide, type Tableau } from "./tableauModel";

export type Etat = "enregistre" | "en-cours" | "appareil" | "hors-ligne" | "erreur";
type Local = { data: Tableau; base: string | null; socle: Tableau | null; enAttente: boolean };

const cle = (uid: string | null) => "atlas-tableau:" + (uid ?? "anonyme");
const copie = (t: Tableau): Tableau => JSON.parse(JSON.stringify(t)) as Tableau;
const rempli = (t: Tableau) => t.cartes.length > 0 || t.espaces.length > 0;

function lireLocal(uid: string | null): Local | null {
  try {
    const brut = localStorage.getItem(cle(uid));
    if (!brut) return null;
    const l = JSON.parse(brut) as Local;
    return { data: lire(l.data), base: l.base ?? null, socle: l.socle ? lire(l.socle) : null, enAttente: !!l.enAttente };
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
const neuf = (): Local => ({ data: vide(), base: null, socle: null, enAttente: false });

/** `surRemplace` : le tableau a changé de l'extérieur (autre appareil, autre onglet). */
export function creerStockage(supabase: SupabaseClient, surEtat: (e: Etat) => void, surRemplace: (t: Tableau) => void) {
  let uid: string | null = null;
  let local: Local = neuf();
  let minuterie: number | undefined;
  let version = 0; // compte les modifications, pour repérer celles faites pendant un envoi
  let file: Promise<void> = Promise.resolve(); // les envois se font un par un

  const distant = (moi: string) => supabase.from("favorite_boards").select("data, updated_at").eq("user_id", moi).maybeSingle();

  /** null = impossible de lire le compte et aucune copie ici : ne surtout rien enregistrer. */
  async function charger(utilisateur: string | null): Promise<Tableau | null> {
    await envoyer();
    uid = utilisateur;
    const ici = lireLocal(uid);
    local = ici ?? neuf();
    if (!uid) {
      surEtat("appareil");
      return local.data;
    }
    const { data: ligne, error } = await distant(uid);
    if (error) {
      surEtat("hors-ligne");
      return ici ? local.data : null;
    }
    if (ligne) {
      const la = lire(ligne.data);
      const enAttente = !!ici?.enAttente;
      local = { data: enAttente ? fusion(ici!.socle ?? vide(), ici!.data, la) : la, base: ligne.updated_at as string, socle: copie(la), enAttente };
    } else {
      local = { data: local.data, base: null, socle: null, enAttente: rempli(local.data) };
    }
    // Favoris ajoutés avant la connexion : ils rejoignent ceux du compte.
    const anonyme = lireLocal(null);
    if (anonyme && rempli(anonyme.data)) {
      local.data = fusion(vide(), local.data, anonyme.data);
      local.enAttente = true;
      if (ecrireLocal(uid, local)) localStorage.removeItem(cle(null));
    } else {
      ecrireLocal(uid, local);
    }
    if (local.enAttente) programmer(0);
    else surEtat("enregistre");
    return local.data;
  }

  function programmer(delai = 900) {
    window.clearTimeout(minuterie);
    minuterie = window.setTimeout(() => void envoyer(), delai);
  }

  function enregistrer(t: Tableau) {
    version++;
    local = { ...local, data: t, enAttente: true };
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
      for (let essai = 0; essai < 3; essai++) {
        const envoi = copie(local.data);
        const numero = version;
        const ligne = { data: envoi, updated_at: new Date().toISOString() };
        // La condition sur la date empêche d'écraser une version écrite entre-temps.
        const { data, error } = local.base
          ? await supabase.from("favorite_boards").update(ligne).eq("user_id", moi).eq("updated_at", local.base).select("updated_at")
          : await supabase.from("favorite_boards").insert({ user_id: moi, ...ligne }).select("updated_at");
        if (moi !== uid) return;
        if (!error && data?.length) {
          local = { data: local.data, base: data[0].updated_at as string, socle: envoi, enAttente: numero !== version };
          ecrireLocal(uid, local);
          surEtat(local.enAttente ? "en-cours" : "enregistre");
          return;
        }
        if (error && error.code !== "23505") break; // 23505 : la ligne existe déjà, on la réunit avec la nôtre
        const lu = await distant(moi);
        if (lu.error || moi !== uid) break;
        if (!lu.data) {
          local.base = null;
          continue;
        }
        const la = lire(lu.data.data);
        local = { data: fusion(local.socle ?? vide(), local.data, la), base: lu.data.updated_at as string, socle: la, enAttente: true };
        ecrireLocal(uid, local);
        surRemplace(local.data);
      }
      surEtat("hors-ligne");
    });
    return file;
  }

  /** Relit le compte (retour sur l'onglet) : un favori ajouté sur un autre appareil apparaît. */
  async function rafraichir(): Promise<void> {
    if (!uid) return;
    if (local.enAttente) return envoyer();
    const moi = uid;
    const numero = version;
    const { data: ligne, error } = await distant(moi);
    if (error || !ligne || moi !== uid || numero !== version || ligne.updated_at === local.base) return;
    const la = lire(ligne.data);
    local = { data: la, base: ligne.updated_at as string, socle: copie(la), enAttente: false };
    ecrireLocal(uid, local);
    surRemplace(local.data);
  }

  /** Un autre onglet du même navigateur a écrit : on reprend sa copie. */
  function autreOnglet(nom: string | null): void {
    if (nom !== cle(uid)) return;
    const lu = lireLocal(uid);
    if (!lu) return;
    local = lu;
    version++;
    surRemplace(local.data);
  }

  return { charger, enregistrer, envoyer, rafraichir, autreOnglet, enAttente: () => !!uid && local.enAttente };
}
