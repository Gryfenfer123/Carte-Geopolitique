// Arbre de l'évolution du vivant : logique pure (sans DOM). Données : public/data/biologie/arbre.json
// (générées par scripts/biologie/arbre.py). Une information sans source n'y figure pas.
export type Txt = { t: string; s: number[] };
export type Noeud = {
  id: string; nom: string; sci: string; parent: string | null; repere?: boolean;
  classification?: Txt; parente?: Txt; car?: Txt[]; repro?: Txt; repartition?: Txt; diversite?: Txt; exemples?: Txt; particularites?: Txt;
  appar?: { periode: string; t: string; s: number[] };
};
export type Periode = { id: string; nom: string; debut: number; fin: number; t: string; s: number[] };
export type Extinction = { id: string; nom: string; ma: number; periode: string; contexte: Txt; etabli: Txt; causes: Txt; touches?: Txt; suites?: Txt };
export type Lignee = { id: string; nom: string; noeud: string; note: Txt; etapes: { quand: string; titre: string; t: string; s: number[] }[] };
export type Photo = { f: string; a: string; l: string; leg: string };
export type Donnees = {
  sources: { titre: string; url: string }[];
  noeuds: Noeud[]; periodes: Periode[]; extinctions: Extinction[]; noteExtinctions: Txt; lignees: Lignee[];
  comparaisons: [string, string][]; photos: Record<string, Photo>;
};

export type Index = { par: Map<string, Noeud>; enfants: Map<string, Noeud[]>; racine: Noeud };

export function indexer(noeuds: Noeud[]): Index {
  const par = new Map(noeuds.map((n) => [n.id, n]));
  const enfants = new Map<string, Noeud[]>(noeuds.map((n) => [n.id, []]));
  for (const n of noeuds) if (n.parent) enfants.get(n.parent)!.push(n);
  return { par, enfants, racine: noeuds.find((n) => !n.parent)! };
}

/** Du groupe lui-même jusqu'à la racine. */
export function chemin(i: Index, id: string): Noeud[] {
  const sortie: Noeud[] = [];
  for (let n = i.par.get(id); n; n = n.parent ? i.par.get(n.parent) : undefined) sortie.push(n);
  return sortie;
}

export function ancetreCommun(i: Index, a: string, b: string): Noeud {
  const deA = new Set(chemin(i, a).map((n) => n.id));
  return chemin(i, b).find((n) => deA.has(n.id)) ?? i.racine;
}

export type Comparaison = { commun: Noeud; partages: string[]; propresA: string[]; propresB: string[] };

export function comparer(i: Index, a: string, b: string): Comparaison {
  const commun = ancetreCommun(i, a, b);
  const caracteres = (liste: Noeud[]) => liste.flatMap((n) => (n.car ?? []).map((c) => c.t));
  const jusqua = (id: string) => {
    const c = chemin(i, id);
    return c.slice(0, c.findIndex((n) => n.id === commun.id)).reverse();
  };
  return { commun, partages: caracteres(chemin(i, commun.id).reverse()), propresA: caracteres(jusqua(a)), propresB: caracteres(jusqua(b)) };
}

export const sansAccents = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Cherche dans le nom français, le nom scientifique et les exemples (les espèces). Les noms qui commencent par le texte passent devant. */
export function rechercher(noeuds: Noeud[], texte: string): Noeud[] {
  const q = sansAccents(texte.trim());
  if (q.length < 2) return [];
  const rang = (n: Noeud): number => {
    const nom = sansAccents(n.nom), sci = sansAccents(n.sci);
    if (nom.startsWith(q) || sci.startsWith(q)) return 0;
    if (nom.includes(q) || sci.includes(q)) return 1;
    return sansAccents(n.exemples?.t ?? "").includes(q) ? 2 : 3;
  };
  return noeuds.map((n) => [rang(n), n] as const).filter(([r]) => r < 3).sort((x, y) => x[0] - y[0]).map(([, n]) => n);
}

/** Branches repliées au départ : on déplie pas à pas. */
export const REPLIES_AU_DEPART = ["animaux", "plantes", "vertebres", "amniotes", "placentaires"];

