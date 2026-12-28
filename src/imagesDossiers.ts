// Images des dossiers (bannières de catégorie/sous-catégorie et photos) : les charger à
// l'avance, les afficher d'un seul coup, et alléger les nouvelles avant envoi.
import type { SupabaseClient } from "@supabase/supabase-js";
import { connexionConfortable } from "./memoireDonnees";
import { preparerTousLesPortraits } from "./portraitsEnFond";

const chargements = new Map<string, Promise<void>>();
const pretes = new Set<string>();

function charger(url: string, priorite: "high" | "low"): Promise<void> {
  let p = chargements.get(url);
  if (!p) {
    p = new Promise<void>((fini) => {
      const img = new Image();
      img.fetchPriority = priorite;
      img.onload = () => {
        img.decode().catch(() => {}).then(() => {
          pretes.add(url);
          fini();
        });
      };
      img.onerror = () => {
        chargements.delete(url); // on réessaiera la prochaine fois
        fini();
      };
      img.src = url;
    });
    chargements.set(url, p);
  }
  return p;
}

/** Pose l'image d'une bannière : la couleur unie reste en place tant que l'image n'est pas prête,
 *  pour ne jamais montrer une image à moitié dessinée. */
export function appliquerBanniere(banner: HTMLElement, url: string, position: string | null) {
  banner.classList.add("has-image");
  banner.style.backgroundSize = "cover";
  banner.style.backgroundPosition = position || "50% 50%";
  const poser = () => {
    banner.style.backgroundImage = "url('" + url + "')";
  };
  if (pretes.has(url)) poser();
  else charger(url, "high").then(poser);
}

/** Charge des images en arrière-plan, une à une (ordinateur et bonne connexion uniquement). */
export async function prechargerImages(urls: (string | null)[]) {
  if (!connexionConfortable()) return;
  for (const url of urls) if (url) await charger(url, "low");
}

/** Portraits d'un arbre : préparés quatre par quatre en arrière-plan, pour qu'ils soient déjà là quand
 *  on se déplace. Un nouvel appel (autre arbre) arrête le précédent ; des refus répétés aussi. */
let serie = 0;
export function prechargerPortraits(urls: string[]) {
  if (!connexionConfortable()) return;
  const mienne = ++serie;
  const file = [...new Set(urls)].filter((u) => !pretes.has(u));
  let echecs = 0;
  const ouvrier = async () => {
    for (let url = file.shift(); url && mienne === serie && echecs < 8; url = file.shift()) {
      await charger(url, "low");
      if (!pretes.has(url)) echecs++;
    }
  };
  for (let i = 0; i < 4; i++) void ouvrier();
}

/** Enregistre le service qui garde les images vues (public/sw-images.js). */
export function garderLesImages() {
  if (!("serviceWorker" in navigator)) return;
  window.addEventListener("load", () => {
    navigator.serviceWorker.register(import.meta.env.BASE_URL + "sw-images.js").catch(() => {});
  });
}

/** Images des dossiers, par paliers après l'ouverture du site : d'abord les bannières de catégorie
 *  (elles servent à tous les dossiers), puis les couvertures de rubrique et les photos des textes,
 *  et enfin, bien après le reste, les portraits de tous les arbres (src/portraitsEnFond.ts). */
export function demarrerPrechargementBannieres(client: SupabaseClient) {
  if (!connexionConfortable()) return;
  window.addEventListener("load", () => {
    setTimeout(async () => {
      const { data } = await client.from("dossier_categories").select("image_url").not("image_url", "is", null);
      await prechargerImages((data || []).map((c) => c.image_url as string));
      const rubriques = await client.from("dossier_sections").select("cover_image_url").not("cover_image_url", "is", null);
      await prechargerImages((rubriques.data || []).map((s) => s.cover_image_url as string));
      const textes = await client.from("dossier_entries").select("photo_url").not("photo_url", "is", null);
      await prechargerImages((textes.data || []).map((t) => t.photo_url as string));
      // Après la carte historique (≈ 9 s) : laisser passer tout ce qui sert d'abord.
      setTimeout(() => void preparerTousLesPortraits(client).catch(() => {}), 10_000);
    }, 4_000);
  });
}

const POIDS_TOLERE = 400_000;
const COTE_MAX = 2000;

/** Réduit une photo lourde avant envoi (2000 px au plus, WebP). En cas de doute, rend l'original. */
export async function allegerImage(file: File): Promise<File> {
  if (file.size <= POIDS_TOLERE || !/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  try {
    const source = await createImageBitmap(file);
    const echelle = Math.min(1, COTE_MAX / Math.max(source.width, source.height));
    const toile = document.createElement("canvas");
    toile.width = Math.round(source.width * echelle);
    toile.height = Math.round(source.height * echelle);
    toile.getContext("2d")!.drawImage(source, 0, 0, toile.width, toile.height);
    source.close();
    const blob = await new Promise<Blob | null>((fini) => toile.toBlob(fini, "image/webp", 0.85));
    if (!blob || blob.type !== "image/webp" || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.[^.]*$/, "") + ".webp", { type: blob.type });
  } catch {
    return file;
  }
}

/** Les noms de fichiers envoyés sont uniques : le navigateur peut les garder un an. */
export const OPTIONS_ENVOI = { upsert: false, cacheControl: "31536000" };
