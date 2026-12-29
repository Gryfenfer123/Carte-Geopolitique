// Cartes des fiches dans les dossiers (refonte graphique demandée par Martin, 2026-12-29).
// On n'ajoute RIEN au fonctionnement : la carte (src/dossier.ts) est construite comme avant, avec son étoile, ses boutons (frise, arbre,
// hémicycle, lien, historique, carte du conflit) et ses outils d'édition ; ce module l'habille : nature + pictogramme, image
// (couverture, drapeau, logo, portrait — mêmes règles que les Favoris, voir tableauImages.ts), introduction, étiquettes en nombre limité,
// et regroupe les outils d'édition en haut à droite. Décisions pures : carteFicheModel.ts. Style : design/carteFiche.css.

import type { SupabaseClient } from "@supabase/supabase-js";
import { chargerVisuels, elementVisuel, type Visuel } from "./tableauImages";
import { construireIndex, etiquettesVisibles, introduction, LIBELLE_NATURE, natureDeFiche, type IndexNoms, type Nature } from "./carteFicheModel";

export type SourcesCarte = {
  pays: { slug: string; label: string; iso2: string | null }[];
  groupes: { id: string; name: string }[];
  membres: { id: string; name: string }[];
  supabase: SupabaseClient;
};
type Fiche = { type: string; title: string | null; caption: string | null; tags: string[] | null; photo_url: string | null };