export type Place = { noeud: Noeud; x: number; y: number; replie: boolean; aEnfants: boolean };
export const LARGEUR = 226, HAUTEUR = 46, BOITE = 204;

/** Arbre couché : la racine à gauche, une ligne par extrémité visible ; chaque embranchement est au milieu de ses branches. */
export function disposer(i: Index, replies: ReadonlySet<string>): { places: Place[]; largeur: number; hauteur: number } {
  const places: Place[] = [];
  let ligne = 0, profondeurMax = 0;
  const poser = (n: Noeud, profondeur: number): number => {
    const enfants = i.enfants.get(n.id)!;
    const replie = replies.has(n.id);
    profondeurMax = Math.max(profondeurMax, profondeur);
    let y: number;
    if (!enfants.length || replie) y = ligne++ * HAUTEUR;
    else {
      const ys = enfants.map((e) => poser(e, profondeur + 1));
      y = (ys[0] + ys[ys.length - 1]) / 2;
    }
    places.push({ noeud: n, x: profondeur * LARGEUR, y, replie, aEnfants: enfants.length > 0 });
    return y;
  };
  poser(i.racine, 0);
  return { places, largeur: profondeurMax * LARGEUR + BOITE, hauteur: ligne * HAUTEUR };
}

/** Groupes dont un premier fossile daté (et sourcé) est à cette période ou avant. Les autres ne sont pas datés ici. */
export function connusA(d: Donnees, periode: string): { nouveaux: Noeud[]; anterieurs: Noeud[] } {
  const rang = (id: string) => d.periodes.findIndex((p) => p.id === id);
  const k = rang(periode);
  return {
    nouveaux: d.noeuds.filter((n) => n.appar?.periode === periode),
    anterieurs: d.noeuds.filter((n) => n.appar && rang(n.appar.periode) < k),
  };
}

/** Rubriques d'une fiche de groupe (texte d'origine, avant toute modification par un modérateur). */
export function sectionsNoeud(n: Noeud): { titre: string; lignes: { l: string; t: string }[] }[] {
  const s: { titre: string; lignes: { l: string; t: string }[] }[] = [];
  const bloc = (titre: string, lignes: [string, string | undefined][]) => {
    const l = lignes.filter((x): x is [string, string] => !!x[1]).map(([nom, t]) => ({ l: nom, t }));
    if (l.length) s.push({ titre, lignes: l });
  };
  bloc("Identité", [["Nom scientifique", n.sci], ["Classification", n.classification?.t]]);
  bloc("Parenté", [["Liens de parenté", n.parente?.t], ["Particularité de l'évolution", n.particularites?.t]]);
  bloc("Caractéristiques", [...(n.car ?? []).map((c, k): [string, string] => [k ? "Autre trait" : "Traits principaux", c.t]), ["Reproduction", n.repro?.t]]);
  bloc("Histoire", [["Apparition", n.appar?.t]]);
  bloc("Vie actuelle", [["Répartition", n.repartition?.t], ["Diversité", n.diversite?.t], ["Exemples", n.exemples?.t]]);
  return s;
}

export function sectionsExtinction(x: Extinction): { titre: string; lignes: { l: string; t: string }[] }[] {
  const s = [
    { titre: "Contexte", lignes: [{ l: "Époque", t: `Il y a environ ${String(x.ma).replace(".", ",")} millions d'années.` }, { l: "Contexte géologique", t: x.contexte.t }] },
    { titre: "Ce qui est établi", lignes: [{ l: "Fait", t: x.etabli.t }] },
    { titre: "Causes : ce qui reste une hypothèse", lignes: [{ l: "Causes envisagées", t: x.causes.t }] },
  ];
  const effets = [x.touches && { l: "Groupes touchés", t: x.touches.t }, x.suites && { l: "Ensuite", t: x.suites.t }].filter((l): l is { l: string; t: string } => !!l);
  if (effets.length) s.push({ titre: "Conséquences", lignes: effets });
  return s;
}
