// Lecture des fiches (fichier du site) et des modifications (table astro_fiches, supabase/astronomie/astronomie_v1.sql).
import { supabase } from "../supabase";
import { peutEditer } from "../design/access";
import { appliquer, type Astre, type Retouche } from "./modele";

let origine: Astre[] | null = null;
export async function chargerOrigine(): Promise<Astre[]> {
  if (!origine) {
    const r = await fetch(import.meta.env.BASE_URL + "data/astronomie/astres.json");
    if (!r.ok) throw new Error("Données du système solaire illisibles.");
    origine = (await r.json()) as Astre[];
  }
  return origine;
}

export type Etat = { astres: Astre[]; modifies: Set<string>; avertissement: string };

export async function charger(): Promise<Etat> {
  const base = await chargerOrigine();
  const { data, error } = await supabase.from("astro_fiches").select("slug, donnees");
  const retouches = new Map((data ?? []).map((l) => [String(l.slug), l.donnees as unknown]));
  return {
    astres: base.map((a) => appliquer(a, retouches.get(a.id))),
    modifies: new Set(retouches.keys()),
    avertissement: error ? "Les fiches d'origine sont affichées : les modifications enregistrées n'ont pas pu être lues." : "",
  };
}

export async function peutModifier(): Promise<boolean> {
  if (document.body.classList.contains("read-only-mode")) return false;
  const id = (await supabase.auth.getSession()).data.session?.user.id;
  if (!id) return false;
  const { data } = await supabase.from("profiles").select("role").eq("id", id).maybeSingle();
  return peutEditer((data as { role?: unknown } | null)?.role);
}

export async function enregistrer(slug: string, donnees: Retouche): Promise<void> {
  const { data, error } = await supabase.from("astro_fiches").upsert({ slug, donnees, updated_at: new Date().toISOString() }).select("slug");
  if (error) throw error;
  if (!data?.length) throw new Error("La base n'a pas gardé la fiche (droits insuffisants ?).");
}

export async function retablir(slug: string): Promise<void> {
  const { data, error } = await supabase.from("astro_fiches").delete().eq("slug", slug).select("slug");
  if (error) throw error;
  if (!data?.length) throw new Error("Rien n'a été retiré (droits insuffisants ?).");
}

export async function envoyerImage(fichier: File): Promise<string> {
  const ext = (fichier.name.split(".").pop() ?? "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const chemin = `astronomie/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("dossier-photos").upload(chemin, fichier, { cacheControl: "31536000" });
  if (error) throw error;
  return supabase.storage.from("dossier-photos").getPublicUrl(chemin).data.publicUrl;
}
