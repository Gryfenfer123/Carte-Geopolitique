// Catégorie « Sources des images et photographies » : une référence par image, avec tous les contenus qui l'utilisent. Sans DOM.

export type Fiche = { titre?: string; auteur?: string; institution?: string; page?: string; fichier?: string; date?: string; licence?: string };
export type Usage = Fiche & { src: string; contenu: string; ajout?: string };
export type ImageSource = Fiche & { cle: string; src: string; usages: string[]; ajout?: string };

const sansCodage = (s: string): string => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

/** Nom du fichier sur Wikimedia Commons, quelle que soit la forme de l'adresse ; null si ce n'est pas un fichier Commons. */
export function fichierCommons(adresse: string): string | null {
  const m =
    /(?:upload|thumb)\.wikimedia\.org\/wikipedia\/commons\/thumb\/[0-9a-f]\/[0-9a-f]{2}\/([^/?#]+)/.exec(adresse) ??
    /(?:upload|thumb)\.wikimedia\.org\/wikipedia\/commons\/(?:[0-9a-f]\/[0-9a-f]{2}\/)?([^/?#]+)/.exec(adresse) ??
    /commons\.wikimedia\.org\/wiki\/(?:Special:FilePath\/|File:)([^?#]+)/.exec(adresse);
  return m ? sansCodage(m[1]).replace(/_/g, " ") : null;
}

export const cleImage = (src: string): string => {
  const f = fichierCommons(src);
  return (f ? `commons:${f}` : src.split("?")[0]).slice(0, 600);
};

/** Une image réutilisée ne donne qu'une référence ; les renseignements connus se complètent, ceux saisis à la main priment. */
export function regrouper(usages: Usage[], saisies: Map<string, Fiche> = new Map()): ImageSource[] {
  const tout = new Map<string, ImageSource>();
  for (const u of usages) {
    if (!u.src) continue;
    const cle = cleImage(u.src);
    let r = tout.get(cle);
    if (!r) {
      const f = fichierCommons(u.src);
      r = { cle, src: u.src, usages: [], institution: f ? "Wikimedia Commons" : undefined };
      if (f) r.page = `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(f.replace(/ /g, "_"))}`;
      tout.set(cle, r);
    }
    for (const k of ["titre", "auteur", "institution", "page", "fichier", "date", "licence"] as const) r[k] ||= u[k];
    if (u.ajout && (!r.ajout || u.ajout < r.ajout)) r.ajout = u.ajout;
    if (!r.usages.includes(u.contenu)) r.usages.push(u.contenu);
  }
  for (const r of tout.values()) Object.assign(r, Object.fromEntries(Object.entries(saisies.get(r.cle) ?? {}).filter(([, v]) => v)));
  return [...tout.values()].sort((a, b) => a.usages[0].localeCompare(b.usages[0], "fr"));
}

export const incomplete = (r: ImageSource): boolean => !r.page || (!fichierCommons(r.src) && (!r.auteur || !r.licence));

/** Auteur, licence, date et description lus dans la réponse de Commons ; rien n'est supposé. */
export function lireCommons(reponse: unknown, texte: (html: string) => string): Map<string, Fiche> {
  type Page = { title?: string; imageinfo?: { url?: string; extmetadata?: Record<string, { value?: unknown }> }[] };
  const q = (reponse as { query?: { pages?: Record<string, Page>; normalized?: { from: string; to: string }[] } })?.query;
  const sortie = new Map<string, Fiche>();
  for (const p of Object.values(q?.pages ?? {})) {
    const info = p.imageinfo?.[0];
    if (!p.title || !info) continue;
    const v = (k: string) => texte(String(info.extmetadata?.[k]?.value ?? "")).trim().slice(0, 300) || undefined;
    const nom = p.title.replace(/^(File|Fichier):/, "");
    sortie.set(`commons:${nom}`, { titre: v("ImageDescription"), auteur: v("Artist"), licence: v("LicenseShortName"), date: v("DateTimeOriginal"), fichier: info.url });
  }
  return sortie;
}
