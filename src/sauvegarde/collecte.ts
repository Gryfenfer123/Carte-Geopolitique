// Rassemble le contenu des tables et les images qu'il cite. Ce qu'on peut lire dépend du compte connecté.
import type { SupabaseClient } from "@supabase/supabase-js";
import { TABLES } from "./tables.ts";

const PAGE = 1000;
const IMAGE = /https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/dossier-photos\/[^"'\s\\)<>?#]+/g;

export async function collecter(client: SupabaseClient, suivre: (message: string) => void) {
  const fichiers: { nom: string; contenu: Uint8Array }[] = [];
  const texte = new TextEncoder();
  const bilan: { tables: Record<string, number>; images: number; problemes: string[] } = { tables: {}, images: 0, problemes: [] };
  const images = new Set<string>();

  for (const table of TABLES) {
    suivre(`Lecture des données : ${table}…`);
    const lignes: unknown[] = [];
    let erreur = "";
    let absente = false;
    for (;;) {
      const { data, error } = await client.from(table).select("*").order("ctid").range(lignes.length, lignes.length + PAGE - 1);
      if (error) {
        // Une table pas encore créée (migration non exécutée) n'est pas un problème.
        absente = error.code === "PGRST205" || error.code === "42P01";
        if (!absente) erreur = error.message;
        break;
      }
      lignes.push(...data);
      if (data.length < PAGE) break;
    }
    if (absente) continue;
    if (erreur) bilan.problemes.push(`table ${table} : ${erreur}`);
    else {
      const json = JSON.stringify(lignes);
      for (const url of json.match(IMAGE) ?? []) images.add(url);
      bilan.tables[table] = lignes.length;
      fichiers.push({ nom: `donnees/${table}.json`, contenu: texte.encode(json) });
    }
  }

  const liste = [...images];
  let faites = 0;
  // Six images à la fois : assez rapide sans saturer la connexion.
  await Promise.all(
    Array.from({ length: 6 }, async () => {
      for (let url = liste.pop(); url; url = liste.pop()) {
        try {
          const r = await fetch(url);
          if (!r.ok) throw new Error(String(r.status));
          const chemin = decodeURIComponent(url.split("/dossier-photos/")[1]);
          fichiers.push({ nom: `images/${chemin}`, contenu: new Uint8Array(await r.arrayBuffer()) });
          bilan.images++;
        } catch (e) {
          bilan.problemes.push(`image ${url} : ${(e as Error).message}`);
        }
        suivre(`Copie des images : ${++faites} sur ${images.size}…`);
      }
    }),
  );
  fichiers.push({ nom: "bilan.json", contenu: texte.encode(JSON.stringify(bilan, null, 2)) });
  return { fichiers, bilan };
}
