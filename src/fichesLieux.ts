// Aperçus et fiches des métropoles, des capitales, des territoires contestés et de l'Antarctique (demande de Martin, 2026-12-28).
// Même écran que les autres fiches (ficheElement.ts) ; ce module lui fournit les données de ces trois catégories.
import * as d3 from "d3";
import { montrerApercu } from "./apercu";
import type { CarteFiches } from "./ficheElement";
import { CATEGORIES } from "./ficheElementModel";
import type { Categorie, ContenuCategorie, ContenuFiche, ElementCarte } from "./ficheElementModel";
import { lireVille, population, slugVille, villeDeLaCapitale } from "./villesModel";
import type { LigneVille, Ville } from "./villesModel";
import { nomTerritoire, territoires } from "./territoires";
import { planPour } from "./plans/villes";

export type Capitale = { n: string; lon: number; lat: number; note?: string };
export type OptionsLieux = {
  capitales: () => Capitale[];
  nomPays: (iso: string) => string;
  paysAuPoint: (lonlat: [number, number]) => string | null;
  slug: (nom: string) => string;
  volVers: (lonlat: [number, number], zoom: number) => void;
};
export type CategorieLieu = "metropole" | "capitale" | "territoire" | "antarctique";

let options: OptionsLieux | null = null;
// Codes ISO 3166 de villes dont le territoire n'est pas dans la liste des pays de la carte (noms français usuels).
const CODES: Record<string, string> = {
  CUW: "Curaçao", GIB: "Gibraltar", GUF: "Guyane", HKG: "Hong Kong", JEY: "Jersey", MAC: "Macao", MTQ: "Martinique",
  MYT: "Mayotte", NCL: "Nouvelle-Calédonie", PRI: "Porto Rico", PSE: "Palestine", PYF: "Polynésie française", REU: "La Réunion", XKX: "Kosovo",
};
// Capitales sur de petites îles ou côtes que les frontières dessinées ne contiennent pas (Natural Earth, champ « adm0name »).
const PAYS_CAPITALE: Record<string, string> = { Funafuti: "Tuvalu", Tarawa: "Kiribati", Banjul: "Gambie", Kingstown: "Saint-Vincent-et-les-Grenadines" };
export const brancherFichesLieux = (o: OptionsLieux): void => void (options = { ...o, nomPays: (iso) => CODES[iso] ?? o.nomPays(iso) });

const json = async <T>(chemin: string): Promise<T> => {
  const r = await fetch(import.meta.env.BASE_URL + chemin);
  if (!r.ok) throw new Error("HTTP " + r.status);
  return (await r.json()) as T;
};
let villes: Ville[] = [];
let regions: Record<string, [string, number | null]> = {};
let fichesTerritoires: ContenuCategorie = {};
let ficheAntarctique: ContenuCategorie = {};
let pret: Promise<unknown> | null = null;
function preparer(): Promise<unknown> {
  pret ??= Promise.all([
    json<LigneVille[]>("data/raw/VILLES.json").then((v) => (villes = v.map(lireVille))),
    json<typeof regions>("data/raw/VILLES_REGIONS.json").then((r) => (regions = r)),
    json<ContenuCategorie>("data/fiches/territoire.json").then((c) => (fichesTerritoires = c)),
    json<ContenuCategorie>("data/fiches/antarctique.json").then((c) => (ficheAntarctique = c)),
  ]).catch((e) => {
    pret = null; // permet de réessayer
    throw e;
  });
  return pret;
}

const ONU = { titre: "Nations unies, World Urbanization Prospects 2025 (fichier F21, CC BY 3.0 IGO)", url: "https://population.un.org/wup/downloads", consulte: "2026-12-27" };
const GEONAMES = { titre: "GeoNames, villes et divisions administratives (CC BY 4.0)", url: "https://download.geonames.org/export/dump/", consulte: "2026-12-28" };
const NATURAL_EARTH = { titre: "Natural Earth, lieux habités (capitales et noms)", url: "https://www.naturalearthdata.com/downloads/10m-cultural-vectors/", consulte: "2026-12-27" };

