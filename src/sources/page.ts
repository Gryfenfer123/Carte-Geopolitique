// Page « Sources » (demande de Martin, 2026-12-31) : tout ce qui a servi au site, rangé par partie du site,
// avec pour chaque partie ce qu'elle couvre et pourquoi ces sources ont été retenues.
import type { SupabaseClient } from "@supabase/supabase-js";
import registres from "./registresDifferes";
import "./page.css";
import { confirmerSuppression } from "../confirmerSuppression";
import { indexer, motsCherches, normaliser, noter, type Index } from "../rechercheSourcesModel";
import { SOURCES_INTEGREES } from "../sourcesIntegrees";
import { chercherImages, installerSourcesImages, oublierImages } from "../sourcesImages";
import { CATEGORIES, classerIntegree, classerRegistre, fusionner, type CategorieId, type Reference } from "./categories";

export type Citation = { titre: string; url: string; dossier: string; usage: string; frise: boolean; mots: string; ouvrir: () => void };
export type Contexte = {
  client: SupabaseClient;
  peutModifier: () => boolean;
  idUtilisateur: () => string | null;
  citations: () => Promise<Citation[]>;
};

type Ligne = Reference & { mots?: string; ouvrir?: () => void; idGenerale?: string };
type SourceGenerale = { id: string; label: string; url: string | null; note: string | null; position: number };

const PAR_LOT = 60;
let ctx: Contexte;
let lignes: Ligne[] = [];
let generales: SourceGenerale[] = [];
let manques: string[] = [];
let ouverte: CategorieId | "accueil" = "accueil";
let champ: HTMLInputElement | null = null;
let tour = 0;
const index = new Map<Ligne, Index>();

const el = <K extends keyof HTMLElementTagNameMap>(balise: K, classe = "", texte = ""): HTMLElementTagNameMap[K] => {
  const e = document.createElement(balise);
  if (classe) e.className = classe;
  if (texte) e.textContent = texte;
  return e;
};
const panneau = () => document.getElementById("sources-panel")!;
const contenu = () => document.getElementById("sources-contenu")!;
const fermer = () => panneau().classList.remove("open");
const nombre = (n: number) => n.toLocaleString("fr-FR") + (n > 1 ? " références" : " référence");

function lien(texte: string, url: string): HTMLElement {
  if (!/^https?:\/\//.test(url)) return el("span", "", texte);
  const a = el("a", "", texte);
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  return a;
}

function dessiner(r: Ligne, situer = false): HTMLElement {
  const ligne = el("div", "source-row-item");
  const corps = el("span");
  corps.append(lien(r.titre, r.url));
  const usages = r.usages.slice(0, 4).join(" · ") + (r.usages.length > 4 ? ` · et ${r.usages.length - 4} autres` : "");
  if (usages) corps.append(el("span", "source-row-sub", "Utilisée pour : " + usages));
  if (r.licence) corps.append(el("span", "source-row-sub", "Licence : " + r.licence));
  const site = /^https?:\/\//.test(r.url) ? new URL(r.url).hostname.replace(/^www\./, "") : "";
  const ou = situer ? `${CATEGORIES.find((c) => c.id === r.categorie)!.titre} › ${r.groupe}` : "";
  const bas = [ou, site].filter(Boolean).join(" · ");
  if (bas) corps.append(el("span", "source-row-sub", bas));
  ligne.append(corps);
  if (r.ouvrir) {
    const b = el("button", "btn-small", "Voir la fiche");
    b.type = "button";
    b.addEventListener("click", () => {
      fermer();
      r.ouvrir!();
    });
    ligne.append(b);
  }
  if (r.idGenerale && ctx.peutModifier()) {
    const b = el("button", "btn-small", "Supprimer");
    b.type = "button";
    b.addEventListener("click", async () => {
      if (!(await confirmerSuppression({ titre: "Supprimer cette source ?", details: r.titre }))) return;
      await ctx.client.from("site_sources").delete().eq("id", r.idGenerale!);
      await lireGenerales();
      montrer("accueil");
    });
    ligne.append(b);
  }
  return ligne;
}

/** Les références d'une sous-partie ne sont dessinées qu'à son ouverture, par lots. */
function groupe(nom: string, refs: Ligne[], ouvert: boolean): HTMLElement {
  const d = el("details", "src-groupe");
  const titre = el("summary", "", nom);
  titre.append(el("small", "", nombre(refs.length)));
  d.append(titre);
  let montrees = 0;
  const suite = el("button", "btn-small", "Afficher la suite");
  suite.type = "button";
  const remplir = () => {
    suite.remove();
    d.append(...refs.slice(montrees, montrees + PAR_LOT).map((r) => dessiner(r)));
    montrees += PAR_LOT;
    if (montrees < refs.length) d.append(suite);
  };
  suite.addEventListener("click", remplir);
  d.addEventListener("toggle", () => {
    if (d.open && !montrees) remplir();
  });
  if (ouvert) {
    d.open = true;
    remplir();
  }
  return d;
}

function formulaireGenerale(): HTMLFormElement {
  const f = el("form", "src-ajout");
  const libelle = el("input");
  libelle.placeholder = "Libellé (ex. Our World in Data)";
  libelle.required = true;
  const url = el("input");
  url.placeholder = "Adresse (facultatif)";
  const envoyer = el("button", "btn-small", "Ajouter une source");
  f.append(libelle, url, envoyer);
  f.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!libelle.value.trim() || !ctx.peutModifier()) return;
    const position = generales.reduce((m, s) => Math.max(m, s.position + 1), 0);
    const { error } = await ctx.client.from("site_sources").insert({ label: libelle.value.trim(), url: url.value.trim() || null, position, created_by: ctx.idUtilisateur() });
    if (error) return void f.append(el("p", "muted", "Ajout impossible : " + error.message));
    await lireGenerales();
    montrer("accueil");
  });
  return f;
}

