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
  region?: string | null; // monde, europe, ameriques, afrique, asie (groupes_v14)
};

export type FamilyGroup = { familyId: string | null; name: string; orgs: OrgView[] };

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

/** Quand la recherche a trouvé un pays qui n'est pas un membre ordinaire : « Turquie : pays candidat ». */
export function matchedCountryNote(org: OrgView, query: string, countryName: (iso3: string) => string): string {
  const q = normalizeText(query);
  if (!q || normalizeText(org.name).includes(q)) return "";
  const notes: string[] = [];
  for (const [iso, st] of org.members) {
    if (st.rank >= HIDDEN_RANK || !normalizeText(countryName(iso)).includes(q)) continue;
    const note = statusNote(st);
    if (note) notes.push(countryName(iso) + " : " + note);
  }
  return notes.slice(0, 2).join(" · ");
}

/** Range les organisations par famille (ordre voulu d'abord, puis alphabétique) ; sans famille à la fin. */
export function groupByFamily(
  orgs: OrgView[],
  familyName: (familyId: string) => string | null,
  familyOrder: string[]
): FamilyGroup[] {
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

// ---------------------------------------------------------------------------
// Refonte du panneau (demande de Martin, 2026-12-31) : membres comptés à part,
// statuts visibles, classement par région, partenaires réunis sur la carte.
// ---------------------------------------------------------------------------

export const REGIONS: { id: string; name: string }[] = [
  { id: "monde", name: "Monde" },
  { id: "europe", name: "Europe" },
  { id: "ameriques", name: "Amériques" },
  { id: "afrique", name: "Afrique" },
  { id: "asie", name: "Asie et monde arabe" },
];

/** Membre à part entière. Un membre élu (Conseil de sécurité) ou dont le retrait n'a pas encore pris effet le reste ; un candidat, observateur, associé, suspendu ou partenaire ne l'est pas. */
export function isFullMember(status: MemberStatus): boolean {
  return status.rank === 0 || /^(membre élu|membre \(retrait|retrait au)/i.test(status.label);
}

const KINDS: { test: RegExp; one: string; many: string }[] = [
  { test: /candidat/i, one: "candidat", many: "candidats" },
  { test: /observateur/i, one: "observateur", many: "observateurs" },
  { test: /associé/i, one: "associé", many: "associés" },
  { test: /partenaire|partenariat|dialogue|initiative/i, one: "partenaire", many: "partenaires" },
];
const kindOf = (label: string) => KINDS.find((k) => k.test.test(label));

export const fullMemberCount = (members: Map<string, MemberStatus>): number =>
  [...members.values()].filter((st) => st.rank < HIDDEN_RANK && isFullMember(st)).length;

/** « 32 membres » et, à part, « +35 partenaires ». Les autres statuts ne sont jamais additionnés aux membres. */
export function memberCounts(members: Map<string, MemberStatus>): { main: string; extra: string } {
  let full = 0;
  const others: MemberStatus[] = [];
  members.forEach((st) => {
    if (st.rank >= HIDDEN_RANK) return;
    if (isFullMember(st)) full++;
    else others.push(st);
  });
  const main = full ? full + (full > 1 ? " membres" : " membre") : "";
  if (!others.length) return { main: main || "sans États membres", extra: "" };
  const kinds = new Set(others.map((st) => kindOf(st.label)));
  const only = kinds.size === 1 ? [...kinds][0] : undefined;
  const n = others.length;
  const noun = only ? (n > 1 ? only.many : only.one) : n > 1 ? "autres" : "autre";
  return { main: main || "aucun membre", extra: "+" + n + " " + noun };
}

/** Statut à signaler à côté d'un pays (rien pour un membre ordinaire) : « pays candidat », « membre suspendu »… */
export function statusNote(status: MemberStatus | undefined): string {
  if (!status || status.label === "Membre") return "";
  return status.label.charAt(0).toLocaleLowerCase("fr") + status.label.slice(1);
}

/** Ce que dit le survol d'un pays pour les organisations surlignées : « UE : pays candidat », « OTAN : membre ». */
export function hoverNote(orgs: { name: string; status: Map<string, MemberStatus> }[], iso3: string): string {
  return orgs
    .map((o) => {
      const st = o.status.get(iso3);
      return st && st.rank < HIDDEN_RANK ? o.name + " : " + (statusNote(st) || "membre") : "";
    })
    .filter(Boolean)
    .join(" · ");
}

/** Vrai quand les non-membres sont plusieurs sortes de partenaires (OTAN) : une seule teinte et une seule ligne de légende. */
export function groupsPartners(members: Map<string, MemberStatus>): boolean {
  const labels = new Set<string>();
  members.forEach((st) => {
    if (st.rank < HIDDEN_RANK && !isFullMember(st)) labels.add(st.label);
  });
  return labels.size > 1 && [...labels].every((l) => kindOf(l)?.one === "partenaire");
}

/** Classement « Par région » : mêmes blocs que groupByFamily, dans l'ordre fixe des régions. */
export function groupByRegion(orgs: OrgView[]): FamilyGroup[] {
  const known = new Set(REGIONS.map((r) => r.id));
  const out: FamilyGroup[] = REGIONS.map((r) => ({
    familyId: "region-" + r.id,
    name: r.name,
    orgs: orgs.filter((o) => o.region === r.id).sort((a, b) => a.name.localeCompare(b.name, "fr")),
  }));
  const rest = orgs.filter((o) => !o.region || !known.has(o.region));
  if (rest.length) out.push({ familyId: "region-autres", name: "Autres", orgs: rest });
  return out.filter((g) => g.orgs.length);
}

/** Familles proposées dans l'éditeur : les six domaines, celles déjà utilisées et celles créées dans l'app (les anciennes, vides, sont masquées). */
export function familyChoices<T extends { name: string }>(categories: Iterable<[string, T]>, used: Set<string>): [string, T][] {
  return [...categories]
    .filter(([id]) => id.startsWith("gfam-") || used.has(id) || /^gcat-[a-z0-9]+-[a-z0-9]+$/.test(id))
    .sort((a, b) => a[1].name.localeCompare(b[1].name, "fr"));
}

/** Étiquettes affichées sur les fiches d'une organisation : les mentions de travail (relecture, vérification, exemple) sont masquées, pas supprimées. */
export function publicGroupTags(tags: string[]): string[] {
  return tags.filter((t) => !/^(à relire|vérifié|exemple|sourcé)/i.test(t.trim()));
}
