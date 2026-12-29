// Images des cartes du tableau « Favoris » (demande de Martin, 2026-12-28). Rien n'est créé ni copié : on reprend,
// au moment d'afficher, l'image que le site possède déjà pour la page (drapeau du pays, portrait de la personne,
// illustration du dossier). Pas d'image connue = pas d'image : jamais de visuel générique ou approchant.

import type { SupabaseClient } from "@supabase/supabase-js";
import { flagSvgSpan, loadCountryNameData } from "./countryNames";
import { parsePhotoFraming } from "./photoFraming";
import { drapeauxTerritoire } from "./drapeauxTerritoires";

export type Visuel =
  | { genre: "drapeau"; creer: () => HTMLElement | null }
  | { genre: "portrait" | "illustration" | "logo" | "drapeau-org"; src: string; style: string };

/** public/data/organisations/visuels.json (script scripts/favoris/visuels_organisations.py) : nom du groupe → logo OU drapeau officiel libre de droits. */
type VisuelOrg = { genre: "logo" | "drapeau"; fichier: string };
let visuelsOrg: Promise<Record<string, VisuelOrg>> | null = null;
const lireVisuelsOrg = () =>
  (visuelsOrg ??= fetch(`${import.meta.env.BASE_URL}data/organisations/visuels.json`).then((r) => (r.ok ? r.json() : {})).catch(() => ({})));

/** Où trouver l'image selon le début de la référence d'une carte. */
const TABLES: Record<string, { table: string; image: string; cadrage?: string; genre: "portrait" | "illustration" }> = {
  "genealogy-member": { table: "genealogy_members", image: "photo_url", genre: "portrait" },
  section: { table: "dossier_sections", image: "cover_image_url", cadrage: "image_position", genre: "illustration" },
  "dossier-entry": { table: "dossier_entries", image: "photo_url", genre: "illustration" },
  entry: { table: "dossier_entries", image: "photo_url", genre: "illustration" },
};

/** Les images des pages demandées (référence → image, ou null s'il n'y en a pas). Une référence absente du
 *  résultat n'a pas pu être lue : on réessaiera. */
export async function chargerVisuels(supabase: SupabaseClient, isoPays: (slug: string) => string | null, refs: string[]): Promise<Map<string, Visuel | null>> {
  const out = new Map<string, Visuel | null>();
  const parTable = new Map<string, { ref: string; id: string }[]>();
  const pays: { ref: string; slug: string }[] = [];
  const groupes: { ref: string; id: string }[] = [];
  for (const ref of refs) {
    const i = ref.indexOf(":");
    const genre = ref.slice(0, i), id = ref.slice(i + 1);
    if (genre === "country") pays.push({ ref, slug: id });
    else if (genre === "group") groupes.push({ ref, id });
    else if (TABLES[genre]) (parTable.get(genre) ?? parTable.set(genre, []).get(genre)!).push({ ref, id });
    else if (genre === "element") {
      const [categorie, slug] = id.split(":");
      out.set(ref, drapeauxTerritoire(categorie, slug) ? { genre: "drapeau", creer: () => drapeauxTerritoire(categorie, slug) } : null);
    } else out.set(ref, null);
  }
  const drapeaux = async () => {
    if (!pays.length) return;
    await loadCountryNameData();
    for (const p of pays) {
      const iso = isoPays(p.slug);
      out.set(p.ref, flagSvgSpan(p.slug, iso) ? { genre: "drapeau", creer: () => flagSvgSpan(p.slug, iso) } : null);
    }
  };
  // Organisations : logo officiel, sinon drapeau officiel (toujours une image libre de droits, voir docs/sources/favoris.md) ; sinon rien.
  const organisations = async () => {
    if (!groupes.length) return;
    const [{ data, error }, table] = await Promise.all([supabase.from("groups").select("id, name").in("id", groupes.map((g) => g.id)), lireVisuelsOrg()]);
    if (error) return;
    const noms = new Map((data ?? []).map((g) => [String(g.id), String(g.name)]));
    for (const g of groupes) {
      const v = (table as Record<string, VisuelOrg>)[noms.get(g.id) ?? ""];
      out.set(g.ref, v ? { genre: v.genre === "logo" ? "logo" : "drapeau-org", src: `${import.meta.env.BASE_URL}data/organisations/${v.fichier}`, style: "" } : null);
    }
  };
  const lire = async ([genre, demandes]: [string, { ref: string; id: string }[]]) => {
    const t = TABLES[genre];
    const colonnes = ["id", t.image, t.cadrage].filter(Boolean).join(", ");
    const { data, error } = await supabase.from(t.table).select(colonnes).in("id", demandes.map((d) => d.id));
    if (error) return;
    const lignes = new Map(((data ?? []) as unknown as Record<string, string | null>[]).map((l) => [String(l.id), l]));
    for (const d of demandes) {
      const ligne = lignes.get(d.id);
      const url = ligne?.[t.image];
      if (!url) {
        out.set(d.ref, null);
        continue;
      }
      const c = parsePhotoFraming(url);
      const position = t.cadrage && ligne[t.cadrage] ? "object-position:" + ligne[t.cadrage] : "";
      out.set(d.ref, { genre: t.genre, src: c.src, style: c.style || position });
    }
  };
  await Promise.all([drapeaux().catch(() => {}), organisations().catch(() => {}), ...[...parTable].map((e) => lire(e).catch(() => {}))]);
  return out;
}

/** Pose (ou enlève) l'image d'une carte. Sans image, la carte garde exactement sa présentation d'avant. */
export function poserVisuel(carte: HTMLElement, v: Visuel | null | undefined): void {
  const cle = !v ? "" : v.genre === "drapeau" ? "drapeau" : v.src + v.style;
  if ((carte.dataset.visuel ?? "") === cle) return;
  carte.dataset.visuel = cle;
  carte.querySelector(":scope > .tb-visuel")?.remove();
  carte.classList.remove("illustree");
  if (!v) return;
  const contenu = elementVisuel(v, () => {
    // Image injoignable : la carte reprend sa présentation sans image.
    carte.querySelector(":scope > .tb-visuel")?.remove();
    carte.classList.remove("illustree");
  });
  if (!contenu) return;
  const cadre = document.createElement("span");
  cadre.className = "tb-visuel tb-visuel-" + v.genre;
  cadre.appendChild(contenu);
  carte.appendChild(cadre);
  carte.classList.add("illustree");
}

/** L'élément à afficher pour une image (drapeau vectoriel ou <img>) ; `surErreur` est appelé si l'image est injoignable. Partagé avec les cartes des dossiers. */
export function elementVisuel(v: Visuel, surErreur: () => void): HTMLElement | null {
  if (v.genre === "drapeau") return v.creer();
  const img = document.createElement("img");
  img.alt = "";
  img.draggable = false;
  img.decoding = "async";
  img.referrerPolicy = "no-referrer";
  img.style.cssText = v.style;
  img.addEventListener("error", surErreur);
  img.src = v.src;
  return img;
}
