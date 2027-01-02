// Les « pages du site » proposées par le tableau Favoris : pays, organisations, sous-catégories, fiches,
// personnes, lieux de la carte, arbres, frises, encyclopédie. Chaque page a une référence stable (« ref »)
// et sait s'ouvrir par le même chemin que la recherche du site.

import type { SupabaseClient } from "@supabase/supabase-js";
import type { UnifiedSearchResult } from "./search";
import type { Page } from "./tableau";
import type { Carte } from "./tableauModel";
import type { CarteFiches } from "./ficheElement";
import type { Categorie } from "./ficheElementModel";

export type DepsPages = {
  supabase: SupabaseClient;
  catalogue: () => Promise<UnifiedSearchResult[]>;
  ouvrirResultat: (r: UnifiedSearchResult) => unknown;
  /** Ouvre le dossier d'un pays repéré par son nom de carte ; faux si introuvable. */
  ouvrirPays: (slug: string) => boolean;
  /** Code à deux lettres du pays (pour son drapeau). */
  isoPays: (slug: string) => string | null;
  /** Code à trois lettres du pays (pour le quiz). */
  isoA3Pays: (slug: string) => string | null;
  ouvrirEncyclopedie: () => unknown;
  ouvrirArbre: (entryId: string) => unknown;
  ouvrirFrise: (entryId: string) => unknown;
  nomDossier: (type: string, id: string) => string | null;
  fiches: CarteFiches;
  ouvrirEtat: (nomSource: string, identifiant: string) => unknown;
  ouvrirEvenement: (friseId: string, eventId: string) => unknown;
};

const LIEUX: Record<string, string> = { port: "Port", strait: "Détroit", pipeline: "Pipeline", base: "Base militaire", cable: "Câble", capital: "Capitale" };
const TYPE_ENTREE: Record<string, string> = { Texte: "Texte", Photo: "Photo", Lien: "Lien", Hémicycle: "Hémicycle" };

export async function listerPages(deps: DepsPages): Promise<Page[]> {
  const [pages, grandes] = await Promise.all([
    deps.catalogue(),
    deps.supabase.from("dossier_entries").select("id, type, title, owner_type, owner_id").in("type", ["genealogy", "frise"]),
  ]);
  const out: Page[] = [
    { ref: "encyclopedie", titre: "Encyclopédie", type: "Encyclopédie", contexte: "", extrait: "", ouvrir: () => deps.ouvrirEncyclopedie() },
  ];
  // Une personne d'un arbre « entrée de dossier » : on nomme le pays de l'arbre, pas « Arbre généalogique ».
  const arbres = new Map((grandes.data ?? []).map((e) => [e.id as string, deps.nomDossier(e.owner_type as string, e.owner_id as string) ?? ((e.title as string) || "")]));
  for (const r of pages) {
    if (r.kind === "link") continue; // un lien entre pays est une relation, pas une page
    if (r.kind === "dossier-entry" && (r.entryType === "genealogy" || r.entryType === "frise")) continue; // ajoutés plus bas (« grandes »)
    const base = { ref: r.kind + ":" + r.id, titre: r.label, contexte: "", extrait: "", ouvrir: () => deps.ouvrirResultat(r) };
    if (r.kind === "country") {
      const slug = r.id;
      out.push({ ...base, type: "Pays", ouvrir: () => deps.ouvrirPays(slug) || deps.ouvrirResultat(r) });
    } else if (r.kind === "group") {
      out.push({ ...base, type: "Groupe", contexte: r.sub.replace(/^Groupe \(|\)$/g, "") });
    } else if (r.kind === "dossier-entry") {
      const [type, ...lieu] = r.sub.split(" · dans ");
      out.push({ ...base, type: TYPE_ENTREE[type] ?? "Fiche", contexte: lieu.join(" · "), extrait: r.snippet });
    } else if (r.kind === "section") {
      out.push({ ...base, type: "Sous-catégorie", contexte: r.sub.replace(/^Sous-catégorie · /, "") });
    } else if (r.kind === "genealogy-member") {
      out.push({ ...base, type: "Personne", contexte: (r.ownerType === "entry" && arbres.get(r.ownerId)) || r.sub.replace(/^Personnage( · )?/, "") });
    } else {
      out.push({ ...base, type: LIEUX[r.kind] ?? "Lieu", contexte: "Sur la carte", surLaCarte: true });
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
      ouvrir: () => (arbre ? deps.ouvrirArbre(e.id as string) : deps.ouvrirFrise(e.id as string)),
    });
  }
  return out;
}

/** Les pages que la recherche ne connaît pas : fiches de la carte, États historiques, événements de frise. */
export function pageHorsCatalogue(deps: DepsPages, c: Carte): Page | null {
  const [genre, a, b] = [c.ref.slice(0, c.ref.indexOf(":")), ...c.ref.slice(c.ref.indexOf(":") + 1).split(/[:|](?=[^:|]*$)/)];
  const base = { ref: c.ref, titre: c.titre, type: c.type, contexte: c.contexte, extrait: c.extrait };
  if (!b) return null;
  if (genre === "element" && a === "outremer") return { ...base, ouvrir: () => import("./outreMer").then((m) => m.ouvrirFicheOutreMer(b)) };
  if (genre === "element") return { ...base, ouvrir: () => import("./ficheElement").then((m) => m.ouvrirEcranElement(a as Categorie, b, deps.fiches)) };
  if (genre === "etat") return { ...base, ouvrir: () => deps.ouvrirEtat(a, b) };
  if (genre === "evenement") return { ...base, ouvrir: () => deps.ouvrirEvenement(a, b) };
  return null;
}