function accueil(): Node[] {
  const out: Node[] = [
    el("h3", "", "D'où vient ce que vous lisez"),
    el("p", "src-intro", "Chaque partie du site a ses sources. Choisissez une catégorie pour voir ce qu'elle couvre, pourquoi ces références ont été retenues, et les ouvrir une à une."),
    el("p", "src-intro", "La règle : une source qui fait autorité (l'organisme ou le texte officiel lui-même) suffit ; sinon plusieurs sources fiables et indépendantes sont recoupées. Wikipédia et Wikidata servent de pistes, pas de preuve : quand une identification ne repose que sur elles, c'est une limite à garder en tête."),
  ];
  const cartes = el("div", "src-cartes");
  for (const c of CATEGORIES) {
    const b = el("button", "src-carte");
    b.type = "button";
    const n = lignes.filter((l) => l.categorie === c.id).length;
    b.append(el("strong", "", c.titre), el("span", "", c.quoi), el("small", "", c.id === "images" ? "Voir toutes les images" : nombre(n)));
    b.addEventListener("click", () => montrer(c.id));
    cartes.append(b);
  }
  out.push(cartes);
  const g = lignesGenerales();
  if (g.length || ctx.peutModifier()) {
    out.push(el("h4", "", "Sources générales du site"));
    const liste = el("div");
    liste.append(...g.map((r) => dessiner(r)));
    out.push(liste);
    if (ctx.peutModifier()) out.push(formulaireGenerale());
  }
  return out;
}

function categorie(id: CategorieId): Node[] {
  const c = CATEGORIES.find((x) => x.id === id)!;
  const bloc = (titre: string, texte: string) => {
    const p = el("p", "src-intro");
    p.append(el("b", "", titre + " "), texte);
    return p;
  };
  const out: Node[] = [el("h3", "", c.titre), bloc("Ce que c'est.", c.quoi), bloc("Pourquoi ces sources.", c.pourquoi)];
  if (id === "images") {
    const boite = el("div");
    out.push(el("h4", "", "Les images du site"), boite, el("h4", "", "Relevés des licences"));
    void installerSourcesImages(contexteImages(), boite);
  }
  const parGroupe = new Map<string, Ligne[]>();
  for (const l of lignes) {
    if (l.categorie !== id) continue;
    if (!parGroupe.has(l.groupe)) parGroupe.set(l.groupe, []);
    parGroupe.get(l.groupe)!.push(l);
  }
  const noms = [...parGroupe.keys()].sort((a, b) => a.localeCompare(b, "fr", { numeric: true }));
  out.push(...noms.map((n) => groupe(n, parGroupe.get(n)!, noms.length === 1)));
  if (!noms.length) out.push(el("p", "muted", "Aucune référence dans cette catégorie pour le moment."));
  return out;
}

