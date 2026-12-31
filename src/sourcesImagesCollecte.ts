// Rassemble toutes les images du site avec ce qu'on sait d'elles. Lecture seule : aucune image ni référence n'est modifiée.
import type { SupabaseClient } from "@supabase/supabase-js";
import { FETES_PHOTOS } from "./design/fetesRoyaumeUni";
import type { Usage } from "./sourcesImagesModel";

type Ligne = Record<string, string | null>;

async function tout(client: SupabaseClient, table: string, colonnes: string, filtre: string): Promise<Ligne[]> {
  const sortie: Ligne[] = [];
  for (let de = 0; ; de += 1000) {
    const { data, error } = await client.from(table).select(colonnes).not(filtre, "is", null).order("id").range(de, de + 999);
    if (error) throw error;
    sortie.push(...((data ?? []) as unknown as Ligne[]));
    if (!data || data.length < 1000) return sortie;
  }
}

const fichier = async <T>(chemin: string): Promise<T> => {
  const r = await fetch(import.meta.env.BASE_URL + chemin);
  if (!r.ok) throw new Error(chemin);
  return r.json() as Promise<T>;
};
const commons = (nom: string) => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(nom)}`;
const jour = (d: string | null | undefined) => d?.slice(0, 10) || undefined;

/** `echecs` reçoit le nom des familles non lues : la liste ne doit pas paraître complète quand elle ne l'est pas. */
export async function collecter(client: SupabaseClient, echecs: string[]): Promise<Usage[]> {
  const familles: Record<string, () => Promise<Usage[]>> = {
    "personnalités": async () =>
      (await tout(client, "genealogy_members", "id,name,photo_url,created_at", "photo_url")).map((m) => ({ src: m.photo_url!, contenu: `Arbre généalogique : ${m.name}`, ajout: jour(m.created_at) })),
    "dirigeants": async () =>
      (await tout(client, "country_leaders", "id,name,photo_file,photo_author,photo_license,created_at", "photo_file")).map((d) => ({
        src: commons(d.photo_file!), contenu: `Dirigeant : ${d.name}`, auteur: d.photo_author ?? undefined, licence: d.photo_license ?? undefined, ajout: jour(d.created_at),
      })),
    "dossiers": async () => {
      const entrees = await tout(client, "dossier_entries", "id,title,photo_url,caption,created_at", "photo_url");
      const textes = await tout(client, "dossier_entries", "id,title,body_html,created_at", "body_html");
      const u: Usage[] = entrees.map((e) => ({ src: e.photo_url!, contenu: `Dossier : ${e.title || e.caption || "image"}`, ajout: jour(e.created_at) }));
      for (const e of textes) {
        if (!e.body_html?.includes("<img")) continue;
        for (const img of new DOMParser().parseFromString(e.body_html, "text/html").querySelectorAll("img")) {
          const f = img.closest("figure");
          const t = (p: string) => f?.querySelector(".img-" + p)?.textContent?.trim() || undefined;
          u.push({ src: img.getAttribute("src") ?? "", contenu: `Texte : ${e.title || "sans titre"}`, titre: t("titre") ?? t("legende"), institution: t("credit"), ajout: jour(e.created_at) });
        }
      }
      return u;
    },
    "couvertures": async () => [
      ...(await tout(client, "dossier_categories", "id,name,image_url,created_at", "image_url")).map((c) => ({ src: c.image_url!, contenu: `Couverture de thème : ${c.name}` })),
      ...(await tout(client, "dossier_sections", "id,title,cover_image_url,created_at", "cover_image_url")).map((s) => ({ src: s.cover_image_url!, contenu: `Couverture de dossier : ${s.title}` })),
    ],
    "merveilles": async () =>
      (await fichier<{ n: string; photo?: { f: string; a: string; l: string } | null }[]>("data/raw/MERVEILLES.json")).filter((m) => m.photo).map((m) => ({
        src: commons(m.photo!.f), contenu: `Merveille : ${m.n}`, auteur: m.photo!.a, licence: m.photo!.l,
      })),
    "système solaire": async () => {
      type Img = { url: string; legende?: string; auteur?: string; licence?: string };
      const base = await fichier<{ id: string; nom: string; image?: Img }[]>("data/astronomie/astres.json");
      const { data, error } = await client.from("astro_fiches").select("slug, donnees");
      if (error) throw error;
      const retouches = new Map((data ?? []).map((l) => [String(l.slug), l.donnees as { image?: Img | null }]));
      return base.flatMap((a) => {
        const r = retouches.get(a.id);
        const img = r && "image" in r ? r.image : a.image;
        return img ? [{ src: img.url, contenu: `Système solaire : ${a.nom}`, titre: img.legende, auteur: img.auteur, licence: img.licence }] : [];
      });
    },
    "arbre du vivant": async () =>
      Object.values((await fichier<{ photos: Record<string, { f: string; a: string; l: string; leg: string }> }>("data/biologie/arbre.json")).photos).map((p) => ({ src: commons(p.f), contenu: `Arbre du vivant : ${p.leg}`, auteur: p.a, licence: p.l })),
    "bases de lancement": async () =>
      (await fichier<{ n: string; photo?: { f: string } | null }[]>("data/raw/LANCEMENT.json")).filter((b) => b.photo).map((b) => ({ src: commons(b.photo!.f), contenu: `Base de lancement : ${b.n}` })),
    "drapeaux historiques": async () => {
      const d = await fichier<{ parQid: Record<string, [number, number | null, string, string, string, string][]> }>("data/historique/drapeaux.json");
      return Object.values(d.parQid).flat().map(([debut, fin, , licence, page, titre]) => ({
        src: page, contenu: `Carte historique : drapeau ${debut}${fin ? "–" + fin : ""}`, titre, licence, page,
      }));
    },
    "fêtes du Royaume-Uni": async () =>
      FETES_PHOTOS.map((f) => ({ src: commons(f.photo), contenu: `Royaume-Uni : ${f.alt}`, auteur: f.credit })),
    "emblèmes": async () => [
      ...Object.entries(await fichier<Record<string, { fichier: string; genre: string; source: string }>>("data/organisations/visuels.json")).map(([nom, v]) => ({
        src: `${import.meta.env.BASE_URL}data/organisations/${v.fichier}`, contenu: `Organisation : ${nom} (${v.genre})`, institution: v.source,
        page: v.source.startsWith("flag-icons") ? "https://github.com/lipis/flag-icons" : undefined, licence: v.source.includes("MIT") ? "MIT" : undefined,
        auteur: v.source.startsWith("flag-icons") ? "projet flag-icons" : undefined,
      })),
      { src: "flag-icons", titre: "Drapeaux des pays et des territoires", contenu: "Ensemble du site : drapeaux", auteur: "Panayiotis Lipiridis et contributeurs", institution: "flag-icons", licence: "MIT", page: "https://github.com/lipis/flag-icons" },
    ],
  };
  const noms = Object.keys(familles);
  const lus = await Promise.allSettled(noms.map((n) => familles[n]()));
  return lus.flatMap((l, i) => {
    if (l.status === "fulfilled") return l.value;
    console.error("Images non lues :", noms[i], l.reason);
    echecs.push(noms[i]);
    return [];
  });
}
