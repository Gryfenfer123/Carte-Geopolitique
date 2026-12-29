// « Demandes de retrait » : section du panneau Paramètres (administrateurs). La barrière est `traiter_demande_retrait` (base).
import type { SupabaseClient } from "@supabase/supabase-js";
type D = { id: string; objet: string; reference: string; motif: string; created_at: string };
function n<K extends keyof HTMLElementTagNameMap>(tag: K, classe?: string, texte?: string) { const e = document.createElement(tag); if (classe) e.className = classe; if (texte !== undefined) e.textContent = texte; return e; }

export async function sectionRetraits(supabase: SupabaseClient, recharger: () => void): Promise<HTMLElement> {
  const s = n("section", "set-section"); s.append(n("h3", undefined, "Demandes de retrait de contribution"));
  const { data, error } = await supabase.from("demandes_retrait").select("id, objet, reference, motif, created_at").eq("statut", "en_attente").order("created_at");
  if (error) { s.append(n("p", "set-help", "Les demandes de retrait ne sont pas encore disponibles.")); return s; }
  const liste = (data ?? []) as D[];
  if (!liste.length) { s.append(n("p", "set-help", "Aucune demande en attente.")); return s; }
  s.append(n("p", "set-help", "Retrait accordé seulement pour un motif légitime (Conditions § 6). Réponse due sous un mois."));
  const ul = n("ul", "set-users");
  for (const d of liste) {
    const li = n("li", "set-user"); const id = n("div", "set-user-id");
    id.append(n("strong", undefined, `${d.objet} — ${d.reference}`), n("span", undefined, `${globalThis.atlasFormats?.instant(new Date(d.created_at)) ?? new Date(d.created_at).toLocaleDateString("fr-FR")} — « ${d.motif} »`));
    const msg = n("p", "set-user-msg"); const rep = n("input"); rep.type = "text"; rep.placeholder = "Réponse au demandeur"; rep.maxLength = 500;
    const oui = n("button", "set-btn", "Accepter"); const non = n("button", "set-btn set-btn-quiet", "Refuser"); oui.type = non.type = "button";
    const traiter = async (a: boolean) => {
      oui.disabled = non.disabled = true;
      const r = await supabase.rpc("traiter_demande_retrait", { p_id: d.id, p_accepter: a, p_reponse: rep.value.trim() || null });
      if (r.error) { msg.className = "set-user-msg set-error"; msg.textContent = "La base a refusé l'opération. Rien n'a été modifié."; oui.disabled = non.disabled = false; return; }
      recharger();
    };
    oui.addEventListener("click", () => void traiter(true)); non.addEventListener("click", () => void traiter(false));
    const act = n("div", "set-user-actions"); act.append(oui, non);
    li.append(id, rep, act, msg); ul.append(li);
  }
  s.append(ul); return s;
}
