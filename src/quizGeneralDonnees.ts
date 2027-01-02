// Quiz général : lecture des données du site (lectures seules). Seules les rubriques dont les chiffres et les
// faits ont été vérifiés sont utilisées : voir docs/chantiers/quiz.md.

import type { SupabaseClient } from "@supabase/supabase-js";
import { geoArea, geoCentroid, geoDistance } from "d3";
import type { Geometry, Position } from "geojson";
import { normaliser } from "./quizModel";
import { lignesInfos } from "./quizFaits";
import { lireVille } from "./villesModel";
import { flagSvgSpan, loadCountryNameData } from "./countryNames";
import { chargerMerveilles } from "./merveillesDonnees";
import { urlPhoto } from "./design/dirigeants";
import { EVENEMENTS } from "./quizGeneralEvenements";
import type { Donnees, Indicateur, PaysQ } from "./quizGeneralModel";

export type PaysCarte = { iso: string; slug: string; iso2: string | null | undefined; geometrie: unknown };
export type DepsQuizGeneral = { supabase: SupabaseClient; pays: () => Promise<PaysCarte[]> };

type LignePays = { id: string; name_fr: string; continent: string | null; capital: string | null; key_info: string | null };
type LigneGroupe = { id: string; name: string; founded_year: number | null; founded_note: string | null; merged_into: string | null };
type LigneAdhesion = { group_id: string; country_id: string; status: string };
type LigneEvenement = { title: string; date_year: number };

// Pays dont la monnaie et la fête nationale ont été vérifiées (migration design_v1).
const VERIFIES = new Set(
  `AFG AGO ARE ARG ATG AUS BDI BEN BFA BGD BHR BHS BLZ BOL BRA BRB BRN BTN BWA CAF CAN CHL CHN CIV CMR COD COG COL COM CPV CRI CUB DJI DMA DOM DZA ECU EGY ERI ESH ETH FJI FSM GAB GHA GIN GMB GNB GNQ GRD GTM GUY HND HTI IDN IND IRN IRQ JAM KAZ KEN KGZ KHM KIR KNA KOR KWT LAO LBR LBY LCA LKA LSO MAR MDG MDV MEX MHL MLI MMR MNG MOZ MRT MUS MWI MYS NAM NER NGA NIC NPL NRU NZL OMN PAK PAN PER PHL PLW PNG PRK PRY QAT RWA SAU SDN SEN SGP SLB SLE SLV SOM SSD STP SUR SWZ SYC TCD TGO THA TJK TKM TLS TON TTO TUN TUV TWN TZA UGA URY USA UZB VCT VEN VNM VUT WSM ZAF ZMB ZWE`.split(/\s+/));
// Organisations dont la liste des membres est tenue complète.
const ORGANISATIONS = ["OTAN", "Union européenne", "G7", "G20", "BRICS", "ASEAN", "Espace Schengen", "Zone euro",
  "OPEP", "Ligue arabe", "Union africaine", "Conseil de l'Europe", "OCDE", "Commonwealth", "Mercosur"];
const ONU = "ONU (Organisation des Nations unies)";
// La même ville écrite autrement par le fichier des villes de l'ONU.
const ORTHOGRAPHES: Record<string, string> = {
  AFG: "Kaboul", BGD: "Dacca", DOM: "Saint-Domingue", GTM: "Guatemala-Ville", KGZ: "Bichkek",
  LUX: "Luxembourg-Ville", USA: "Washington",
};
// Plusieurs capitales, siège du gouvernement ailleurs ou statut contesté : pas de question.
const SANS_CAPITALE = new Set("ISR PSE ZAF BOL LKA CIV BEN MYS SWZ TZA BDI YEM NRU CHE ESH TWN KOS GNQ IDN".split(" "));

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

/** La forme d'un pays sans ses îles ou territoires lointains, pour qu'elle reste lisible. */
export function silhouette(geometrie: unknown): { forme: Geometry; surface: number } | null {
  const g = geometrie as Geometry | null;
  if (!g || (g.type !== "Polygon" && g.type !== "MultiPolygon")) return null;
  const parties = (g.type === "Polygon" ? [g.coordinates] : g.coordinates).map((anneaux: Position[][]) => {
    let forme: Geometry = { type: "Polygon", coordinates: anneaux };
    // d3 lit le sens des contours : un contour à l'envers couvrirait le reste du globe.
    if (geoArea(forme) > 2 * Math.PI) forme = { type: "Polygon", coordinates: anneaux.map((a) => [...a].reverse()) };
    return { forme, surface: geoArea(forme), centre: geoCentroid(forme) };
  }).sort((a, b) => b.surface - a.surface);
  if (!parties.length) return null;
  const gardees = parties.filter((p) => p.surface >= parties[0].surface * 0.02 && geoDistance(p.centre, parties[0].centre) < 0.45);
  return {
    forme: { type: "MultiPolygon", coordinates: gardees.map((p) => (p.forme as { coordinates: Position[][] }).coordinates) },
    surface: gardees.reduce((s, p) => s + p.surface, 0),
  };
}
const SURFACE_MINIMALE = 0.0008; // environ 30 000 km² : en dessous, la forme est méconnaissable

export type DonneesQuiz = Donnees & { formes: Map<string, Geometry>; cartes: Map<string, PaysCarte> };