const contexteImages = () => ({ client: ctx.client, peutModifier: ctx.peutModifier });

const lignesGenerales = (): Ligne[] =>
  generales.map((s) => ({ categorie: "site", groupe: "Sources générales", titre: s.label, url: s.url ?? "", usages: s.note ? [s.note] : [], idGenerale: s.id }));

function menu(): void {
  const nav = document.getElementById("sources-nav")!;
  const bouton = (id: CategorieId | "accueil", titre: string, n: string) => {
    const b = el("button");
    b.type = "button";
    b.append(el("span", "", titre), el("small", "", n));
    b.setAttribute("aria-current", String(id === ouverte));
    b.addEventListener("click", () => montrer(id));
    return b;
  };
  nav.replaceChildren(
    bouton("accueil", "Vue d'ensemble", ""),
    ...CATEGORIES.map((c) => bouton(c.id, c.titre, c.id === "images" ? "" : lignes.filter((l) => l.categorie === c.id).length.toLocaleString("fr-FR")))
  );
}

function montrer(id: CategorieId | "accueil"): void {
  ouverte = id;
  tour++;
  if (champ) champ.value = "";
  surligner("");
  menu();
  contenu().replaceChildren(...(id === "accueil" ? accueil() : categorie(id)));
  if (manques.length) contenu().prepend(el("p", "muted", "Liste incomplète, non lu : " + manques.join(", ") + "."));
  contenu().scrollTop = 0;
}

function surligner(requete: string): void {
  const registre = (CSS as unknown as { highlights?: Map<string, unknown> }).highlights;
  const Surlignage = (window as unknown as { Highlight?: new (...r: Range[]) => unknown }).Highlight;
  if (!registre || !Surlignage) return;
  registre.delete("sources");
  const mots = motsCherches(requete).filter((m) => m.length > 1);
  if (!mots.length) return;
  const zones: Range[] = [];
  const textes = document.createTreeWalker(contenu(), NodeFilter.SHOW_TEXT);
  for (let n = textes.nextNode(); n; n = textes.nextNode()) {
    // Même longueur que le texte affiché : un caractère pour un caractère, accents retirés.
    const plat = [...(n.textContent ?? "")].map((c) => (c.length === 1 ? normaliser(c)[0] ?? " " : c)).join("");
    for (const m of mots) {
      for (let i = plat.indexOf(m); i >= 0; i = plat.indexOf(m, i + m.length)) {
        const z = document.createRange();
        z.setStart(n, i);
        z.setEnd(n, i + m.length);
        zones.push(z);
      }
    }
  }
  if (zones.length) registre.set("sources", new Surlignage(...zones));
}

async function chercher(requete: string): Promise<void> {
  if (!motsCherches(requete).length) return montrer(ouverte);
  const numero = ++tour;
  const trouvees = [...lignes, ...lignesGenerales()]
    .flatMap((l) => {
      let i = index.get(l);
      if (!i) index.set(l, (i = indexer({ titre: l.titre, contexte: [l.groupe, ...l.usages, l.mots].join(" "), adresse: l.url.replace(/https?:\/\/(www\.)?/, "") })));
      const note = noter(i, requete);
      return note ? [{ note, l }] : [];
    })
    .sort((a, b) => b.note - a.note);
  const compte = el("p", "src-intro");
  const dire = (images: number) => {
    const n = trouvees.length + images;
    compte.textContent = n ? (n === 1 ? "1 résultat" : `${n.toLocaleString("fr-FR")} résultats`) : "Aucune source ne correspond. Essayez avec d’autres mots.";
  };
  dire(0);
  const liste = el("div");
  liste.append(...trouvees.slice(0, PAR_LOT * 2).map((t) => dessiner(t.l, true)));
  contenu().replaceChildren(el("h3", "", "Résultats de la recherche"), compte, liste);
  if (trouvees.length > PAR_LOT * 2) contenu().append(el("p", "muted", "Seuls les plus pertinents sont affichés : ajoutez un mot pour préciser."));
  contenu().scrollTop = 0;
  surligner(requete);
  // Les références d'images arrivent ensuite ; on ignore une réponse dépassée.
  try {
    const images = await chercherImages(requete);
    if (numero !== tour || !images.length) return;
    const boite = el("div");
    boite.append(...images.map((i) => i.ligne));
    contenu().append(el("h4", "", "Images et photographies"), boite);
    dire(images.length);
    surligner(requete);
  } catch (e) {
    console.warn("Recherche dans les images impossible :", e);
  }
}