const regionDe = (nom: string, lon: number, lat: number) => regions[`${nom}|${lon.toFixed(2)}|${lat.toFixed(2)}`];

/** Ville de l'ONU et point de la carte correspondant à un identifiant de fiche. */
function lieu(categorie: Categorie, slug: string): { nom: string; lon: number; lat: number; ville: Ville | null; note?: string } | null {
  const o = options!;
  if (categorie === "capitale") {
    const c = o.capitales().find((x) => o.slug(x.n) === slug);
    return c ? { nom: c.n, lon: c.lon, lat: c.lat, note: c.note, ville: villeDeLaCapitale(c, villes) } : null;
  }
  const v = villes.find((x) => slugVille(x) === slug);
  return v ? { nom: v.nom, lon: v.lon, lat: v.lat, ville: v } : null;
}

function contenuVille(categorie: Categorie, slug: string): ContenuFiche | undefined {
  const l = lieu(categorie, slug);
  if (!l) return undefined;
  const o = options!;
  const champs: ContenuFiche["champs"] = {};
  const ajoute = (cle: string, texte: string | null | undefined, s: number) => { if (texte) champs[cle] = { texte, s: [s] }; };
  const v = l.ville;
  const pays = v ? o.nomPays(v.iso) : PAYS_CAPITALE[l.nom] ?? o.paysAuPoint([l.lon, l.lat]);
  const [region, altitude] = regionDe(l.nom, l.lon, l.lat) ?? (v ? regionDe(v.nom, v.lon, v.lat) : undefined) ?? [null, null];
  ajoute("pays", pays, v ? 0 : 2);
  ajoute("region", region, 1);
  ajoute("politique", categorie === "capitale" ? `Capitale${pays ? " (" + pays + ")" : ""}.` : null, 2);
  if (v) {
    ajoute("urbaine", `${population(v.pop)} en 2025 (estimation ONU, « degré d'urbanisation » : zone urbaine dense et continue). Ce n'est ni la population de la commune ni celle de l'aire métropolitaine.`, 0);
    ajoute("evolution", v.pop2000 ? `${population(v.pop2000)} en 2000, même périmètre.` : null, 0);
    ajoute("poids", `${v.rangPays === 1 ? "1re" : v.rangPays + "e"} ville de son pays et ${v.rangMonde === 1 ? "1re" : v.rangMonde + "e"} du monde par la population urbaine.`, 0);
  }
  ajoute("geographie", `Latitude ${l.lat.toFixed(2)}°, longitude ${l.lon.toFixed(2)}°${altitude !== null ? `, altitude d'environ ${altitude} m` : ""}.`, 1);
  return { sources: [ONU, GEONAMES, NATURAL_EARTH], champs };
}

const carteLieux: CarteFiches = {
  trouver(categorie, slug): ElementCarte | null {
    const o = options!;
    if (categorie === "antarctique") return { categorie, slug, nom: "Antarctique", donnees: [], lon: 0, lat: -78, zoom: 3 };
    if (categorie === "territoire") {
      const t = territoires().find((x) => o.slug(nomTerritoire(x.properties)) === slug);
      if (!t) return null;
      const [lon, lat] = d3.geoCentroid(t as unknown as GeoJSON.GeoJSON);
      return { categorie, slug, nom: nomTerritoire(t.properties), donnees: [], lon, lat, zoom: 5 };
    }
    const l = lieu(categorie, slug);
    return l ? { categorie, slug, nom: l.nom, donnees: [], note: l.note, lon: l.lon, lat: l.lat, zoom: 8 } : null;
  },
  lister(categorie) {
    const o = options!;
    const tri = (l: { slug: string; nom: string }[]) => [...new Map(l.map((x) => [x.slug, x])).values()].sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
    if (categorie === "antarctique") return [{ slug: "antarctique", nom: "Antarctique" }];
    if (categorie === "territoire") return tri(territoires().map((t) => ({ slug: o.slug(nomTerritoire(t.properties)), nom: nomTerritoire(t.properties) })));
    if (categorie === "capitale") return tri(o.capitales().map((c) => ({ slug: o.slug(c.n), nom: c.n })));
    // Métropoles : les 100 plus peuplées (la liste complète compte plus de 2 000 villes), sans les capitales.
    const capitales = new Set(o.capitales().map((c) => villeDeLaCapitale(c, villes)));
    return tri(villes.filter((v) => !capitales.has(v)).slice(0, 100).map((v) => ({ slug: slugVille(v), nom: v.nom })));
  },
  voir(e) {
    const caseCalque = document.getElementById({ metropole: "toggle-metropoles", capitale: "toggle-cities", territoire: "toggle-disputed" }[e.categorie as Exclude<CategorieLieu, "antarctique">] ?? "") as HTMLInputElement | null;
    if (caseCalque && !caseCalque.checked) caseCalque.click();
    if (e.lon !== null && e.lat !== null) options!.volVers([e.lon, e.lat], e.zoom);
  },
  contenu: async (categorie, slug) =>
    categorie === "antarctique" ? ficheAntarctique[slug] : categorie === "territoire" ? fichesTerritoires[slug] : contenuVille(categorie, slug),
};

/** Encadré d'aperçu d'une métropole, d'une capitale, d'un territoire ou de l'Antarctique. */
export function apercuLieu(categorie: CategorieLieu, slug: string): void {
  void preparer()
    .then(() => {
      const element = carteLieux.trouver(categorie, slug);
      if (!element) return;
      const champs =
        categorie === "territoire" ? fichesTerritoires[slug]?.champs : categorie === "antarctique" ? ficheAntarctique[slug]?.champs : contenuVille(categorie, slug)?.champs;
      const lignes: [string, string][] = [];
      const ajoute = (libelle: string, texte: string | undefined) => { if (texte) lignes.push([libelle, texte]); };
      if (categorie === "territoire") {
        ajoute("Souveraineté revendiquée", champs?.souverainete?.texte);
        ajoute("Contrôle effectif", champs?.controle?.texte);
      } else if (categorie === "antarctique") {
        ajoute("Statut", champs?.statut?.texte.split(". ")[0] + ".");
      } else {
        ajoute("Pays", champs?.pays?.texte);
        ajoute("Zone urbaine (ONU)", champs?.urbaine?.texte.split(" (")[0]);
      }
      const plan = (categorie === "capitale" || categorie === "metropole") && element.lon !== null && element.lat !== null ? planPour(element.nom, element.lon, element.lat) : null;
      const action = plan ? { libelle: "Ouvrir le plan de la ville", faire: () => void import("./plans/vue").then((m) => m.ouvrirPlan(plan)).catch((e) => console.error("Plan non chargé :", e)) } : undefined;
      montrerApercu({ categorie, slug, nom: element.nom, type: CATEGORIES[categorie].singulier, lignes, note: element.note, action, carte: carteLieux });
    })
    .catch((e) => console.error("Aperçu : chargement impossible", e));

}

export const nomDuPays = (iso3: string): string => options!.nomPays(iso3);

export async function ouvrirFicheLieu(categorie: "capitale" | "metropole", slug: string): Promise<void> {
  await preparer();
  const { ouvrirEcranElement } = await import("./ficheElement");
  ouvrirEcranElement(categorie, slug, carteLieux);
}

/** Toutes les villes de la carte : une capitale n'apparaît qu'une fois, sous sa fiche de capitale. */
export async function listeVilles(): Promise<{ nom: string; pays: string; slug: string; capitale: boolean; pop: number }[]> {
  await preparer();
  const o = options!;
  const deja = new Set<Ville>();
  const liste = o.capitales().map((c) => {
    const v = villeDeLaCapitale(c, villes);
    if (v) deja.add(v);
    const pays = v ? o.nomPays(v.iso) : PAYS_CAPITALE[c.n] ?? o.paysAuPoint([c.lon, c.lat]);
    return { nom: c.n, pays: pays ?? "Autres", slug: o.slug(c.n), capitale: true, pop: v?.pop ?? 0 };
  });
  for (const v of villes) if (!deja.has(v)) liste.push({ nom: v.nom, pays: o.nomPays(v.iso), slug: slugVille(v), capitale: false, pop: v.pop });
  return liste;
}
