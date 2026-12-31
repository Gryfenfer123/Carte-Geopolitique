// Onglet « Sources » : catégorie « Sources des images et photographies » (demande de Martin, 2026-12-30).
// C'est le seul endroit du site où s'affichent les crédits et provenances des images.
import type { SupabaseClient } from "@supabase/supabase-js";
import "./sourcesImages.css";
import { collecter } from "./sourcesImagesCollecte";
import { fichierCommons, incomplete, lireCommons, regrouper, type Fiche, type ImageSource } from "./sourcesImagesModel";
import { indexer, noter, type Index } from "./rechercheSourcesModel";

const PAR_PAGE = 40;
const CHAMPS: [keyof Fiche, string][] = [
  ["titre", "Titre ou description"], ["auteur", "Auteur ou photographe"], ["institution", "Site ou institution"], ["page", "Page d'origine (adresse)"],
  ["fichier", "Fichier original (adresse)"], ["date", "Date de l'image"], ["licence", "Licence ou conditions d'utilisation"],
];

type Ctx = { client: SupabaseClient; peutModifier: () => boolean };
let ctx: Ctx;
let refs: ImageSource[] = [];
let echecs: string[] = [];
let chargement: Promise<void> | null = null;
let montrees = PAR_PAGE;
let aCompleter = false;
let famille = "";
const saisies = new Map<string, Fiche>();
const distants = new Map<string, Fiche>();
let commonsMuet = false;
const index = new Map<string, Index>();

const el = (balise: string, classe: string, texte = ""): HTMLElement => {
  const e = document.createElement(balise);
  e.className = classe;
  if (texte) e.textContent = texte;
  return e;
};
const bouton = (texte: string, faire: () => void): HTMLButtonElement => {
  const b = el("button", "btn-small", texte) as HTMLButtonElement;
  b.type = "button";
  b.addEventListener("click", faire);
  return b;
};
const lien = (texte: string, url: string): HTMLElement => {
  if (!/^(https?:\/\/|\/)/.test(url)) return el("span", "", url);
  const a = el("a", "", texte) as HTMLAnchorElement;
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  return a;
};

async function lire(): Promise<void> {
  echecs = [];
  const usages = await collecter(ctx.client, echecs);
  const { data, error } = await ctx.client.from("sources_images").select("*");
  if (error) echecs.push("références saisies à la main");
  saisies.clear();
  for (const l of (data ?? []) as Record<string, string | null>[]) {
    saisies.set(l.cle!, {
      titre: l.titre ?? undefined, auteur: l.auteur ?? undefined, institution: l.institution ?? undefined, page: l.page_url ?? undefined,
      fichier: l.fichier_url ?? undefined, date: l.date_image ?? undefined, licence: l.licence ?? undefined,
    });
  }
  refs = regrouper(usages, saisies);
  index.clear();
}
const charger = (): Promise<void> => (chargement ??= lire().catch((e) => {
  chargement = null;
  throw e;
}));

/** Auteur et licence des fichiers Commons, lus chez Commons pour les seules références affichées. */
async function completer(liste: ImageSource[]): Promise<void> {
  const noms = liste.filter((r) => fichierCommons(r.src) && !distants.has(r.cle)).map((r) => r.cle.slice("commons:".length));
  // Commons double certaines valeurs dans des éléments masqués : on les retire avant de lire le texte.
  const texte = (h: string) => {
    const doc = new DOMParser().parseFromString(h, "text/html");
    doc.querySelectorAll('[style*="display: none"], [style*="display:none"]').forEach((e) => e.remove());
    return doc.body.textContent ?? "";
  };
  commonsMuet = false;
  for (let i = 0; i < noms.length; i += 40) {
    const q = new URLSearchParams({ action: "query", format: "json", prop: "imageinfo", iiprop: "url|extmetadata", titles: noms.slice(i, i + 40).map((n) => "File:" + n).join("|") });
    try {
      // En POST : avec des dizaines de noms de fichiers, l'adresse serait trop longue et la demande refusée.
      const r = await fetch("https://commons.wikimedia.org/w/api.php?origin=*", { method: "POST", body: q });
      if (!r.ok) throw new Error("HTTP " + r.status);
      for (const [cle, f] of lireCommons(await r.json(), texte)) distants.set(cle, f);
    } catch (e) {
      commonsMuet = true;
      console.warn("Renseignements Commons non lus :", e);
    }
  }
}

function formulaire(r: ImageSource, ligne: HTMLElement): void {
  if (ligne.querySelector("form")) return;
  const f = el("form", "simg-form") as HTMLFormElement;
  const saisi = saisies.get(r.cle) ?? {};
  for (const [k, libelle] of CHAMPS) {
    const l = el("label", "", libelle);
    const champ = el("input", "") as HTMLInputElement;
    champ.name = k;
    champ.value = saisi[k] ?? "";
    champ.placeholder = r[k] ?? "";
    champ.maxLength = 600;
    l.append(champ);
    f.append(l);
  }
  const etat = el("p", "source-row-sub");
  const envoyer = el("button", "btn-small", "Enregistrer") as HTMLButtonElement;
  const actions = el("div", "simg-actions");
  actions.append(envoyer, bouton("Annuler", () => f.remove()));
  f.append(actions, etat);
  f.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const v = Object.fromEntries(new FormData(f)) as Record<string, string>;
    const net = (k: string) => v[k]?.trim() || null;
    envoyer.disabled = true;
    const { error } = await ctx.client.from("sources_images").upsert({
      cle: r.cle, titre: net("titre"), auteur: net("auteur"), institution: net("institution"), page_url: net("page"),
      fichier_url: net("fichier"), date_image: net("date"), licence: net("licence"), updated_at: new Date().toISOString(),
    });
    if (error) {
      envoyer.disabled = false;
      etat.textContent = "Enregistrement impossible : " + error.message;
      return;
    }
    chargement = null;
    await charger();
    const neuve = refs.find((x) => x.cle === r.cle);
    if (neuve) ligne.replaceWith(dessiner(neuve));
  });
  ligne.append(f);
}

