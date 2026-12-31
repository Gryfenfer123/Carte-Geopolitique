// Dernier palier du chargement (demande de Martin, 2026-12-28 : « oui, après avoir chargé tout le
// reste ») : les portraits de TOUS les arbres sont déposés, sans être dessinés, dans la copie
// d'images gardée sur l'appareil (public/sw-images.js). Ordinateur et bonne connexion seulement.
// Doucement : deux à la fois avec une pause, sinon Wikimedia refuse. Interrompu (site fermé,
// refus), il reprend à la visite suivante là où il en était.
import type { SupabaseClient } from "@supabase/supabase-js";
import { fetchAll } from "./fetchAll";
import { connexionConfortable } from "./memoireDonnees";
import { parsePhotoFraming } from "./photoFraming";

const CACHE = "atlas-images-v1"; // le même que sw-images.js
const PAUSE = 250;
const PLACE_LIBRE_MINIMALE = 800e6; // octets : en dessous, on ne remplit pas le disque

const attendre = (ms: number) => new Promise((fini) => setTimeout(fini, ms));
// Tant que la personne clique, tape ou fait défiler, on ne télécharge rien : la connexion est pour elle.
const CALME = 3_000;
let dernierGeste = 0;
const noterGeste = () => { dernierGeste = Date.now(); };
const attendreLeCalme = async () => {
  while (Date.now() - dernierGeste < CALME) await attendre(CALME - (Date.now() - dernierGeste));
};
const gardable = (u: URL) =>
  u.hostname === "upload.wikimedia.org" || u.hostname === "thumb.wikimedia.org" ||
  (u.hostname.endsWith(".supabase.co") && u.pathname.startsWith("/storage/v1/object/public/"));

export async function preparerTousLesPortraits(client: SupabaseClient) {
  // Sans le service qui sert la copie, télécharger ne servirait à rien.
  if (!connexionConfortable() || !("caches" in window) || !navigator.serviceWorker?.controller) return;
  const place = await navigator.storage?.estimate?.();
  if (place?.quota && place.quota - (place.usage ?? 0) < PLACE_LIBRE_MINIMALE) return;

  const { data, error } = await fetchAll<{ photo_url: string }>((de, a) =>
    client.from("genealogy_members").select("photo_url").not("photo_url", "is", null).order("id").range(de, a),
  );
  if (error) return;
  const cache = await caches.open(CACHE);
  const deja = new Set((await cache.keys()).map((demande) => demande.url));
  const file = new Set<string>();
  for (const { photo_url } of data) {
    try {
      const url = new URL(parsePhotoFraming(photo_url).src);
      if (gardable(url) && !deja.has(url.href)) file.add(url.href);
    } catch {
      // adresse illisible : on la laisse
    }
  }

  for (const geste of ["pointerdown", "keydown", "wheel"]) addEventListener(geste, noterGeste, { capture: true, passive: true });
  const restant = [...file];
  let refusDeSuite = 0;
  const ouvrier = async () => {
    for (let url = restant.pop(); url && refusDeSuite < 6; url = restant.pop()) {
      await attendreLeCalme();
      try {
        const reponse = await fetch(url, { mode: "cors", credentials: "omit", priority: "low" });
        if (reponse.status === 429) {
          refusDeSuite++;
          await attendre(60_000); // trop de demandes : on lève le pied
          continue;
        }
        if (reponse.status !== 200) continue; // image disparue : au suivant
        refusDeSuite = 0;
        const entetes = { "content-type": reponse.headers.get("content-type") || "", "x-atlas-date": String(Date.now()) };
        await cache.put(url, new Response(await reponse.blob(), { status: 200, headers: entetes }));
      } catch {
        refusDeSuite++; // coupure ou disque plein
        await attendre(5_000);
      }
      await attendre(PAUSE);
    }
  };
  await Promise.all([ouvrier(), ouvrier()]);
}
