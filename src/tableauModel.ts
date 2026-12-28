// Tableau blanc « Favoris » : logique pure (sans page ni base), pour qu'elle reste testable.
// Demande de Martin, 2026-12-27. Retirer une carte du tableau ne touche jamais à la page du site :
// le tableau ne garde qu'une référence (« ref ») et une copie du titre.

export type Carte = { id: string; ref: string; titre: string; type: string; contexte: string; extrait: string; teinte: number; x: number; y: number; w: number; h: number };
export type Espace = { id: string; nom: string; description: string; couleur: number; x: number; y: number; w: number; h: number };
export type Lien = { id: string; de: string; vers: string; fleche: boolean };
/** Zone de texte libre. `couleur`/`fond` vides = couleurs du thème (Jour/Nuit). `devant` : au-dessus des cartes ou derrière. */
export type Texte = { id: string; html: string; taille: number; couleur: string; fond: string; align: Alignement; devant: boolean; x: number; y: number; w: number; h: number };
export type Alignement = "left" | "center" | "right";
export type Vue = { x: number; y: number; z: number };
export type Tableau = { version: 1; cartes: Carte[]; espaces: Espace[]; liens: Lien[]; textes: Texte[]; vue: Vue };
export type Rect = { x: number; y: number; w: number; h: number };

export const ZOOM_MIN = 0.2;
export const ZOOM_MAX = 2.5;
export const CARTE_MIN = { w: 160, h: 80 };
export const ESPACE_MIN = { w: 240, h: 160 };
export const NB_TEINTES = 6;
export const TEXTE_MIN = { w: 120, h: 48 };
export const TAILLES_TEXTE = [12, 14, 16, 20, 24, 32, 44, 60];

export const vide = (): Tableau => ({ version: 1, cartes: [], espaces: [], liens: [], textes: [], vue: { x: 0, y: 0, z: 1 } });
export const TEINTE_PAR_TYPE: Record<string, number> = { Pays: 1, Organisation: 2, Groupe: 2, Texte: 3, Photo: 5, Lien: 5, Personne: 6, Arbre: 6, Frise: 4, Événement: 4, Encyclopédie: 4, "Sous-catégorie": 4 };
export const identifiant = (): string => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);

const nombre = (v: unknown, defaut: number): number => (typeof v === "number" && Number.isFinite(v) ? v : defaut);
const texte = (v: unknown, max = 400): string => (typeof v === "string" ? v.slice(0, max) : "");
const teinte = (v: unknown): number => Math.min(NB_TEINTES, Math.max(1, Math.round(nombre(v, 1))));

/** Relit un tableau enregistré : tout ce qui est abîmé ou incomplet est écarté, jamais d'erreur. */
export function lire(brut: unknown): Tableau {
  const t = vide();
  if (!brut || typeof brut !== "object") return t;
  const b = brut as Record<string, unknown>;
  const liste = (v: unknown) => (Array.isArray(v) ? (v.filter((e) => e && typeof e === "object") as Record<string, unknown>[]) : []);
  for (const c of liste(b.cartes)) {
    if (!texte(c.id) || !texte(c.ref) || t.cartes.some((x) => x.ref === texte(c.ref))) continue; // une page n'y est qu'une fois
    t.cartes.push({
      id: texte(c.id), ref: texte(c.ref), titre: texte(c.titre), type: texte(c.type), contexte: texte(c.contexte), extrait: texte(c.extrait),
      teinte: teinte(c.teinte), x: nombre(c.x, 0), y: nombre(c.y, 0),
      w: Math.max(CARTE_MIN.w, nombre(c.w, 220)), h: Math.max(CARTE_MIN.h, nombre(c.h, 120)),
    });
  }
  for (const e of liste(b.espaces)) {
    if (!texte(e.id)) continue;
    t.espaces.push({
      id: texte(e.id), nom: texte(e.nom, 80), description: texte(e.description), couleur: teinte(e.couleur), x: nombre(e.x, 0), y: nombre(e.y, 0),
      w: Math.max(ESPACE_MIN.w, nombre(e.w, 520)), h: Math.max(ESPACE_MIN.h, nombre(e.h, 360)),
    });
  }
  const couleur = (v: unknown) => (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v : "");
  for (const z of liste(b.textes)) {
    if (!texte(z.id)) continue;
    t.textes.push({
      id: texte(z.id), html: texte(z.html, 20000), taille: Math.min(96, Math.max(10, nombre(z.taille, 16))), couleur: couleur(z.couleur), fond: couleur(z.fond),
      align: z.align === "center" || z.align === "right" ? z.align : "left", devant: z.devant !== false, x: nombre(z.x, 0), y: nombre(z.y, 0),
      w: Math.max(TEXTE_MIN.w, nombre(z.w, 260)), h: Math.max(TEXTE_MIN.h, nombre(z.h, 120)),
    });
  }
  const ids = new Set([...t.cartes, ...t.textes].map((c) => c.id));
  for (const l of liste(b.liens)) {
    const de = texte(l.de), vers = texte(l.vers);
    if (ids.has(de) && ids.has(vers) && de !== vers) t.liens.push({ id: texte(l.id) || identifiant(), de, vers, fleche: l.fleche !== false });
  }
  const v = (b.vue ?? {}) as Record<string, unknown>;
  t.vue = { x: nombre(v.x, 0), y: nombre(v.y, 0), z: borner(nombre(v.z, 1)) };
  return t;
}

