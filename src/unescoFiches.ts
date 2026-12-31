// Aperçus et fiches des biens du patrimoine mondial et des éléments du patrimoine culturel immatériel (demande de Martin, 2026-12-28).
// Même écran que les ports, détroits, bases… : encadré (apercu.ts) puis fiche complète (ficheElement.ts). Données : UNESCO (CC BY-SA 4.0).
import { montrerApercu } from "./apercu";
import type { CarteFiches } from "./ficheElement";
import type { Categorie, ContenuFiche, ElementCarte } from "./ficheElementModel";
import { chargerBiens, chargerElements, ficheBien, ficheElement } from "./unescoDonnees";
import { changerUnesco } from "./unescoEtat";
import { NOM_CAT, NOM_LISTE } from "./unescoModel";
import type { BullePays } from "./unescoModel";

export type OptionsFichesUnesco = { nomPays: (iso3: string) => string; volVers: (lonlat: [number, number], zoom: number) => void };
let options: OptionsFichesUnesco | null = null;
export const brancherFichesUnesco = (o: OptionsFichesUnesco): void => void (options = o);

const SOURCE_PM = { titre: "UNESCO, Liste du patrimoine mondial (jeu de données ouvertes whc001, licence CC BY-SA 4.0)", url: "https://data.unesco.org/explore/dataset/whc001/", consulte: "2026-12-28" };
const SOURCE_PCI = { titre: "UNESCO, Liste du patrimoine culturel immatériel (jeu de données ouvertes ich001, licence CC BY-SA 4.0)", url: "https://data.unesco.org/explore/dataset/ich001/", consulte: "2026-12-28" };

const listeFr = (l: string[]): string => l.join(", ");
const paysTexte = (iso: string[], noms: string[]): string => (iso.length ? listeFr(iso.map((c) => options!.nomPays(c))) : listeFr(noms));
const premierePhrase = (t: string | null | undefined, max = 260): string => {
  if (!t) return "";
  const un = t.split("\n")[0];
  const fin = un.search(/[.!?](\s|$)/);
  const phrase = fin > 40 ? un.slice(0, fin + 1) : un;
  return phrase.length > max ? phrase.slice(0, max - 1).trimEnd() + "…" : phrase;
};

async function contenuBien(slug: string): Promise<ContenuFiche | undefined> {
  const id = Number(slug);
  const [f, biens] = await Promise.all([ficheBien(id), chargerBiens()]);
  const bien = biens.find((b) => b.i === id);
  if (!f || !bien) return undefined;
  const champs: ContenuFiche["champs"] = {};
  const ajoute = (cle: string, texte: string | null | undefined) => void (texte && (champs[cle] = { texte, s: [0] }));
  ajoute("nom", `${bien.n}${f.en && f.en !== bien.n ? ` (en anglais : ${f.en})` : ""}`);
  ajoute("pays", paysTexte(f.iso, f.pays) + (f.transfr ? " — bien transfrontalier" : ""));
  ajoute("inscription", `${f.annee}${f.autres && f.autres !== String(f.annee) ? ` (extensions ou modifications : ${f.autres})` : ""}`);
  ajoute("categorie", NOM_CAT[f.cat]);
  ajoute("criteres", f.crit ? f.crit + (f.crit_incomplet ? " — liste possiblement incomplète : le jeu de données ouvert de l'UNESCO n'indique pas le critère (vi) et la déclaration de valeur universelle exceptionnelle de ce bien n'y figure pas." : "") : null);
  ajoute("composition", f.nc > 1 ? `Bien en série : ${f.nc} composantes${bien.k.length < f.nc ? " (positions de certaines composantes non fournies par l'UNESCO)" : ""}.` : bien.k.length ? "Un seul site." : null);
  ajoute("superficie", f.ha ? `${globalThis.atlasFormats?.nombre(f.ha, { maximumFractionDigits: 1 }) ?? f.ha.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} hectares (zone inscrite)` : null);
  ajoute("presentation", f.presentation);
  const o = f.ouv;
  ajoute("synthese", o?.synthese ?? o?.texte);
  ajoute("justification", o?.criteres?.join("\n\n"));
  ajoute("integrite", o?.integrite);
  ajoute("authenticite", o?.authenticite);
  ajoute("protection", o?.protection);
  ajoute(
    "peril",
    f.peril
      ? `Ce bien est inscrit sur la Liste du patrimoine mondial en péril${f.periln ? ` (${f.periln.replace(/^Y\s*/, "inscription en ")})` : ""}. Détail des rapports d'état de conservation : whc.unesco.org/fr/list/${id}.`
      : `Ce bien ne figure pas sur la Liste du patrimoine mondial en péril (d'après les données UNESCO consultées le 28 décembre 2026). Rapports d'état de conservation : whc.unesco.org/fr/list/${id}.`,
  );
  return { sources: [SOURCE_PM], champs };
}

