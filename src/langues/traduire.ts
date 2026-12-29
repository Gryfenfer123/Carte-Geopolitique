// Traduction d'un texte d'interface à partir de son texte français. Sans DOM.
// Rien n'est jamais inventé : un texte absent du dictionnaire renvoie null, et reste en français.

export type Textes = Record<string, string>;
export type Dictionnaire = { exacts: Map<string, string>; modeles: { motif: RegExp; cible: string }[] };

export const normaliser = (s: string) => s.normalize("NFC").replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim();
const echapper = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Une clé contenant {} est un modèle : « Masquer la ZEE · {} ». */
export function preparer(textes: Textes, pays?: Iterable<[string, string]>): Dictionnaire {
  const d: Dictionnaire = { exacts: new Map(), modeles: [] };
  for (const [fr, cible] of pays ?? []) d.exacts.set(normaliser(fr), cible);
  for (const [fr, cible] of Object.entries(textes)) {
    const cle = normaliser(fr);
    if (cle.includes("{}")) d.modeles.push({ motif: new RegExp("^" + cle.split("{}").map(echapper).join("(.+?)") + "$", "u"), cible });
    else d.exacts.set(cle, cible);
  }
  return d;
}

// Signes autour du texte (« + », « ← », « … », « : », « × »), gardés tels quels : une seule entrée suffit.
const DEVANT = /^[^\p{L}\p{N}(]+/u;
const DERRIERE = /(?:\s*[…:.→←✓×▾▸])+$/u;

function chercher(t: string, d: Dictionnaire): string | null {
  const direct = d.exacts.get(t);
  if (direct !== undefined) return direct;
  for (const { motif, cible } of d.modeles) {
    const m = motif.exec(t);
    if (!m) continue;
    let i = 0;
    return cible.replace(/\{\}/g, () => { const v = m[++i] ?? ""; return d.exacts.get(v) ?? v; });
  }
  return null;
}

export function traduire(texte: string, d: Dictionnaire): string | null {
  const t = normaliser(texte);
  if (!t) return null;
  let resultat = chercher(t, d);
  if (resultat === null) {
    const devant = DEVANT.exec(t)?.[0] ?? "";
    const reste = t.slice(devant.length);
    const derriere = DERRIERE.exec(reste)?.[0] ?? "";
    const noyau = reste.slice(0, reste.length - derriere.length);
    const tr = noyau && (chercher(reste, d) ?? (derriere ? chercher(noyau, d) : null));
    if (!tr) return null;
    resultat = devant + tr + (chercher(reste, d) !== null ? "" : derriere);
  }
  // Les espaces qui entouraient le texte séparent souvent une icône du libellé.
  return (/^\s/.test(texte) ? " " : "") + resultat + (/\s$/.test(texte) ? " " : "");
}