export const borner = (z: number): number => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z));

/** Zoom en gardant fixe le point (px, py) de l'écran. */
export function zoomer(vue: Vue, px: number, py: number, facteur: number): Vue {
  const z = borner(vue.z * facteur);
  const k = z / vue.z;
  return { z, x: px - (px - vue.x) * k, y: py - (py - vue.y) * k };
}

/** Vue qui montre tous les éléments dans une fenêtre de largeur × hauteur. */
export function cadrer(rects: Rect[], largeur: number, hauteur: number): Vue {
  if (!rects.length) return { x: largeur / 2, y: hauteur / 2, z: 1 };
  const x0 = Math.min(...rects.map((r) => r.x)), y0 = Math.min(...rects.map((r) => r.y));
  const x1 = Math.max(...rects.map((r) => r.x + r.w)), y1 = Math.max(...rects.map((r) => r.y + r.h));
  const z = borner(Math.min(1, (largeur - 80) / (x1 - x0), (hauteur - 80) / (y1 - y0)));
  return { z, x: largeur / 2 - ((x0 + x1) / 2) * z, y: hauteur / 2 - ((y0 + y1) / 2) * z };
}

const centreDans = (r: Rect, zone: Rect): boolean => {
  const x = r.x + r.w / 2, y = r.y + r.h / 2;
  return x >= zone.x && x <= zone.x + zone.w && y >= zone.y && y <= zone.y + zone.h;
};

/** Ce qu'un espace emporte quand on le déplace : les cartes dont le centre est dedans et les espaces plus petits. */
export function contenu(t: Tableau, espaceId: string): string[] {
  const e = t.espaces.find((x) => x.id === espaceId);
  if (!e) return [];
  return [
    ...[...t.cartes, ...t.textes].filter((c) => centreDans(c, e)).map((c) => c.id),
    ...t.espaces.filter((x) => x.id !== e.id && x.w * x.h < e.w * e.h && centreDans(x, e)).map((x) => x.id),
  ];
}

export function retirer(t: Tableau, ids: Set<string>): void {
  t.cartes = t.cartes.filter((c) => !ids.has(c.id));
  t.espaces = t.espaces.filter((e) => !ids.has(e.id));
  t.textes = t.textes.filter((z) => !ids.has(z.id));
  t.liens = t.liens.filter((l) => !ids.has(l.id) && !ids.has(l.de) && !ids.has(l.vers));
}

/** Ce qu'un lien peut relier : cartes et zones de texte. */
export const noeuds = (t: Tableau): (Rect & { id: string })[] => [...t.cartes, ...t.textes];

