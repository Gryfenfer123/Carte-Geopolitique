// « Demandes pour devenir contributeur » : section du panneau Paramètres (administrateurs). Voir docs/specs/comptes.md.
// Tout texte venant de la base est posé avec textContent. La vraie barrière est la fonction de la base
// `traiter_demande_contributeur` (réservée aux administrateurs) : ce panneau n'est qu'une commodité.
import type { SupabaseClient } from "@supabase/supabase-js";

type Demande = { id: string; user_id: string; message: string | null; created_at: string; statut: string };

function n<K extends keyof HTMLElementTagNameMap>(tag: K, classe?: string, texte?: string) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texte !== undefined) e.textContent = texte;
  return e;
}

export async function sectionDemandes(supabase: SupabaseClient, nomDe: (id: string) => string, recharger: () => void): Promise<HTMLElement> {
  const s = n("section", "set-section");
  s.append(n("h3", undefined, "Demandes pour devenir contributeur"));
  const { data, error } = await supabase.from("demandes_contributeur").select("id, user_id, message, created_at, statut").eq("statut", "en_attente").order("created_at");
  if (error) { s.append(n("p", "set-help", "Les demandes ne sont pas encore disponibles.")); return s; }
  const liste = (data ?? []) as Demande[];
  if (!liste.length) { s.append(n("p", "set-help", "Aucune demande en attente.")); return s; }
  s.append(n("p", "set-help", "Seuls les comptes dont l'adresse e-mail est confirmée peuvent demander."));
  const ul = n("ul", "set-users");
  for (const d of liste) {
    const li = n("li", "set-user");
    const id = n("div", "set-user-id");
    id.append(n("strong", undefined, nomDe(d.user_id)), n("span", undefined, `${globalThis.atlasFormats?.instant(new Date(d.created_at)) ?? new Date(d.created_at).toLocaleDateString("fr-FR")}${d.message ? ` — « ${d.message} »` : ""}`));
    const msg = n("p", "set-user-msg");
    const motif = n("input"); motif.type = "text"; motif.placeholder = "Motif du refus (facultatif)"; motif.maxLength = 200;
    const actions = n("div", "set-user-actions");
    const oui = n("button", "set-btn", "Accepter"); const non = n("button", "set-btn set-btn-quiet", "Refuser");
    oui.type = non.type = "button";
    const traiter = async (accepter: boolean) => {
      oui.disabled = non.disabled = true;
      const r = await supabase.rpc("traiter_demande_contributeur", { p_id: d.id, p_accepter: accepter, p_motif: accepter ? null : motif.value.trim() || null });
      if (r.error) { msg.className = "set-user-msg set-error"; msg.textContent = r.error.message.includes("accepter les conditions") ? r.error.message : "La base a refusé l'opération. Rien n'a été modifié."; oui.disabled = non.disabled = false; return; }
      recharger();
    };
    oui.addEventListener("click", () => void traiter(true));
    non.addEventListener("click", () => void traiter(false));
    actions.append(oui, non);
    li.append(id, motif, msg, actions);
    ul.append(li);
  }
  s.append(ul);
  return s;
}
