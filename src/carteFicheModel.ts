// Cartes de fiches des dossiers : décider de quoi est faite la carte. Logique pure, sans DOM.
// Règles d'image identiques à celles des Favoris (tableauImages.ts) : pays = drapeau, organisation = logo officiel ou drapeau,
// personne = portrait ; pas d'image connue = pas d'image (jamais d'illustration générique). Une nature n'est reconnue que
// sur une correspondance EXACTE du titre avec le nom d'un pays, d'une organisation ou d'une personne de l'arbre : dans le doute, rien.

export type Nature = "pays" | "organisation" | "personne" | "texte" | "frise" | "arbre" | "hemicycle" | "lien" | "photo";

export const LIBELLE_NATURE: Record<Nature, string> = {
  pays: "Pays",
  organisation: "Organisation",
  personne: "Personnage",
  texte: "Fiche",
  frise: "Frise chronologique",
  arbre: "Arbre généalogique",
  hemicycle: "Hémicycle",
  lien: "Lien",
  photo: "Photographie",
};

/** Nom comparable : minuscules, sans accents, apostrophes et espaces unifiés. */
export function normaliser(s: string | null | undefined): string {
  return (s ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export type IndexNoms = { pays: Map<string, string>; groupes: Map<string, string>; personnes: Map<string, string> };

/** Ajoute des noms → id ; un nom porté par deux éléments différents est ambigu et retiré. */
function ajouter(m: Map<string, string>, ambigus: Set<string>, nom: string, id: string): void {
  const k = normaliser(nom);
  if (k.length < 2 || ambigus.has(k)) return;
  const deja = m.get(k);
  if (deja !== undefined && deja !== id) {
    m.delete(k);
    ambigus.add(k);
  } else m.set(k, id);
}

/** Variantes d'un nom de groupe : « OTAN (Organisation du traité…) » → le nom entier, « OTAN », et le contenu des parenthèses. */
export function variantesGroupe(nom: string): string[] {
  const v = [nom];
  const avant = nom.replace(/\s*\(.*\)\s*$/, "").trim();
  if (avant && avant !== nom) v.push(avant);
  const dedans = /\(([^)]+)\)\s*$/.exec(nom)?.[1]?.trim();
  if (dedans && dedans.length >= 4) v.push(dedans);
  return v;
}

export function construireIndex(o: { pays: { slug: string; label: string }[]; groupes: { id: string; name: string }[]; membres: { id: string; name: string }[] }): IndexNoms {
  const idx: IndexNoms = { pays: new Map(), groupes: new Map(), personnes: new Map() };
  const amb = { pays: new Set<string>(), groupes: new Set<string>(), personnes: new Set<string>() };
  for (const p of o.pays) ajouter(idx.pays, amb.pays, p.label, p.slug);
  for (const g of o.groupes) for (const v of variantesGroupe(g.name)) ajouter(idx.groupes, amb.groupes, v, g.id);
  for (const m of o.membres) ajouter(idx.personnes, amb.personnes, m.name, m.id);
  return idx;
}

/** Nature d'une fiche et, s'il y en a une, la page dont on reprendra l'image (même format de référence que les Favoris). */
export function natureDeFiche(e: { type: string; title: string | null | undefined }, idx: IndexNoms | null): { nature: Nature; ref: string | null } {
  switch (e.type) {
    case "frise": return { nature: "frise", ref: null };
    case "genealogy": return { nature: "arbre", ref: null };
    case "hemicycle": return { nature: "hemicycle", ref: null };
    case "link": return { nature: "lien", ref: null };
    case "photo": return { nature: "photo", ref: null };
  }
  const k = normaliser(e.title);
  if (idx && k) {
    const pays = idx.pays.get(k);
    if (pays) return { nature: "pays", ref: "country:" + pays };
    const groupe = idx.groupes.get(k);
    if (groupe) return { nature: "organisation", ref: "group:" + groupe };
    const personne = idx.personnes.get(k);
    if (personne) return { nature: "personne", ref: "genealogy-member:" + personne };
  }
  return { nature: "texte", ref: null };
}

/** Courte introduction : la légende de la fiche si elle existe (aucun extrait du texte, choix de Martin du 2026-10-03). */
export function introduction(e: { caption: string | null | undefined }, max = 160): string {
  const t = (e.caption ?? "").replace(/\s+/g, " ").trim();
  if (!t) return "";
  return t.length <= max ? t : t.slice(0, max - 1).replace(/\s+\S*$/, "") + "…";
}

/** Étiquettes affichées sur la carte (les autres sont résumées par « +n »). */
export function etiquettesVisibles(tags: readonly string[] | null | undefined, max = 3): { vues: string[]; reste: number } {
  const l = (tags ?? []).filter((t) => t && t.trim());
  return { vues: l.slice(0, max), reste: Math.max(0, l.length - max) };
}