function dessiner(r: ImageSource): HTMLElement {
  const d = distants.get(r.cle) ?? {};
  const v = (k: keyof Fiche) => r[k] || d[k];
  const ligne = el("div", "source-row-item simg-ligne");
  const corps = el("div", "simg-corps");
  corps.append(el("strong", "", v("titre") || fichierCommons(r.src) || "Titre non renseigné"));
  corps.append(el("span", "source-row-sub", "Utilisée dans : " + r.usages.slice(0, 6).join(" · ") + (r.usages.length > 6 ? ` · et ${r.usages.length - 6} autres` : "")));
  corps.append(el("span", "source-row-sub", `Auteur : ${v("auteur") || "inconnu"} · Source : ${v("institution") || "origine inconnue"}`));
  corps.append(el("span", "source-row-sub", `Licence : ${v("licence") || "non renseignée (ne pas considérer l'image comme libre)"}`));
  corps.append(el("span", "source-row-sub", `Date de l'image : ${v("date") || "inconnue"} · Ajoutée au site : ${r.ajout ?? "date inconnue"}`));
  const liens = el("span", "source-row-sub simg-liens");
  if (v("page")) liens.append(lien("Page d'origine", v("page")!));
  else liens.append(el("span", "", "Page d'origine inconnue"));
  if (v("fichier")) liens.append(lien("Fichier original", v("fichier")!));
  if (r.src !== "flag-icons") liens.append(lien("Voir l'image", r.src));
  corps.append(liens);
  ligne.append(corps);
  if (ctx.peutModifier()) ligne.append(bouton("Modifier la référence", () => formulaire(r, ligne)));
  return ligne;
}

/** « Arbre généalogique : X » → « Arbre généalogique » : la partie du site où l'image apparaît. */
const famillesDe = (r: ImageSource): string[] => r.usages.map((u) => u.split(" : ")[0]);

function choixFamille(boite: HTMLElement): HTMLSelectElement {
  const s = el("select", "simg-famille") as HTMLSelectElement;
  s.setAttribute("aria-label", "Partie du site où l'image apparaît");
  s.add(new Option("Toutes les parties du site", ""));
  for (const f of [...new Set(refs.flatMap(famillesDe))].sort((a, b) => a.localeCompare(b, "fr"))) s.add(new Option(f, f));
  s.value = famille;
  s.addEventListener("change", () => {
    famille = s.value;
    montrees = PAR_PAGE;
    void afficher(boite);
  });
  return s;
}

async function afficher(boite: HTMLElement): Promise<void> {
  const choisies = famille ? refs.filter((r) => famillesDe(r).includes(famille)) : refs;
  const liste = aCompleter ? choisies.filter(incomplete) : choisies;
  const visibles = liste.slice(0, montrees);
  await completer(visibles);
  boite.replaceChildren();
  const tete = el("div", "simg-tete");
  tete.append(
    choixFamille(boite),
    el("span", "source-row-sub", `${liste.length} référence(s)`),
    bouton(aCompleter ? "Montrer toutes les références" : "Montrer seulement les références à compléter", () => {
      aCompleter = !aCompleter;
      montrees = PAR_PAGE;
      void afficher(boite);
    })
  );
  boite.append(tete);
  if (commonsMuet) boite.append(el("p", "muted", "Wikimedia Commons ne répond pas : certains auteurs et licences ne sont pas affichés pour le moment."));
  if (echecs.length) boite.append(el("p", "muted", "Liste incomplète, non lu : " + echecs.join(", ") + "."));
  visibles.forEach((r) => boite.append(dessiner(r)));
  if (liste.length > montrees) boite.append(bouton("Afficher plus", () => ((montrees += PAR_PAGE), void afficher(boite))));
}

/** Remplit la catégorie « Images » de la page : la liste n'est lue que lorsqu'on ouvre cette catégorie. */
export async function installerSourcesImages(c: Ctx, boite: HTMLElement): Promise<void> {
  ctx = c;
  montrees = PAR_PAGE;
  boite.replaceChildren(el("p", "muted", "Chargement des images…"));
  try {
    await charger();
    await afficher(boite);
  } catch (e) {
    console.error(e);
    boite.replaceChildren(el("p", "muted", "Lecture des images impossible."), bouton("Réessayer", () => void installerSourcesImages(c, boite)));
  }
}

/** Les contenus ont pu changer depuis la dernière ouverture de la page. */
export function oublierImages(c: Ctx): void {
  ctx = c;
  chargement = null;
}

/** Pour la recherche par mots-clés du volet. */
export async function chercherImages(requete: string): Promise<{ note: number; ligne: HTMLElement }[]> {
  if (!ctx) return [];
  await charger();
  const notes = refs.flatMap((r) => {
    let i = index.get(r.cle);
    if (!i) index.set(r.cle, (i = indexer({ titre: r.titre || fichierCommons(r.src) || "", contexte: [...r.usages, r.auteur, r.licence, r.institution].join(" "), adresse: (r.page ?? "").replace(/https?:\/\/(www\.)?/, "") })));
    const note = noter(i, requete);
    return note ? [{ note, r }] : [];
  });
  notes.sort((a, b) => b.note - a.note);
  const meilleures = notes.slice(0, PAR_PAGE);
  await completer(meilleures.map((n) => n.r));
  return meilleures.map((n) => ({ note: n.note, ligne: dessiner(n.r) }));
}
