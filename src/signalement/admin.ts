// « Signalements » : section de Paramètres › Demandes (administrateurs). La barrière est dans la base (securite_v7).
import type { SupabaseClient } from "@supabase/supabase-js";
import { TYPES } from "./modele";
type S = { id: string; type: string; emplacement: string; message: string; nom: string | null; email: string | null; created_at: string };
function n<K extends keyof HTMLElementTagNameMap>(tag: K, classe?: string, texte?: string) { const e = document.createElement(tag); if (classe) e.className = classe; if (texte !== undefined) e.textContent = texte; return e; }

export async function compterSignalements(supabase: SupabaseClient): Promise<number> {
  const { count, error } = await supabase.from("signalements").select("id", { count: "exact", head: true }).eq("statut", "en_attente");
  return error ? 0 : count ?? 0;
}

export async function sectionSignalements(supabase: SupabaseClient, recharger: () => void): Promise<HTMLElement> {
  const s = n("section", "set-section"); s.append(n("h3", undefined, "Signalements des visiteurs"));
  const { data, error } = await supabase.from("signalements").select("id, type, emplacement, message, nom, email, created_at").eq("statut", "en_attente").order("created_at").limit(50);
  if (error) { s.append(n("p", "set-help", "Les signalements n'ont pas pu être lus.")); return s; }
  const liste = (data ?? []) as S[];
  if (!liste.length) { s.append(n("p", "set-help", "Aucun signalement en attente.")); return s; }
  s.append(n("p", "set-help", "Contenu manifestement illicite : à retirer rapidement. « Retenu » ne modifie pas le site : corrigez ou retirez le contenu vous-même, puis répondez à la personne si elle a laissé son e-mail."));
  const ul = n("ul", "set-users");
  for (const d of liste) {
    const li = n("li", "set-user"); const id = n("div", "set-user-id");
    const quand = globalThis.atlasFormats?.instant(new Date(d.created_at)) ?? new Date(d.created_at).toLocaleDateString("fr-FR");
    id.append(n("strong", undefined, d.emplacement), n("span", undefined, `${TYPES.find((t) => t.id === d.type)?.libelle ?? d.type} — ${quand} — réf. ${d.id.slice(0, 8).toUpperCase()}`), n("p", "sig-message", d.message));
    if (d.nom || d.email) {
      const c = n("span", undefined, d.nom ? `${d.nom} ` : "");
      if (d.email) { const a = n("a", undefined, d.email); a.href = `mailto:${encodeURIComponent(d.email)}`; c.append(a); }
      id.append(c);
    }
    const msg = n("p", "set-user-msg"); const note = n("input"); note.placeholder = "Décision prise"; note.maxLength = 2000; note.setAttribute("aria-label", "Décision");
    const oui = n("button", "set-btn", "Retenu"); const non = n("button", "set-btn set-btn-quiet", "Écarté"); oui.type = non.type = "button";
    const traiter = async (retenir: boolean) => {
      oui.disabled = non.disabled = true;
      const r = await supabase.rpc("traiter_signalement", { p_id: d.id, p_retenir: retenir, p_decision: note.value });
      if (r.error) { msg.className = "set-user-msg set-error"; msg.textContent = "La base a refusé l'opération. Rien n'a été modifié."; oui.disabled = non.disabled = false; return; }
      recharger();
    };
    oui.addEventListener("click", () => void traiter(true)); non.addEventListener("click", () => void traiter(false));
    const act = n("div", "set-user-actions"); act.append(oui, non);
    li.append(id, note, act, msg); ul.append(li);
  }
  s.append(ul); return s;
}