/** Relie deux cartes ou zones de texte ; un seul lien par paire. Renvoie le lien (nouveau ou déjà là). */
export function lier(t: Tableau, de: string, vers: string): Lien | null {
  if (de === vers || !noeuds(t).some((c) => c.id === de) || !noeuds(t).some((c) => c.id === vers)) return null;
  const deja = t.liens.find((l) => (l.de === de && l.vers === vers) || (l.de === vers && l.vers === de));
  if (deja) return deja;
  const lien = { id: identifiant(), de, vers, fleche: true };
  t.liens.push(lien);
  return lien;
}

/** Première place libre près d'un point, pour qu'une carte ajoutée n'en recouvre pas une autre. */
export function placeLibre(cartes: Rect[], x: number, y: number, w: number, h: number): { x: number; y: number } {
  const libre = (px: number, py: number) => !cartes.some((c) => px < c.x + c.w + 24 && px + w + 24 > c.x && py < c.y + c.h + 24 && py + h + 24 > c.y);
  for (let rang = 0; rang < 12; rang++) {
    for (let j = -rang; j <= rang; j++) {
      for (let i = -rang; i <= rang; i++) {
        if (Math.max(Math.abs(i), Math.abs(j)) !== rang) continue;
        const px = x + i * (w + 32), py = y + j * (h + 32);
        if (libre(px, py)) return { x: px, y: py };
      }
    }
  }
  return { x, y };
}

// --- Tracé des liens ---------------------------------------------------------
// Pour éviter les superpositions (demande de Martin) : (1) chaque lien choisit les côtés des deux cartes
// qui donnent le chemin court qui traverse le moins d'autres cartes ; (2) les liens qui partent d'un même
// côté sont répartis le long de ce côté, rangés dans l'ordre de leur destination (ils ne se croisent pas au départ).

type Cote = "h" | "b" | "g" | "d";
type Pt = { x: number; y: number };
const COTES: Cote[] = ["h", "b", "g", "d"];
const NORMALE: Record<Cote, Pt> = { h: { x: 0, y: -1 }, b: { x: 0, y: 1 }, g: { x: -1, y: 0 }, d: { x: 1, y: 0 } };
const ancre = (r: Rect, c: Cote, f = 0.5): Pt =>
  c === "h" ? { x: r.x + r.w * f, y: r.y } : c === "b" ? { x: r.x + r.w * f, y: r.y + r.h } : c === "g" ? { x: r.x, y: r.y + r.h * f } : { x: r.x + r.w, y: r.y + r.h * f };

function courbe(a: Pt, ca: Cote, b: Pt, cb: Cote): [Pt, Pt, Pt, Pt] {
  const d = Math.min(180, Math.max(36, Math.hypot(b.x - a.x, b.y - a.y) * 0.4));
  return [a, { x: a.x + NORMALE[ca].x * d, y: a.y + NORMALE[ca].y * d }, { x: b.x + NORMALE[cb].x * d, y: b.y + NORMALE[cb].y * d }, b];
}
const point = ([p, q, r, s]: [Pt, Pt, Pt, Pt], t: number): Pt => {
  const u = 1 - t;
  return { x: u * u * u * p.x + 3 * u * u * t * q.x + 3 * u * t * t * r.x + t * t * t * s.x, y: u * u * u * p.y + 3 * u * u * t * q.y + 3 * u * t * t * r.y + t * t * t * s.y };
};

export type Trace = { id: string; d: string; milieu: Pt; depart: Pt; arrivee: Pt; sens: Pt };

