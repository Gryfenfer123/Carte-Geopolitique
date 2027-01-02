// Quiz : lecture du contenu des favoris choisis (lectures seules : ni les fiches ni le tableau ne sont
// jamais modifiés). Le reste du site n'est lu que pour proposer des mauvaises réponses réelles.

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Fait, Viviers, Choix } from "./quizModel";
import { faitsDuTexte, type Bloc } from "./quizTexte";
import { lireSections } from "./ficheEditionModel";
import * as F from "./quizFaits";

export type DepsQuiz = {
  supabase: SupabaseClient;
  /** Code à trois lettres du pays désigné par son nom de carte. */
  isoA3: (slug: string) => string | null;
};
export type Cible = { ref: string; titre: string };
export type Matiere = { faits: Fait[]; reserve: Fait[]; viviers: Viviers; vides: string[] };

type Entree = { id: string; section_id: string | null; owner_type: string; owner_id: string; type: string; title: string | null; body_html: string | null; hemicycle_data: { title?: string; parties?: { name: string; seats: number }[] } | null };
type SectionDossier = { id: string; parent_section_id: string | null; title: string };
type LignePays = { id: string; name_fr: string; continent: string | null; capital: string | null; key_info: string | null };
type LigneGroupe = { id: string; name: string; kind: string; founded_year: number | null; founded_note: string | null };
type LigneAdhesion = { group_id: string; country_id: string; status: string };
type Dirigeant = { country_id: string; status: string; name: string };
type LigneEvenement = { id: string; title: string; date_year: number; date_month: number | null; date_day: number | null; date_circa: boolean | null; date_end_year: number | null };
type Placement = { frise_entry_id: string; event_id: string };
type LigneMembre = { id: string; owner_id: string; name: string; birth_year: number | null; death_year: number | null; title: string | null; dynasty: string | null; is_leader: boolean | null };
type LigneRelation = { member_a_id: string; member_b_id: string; relation_type: string };
type Owid = { categories: { indicators: { id: string; label: string; unit?: string; decimals?: number }[] }[]; valeurs: Record<string, Record<string, F.Mesure>> };

// Les lieux de la carte et la catégorie de fiche qui les décrit.
const LIEUX: Record<string, string> = { port: "port", strait: "detroit", pipeline: "pipeline", base: "base", cable: "cable", capital: "capitale" };

async function toutLire<T>(requete: (de: number, a: number) => PromiseLike<{ data: unknown; error: unknown }>): Promise<T[]> {
  const out: T[] = [];
  for (let de = 0; ; de += 1000) {
    const { data, error } = await requete(de, de + 999);
    if (error) throw error;
    const lot = (data ?? []) as T[];
    out.push(...lot);
    if (lot.length < 1000) return out;
  }
}

async function json<T>(chemin: string): Promise<T> {
  const r = await fetch(import.meta.env.BASE_URL + chemin);
  if (!r.ok) throw new Error("HTTP " + r.status);
  return (await r.json()) as T;
}

/** Le texte riche d'une fiche, découpé en puces, paragraphes et tableaux. Seul le texte est lu. */
export function blocs(html: string): Bloc[] {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const out: Bloc[] = [];
  for (const t of doc.querySelectorAll("table")) {
    const lignes = [...t.rows].map((r) => [...r.cells].map((c) => c.textContent ?? ""));
    if (lignes.length > 1) out.push({ type: "tableau", entetes: lignes[0], lignes: lignes.slice(1) });
    t.remove();
  }
  doc.querySelectorAll("br").forEach((b) => b.replaceWith("\n"));
  let noeuds = [...doc.body.querySelectorAll("li, p, div")].filter(
    (n) => !(n.matches("div") && n.querySelector("p, li, div, ul, ol")) && (n.matches("li") || !n.closest("li")),
  );
  if (!noeuds.length) noeuds = [doc.body];
  for (const n of noeuds) {
    const copie = n.cloneNode(true) as Element;
    copie.querySelectorAll("ul, ol").forEach((x) => x.remove());
    const gras = [...copie.querySelectorAll("b, strong")].map((x) => (x.textContent ?? "").replace(/\s+/g, " ").trim()).filter(Boolean);
    for (const ligne of (copie.textContent ?? "").split("\n")) {
      const texte = ligne.replace(/\s+/g, " ").trim();
      if (!texte) continue;
      const tete = gras.find((g) => texte.startsWith(g)) ?? null;
      out.push({ type: "texte", gras: tete, texte, autresGras: gras.filter((g) => g !== tete && texte.includes(g)) });
    }
  }
  return out;
}

