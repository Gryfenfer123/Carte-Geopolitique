// Les favoris du compte : UN SEUL endroit les garde en mémoire, pour le tableau (tableau.ts) comme pour les
// boutons « Favori » posés sur les pages. Une page est en favori quand sa carte est sur le tableau : on ne peut
// donc ni l'ajouter deux fois, ni avoir un bouton qui dit autre chose que le tableau.

import "./favoris.css";
import type { SupabaseClient } from "@supabase/supabase-js";
import { TEINTE_PAR_TYPE, identifiant, retirer, vide, type Carte, type Lien, type Tableau } from "./tableauModel";
import { creerStockage, type Etat } from "./tableauStore";
import { confirmerSuppression, DUREE_MAINTIEN_FAVORI } from "./confirmerSuppression";

export type PageFavorite = { ref: string; titre: string; type: string; contexte?: string; extrait?: string };

let supabase: SupabaseClient;
let stockage: ReturnType<typeof creerStockage>;
let t: Tableau = vide();
let pret = false; // faux tant que le tableau n'est pas lu : rien ne doit être enregistré par-dessus
let uid: string | null = null;
let chargement: { pour: string | null; fin: Promise<boolean> } | null = null;
let dernierEtat: Etat = "deconnecte";
let connexion: () => void = () => {};
const ecouteursEtat = new Set<(e: Etat) => void>();
/** `externe` : le changement ne vient pas du tableau (bouton d'une page, autre appareil, autre compte). */
const ecouteurs = new Set<(externe: boolean) => void>();
const pageDuBouton = new WeakMap<HTMLElement, PageFavorite>();

function prevenir(externe: boolean): void {
  document.querySelectorAll<HTMLButtonElement>("button.fav-btn").forEach(peindre);
  ecouteurs.forEach((f) => f(externe));
}

async function utilisateur(): Promise<string | null> {
  return (await supabase.auth.getSession()).data.session?.user.id ?? null;
}

/** Lit (ou relit après un changement de compte) le tableau. Faux si le compte est illisible. */
async function charger(): Promise<boolean> {
  const moi = await utilisateur();
  if (chargement && chargement.pour === moi) return chargement.fin;
  pret = false;
  if (uid !== moi) fermerAnnonce(); // « Annuler » ne doit jamais agir sur le compte suivant
  uid = moi;
  t = vide();
  prevenir(true);
  const fin: Promise<boolean> = stockage.charger(moi).then((lu) => {
    if (chargement?.fin !== fin) return false;
    if (!lu) {
      chargement = null; // le prochain clic réessaie
      return false;
    }
    t = lu;
    pret = !!moi; // sans compte, le tableau reste vide et rien ne s’écrit
    prevenir(true);
    return true;
  });
  chargement = { pour: moi, fin };
  return fin;
}

export function initFavoris(client: SupabaseClient, ouvrirConnexion: () => void): void {
  eclairerAuDoigt();
  supabase = client;
  connexion = ouvrirConnexion;
  stockage = creerStockage(
    client,
    (e) => {
      dernierEtat = e;
      ecouteursEtat.forEach((f) => f(e));
    },
    (nouveau) => {
      t = nouveau;
      prevenir(true);
    },
  );
  // Jamais d'appel à la base directement dans ce rappel (blocage connu de Supabase) : on le repousse.
  supabase.auth.onAuthStateChange((_e, session) => {
    if ((session?.user.id ?? null) !== uid) setTimeout(() => void charger(), 0);
  });
  document.addEventListener("visibilitychange", () => {
    if (!pret) return;
    void (document.visibilityState === "hidden" ? stockage.envoyer() : stockage.rafraichir());
  });
  window.addEventListener("online", () => void (pret ? stockage.rafraichir() : charger()));
  window.addEventListener("storage", (e) => stockage.autreOnglet(e.key));
  void charger();
}

export const favoris = {
  charger,
  tableau: (): Tableau => t,
  pret: (): boolean => pret,
  compte: (): string | null => uid,
  seConnecter: (): void => connexion(),
  envoyer: (): Promise<void> => stockage.envoyer(),
  rafraichir: (): Promise<void> => stockage.rafraichir(),
  enregistrer(): void {
    if (!pret) return;
    stockage.enregistrer(t);
    prevenir(false);
  },
  surChangement: (f: (externe: boolean) => void) => void ecouteurs.add(f),
  surEtat(f: (e: Etat) => void): void {
    ecouteursEtat.add(f);
    f(dernierEtat);
  },
};

// --- Ajouter / retirer depuis une page -----------------------------------------

/** Première place libre en lisant de gauche à droite puis vers le bas, à partir du coin visible du tableau. */
function placeSuivante(w: number, h: number): { x: number; y: number } {
  const x0 = Math.round((60 - t.vue.x) / t.vue.z), y0 = Math.round((60 - t.vue.y) / t.vue.z);
  const colonnes = window.innerWidth < 720 ? 1 : 4;
  for (let rang = 0; rang < 200; rang++) {
    const x = x0 + (rang % colonnes) * (w + 32), y = y0 + Math.floor(rang / colonnes) * 192;
    if (![...t.cartes, ...t.textes].some((c) => x < c.x + c.w + 24 && x + w + 24 > c.x && y < c.y + c.h + 24 && y + h + 24 > c.y)) return { x, y };
  }
  return { x: x0, y: y0 };
}
function ajouter(page: PageFavorite): void {
  const w = 240;
  const h = page.extrait ? 160 : 112;
  const place = placeSuivante(w, h);
  t.cartes.push({
    id: identifiant(), ref: page.ref, titre: page.titre, type: page.type, contexte: page.contexte ?? "", extrait: page.extrait ?? "",
    teinte: TEINTE_PAR_TYPE[page.type] ?? 1, ...place, w, h,
  });
}
function remettre(cartes: Carte[], liens: Lien[]): void {
  for (const c of cartes) if (!t.cartes.some((x) => x.id === c.id)) t.cartes.push(c);
  const ids = new Set([...t.cartes, ...t.textes].map((c) => c.id));
  for (const l of liens) if (ids.has(l.de) && ids.has(l.vers) && !t.liens.some((x) => x.id === l.id)) t.liens.push(l);
}
function modifie(): void {
  stockage.enregistrer(t);
  prevenir(true);
}