const svg = (d: string) => `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
/** Pictogrammes de nature (symboles du type de contenu, pas des illustrations). */
const PICTOS: Record<Nature, string> = {
  texte: svg('<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h7"/>'),
  pays: svg('<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>'),
  organisation: svg('<path d="M3 10 12 4l9 6M5 10v9M9.5 10v9M14.5 10v9M19 10v9M3 21h18"/>'),
  personne: svg('<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-4 3-6.5 7-6.5s7 2.5 7 6.5"/>'),
  frise: svg('<path d="M3 12h18"/><circle cx="7" cy="12" r="2"/><circle cx="15" cy="12" r="2"/><path d="M7 10V6M15 14v4"/>'),
  arbre: svg('<circle cx="12" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="19" r="2"/><path d="M12 7v5M12 12H6v5M12 12h6v5"/>'),
  hemicycle: svg('<path d="M3 18a9 9 0 0 1 18 0"/><path d="M7 18a5 5 0 0 1 10 0"/><path d="M12 9v3"/>'),
  lien: svg('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
  photo: svg('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="m21 16-5-5-8 9"/>'),
};

let index: IndexNoms | null = null;
let cleIndex = "";
const visuels = new Map<string, Visuel | null>(); // image déjà connue d'une page (null = pas d'image) : pas de nouvelle lecture à chaque affichage
let enAttente: { carte: HTMLElement; ref: string }[] = [];
let planifie = false;
let derniere: SourcesCarte | null = null;

function indexPour(s: SourcesCarte): IndexNoms {
  const cle = s.pays.length + "|" + s.groupes.length + "|" + s.membres.length;
  if (!index || cle !== cleIndex) {
    index = construireIndex({ pays: s.pays, groupes: s.groupes, membres: s.membres });
    cleIndex = cle;
  }
  return index;
}

function poserMedaillon(carte: HTMLElement, v: Visuel | null | undefined): void {
  if (!v || !carte.isConnected || carte.querySelector(".cf-medaillon")) return;
  const tete = carte.querySelector(".cf-tete");
  if (!tete) return;
  const cadre = document.createElement("span");
  cadre.className = "cf-medaillon cf-med-" + v.genre;
  cadre.setAttribute("aria-hidden", "true");
  const contenu = elementVisuel(v, () => cadre.remove()); // image injoignable : la carte reste sans image
  if (!contenu) return;
  cadre.appendChild(contenu);
  tete.appendChild(cadre);
}

async function charger(): Promise<void> {
  planifie = false;
  const lot = enAttente;
  enAttente = [];
  const s = derniere;
  if (!s || !lot.length) return;
  const manquantes = [...new Set(lot.map((l) => l.ref))].filter((r) => !visuels.has(r));
  if (manquantes.length) {
    try {
      const iso = (slug: string) => s.pays.find((p) => p.slug === slug)?.iso2 ?? null;
      for (const [ref, v] of await chargerVisuels(s.supabase, iso, manquantes)) visuels.set(ref, v);
    } catch {
      /* pas d'image : la carte reste telle quelle */
    }
  }
  for (const l of lot) poserMedaillon(l.carte, visuels.get(l.ref));
}

/** Habille une carte de fiche déjà construite. N'enlève et ne remplace aucun bouton. */
export function habillerCarte(carte: HTMLElement, fiche: Fiche, sources: SourcesCarte): void {
  derniere = sources;
  const { nature, ref } = natureDeFiche(fiche, indexPour(sources));
  carte.classList.add("carte-fiche", "nat-" + nature);

  // Outils d'édition : même place (en haut à droite), regroupés pour rester alignés quelle que soit leur nombre.
  const ORDRE = ["entry-replace-photo", "entry-history", "entry-edit", "entry-del"]; // couverture, historique, modifier, supprimer (supprimer au bord)
  const rang = (b: HTMLElement) => ORDRE.findIndex((c) => b.classList.contains(c));
  const outils = [...carte.querySelectorAll<HTMLElement>(":scope > .entry-replace-photo, :scope > .entry-history, :scope > .entry-edit, :scope > .entry-del")].sort((a, b) => rang(a) - rang(b));
  if (outils.length) {
    const barre = document.createElement("div");
    barre.className = "cf-outils";
    for (const o of outils) barre.appendChild(o);
    carte.appendChild(barre);
  }
  carte.querySelector(":scope > .entry-meta")?.classList.add("cf-meta");

  // Couverture (texte) ou photographie : bandeau en haut de la carte.
  const image = carte.querySelector<HTMLElement>(":scope > img.entry-cover, :scope > img");
  if (image && (fiche.type === "text" || fiche.type === "photo") && fiche.photo_url) {
    image.classList.add("cf-couverture");
    carte.classList.add("avec-couverture");
  }

  if (fiche.type === "text" || fiche.type === "link" || fiche.type === "photo") {
    const titre = carte.querySelector<HTMLElement>(":scope > .entry-title-row, :scope > .entry-title");
    if (titre) {
      const tete = document.createElement("div");
      tete.className = "cf-tete";
      const texte = document.createElement("div");
      texte.className = "cf-texte";
      const kicker = document.createElement("div");
      kicker.className = "cf-kicker";
      kicker.innerHTML = `<span class="cf-picto">${PICTOS[nature]}</span><span class="cf-nature">${LIBELLE_NATURE[nature]}</span>`;
      const brouillon = carte.querySelector<HTMLElement>(".entry-draft-badge");
      if (brouillon) kicker.appendChild(brouillon);
      texte.appendChild(kicker);
      titre.before(tete);
      texte.appendChild(titre);
      const intro = fiche.type === "text" ? introduction(fiche) : "";
      if (intro) {
        const p = document.createElement("p");
        p.className = "cf-intro";
        p.textContent = intro;
        texte.appendChild(p);
      }
      tete.appendChild(texte);
    }
  } else {
    carte.classList.add("cf-ouverture"); // frise, arbre, hémicycle : le bouton d'ouverture existant fait office de contenu
  }

  // Étiquettes : trois au plus, le reste résumé.
  const tags = carte.querySelector<HTMLElement>(":scope > .entry-tags");
  if (tags) {
    const { vues, reste } = etiquettesVisibles(fiche.tags);
    tags.replaceChildren(
      ...vues.map((t) => {
        const c = document.createElement("span");
        c.className = "entry-tag-chip";
        c.textContent = "#" + t;
        return c;
      })
    );
    if (reste) {
      const c = document.createElement("span");
      c.className = "entry-tag-chip cf-reste";
      c.textContent = "+" + reste;
      c.title = (fiche.tags ?? []).slice(vues.length).map((t) => "#" + t).join(" ");
      tags.appendChild(c);
    }
  }

  // Image propre à la nature (drapeau, logo, portrait) : seulement s'il n'y a pas déjà une couverture choisie.
  if (ref && !carte.classList.contains("avec-couverture")) {
    if (visuels.has(ref)) poserMedaillon(carte, visuels.get(ref));
    else {
      enAttente.push({ carte, ref });
      if (!planifie) {
        planifie = true;
        setTimeout(() => void charger(), 0);
      }
    }
  }
}