async function contenuElement(slug: string): Promise<ContenuFiche | undefined> {
  const f = await ficheElement(Number(slug));
  if (!f) return undefined;
  const champs: ContenuFiche["champs"] = {};
  const ajoute = (cle: string, texte: string | null | undefined) => void (texte && (champs[cle] = { texte, s: [0] }));
  ajoute("liste", NOM_LISTE[f.liste]);
  ajoute("pays", paysTexte(f.iso, []) + (f.iso.length > 1 ? " — élément multinational" : ""));
  ajoute("annee", String(f.annee));
  ajoute("domaines", f.domaines);
  ajoute("description", f.description ?? f.description_en);
  ajoute("whc", f.whc);
  ajoute("page", f.url);
  return { avertissement: f.description ? undefined : "Description disponible seulement en anglais dans les données de l'UNESCO.", sources: [SOURCE_PCI], champs };
}

export const carteUnesco: CarteFiches = {
  trouver(categorie, slug): ElementCarte | null {
    const o = cache;
    if (categorie === "patrimoine") {
      const b = o.biens.get(Number(slug));
      if (!b) return null;
      const [lon, lat] = b.k[0] ?? [null, null];
      return { categorie, slug, nom: b.n, donnees: [], lon: lon ?? null, lat: lat ?? null, zoom: b.k.length > 1 ? 5 : 9 };
    }
    const e = o.elements.get(Number(slug));
    return e ? { categorie, slug, nom: e.n, donnees: [], lon: null, lat: null, zoom: 5 } : null;
  },
  lister: () => [], // 1 273 biens et 903 éléments : pas de liste « autres fiches »
  voir(e) {
    if (e.categorie === "patrimoine") {
      changerUnesco({ biens: "tous" });
      if (e.lon !== null && e.lat !== null) options!.volVers([e.lon, e.lat], e.zoom);
    } else {
      changerUnesco({ pci: "toutes" });
    }
  },
  contenu: (categorie: Categorie, slug) => (categorie === "patrimoine" ? contenuBien(slug) : contenuElement(slug)),
};

const cache = { biens: new Map<number, import("./unescoModel").Bien>(), elements: new Map<number, import("./unescoModel").ElementPCI>() };
/** À appeler avant d'ouvrir un aperçu : les index servent à retrouver un bien par son numéro. */
async function preparer(): Promise<void> {
  const [b, e] = await Promise.all([chargerBiens(), chargerElements()]);
  if (!cache.biens.size) for (const x of b) cache.biens.set(x.i, x);
  if (!cache.elements.size) for (const x of e) cache.elements.set(x.i, x);
}

/** Ouvre directement la fiche complète d'un bien, sans passer par la carte (liens depuis l'encyclopédie). */
export async function ouvrirFicheBien(id: number): Promise<void> {
  const [{ ouvrirEcranElement }] = await Promise.all([import("./ficheElement"), preparer()]);
  ouvrirEcranElement("patrimoine", String(id), carteUnesco);
}

export function apercuBien(id: number, composante?: string): void {
  void Promise.all([preparer(), ficheBien(id)])
    .then(([, f]) => {
      const b = cache.biens.get(id);
      if (!b) return;
      const lignes: [string, string][] = [["Pays", paysTexte(b.p, f?.pays ?? [])], ["Inscrit en", String(b.a)]];
      if (f?.crit) lignes.push(["Critères", f.crit + (f.crit_incomplet ? " (peut-être incomplet)" : "")]);
      if (composante) lignes.push(["Composante", composante]);
      else if (b.k.length > 1) lignes.push(["Composition", `Bien en série : ${f?.nc ?? b.k.length} composantes`]);
      if (b.d) lignes.push(["Statut", "Sur la Liste du patrimoine mondial en péril"]);
      montrerApercu({ categorie: "patrimoine", slug: String(id), nom: b.n, type: `Patrimoine mondial · ${NOM_CAT[b.c]}`, lignes, note: premierePhrase(f?.presentation), carte: carteUnesco });
    })
    .catch((e) => console.error("Aperçu UNESCO : chargement impossible", e));
}

export function apercuElement(ref: number): void {
  void Promise.all([preparer(), ficheElement(ref)])
    .then(([, f]) => {
      const e = cache.elements.get(ref);
      if (!e) return;
      const lignes: [string, string][] = [["Pays", paysTexte(e.p, [])], ["Inscrit en", String(e.a)]];
      montrerApercu({ categorie: "immateriel", slug: String(ref), nom: e.n, type: `Patrimoine immatériel · ${NOM_LISTE[e.l]}`, lignes, note: premierePhrase(f?.description ?? f?.description_en), carte: carteUnesco });
    })
    .catch((er) => console.error("Aperçu UNESCO : chargement impossible", er));
}

/** Clic sur la bulle d'un pays : liste de ses éléments (chacun ouvre son propre aperçu, puis sa fiche). */
export function apercuPaysPCI(bulle: BullePays): void {
  void preparer().then(() => {
    const nom = options!.nomPays(bulle.iso);
    montrerApercu({
      categorie: "immateriel",
      slug: "pays-" + bulle.iso,
      nom,
      type: `Patrimoine immatériel · ${bulle.total} élément${bulle.total > 1 ? "s" : ""}`,
      sansFiche: true,
      liste: [...bulle.elements]
        .sort((a, b) => a.n.localeCompare(b.n, "fr"))
        .map((e) => ({ libelle: e.n, sous: `${NOM_LISTE[e.l]} · ${e.a}`, ouvrir: () => apercuElement(e.i) })),
      carte: carteUnesco,
    });
  });
}
