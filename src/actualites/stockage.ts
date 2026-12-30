// Table public.actualites (supabase/actualites/actualites_v1.sql) : lecture pour tous, écriture modérateurs.
import { supabase } from "../supabase";
import { peutEditer } from "../design/access";
import { trier, type Actu, type Saisie } from "./modele";

const COLONNES = "id, url, titre, source, publie_le, pays";

/** Toutes les actualités, ou celles d'un pays. `null` si la base n'a pas répondu. */
export async function lire(iso?: string): Promise<Actu[] | null> {
  let q = supabase.from("actualites").select(COLONNES).order("created_at", { ascending: false }).limit(500);
  if (iso) q = q.contains("pays", [iso]);
  const { data, error } = await q;
  return error ? null : trier((data ?? []) as Actu[]);
}

export async function peutModifier(): Promise<boolean> {
  if (document.body.classList.contains("read-only-mode")) return false;
  const id = (await supabase.auth.getSession()).data.session?.user.id;
  if (!id) return false;
  const { data } = await supabase.from("profiles").select("role").eq("id", id).maybeSingle();
  return peutEditer((data as { role?: unknown } | null)?.role);
}

/** Message d'échec, ou chaîne vide. */
export async function enregistrer(saisie: Saisie, id?: string): Promise<string> {
  const q = id ? supabase.from("actualites").update(saisie).eq("id", id) : supabase.from("actualites").insert(saisie);
  const { data, error } = await q.select("id");
  if (error?.code === "23505") return "Ce lien est déjà enregistré.";
  return error || !data?.length ? "L'enregistrement n'a pas abouti. Vérifiez la connexion et vos droits." : "";
}

export async function supprimer(id: string): Promise<boolean> {
  const { data, error } = await supabase.from("actualites").delete().eq("id", id).select("id");
  return !error && !!data?.length;
}
