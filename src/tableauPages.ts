// Les « pages du site » proposées par le tableau Favoris : pays, organisations, sous-catégories, fiches,
// personnes, lieux de la carte, arbres, frises, encyclopédie. Chaque page a une référence stable (« ref »)
// et sait s'ouvrir par le même chemin que la recherche du site.

import type { SupabaseClient } from "@supabase/supabase-js";
import type { UnifiedSearchResult } from "./search";
import type { Page } from "./tableau";

export type DepsPages = {
  supabase: SupabaseClient;
  catalogue: () => Promise<{ pages: UnifiedSearchResult[]; favoris: Set<string> }>;
  ouvrirResultat: (r: UnifiedSearchResult) => unknown;
  /** Ouvre le dossier d'un pays repéré par son nom de carte ; faux si introuvable. */
  ouvrirPays: (slug: string) => boolean;
  ouvrirEncyclopedie: () => unknown;
  ouvrirArbre: (entryId: string) => unknown;
  ouvrirFrise: (entryId: string) => unknown;
  nomDossier: (type: string, id: string) => string | null;
};

const LIEUX: Record<string, string> = { port: "Port", strait: "Détroit", pipeline: "Pipeline", base: "Base militaire", cable: "Câble", capital: "Capitale" };
const TYPE_ENTREE: Record<string, string> = { Texte: "Texte", Photo: "Photo", Lien: "Lien", Hémicycle: "Hémicycle" };

export async function listerPages(deps: DepsPages): Promise<Page[]> {
  const [{ pages, favoris }, grandes] = await Promise.all([
    deps.catalogue(),
    deps.supabase.from("dossier_entries").select("id, type, title, owner_type, owner_id, favorite").in("type", ["genealogy", "frise"]),
  ]);
  const out: Page[] = [
    { ref: "encyclopedie", titre: "Encyclopédie", type: "Encyclopédie", contexte: "", extrait: "", favori: false, ouvrir: () => deps.ouvrirEncyclopedie() },
  ];
  // Une personne d'un arbre « entrée de dossier » : on nomme le pays de l'arbre, pas « Arbre généalogique ».
  const arbres = new Map((grandes.data ?? []).map((e) => [e.id as string, deps.nomDossier(e.owner_type as string, e.owner_id as string) ?? ((e.title as string) || "")]));
  for (const r of pages) {
    if (r.kind === "link") continue; // un lien entre pays est une relation, pas une page
    const base = { ref: r.kind + ":" + r.id, titre: r.label, contexte: "", extrait: "", favori: false, ouvrir: () => deps.ouvrirResultat(r) };
    if (r.kind === "country") {
      const slug = r.id;
      out.push({ ...base, type: "Pays", ouvrir: () => deps.ouvrirPays(slug) || deps.ouvrirResultat(r) });
    } else if (r.kind === "group") {
      out.push({ ...base, type: "Groupe", contexte: r.sub.replace(/^Groupe \(|\)$/g, "") });
    } else if (r.kind === "dossier-entry") {
      const [type, ...lieu] = r.sub.split(" · dans ");
      out.push({ ...base, type: TYPE_ENTREE[type] ?? "Fiche", contexte: lieu.join(" · "), extrait: r.snippet, favori: favoris.has(r.id) });
    } else if (r.kind === "section") {
      out.push({ ...base, type: "Sous-catégorie", contexte: r.sub.replace(/^Sous-catégorie · /, "") });
    } else if (r.kind === "genealogy-member") {
      out.push({ ...base, type: "Personne", contexte: (r.ownerType === "entry" && arbres.get(r.ownerId)) || r.sub.replace(/^Personne · /, "") });
    } else {
      out.push({ ...base, type: LIEUX[r.kind] ?? "Lieu", contexte: "Sur la carte" });
    }
  }
  for (const e of grandes.data ?? []) {
    const arbre = e.type === "genealogy";
    out.push({
      ref: "entry:" + e.id,
      titre: (e.title as string) || (arbre ? "Arbre généalogique" : "Frise chronologique"),
      type: arbre ? "Arbre" : "Frise",
      contexte: deps.nomDossier(e.owner_type as string, e.owner_id as string) ?? "",
      extrait: "",
      favori: !!e.favorite,
      ouvrir: () => (arbre ? deps.ouvrirArbre(e.id as string) : deps.ouvrirFrise(e.id as string)),
    });
  }
  return out;
}