async function basculer(page: PageFavorite): Promise<void> {
  if (!(await charger())) {
    annonce("Impossible de lire vos favoris pour le moment. Rien n'a été modifié.");
    return;
  }
  const moi = uid;
  if (!moi) {
    annonce("Connectez-vous pour enregistrer vos favoris", { libelle: "Se connecter", faire: connexion });
    return;
  }
  const cartes = t.cartes.filter((c) => c.ref === page.ref);
  if (cartes.length) {
    if (!(await confirmerSuppression({ titre: "Retirer cette page des favoris ?", details: "Sa carte et ses liaisons quittent votre tableau. La page reste sur le site.", retrait: true, duree: DUREE_MAINTIEN_FAVORI }))) return;
    const ids = new Set(cartes.map((c) => c.id));
    const liens = t.liens.filter((l) => ids.has(l.de) || ids.has(l.vers));
    retirer(t, ids);
    modifie();
    annonce("Retiré des favoris", {
      libelle: "Annuler",
      faire: () => {
        if (uid !== moi || !pret) return;
        remettre(cartes, liens);
        modifie();
      },
    });
  } else {
    ajouter(page);
    modifie();
    annonce("Ajouté aux favoris");
  }
}

// --- Bouton et message ----------------------------------------------------------

const ETOILE = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z"/></svg>';

function peindre(b: HTMLButtonElement): void {
  const page = pageDuBouton.get(b);
  if (!page) return;
  const actif = pret && t.cartes.some((c) => c.ref === page.ref);
  const texte = actif ? "Retirer des favoris" : "Ajouter aux favoris";
  b.classList.toggle("actif", actif);
  b.setAttribute("aria-pressed", String(actif));
  b.setAttribute("aria-label", texte);
  b.title = texte;
  const libelle = b.querySelector("span");
  if (libelle) libelle.textContent = actif ? "En favori" : "Favori";
}

/** Au doigt il n'y a pas de survol : l'étoile jaunit pendant l'appui, et un court instant après pour qu'on la voie.
 *  Simple effet visuel (classe `appui`, style dans favoris.css). Couvre aussi le bouton « Favoris » du menu. */
function eclairerAuDoigt(): void {
  document.addEventListener(
    "pointerdown",
    (e) => {
      const b = e.pointerType === "mouse" ? null : (e.target as Element).closest?.(".fav-btn, #favorites-toggle-btn");
      if (!b) return;
      b.classList.add("appui");
      const fin = () => {
        removeEventListener("pointerup", fin, true);
        removeEventListener("pointercancel", fin, true);
        setTimeout(() => b.classList.remove("appui"), 350);
      };
      addEventListener("pointerup", fin, true);
      addEventListener("pointercancel", fin, true);
    },
    true,
  );
}

/** Le bouton à poser sur une page. `compact` : étoile seule (cartes d'un dossier). */
export function boutonFavori(page: PageFavorite, compact = false): HTMLButtonElement {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "fav-btn" + (compact ? " fav-compact" : "");
  b.innerHTML = ETOILE + (compact ? "" : "<span></span>");
  b.dataset.favRef = page.ref;
  pageDuBouton.set(b, page);
  b.addEventListener("click", (e) => {
    e.stopPropagation();
    e.preventDefault();
    void basculer(pageDuBouton.get(b)!);
  });
  peindre(b);
  return b;
}

/** Pose (ou met à jour) le bouton d'une page dont l'emplacement est fixe ; `null` : pas de page, pas de bouton. */
export function poserFavori(zone: HTMLElement, page: PageFavorite | null): void {
  zone.replaceChildren(...(page ? [boutonFavori(page)] : []));
}

let minuterieAnnonce: number | undefined;
function fermerAnnonce(): void {
  document.getElementById("fav-annonce")?.classList.remove("open");
}
function annonce(message: string, action?: { libelle: string; faire: () => void }): void {
  let boite = document.getElementById("fav-annonce");
  if (!boite) {
    boite = document.createElement("div");
    boite.id = "fav-annonce";
    boite.setAttribute("role", "status");
    document.body.appendChild(boite);
  }
  boite.replaceChildren(message);
  if (action) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = action.libelle;
    b.addEventListener("click", () => {
      action.faire();
      fermerAnnonce();
    });
    boite.append(b);
  }
  boite.classList.add("open");
  window.clearTimeout(minuterieAnnonce);
  minuterieAnnonce = window.setTimeout(() => boite!.classList.remove("open"), action ? 6000 : 3000);
}

/** Le tableau est en plein écran : à appeler avant de montrer quelque chose sur la carte. */
export function fermerTableauFavoris(): void {
  document.querySelector<HTMLButtonElement>("#favorites-panel.open .close-x")?.click();
}
