// « Bibliothèque du site » : les images déjà enregistrées (photos des dossiers, images des textes,
// couvertures, portraits des arbres). Lecture seule ; rien n'est recopié, on réutilise la même adresse.
import type { SupabaseClient } from "@supabase/supabase-js";
import { sourceAutorisee } from "./regles";

export type Fond = "photos" | "textes" | "couvertures" | "portraits";
export const FONDS: [Fond, string][] = [
  ["photos", "Photos des dossiers"],
  ["textes", "Images des textes"],
  ["couvertures", "Couvertures"],
  ["portraits", "Portraits"],
];
export type Image = { src: string; titre: string; legende: string; credit: string; alt: string };

const PAR_PAGE = 60;
const image = (src: string, titre = "", legende = "", credit = "", alt = ""): Image => ({ src, titre, legende, credit, alt });
const motif = (q: string) => "%" + q.replace(/[%_,()\\]/g, " ").trim() + "%";

export async function chercherImages(client: SupabaseClient, fond: Fond, q: string, stockage: string): Promise<Image[]> {
  let trouvees: Image[] = [];
  if (fond === "photos") {
    let r = client.from("dossier_entries").select("photo_url,title,caption").not("photo_url", "is", null);
    if (q.trim()) r = r.or(`title.ilike.${motif(q)},caption.ilike.${motif(q)}`);
    const { data, error } = await r.order("created_at", { ascending: false }).limit(PAR_PAGE);
    if (error) throw error;
    trouvees = (data ?? []).map((e) => image(e.photo_url, e.title ?? "", e.caption ?? ""));
  } else if (fond === "textes") {
    let r = client.from("dossier_entries").select("body_html").ilike("body_html", "%<figure%");
    if (q.trim()) r = r.ilike("body_html", motif(q));
    const { data, error } = await r.order("updated_at", { ascending: false }).limit(40);
    if (error) throw error;
    for (const e of data ?? []) {
      const doc = new DOMParser().parseFromString(e.body_html ?? "", "text/html");
      doc.querySelectorAll("figure.img-bloc").forEach((f) => {
        const img = f.querySelector("img");
        const t = (p: string) => f.querySelector(".img-" + p)?.textContent ?? "";
        if (img) trouvees.push(image(img.getAttribute("src") ?? "", t("titre"), t("legende"), t("credit"), img.getAttribute("alt") ?? ""));
      });
    }
  } else if (fond === "couvertures") {
    for (const [table, colonne] of [["dossier_categories", "image_url"], ["dossier_sections", "cover_image_url"]]) {
      let r = client.from(table).select(`name,${colonne}`).not(colonne, "is", null);
      if (q.trim()) r = r.ilike("name", motif(q));
      const { data, error } = await r.limit(PAR_PAGE);
      if (error) throw error;
      for (const l of (data ?? []) as unknown as Record<string, string>[]) trouvees.push(image(l[colonne], l.name ?? ""));
    }
  } else {
    let r = client.from("genealogy_members").select("name,photo_url").not("photo_url", "is", null);
    if (q.trim()) r = r.ilike("name", motif(q));
    const { data, error } = await r.order("name").limit(PAR_PAGE);
    if (error) throw error;
    trouvees = (data ?? []).map((m) => image(m.photo_url, m.name ?? ""));
  }
  const vues = new Set<string>();
  return trouvees.filter((i) => sourceAutorisee(i.src, stockage) && !vues.has(i.src) && vues.add(i.src));
}
