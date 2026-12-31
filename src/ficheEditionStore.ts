// Enregistrement des fiches modifiées (table carte_fiches, supabase/design/design_v10.sql).
// Chaque écriture est relue dans la réponse de la base : si les droits la bloquent en silence, on le dit.
import { lireSections, memeContenu, nettoyer } from "./ficheEditionModel";
import type { SectionEd } from "./ficheEditionModel";
import { supabase } from "./supabase";

/** La fiche modifiée, ou `null` si la fiche d'origine est conservée. */
export async function chargerFiche(categorie: string, cle: string): Promise<SectionEd[] | null> {
  const { data, error } = await supabase.from("carte_fiches").select("sections").eq("categorie", categorie).eq("cle", cle).maybeSingle();
  if (error) throw error;
  return data ? lireSections((data as { sections: unknown }).sections) : null;
}

export async function enregistrerFiche(categorie: string, cle: string, sections: SectionEd[]): Promise<SectionEd[]> {
  const propres = nettoyer(sections);
  if (propres.length === 0) throw new Error("Fiche vide : rien à enregistrer.");
  const { data, error } = await supabase
    .from("carte_fiches")
    .upsert({ categorie, cle, sections: propres, updated_at: new Date().toISOString() })
    .select("sections");
  if (error) throw error;
  const relu = lireSections((data as { sections: unknown }[] | null)?.[0]?.sections);
  if (!relu || !memeContenu(relu, propres)) throw new Error("La base n'a pas gardé la fiche (droits insuffisants ?).");
  return relu;
}

/** Revient à la fiche d'origine (supprime uniquement la version modifiée de CET élément). */
export async function retablirFiche(categorie: string, cle: string): Promise<void> {
  const { data, error } = await supabase.from("carte_fiches").delete().eq("categorie", categorie).eq("cle", cle).select("cle");
  if (error) throw error;
  if (!data?.length) throw new Error("Rien n'a été retiré (droits insuffisants ?).");
}

/** Toutes les fiches modifiées d'une catégorie, en une seule lecture (outils scientifiques). */
export async function chargerFiches(categorie: string): Promise<Map<string, SectionEd[]>> {
  const { data, error } = await supabase.from("carte_fiches").select("cle, sections").eq("categorie", categorie);
  if (error) throw error;
  const fiches = new Map<string, SectionEd[]>();
  for (const l of (data ?? []) as { cle: string; sections: unknown }[]) {
    const s = lireSections(l.sections);
    if (s) fiches.set(l.cle, s);
  }
  return fiches;
}
