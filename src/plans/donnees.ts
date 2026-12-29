// Accès réseau du plan de ville : OpenStreetMap (Overpass, Nominatim), Wikipédia, Wikimedia Commons.
// Usage raisonnable : une requête à la fois, aucune relance automatique, réponses gardées 30 jours.
import type { Brut, Tags } from "./modele";

const OVERPASS = "https://overpass-api.de/api/interpreter";
const CACHE = "atlas-plans-v1";
const DUREE = 30 * 86_400_000;

export class ServiceOccupe extends Error {}
let file: Promise<unknown> = Promise.resolve();

async function cache(): Promise<Cache | null> {
  try { return await caches.open(CACHE); } catch { return null; }
}

async function demander(requete: string): Promise<Brut[]> {
  const cle = `${OVERPASS}?data=${encodeURIComponent(requete)}`;
  const c = await cache();
  const garde = await c?.match(cle);
  if (garde && Date.now() - Number(garde.headers.get("x-date")) < DUREE) return ((await garde.json()) as { elements: Brut[] }).elements;
  await new Promise((ok) => setTimeout(ok, 1500)); // laisser souffler le service entre deux demandes
  const r = await fetch(OVERPASS, { method: "POST", body: new URLSearchParams({ data: requete }) });
  if (r.status === 429 || r.status === 504) throw new ServiceOccupe();
  if (!r.ok) throw new Error("HTTP " + r.status);
  const texte = await r.text();
  const reponse = JSON.parse(texte) as { elements: Brut[]; remark?: string };
  if (reponse.remark?.includes("runtime error")) throw new ServiceOccupe(); // réponse tronquée : ne pas la garder
  await c?.put(cle, new Response(texte, { headers: { "x-date": String(Date.now()) } })).catch(() => {});
  return reponse.elements;
}

/** Les requêtes passent l'une après l'autre. */
export function overpass(requete: string): Promise<Brut[]> {
  const suite = file.then(() => demander(requete));
  file = suite.catch(() => {});
  return suite;
}

export type Trouve = { nom: string; lat: number; lon: number };

/** Recherche d'une rue ou d'une adresse (Nominatim), seulement quand la personne la demande. */
export async function chercherAdresse(texte: string, [s, o, n, e]: [number, number, number, number]): Promise<Trouve[]> {
  const q = new URLSearchParams({ q: texte, format: "jsonv2", limit: "8", viewbox: `${o},${n},${e},${s}`, bounded: "1", "accept-language": "fr" });
  const r = await fetch("https://nominatim.openstreetmap.org/search?" + q);
  if (!r.ok) throw new Error("HTTP " + r.status);
  return ((await r.json()) as { display_name: string; lat: string; lon: string }[]).map((x) => ({ nom: x.display_name, lat: Number(x.lat), lon: Number(x.lon) }));
}

export type Presentation = {
  texte: string; langue: "fr" | "en"; article: string;
  photo?: { src: string; auteur: string; licence: string; page: string };
};

const json = async (url: string) => {
  const r = await fetch(url);
  if (!r.ok) throw new Error("HTTP " + r.status);
  return r.json();
};

async function titreArticle(t: Tags): Promise<{ langue: "fr" | "en"; titre: string } | null> {
  if (/^Q\d+$/.test(t.wikidata ?? "")) {
    const d = await json(`https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${t.wikidata}&props=sitelinks&sitefilter=frwiki|enwiki&format=json&origin=*`);
    const liens = d.entities?.[t.wikidata]?.sitelinks;
    if (liens?.frwiki) return { langue: "fr", titre: liens.frwiki.title };
    if (liens?.enwiki) return { langue: "en", titre: liens.enwiki.title };
  }
  const m = /^(fr|en):(.+)$/.exec(t.wikipedia ?? "");
  return m ? { langue: m[1] as "fr" | "en", titre: m[2] } : null;
}

async function photo(fichier: string): Promise<Presentation["photo"]> {
  const d = await json(`https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent("File:" + fichier)}&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=480&format=json&origin=*`);
  const info = (Object.values(d.query?.pages ?? {})[0] as { imageinfo?: { thumburl: string; descriptionurl: string; extmetadata?: Record<string, { value: string }> }[] })?.imageinfo?.[0];
  const licence = info?.extmetadata?.LicenseShortName?.value;
  if (!info || !licence) return undefined; // sans licence connue (image non libre) : pas de photo
  const auteur = new DOMParser().parseFromString(info.extmetadata?.Artist?.value ?? "", "text/html").body.textContent?.trim() || "auteur non indiqué";
  return { src: info.thumburl, auteur, licence, page: info.descriptionurl };
}

/** Résumé et photo libre de l'article Wikipédia lié à l'élément, quand il existe. */
export async function presenter(t: Tags): Promise<Presentation | null> {
  const a = await titreArticle(t);
  if (!a) return null;
  const r = await json(`https://${a.langue}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(a.titre.replace(/ /g, "_"))}`);
  if (!r.extract) return null;
  const nom = /\/wikipedia\/commons\/(?:thumb\/)?[0-9a-f]\/[0-9a-f]{2}\/([^/?#]+)/.exec(r.originalimage?.source ?? "")?.[1];
  return { texte: r.extract, langue: a.langue, article: r.content_urls?.desktop?.page ?? "", photo: nom ? await photo(decodeURIComponent(nom)).catch(() => undefined) : undefined };
}
