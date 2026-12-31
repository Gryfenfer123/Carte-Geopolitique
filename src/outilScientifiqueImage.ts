// Envoi d'une image de fiche scientifique dans le stockage commun (droits contrôlés par la base).
import { supabase } from "./supabase";

export async function envoyerImageFiche(categorie: string, cle: string, fichier: File): Promise<string> {
  if (fichier.size > 4_000_000) throw new Error("image trop lourde (4 Mo au maximum).");
  const ext = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" }[fichier.type];
  if (!ext) throw new Error("format accepté : PNG, JPEG ou WebP.");
  const chemin = `sciences/${categorie}/${cle}-${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("dossier-photos").upload(chemin, fichier, { cacheControl: "31536000" });
  if (error) throw error;
  return supabase.storage.from("dossier-photos").getPublicUrl(chemin).data.publicUrl;
}