export async function chargerDonneesQuiz(deps: DepsQuizGeneral): Promise<DonneesQuiz> {
  const { supabase } = deps;
  type Categories = { indicators: { id: string; label: string; unit?: string; decimals?: number }[] }[];
  const [lignes, groupes, adhesions, evenements, categories, valeurs, villes, merveilles, fiches, carte] = await Promise.all([
    toutLire<LignePays>((a, b) => supabase.from("countries").select("id,name_fr,continent,capital,key_info").order("id").range(a, b)),
    toutLire<LigneGroupe>((a, b) => supabase.from("groups").select("id,name,founded_year,founded_note,merged_into").order("id").range(a, b)),
    toutLire<LigneAdhesion>((a, b) => supabase.from("group_members").select("group_id,country_id,status").order("group_id").order("country_id").range(a, b)),
    toutLire<LigneEvenement>((a, b) => supabase.from("timeline_events").select("title,date_year").order("id").range(a, b)),
    json<Categories>("data/raw/OWID_CATEGORIES.json"),
    json<Record<string, Record<string, { v: number; y: number }>>>("data/raw/OWID_DATA.json"),
    json<unknown[][]>("data/raw/VILLES.json"),
    chargerMerveilles(),
    json<Record<string, { champs?: { date?: { texte?: string } } }>>("data/fiches/merveille.json"),
    deps.pays(),
    loadCountryNameData(), // les drapeaux doivent être là avant de poser des questions dessus
  ]);

  const parGroupe = (nom: string): { membres: string[]; lies: string[]; ligne: LigneGroupe } | null => {
    const ligne = groupes.find((g) => g.name === nom && !g.merged_into);
    if (!ligne) return null;
    const a = adhesions.filter((m) => m.group_id === ligne.id);
    const membres = a.filter((m) => m.status === "Membre" || (nom === ONU && m.status.startsWith("Membre"))).map((m) => m.country_id);
    return membres.length >= 5 ? { membres, lies: a.map((m) => m.country_id), ligne } : null;
  };
  const organisations = ORGANISATIONS.flatMap((nom) => {
    const g = parGroupe(nom);
    return g ? [{ nom, fondation: g.ligne.founded_year, note: g.ligne.founded_note, membres: g.membres, lies: g.lies }] : [];
  });
  const onu = new Set(parGroupe(ONU)?.membres ?? []);
  const grands = new Set([...(parGroupe("G20")?.membres ?? []), ...(parGroupe("Union européenne")?.membres ?? [])]);

  const villesLues = villes.map((r) => lireVille(r as Parameters<typeof lireVille>[0]));
  const cartes = new Map(carte.map((c) => [c.iso, c]));
  const formes = new Map<string, Geometry>();

  const pays: PaysQ[] = lignes.map((l) => {
    const c = cartes.get(l.id);
    const s = c ? silhouette(c.geometrie) : null;
    if (s && s.surface >= SURFACE_MINIMALE) formes.set(l.id, s.forme);
    const attendue = normaliser(ORTHOGRAPHES[l.id] ?? l.capital ?? "");
    const ville = SANS_CAPITALE.has(l.id) ? undefined
      : villesLues.find((v) => v.iso === l.id && v.capitale && normaliser(v.nom) === attendue);
    const infos = new Map(lignesInfos(l.key_info ?? "").map(([k, v]) => [normaliser(k), v.trim()]));
    const lire = (cle: string): string | null => infos.get(normaliser(cle)) || null;
    const mesures = valeurs[l.id] ?? {};
    const hymne = lire("Hymne national");
    return {
      iso: l.id,
      nom: l.name_fr,
      continent: l.continent ?? "",
      capitale: ville ? ville.nom.replace(/-Ville$/, "") : null,
      drapeau: !!(c && flagSvgSpan(c.slug, c.iso2)),
      forme: formes.has(l.id),
      onu: onu.has(l.id),
      connu: grands.has(l.id) || (mesures.population?.v ?? 0) > 40e6,
      mesures,
      monnaie: VERIFIES.has(l.id) ? lire("Monnaie") : null,
      fete: VERIFIES.has(l.id) && /\d/.test(lire("Fête nationale") ?? "") ? lire("Fête nationale") : null, // « / » = pas de date
      hymne: hymne && !/hymne|aucun|national|nacional|nazionale/i.test(hymne) ? hymne : null,
    };
  });

  const indicateurs: Indicateur[] = categories.flatMap((c) => c.indicators.map((i) =>
    ({ id: i.id, nom: i.label, unite: i.unit ?? "", decimales: i.decimals ?? 0 })));

  return {
    pays,
    indicateurs,
    villes: villesLues.map((v) => ({ nom: v.nom, iso: v.iso, milliers: v.pop, capitale: v.capitale })),
    organisations,
    evenements: EVENEMENTS.flatMap(([titre, phrase]) => {
      const e = evenements.find((x) => x.title.trim() === titre);
      return e ? [{ phrase, annee: e.date_year }] : [];
    }),
    merveilles: merveilles.filter((m) => !m.photo?.illustration && !/Détruit|Disparu|discutées/.test(m.etat)).map((m) => ({
      nom: m.n,
      iso: m.p.length === 1 ? m.p[0] : null,
      categorie: m.c,
      photo: m.photo ? urlPhoto(m.photo.f, 800) : null,
      date: fiches[m.k]?.champs?.date?.texte ?? null,
    })),
    formes,
    cartes,
  };
}