export async function chargerMatiere(deps: DepsQuiz, cibles: Cible[]): Promise<Matiere> {
  const sb = deps.supabase;
  const [entrees, sections, pays, groupes, adhesions, dirigeants, evenements, placements, owid] = await Promise.all([
    toutLire<Entree>((de, a) => sb.from("dossier_entries").select("id, section_id, owner_type, owner_id, type, title, body_html, hemicycle_data").eq("validation", "validated").order("id").range(de, a)),
    toutLire<SectionDossier>((de, a) => sb.from("dossier_sections").select("id, parent_section_id, title").order("id").range(de, a)),
    toutLire<LignePays>((de, a) => sb.from("countries").select("id, name_fr, continent, capital, key_info").order("id").range(de, a)),
    toutLire<LigneGroupe>((de, a) => sb.from("groups").select("id, name, kind, founded_year, founded_note").order("id").range(de, a)),
    toutLire<LigneAdhesion>((de, a) => sb.from("group_members").select("group_id, country_id, status").order("group_id").order("country_id").range(de, a)),
    toutLire<Dirigeant>((de, a) => sb.from("country_leaders").select("country_id, status, name").is("end_date", null).order("country_id").order("position").order("name").range(de, a)),
    toutLire<LigneEvenement>((de, a) => sb.from("timeline_events").select("id, title, date_year, date_month, date_day, date_circa, date_end_year").eq("validation", "validated").order("id").range(de, a)),
    toutLire<Placement>((de, a) => sb.from("timeline_placements").select("frise_entry_id, event_id").eq("validation", "validated").order("event_id").order("frise_entry_id").range(de, a)),
    // Sans les chiffres, le quiz reste possible : les indicateurs manquent simplement.
    Promise.all([json<Owid["categories"]>("data/raw/OWID_CATEGORIES.json"), json<Owid["valeurs"]>("data/raw/OWID_DATA.json")])
      .then(([categories, valeurs]): Owid => ({ categories, valeurs }))
      .catch((): Owid => ({ categories: [], valeurs: {} })),
  ]);

  const genres = cibles.map((c) => c.ref.slice(0, c.ref.includes(":") ? c.ref.indexOf(":") : undefined));
  const arbres = genres.some((g) => ["country", "group", "section", "dossier-entry", "entry", "genealogy-member", "encyclopedie"].includes(g));
  const [membres, relations] = arbres
    ? await Promise.all([
        toutLire<LigneMembre>((de, a) => sb.from("genealogy_members").select("id, owner_id, name, birth_year, death_year, title, dynasty, is_leader").eq("validation", "validated").order("id").range(de, a)),
        toutLire<LigneRelation>((de, a) => sb.from("genealogy_relations").select("member_a_id, member_b_id, relation_type").eq("validation", "validated").order("id").range(de, a)),
      ])
    : [[] as LigneMembre[], [] as LigneRelation[]];

  const indicateurs: F.Indicateur[] = owid.categories.flatMap((c) => c.indicators.map((i) => ({ id: i.id, nom: i.label, unite: i.unit ?? "", decimales: i.decimals ?? 0 })));
  const nomGroupe = new Map(groupes.filter((g) => g.kind === "organisation").map((g) => [g.id, g.name]));
  const nomPays = new Map(pays.map((p) => [p.id, p.name_fr]));
  const evenement = new Map(evenements.map((e) => [e.id, e]));
  const noms = new Map(membres.map((m) => [m.id, m.name]));

  const enEvenement = (e: LigneEvenement): F.Evenement => ({ titre: e.title ?? "", y: e.date_year, m: e.date_month, d: e.date_day, vers: !!e.date_circa, finY: e.date_end_year });
  const enMembre = (m: LigneMembre): F.Membre => ({ id: m.id, nom: m.name ?? "", naissance: m.birth_year, mort: m.death_year, titre: (m.title ?? "").trim(), dynastie: (m.dynasty ?? "").trim(), principal: !!m.is_leader });
  const enPays = (p: LignePays): F.Pays => {
    const siens = adhesions.filter((a) => a.country_id === p.id);
    return {
      nom: p.name_fr,
      continent: p.continent ?? "",
      capitale: p.capital ?? "",
      infos: p.key_info ?? "",
      dirigeants: dirigeants.filter((d) => d.country_id === p.id && d.name && d.status).map((d) => ({ fonction: d.status, nom: d.name })),
      groupes: siens.filter((a) => F.estMembre(a.status)).flatMap((a) => nomGroupe.get(a.group_id) ?? []),
      groupesLies: siens.flatMap((a) => nomGroupe.get(a.group_id) ?? []),
      mesures: new Map(Object.entries(owid.valeurs[p.id] ?? {})),
    };
  };

  const traitees = new Set<string>();
  /** Les faits d'une entrée de dossier (texte, frise, arbre ou hémicycle). */
  const faitsEntree = (e: Entree, page: string): Fait[] => {
    const titre = (e.title ?? "").trim() || page;
    if (e.type === "text") return faitsDuTexte(blocs(e.body_html ?? ""), page, titre);
    if (e.type === "frise") {
      const liste = placements.filter((p) => p.frise_entry_id === e.id).flatMap((p) => evenement.get(p.event_id) ?? []);
      return F.faitsEvenements(liste.map(enEvenement), page, titre);
    }
    if (e.type === "genealogy") return F.faitsPersonnes(membres.filter((m) => m.owner_id === e.id).map(enMembre), relations.map(enRelation), noms, page, titre);
    if (e.type === "hemicycle" && e.hemicycle_data?.parties)
      return F.faitsHemicycle({ titre: e.hemicycle_data.title || titre, partis: e.hemicycle_data.parties.map((p) => ({ nom: p.name, sieges: Number(p.seats) })) }, page);
    return [];
  };

  const faits: Fait[] = [];
  const vides: string[] = [];
  const viviers: Viviers = new Map();
  const ajouter = (famille: string, c: Choix) => {
    const l = viviers.get(famille);
    if (l) l.push(c);
    else viviers.set(famille, [c]);
  };
  const paysChoisis: F.Pays[] = [];
  const arbresLus = new Set<string>();

  for (const cible of cibles) {
    const avant = faits.length;
    const i = cible.ref.indexOf(":");
    const genre = i < 0 ? cible.ref : cible.ref.slice(0, i);
    const id = i < 0 ? "" : cible.ref.slice(i + 1);
    const page = cible.titre;
    const deposer = (liste: Entree[]) => {
      for (const e of liste) {
        if (traitees.has(e.id)) continue;
        traitees.add(e.id);
        if (e.type === "genealogy") arbresLus.add(e.id);
        faits.push(...faitsEntree(e, page));
      }
    };
    let dejaLu = false;
    const proprietaire = (type: string, oid: string) => {
      const liste = entrees.filter((e) => e.owner_type === type && e.owner_id === oid);
      dejaLu ||= liste.some((e) => traitees.has(e.id));
      deposer(liste);
    };

    if (genre === "country") {
      const iso = deps.isoA3(id);
      const p = pays.find((x) => x.id === iso);
      if (p) {
        const fiche = enPays(p);
        paysChoisis.push(fiche);
        faits.push(...F.faitsPays(fiche, indicateurs));
      }
      if (iso) proprietaire("country", iso);
    } else if (genre === "group") {
      const g = groupes.find((x) => x.id === id);
      if (g) {
        const liste = adhesions.filter((a) => a.group_id === g.id).flatMap((a) => (nomPays.has(a.country_id) ? [{ pays: nomPays.get(a.country_id)!, statut: a.status }] : []));
        faits.push(...F.faitsGroupe({ nom: g.name, organisation: g.kind === "organisation", fondation: g.founded_year, note: g.founded_note ?? "" }, liste, page));
      }
      proprietaire("group", id);
    } else if (genre === "section") {
      const dans = new Set([id]);
      for (let n = 0; n !== dans.size; ) {
        n = dans.size;
        for (const s of sections) if (s.parent_section_id && dans.has(s.parent_section_id)) dans.add(s.id);
      }
      const liste = entrees.filter((e) => e.section_id && dans.has(e.section_id));
      dejaLu = liste.some((e) => traitees.has(e.id));
      deposer(liste);
    } else if (genre === "dossier-entry" || genre === "entry") {
      const liste = entrees.filter((e) => e.id === id);
      dejaLu = liste.some((e) => traitees.has(e.id));
      deposer(liste);
    } else if (genre === "encyclopedie") {
      const liste = entrees.filter((e) => e.owner_type === "encyclopedie");
      dejaLu = liste.some((e) => traitees.has(e.id));
      deposer(liste);
    } else if (genre === "genealogy-member") {
      const m = membres.find((x) => x.id === id);
      if (m) {
        arbresLus.add(m.owner_id);
        const arbre = entrees.find((e) => e.id === m.owner_id);
        faits.push(...F.faitsPersonnes([{ ...enMembre(m), principal: true }], relations.map(enRelation), noms, page, arbre?.title ?? ""));
      }
    } else if (genre === "evenement") {
      const e = evenement.get(id.slice(id.indexOf(":") + 1));
      if (e) faits.push(...F.faitsEvenements([enEvenement(e)], page, page));
    } else if (genre === "element" || genre in LIEUX) {
      const [categorie, slug] = genre === "element" ? [id.slice(0, id.indexOf(":")), id.slice(id.indexOf(":") + 1)] : [LIEUX[genre], id];
      faits.push(...(await faitsElement(sb, categorie, slug, page, ajouter)));
      if (genre !== "element") proprietaire(genre, id);
    }
    if (faits.length === avant && !dejaLu) vides.push(cible.titre);
  }
  faits.push(...F.faitsComparaisons(paysChoisis, indicateurs));

  // Le reste du site : uniquement de quoi proposer des mauvaises réponses.
  const reserve: Fait[] = [];
  for (const e of entrees) if (!traitees.has(e.id) && e.type === "text") reserve.push(...faitsDuTexte(blocs(e.body_html ?? ""), "", e.title ?? ""));
  reserve.push(...F.faitsEvenements(evenements.map(enEvenement), "", ""));
  for (const p of pays) {
    ajouter("pays", { texte: p.name_fr });
    if (p.capital) ajouter("capitale", { texte: p.capital });
    if (p.continent) ajouter("continent", { texte: F.continentFr(p.continent) });
    for (const [label, valeur] of F.lignesInfos(p.key_info ?? "")) ajouter("info:" + label.toLowerCase(), { texte: valeur });
  }
  for (const d of dirigeants) if (d.name) ajouter("dirigeant", { texte: d.name });
  for (const nom of nomGroupe.values()) ajouter("groupe", { texte: nom });
  for (const g of groupes) if (g.founded_year !== null) ajouter("date:annee", { texte: String(g.founded_year), valeur: g.founded_year });
  for (const ind of indicateurs)
    for (const p of pays) {
      const m = owid.valeurs[p.id]?.[ind.id];
      if (m) ajouter("indicateur:" + ind.id, { texte: F.mesureLisible(m.v, ind), valeur: m.v });
    }
  for (const m of membres)
    if (arbresLus.has(m.owner_id)) {
      ajouter("personne", { texte: m.name });
      if (m.title) ajouter("titre", { texte: m.title.trim() });
      if (m.dynasty) ajouter("dynastie", { texte: m.dynasty.trim() });
    }
  return { faits, reserve, viviers, vides };
}