export function tracer(cartes: (Rect & { id: string })[], liens: Lien[]): Trace[] {
  const parId = new Map(cartes.map((c) => [c.id, c]));
  const choix = liens.flatMap((l) => {
    const a = parId.get(l.de), b = parId.get(l.vers);
    if (!a || !b) return [];
    let meilleur: { ca: Cote; cb: Cote; cout: number } | null = null;
    for (const ca of COTES) {
      for (const cb of COTES) {
        const k = courbe(ancre(a, ca), ca, ancre(b, cb), cb);
        let cout = 0, avant = k[0];
        for (let i = 1; i <= 16; i++) {
          const p = point(k, i / 16);
          cout += Math.hypot(p.x - avant.x, p.y - avant.y);
          avant = p;
          if (i < 16 && cartes.some((c) => p.x > c.x - 6 && p.x < c.x + c.w + 6 && p.y > c.y - 6 && p.y < c.y + c.h + 6)) cout += 600;
        }
        if (!meilleur || cout < meilleur.cout) meilleur = { ca, cb, cout };
      }
    }
    return [{ l, a, b, ca: meilleur!.ca, cb: meilleur!.cb, fa: 0.5, fb: 0.5 }];
  });
  const ports = new Map<string, { ordre: number; poser: (f: number) => void }[]>();
  const inscrire = (carte: Rect & { id: string }, cote: Cote, autre: Rect, poser: (f: number) => void) => {
    const cle = carte.id + cote;
    const ordre = cote === "h" || cote === "b" ? autre.x + autre.w / 2 : autre.y + autre.h / 2;
    if (!ports.has(cle)) ports.set(cle, []);
    ports.get(cle)!.push({ ordre, poser });
  };
  for (const c of choix) {
    inscrire(c.a, c.ca, c.b, (f) => (c.fa = f));
    inscrire(c.b, c.cb, c.a, (f) => (c.fb = f));
  }
  for (const liste of ports.values()) {
    liste.sort((x, y) => x.ordre - y.ordre).forEach((p, i) => p.poser((i + 1) / (liste.length + 1)));
  }
  const n = (v: number) => Math.round(v * 10) / 10;
  return choix.map(({ l, a, b, ca, cb, fa, fb }) => {
    const k = courbe(ancre(a, ca, fa), ca, ancre(b, cb, fb), cb);
    return { id: l.id, d: `M${n(k[0].x)} ${n(k[0].y)}C${n(k[1].x)} ${n(k[1].y)} ${n(k[2].x)} ${n(k[2].y)} ${n(k[3].x)} ${n(k[3].y)}`, milieu: point(k, 0.5), depart: k[0], arrivee: k[3], sens: NORMALE[cb] };
  });
}

// --- Réunir deux versions du même tableau -------------------------------------
// « socle » = la dernière version connue des deux côtés. Ce qui a changé ici est gardé, ce qui a changé ailleurs
// aussi ; un retrait l'emporte sur un déplacement. Une page n'y figure jamais deux fois.

export function fusion(socle: Tableau, ici: Tableau, ailleurs: Tableau): Tableau {
  const reunir = <T extends { id: string }>(s: T[], a: T[], b: T[]): T[] => {
    const avant = new Map(s.map((x) => [x.id, JSON.stringify(x)]));
    const la = new Map(b.map((x) => [x.id, x]));
    const moi = new Set(a.map((x) => x.id));
    const out: T[] = [];
    for (const x of a) {
      const y = la.get(x.id);
      if (y) out.push(avant.get(x.id) === JSON.stringify(x) ? y : x);
      else if (!avant.has(x.id)) out.push(x); // ajouté ici
    }
    for (const y of b) if (!moi.has(y.id) && !avant.has(y.id)) out.push(y); // ajouté ailleurs
    return out;
  };
  const cartes: Carte[] = [];
  const remplacee = new Map<string, string>();
  for (const c of reunir(socle.cartes, ici.cartes, ailleurs.cartes)) {
    const deja = cartes.find((x) => x.ref === c.ref);
    if (deja) remplacee.set(c.id, deja.id);
    else cartes.push(c);
  }
  const t: Tableau = { version: 1, cartes, espaces: reunir(socle.espaces, ici.espaces, ailleurs.espaces), liens: [], textes: reunir(socle.textes, ici.textes, ailleurs.textes), vue: ici.cartes.length || ici.espaces.length || ici.textes.length ? ici.vue : ailleurs.vue };
  for (const l of reunir(socle.liens, ici.liens, ailleurs.liens)) {
    const lien = lier(t, remplacee.get(l.de) ?? l.de, remplacee.get(l.vers) ?? l.vers);
    if (lien) lien.fleche = l.fleche;
  }
  return t;
}
