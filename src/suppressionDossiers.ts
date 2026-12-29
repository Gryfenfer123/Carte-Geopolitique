// Supprimer un thème ou une sous-catégorie SANS perdre de contenu (demande de Martin, 2026-12-29).
// La base efface en cascade tout ce qui est rattaché : on déplace donc d'abord, dans la même opération
// (fonctions supprimer_theme / supprimer_sous_categorie, supabase/dossiers/dossiers_v2.sql).
import type { SupabaseClient } from "@supabase/supabase-js";

type Theme = { id: string; name: string };

/** Thème vide : simple confirmation. Sinon : choisir le thème qui reçoit son contenu. `vers` vaut null s'il était vide. */
export async function supprimerTheme(supabase: SupabaseClient, theme: Theme, autres: Theme[]): Promise<{ vers: string | null } | null> {
  // Compté dans la base : un thème des dossiers pays est partagé par tous les pays.
  const compter = (table: string) => supabase.from(table).select("id", { count: "exact", head: true }).eq("category_id", theme.id);
  const [dossiers, fiches] = await Promise.all([compter("dossier_sections"), compter("dossier_entries")]);
  if (dossiers.error || fiches.error) return echec("Impossible de vérifier le contenu de ce thème : rien n'a été supprimé.");
  const nd = dossiers.count ?? 0, nf = fiches.count ?? 0;
  if (nd + nf > 0 && !autres.length) return echec("Ce thème n'est pas vide et il n'y a aucun autre thème pour recevoir son contenu : créez-en un d'abord.");
  const contenu = [nd ? nd + " dossier(s) ou sous-catégorie(s)" : "", nf ? nf + " fiche(s) ou document(s)" : ""].filter(Boolean).join(" et ");
  const vers = await demander(theme.name, contenu, autres);
  if (vers === undefined) return null;
  const { error } = await supabase.rpc("supprimer_theme", { p_theme: theme.id, p_vers: vers });
  if (error) return echec("La suppression a échoué, rien n'a été modifié. " + error.message);
  return { vers };
}

export async function supprimerSousCategorie(supabase: SupabaseClient, id: string): Promise<boolean> {
  const { error } = await supabase.rpc("supprimer_sous_categorie", { p_id: id });
  if (error) await echec("La suppression a échoué, rien n'a été modifié. " + error.message);
  return !error;
}

function echec(message: string): null {
  window.alert(message);
  return null;
}

/** Fenêtre de confirmation. Rend undefined si on annule. */
function demander(nom: string, contenu: string, autres: Theme[]): Promise<string | null | undefined> {
  const d = document.createElement("dialog");
  d.className = "supprimer-theme";
  d.innerHTML = `<form method="dialog"><p></p><label hidden>Déplacer son contenu vers <select><option value="">Choisir un thème…</option></select></label>
    <div><button value="non" class="btn-small">Annuler</button><button value="oui" class="btn-small">Supprimer le thème</button></div></form>`;
  d.querySelector("p")!.textContent = contenu
    ? `Le thème « ${nom} » contient ${contenu}. Rien ne sera effacé : choisissez le thème qui les recevra, puis « ${nom} » sera supprimé définitivement.`
    : `Supprimer définitivement le thème « ${nom} » ? Il est vide.`;
  const select = d.querySelector("select")!;
  const oui = d.querySelector<HTMLButtonElement>('button[value="oui"]')!;
  if (contenu) {
    d.querySelector("label")!.hidden = false;
    for (const t of autres) select.add(new Option(t.name, t.id));
    oui.disabled = true;
    select.addEventListener("change", () => (oui.disabled = !select.value));
  }
  d.addEventListener("keydown", (e) => e.stopPropagation());
  document.body.appendChild(d);
  d.showModal();
  return new Promise((resolve) =>
    d.addEventListener("close", () => {
      d.remove();
      resolve(d.returnValue === "oui" ? select.value || null : undefined);
    }),
  );
}