function installer(): void {
  if (champ) return;
  champ = el("input");
  champ.type = "search";
  champ.placeholder = "Chercher une source, un sujet, un site…";
  champ.setAttribute("aria-label", "Chercher dans les sources");
  let attente = 0;
  champ.addEventListener("input", () => {
    window.clearTimeout(attente);
    attente = window.setTimeout(() => void chercher(champ!.value), 150);
  });
  document.getElementById("sources-recherche")!.append(champ);
  document.addEventListener("keydown", (e) => {
    // Une fenêtre de confirmation au-dessus garde la touche pour elle.
    if (e.key !== "Escape" || e.defaultPrevented || !panneau().classList.contains("open") || !panneau().contains(document.activeElement ?? null) && document.activeElement !== document.body) return;
    if (champ!.value) {
      champ!.value = "";
      montrer(ouverte);
    } else fermer();
  });
}

async function lireGenerales(): Promise<void> {
  const { data, error } = await ctx.client.from("site_sources").select("id, label, url, note, position").order("position");
  if (error) manques.push("sources générales");
  generales = (data as SourceGenerale[] | null) ?? [];
}

async function lireIndicateurs(): Promise<Reference[]> {
  const cats = (await (await fetch(import.meta.env.BASE_URL + "data/raw/OWID_CATEGORIES.json")).json()) as {
    name?: string;
    indicators: { label: string; source: string; url: string; controle: string }[];
  }[];
  return cats.flatMap((c) =>
    c.indicators.map((i) => ({
      categorie: "indicateurs" as const,
      groupe: "Sources des chiffres affichés",
      titre: i.source,
      url: i.url ?? "",
      usages: [i.label + (i.controle ? ` (${i.controle})` : "")],
    }))
  );
}

export async function afficherSources(c: Contexte): Promise<void> {
  ctx = c;
  if (!panneau().classList.contains("open")) return;
  installer();
  oublierImages(contexteImages());
  manques = [];
  if (!lignes.length) contenu().replaceChildren(el("p", "muted", "Chargement des sources…"));
  const lire = async <T>(nom: string, p: Promise<T>, repli: T): Promise<T> =>
    p.catch((e) => {
      console.warn(`Sources « ${nom} » non lues :`, e);
      manques.push(nom);
      return repli;
    });
  const assembler = (citations: Citation[], indicateurs: Reference[], refs: Reference[]) => {
    index.clear();
    // La fusion garde la première ligne d'une adresse : « Voir la fiche » reste donc attaché aux citations.
    lignes = fusionner([
      ...citations.map<Ligne>((x) => ({
        categorie: x.frise ? "frises" : "pays", groupe: "Cité sur le site — " + x.dossier, titre: x.titre, url: x.url, usages: [x.usage], mots: x.mots, ouvrir: x.ouvrir,
      })),
      ...indicateurs,
      ...SOURCES_INTEGREES.map(classerIntegree),
      ...refs,
    ]);
    // Une recherche en cours n'est pas écrasée par l'arrivée du reste.
    if (champ?.value) void chercher(champ.value);
    else montrer(ouverte);
  };
  // D'abord ce qui est livré avec le site, puis ce qui vient de la base (plus lent, parfois indisponible).
  const [indicateurs, refs] = await Promise.all([
    lire("indicateurs", lireIndicateurs(), []),
    lire("registres du projet", registres().then((r) => r.map(classerRegistre)), []),
  ]);
  assembler([], indicateurs, refs);
  const [citations] = await Promise.all([lire("citations des dossiers", c.citations(), []), lireGenerales()]);
  assembler(citations, indicateurs, refs);
}
