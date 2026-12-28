// Garde les images déjà vues (portraits, bannières, photos) sur l'appareil, pour qu'elles
// s'affichent tout de suite aux visites suivantes. Ne touche QU'aux images de Wikimedia et de la
// base : jamais aux fichiers du site, qui ne peut donc pas rester bloqué sur une ancienne version.
// Retrait : remplacer ce fichier par un « self.registration.unregister() » + caches.delete(CACHE).
const CACHE = "atlas-images-v1";
const MAXIMUM = 8000; // au-delà, les plus anciennes sont retirées (≈ 3 400 portraits + les autres images)
const A_REVOIR = 30 * 24 * 3600 * 1000; // Wikimedia peut remplacer un fichier : on revérifie
let ajouts = 0;

const estWikimedia = (u) => u.hostname === "upload.wikimedia.org" || u.hostname === "thumb.wikimedia.org";
// Les fichiers envoyés dans la base ont un nom unique : ils ne changent jamais.
const estStockage = (u) => u.hostname.endsWith(".supabase.co") && u.pathname.startsWith("/storage/v1/object/public/");

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

async function chercher(cache, url) {
  const reponse = await fetch(url, { mode: "cors", credentials: "omit" });
  if (reponse.status !== 200) return null;
  const entetes = new Headers({ "content-type": reponse.headers.get("content-type") || "", "x-atlas-date": String(Date.now()) });
  const gardee = new Response(await reponse.blob(), { status: 200, headers: entetes });
  cache.put(url, gardee.clone()).then(() => (++ajouts % 100 === 0 ? elaguer(cache) : null)).catch(() => {});
  return gardee;
}

async function elaguer(cache) {
  const cles = await cache.keys(); // dans l'ordre d'ajout
  await Promise.all(cles.slice(0, Math.max(0, cles.length - MAXIMUM)).map((c) => cache.delete(c)));
}

self.addEventListener("fetch", (e) => {
  const demande = e.request;
  if (demande.method !== "GET" || demande.destination !== "image") return;
  const url = new URL(demande.url);
  if (!estWikimedia(url) && !estStockage(url)) return;
  e.respondWith(
    (async () => {
      try {
        const cache = await caches.open(CACHE);
        const gardee = await cache.match(demande.url);
        if (gardee) {
          if (estWikimedia(url) && Date.now() - Number(gardee.headers.get("x-atlas-date")) > A_REVOIR)
            e.waitUntil(chercher(cache, demande.url).catch(() => {}));
          return gardee;
        }
        return (await chercher(cache, demande.url)) || fetch(demande);
      } catch {
        return fetch(demande); // au moindre problème : comme s'il n'y avait pas de copie
      }
    })()
  );
});
