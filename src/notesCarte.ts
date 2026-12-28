// Notes des éléments de la carte corrigées par Martin (table carte_notes, supabase/carte/carte_v1.sql).
// Sans ligne en base, la note d'origine de la carte reste affichée.
import { supabase } from "./supabase";

const notes = new Map<string, string>();
const id = (categorie: string, cle: string) => categorie + "|" + cle;
let pret: Promise<void> | null = null;

export function preparerNotes(): Promise<void> {
  pret ??= Promise.resolve(supabase.from("carte_notes").select("categorie, cle, note")).then(({ data, error }) => {
    if (error) {
      pret = null; // permet de réessayer
      console.error("Notes de la carte non chargées :", error);
      return;
    }
    for (const l of (data ?? []) as { categorie: string; cle: string; note: string }[]) notes.set(id(l.categorie, l.cle), l.note);
  });
  return pret;
}

/** Note corrigée, ou `undefined` si la note d'origine est conservée. */
export const noteCorrigee = (categorie: string, cle: string): string | undefined => notes.get(id(categorie, cle));

/** Enregistre la note ; un texte vide retire la correction (retour à la note d'origine). */
export async function enregistrerNote(categorie: string, cle: string, texte: string): Promise<void> {
  const note = texte.trim();
  const { error } = note
    ? await supabase.from("carte_notes").upsert({ categorie, cle, note, updated_at: new Date().toISOString() })
    : await supabase.from("carte_notes").delete().eq("categorie", categorie).eq("cle", cle);
  if (error) throw error;
  if (note) notes.set(id(categorie, cle), note);
  else notes.delete(id(categorie, cle));
}
