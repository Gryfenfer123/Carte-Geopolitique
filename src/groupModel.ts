// ---------------------------------------------------------------------------
// Groupes = organisations avec des statuts — logique pure (sans écran).
// Voir docs/chantiers/groupes.md et supabase/groupes/groupes_v5.sql.
// ---------------------------------------------------------------------------

/** Statut d'un pays dans une organisation (ex. « Membre », rang 0 ; « Pays candidat », rang 1). */
export type MemberStatus = { label: string; rank: number };

/** Les rangs à partir de cette valeur ne sont pas affichés (ex. ligne de la base qui n'est pas un pays). */
export const HIDDEN_RANK = 90;

export type OrgView = {
  id: string;
  name: string;
  color: string;
  familyId: string | null;
  members: Map<string, MemberStatus>; // code ISO A3 -> statut
  foundedYear?: number | null; // année de création (groupes_v7)
  foundedNote?: string | null; // ce que désigne cette année (traité, entrée en vigueur…)
};

export type StatusBucket = { label: string; rank: number; isos: string[] };

export function normalizeText(s: string): string {
  return (s || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

/** Regroupe les membres par statut, du plus « central » (rang 0) au plus lointain. */
export function statusBuckets(members: Map<string, MemberStatus>): StatusBucket[] {
  const byKey = new Map<string, StatusBucket>();
  members.forEach((st, iso) => {
    if (st.rank >= HIDDEN_RANK) return;
    const key = st.rank + "|" + st.label;
    let b = byKey.get(key);
    if (!b) {
      b = { label: st.label, rank: st.rank, isos: [] };
      byKey.set(key, b);
    }
    b.isos.push(iso);
  });
  return Array.from(byKey.values()).sort((a, b) => a.rank - b.rank || a.label.localeCompare(b.label, "fr"));
}

/** Nombre de pays affichés (sans les lignes masquées). */
export function visibleMemberCount(members: Map<string, MemberStatus>): number {
  let n = 0;
  members.forEach((st) => {
    if (st.rank < HIDDEN_RANK) n++;
  });
  return n;
}

/** « Membre : 27 · Pays candidat : 9 » — phrase courte pour une ligne ou un en-tête. */
export function statusSummary(members: Map<string, MemberStatus>): string {
  return statusBuckets(members)
    .map((b) => b.label + " : " + b.isos.length)
    .join(" · ");
}

/** Une organisation correspond-elle à la recherche ? (nom, ou nom d'un de ses pays) */
export function orgMatches(org: OrgView, query: string, countryName: (iso3: string) => string): boolean {
  const q = normalizeText(query);
  if (!q) return true;
  if (normalizeText(org.name).includes(q)) return true;
  for (const [iso, st] of org.members) {
    if (st.rank >= HIDDEN_RANK) continue;
    if (normalizeText(countryName(iso)).includes(q)) return true;
  }
  return false;
}

/** Range les organisations par famille (ordre voulu d'abord, puis alphabétique) ; sans famille à la fin. */
export function groupByFamily(
  orgs: OrgView[],
  familyName: (familyId: string) => string | null,
  familyOrder: string[]
): { familyId: string | null; name: string; orgs: OrgView[] }[] {
  const map = new Map<string | null, OrgView[]>();
  orgs.forEach((o) => {
    const key = o.familyId && familyName(o.familyId) ? o.familyId : null;
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(o);
  });
  const rankOf = (id: string) => {
    const i = familyOrder.indexOf(id);
    return i === -1 ? 999 : i;
  };
  const ids = Array.from(map.keys())
    .filter((k): k is string => k !== null)
    .sort((a, b) => rankOf(a) - rankOf(b) || (familyName(a) || "").localeCompare(familyName(b) || "", "fr"));
  const out = ids.map((id) => ({
    familyId: id as string | null,
    name: familyName(id) || "",
    orgs: map.get(id)!.sort((a, b) => a.name.localeCompare(b.name, "fr")),
  }));
  if (map.has(null)) out.push({ familyId: null, name: "Autres", orgs: map.get(null)!.sort((a, b) => a.name.localeCompare(b.name, "fr")) });
  return out;
}

/** Surlignage sur la carte : « cœur » (rang 0) en teinte pleine, « proches » (rang > 0) en teinte claire pointillée. */
export function highlightTone(rank: number): "core" | "near" {
  return rank <= 0 ? "core" : "near";
}

/** Statuts déjà utilisés dans une organisation (pour proposer un statut à l'ajout d'un pays). */
export function usedStatuses(members: Map<string, MemberStatus>): MemberStatus[] {
  const seen = new Map<string, MemberStatus>();
  members.forEach((st) => {
    if (st.rank < HIDDEN_RANK && !seen.has(st.label)) seen.set(st.label, st);
  });
  const list = Array.from(seen.values()).sort((a, b) => a.rank - b.rank);
  return list.length ? list : [{ label: "Membre", rank: 0 }];
}