const enRelation = (r: LigneRelation): F.Relation => ({ a: r.member_a_id, b: r.member_b_id, type: r.relation_type });

/** Les champs d'une fiche de la carte (texte du site, complété par les corrections faites à l'écran). */
async function faitsElement(sb: SupabaseClient, categorie: string, slug: string, page: string, ajouter: (f: string, c: Choix) => void): Promise<Fait[]> {
  const [{ CATEGORIES }, contenu, corrections] = await Promise.all([
    import("./ficheElementModel"),
    json<Record<string, { champs?: Record<string, { texte?: string }> }>>("data/fiches/" + categorie + ".json").catch(() => null),
    sb.from("carte_fiches").select("cle, sections").eq("categorie", categorie),
  ]);
  const modele = (CATEGORIES as Record<string, { sections: { titre: string; champs: string[][] }[] }>)[categorie];
  const deFiche = (cle: string): F.Section[] =>
    (modele?.sections ?? []).map((s) => ({
      titre: s.titre,
      lignes: s.champs.flatMap(([champ, libelle]) => {
        const t = contenu?.[cle]?.champs?.[champ]?.texte;
        return t ? [{ l: libelle, t }] : [];
      }),
    }));
  const corrigees = new Map(((corrections.data ?? []) as { cle: string; sections: unknown }[]).map((l) => [l.cle, lireSections(l.sections)]));
  // Les autres fiches de la même catégorie : mauvaises réponses.
  for (const cle of new Set([...Object.keys(contenu ?? {}), ...corrigees.keys()]))
    if (cle !== slug)
      for (const f of F.faitsFiche(corrigees.get(cle) ?? deFiche(cle), "", categorie, "")) ajouter(f.famille, { texte: f.reponse });
  return F.faitsFiche(corrigees.get(slug) ?? deFiche(slug), page, categorie, page);
}
