// Mise en page du PDF d'une carte historique (logique pure, sans écran ni réseau) : titre daté, carte dessinée en
// traits et aplats (nette à tous les zooms), noms, légende, sources ; page « index » pour les petits territoires.
import type { PdfVectoriel } from "./pdfVectoriel";

export type Anneau = [number, number][]; // [latitude, longitude]
export type VueAExporter = {
  annee: number;
  bornes: [[number, number], [number, number]]; // [[sud, ouest], [nord, est]]
  zone: string | null; // « Europe »… quand la vue est une des zones proposées
  selection: string | null;
};
export type TerritoireAExporter = {
  nom: string;
  latlngs: Anneau[][];
  centre: [number, number];
  boite: [[number, number], [number, number]];
  remplissage: string;
  contour: string;
  famille: string | null;
  selectionne: boolean;
};

const ENCRE = "#1b2346", ENCRE2 = "#555d7c", EAU = "#cfe0ec", TERRE = "#e9e6dd", PAPIER = "#ffffff";
const BORD = 30, PIED = 34;
const A4 = { long: 842, court: 595 };

const annee = (a: number) => (a < 0 ? `${-a} av. J.-C.` : String(a));
/** Vue presque mondiale : on cadre alors le monde habité, sans les bandes vides de l'écran. */
const mondiale = (v: VueAExporter) => v.bornes[1][1] - v.bornes[0][1] >= 300;

export function titreCarte(v: VueAExporter): string {
  const lieu = mondiale(v) ? " du monde" : v.zone ? " — " + v.zone : "";
  return `Carte politique${lieu} — Situation en ${annee(v.annee)}`;
}

export function nomFichier(v: VueAExporter): string {
  const lieu = mondiale(v) ? "monde" : v.zone ?? "";
  const net = lieu.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").toLowerCase();
  return `carte-politique-${net ? net + "-" : ""}${v.annee < 0 ? -v.annee + "-av-jc" : v.annee}.pdf`;
}

export function cadre(v: VueAExporter): [[number, number], [number, number]] {
  let [[s, o], [n, e]] = v.bornes;
  if (mondiale(v)) [s, o, n, e] = [Math.max(s, -58), -180, Math.min(n, 80), 180];
  return [[Math.max(s, -84), Math.max(o, -190)], [Math.min(n, 84), Math.min(e, 190)]];
}

// Même projection que la carte affichée (Mercator), en « degrés » sur les deux axes.
const merc = (lat: number) => (Math.log(Math.tan(Math.PI / 4 + (Math.max(-85, Math.min(85, lat)) * Math.PI) / 360)) * 180) / Math.PI;

type Rect = { x0: number; y0: number; x1: number; y1: number };
const chevauche = (a: Rect, liste: Rect[]) => liste.some((b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0);

export function composerCarte(pdf: PdfVectoriel, v: VueAExporter, territoires: TerritoireAExporter[], terres: Anneau[][], lacs: Anneau[][]) {
  const [[sud, ouest], [nord, est]] = cadre(v);
  const lx = est - ouest, ly = merc(nord) - merc(sud);
  const paysage = lx >= ly;
  const L = paysage ? A4.long : A4.court, H = paysage ? A4.court : A4.long;
  const large = L - 2 * BORD;

  // Familles de couleur présentes au moins deux fois : c'est là qu'une même teinte a un sens à expliquer.
  const dansLeCadre = (t: TerritoireAExporter) => t.latlngs.some((p) => {
    const lats = p[0].map((q) => q[0]), lons = p[0].map((q) => q[1]);
    return Math.max(...lats) > sud && Math.min(...lats) < nord && Math.max(...lons) > ouest && Math.min(...lons) < est;
  });
  const visibles = territoires.filter(dansLeCadre);
  const familles = new Map<string, { couleur: string; n: number }>();
  for (const t of visibles) if (t.famille) familles.set(t.famille, { couleur: familles.get(t.famille)?.couleur ?? t.remplissage, n: (familles.get(t.famille)?.n ?? 0) + 1 });
  const entrees = [...familles].filter(([, f]) => f.n > 1).map(([nom, f]) => ({ nom, couleur: f.couleur }));

  // Légende : des pastilles en lignes, dont la hauteur est réservée avant de dimensionner la carte.
  const pastilles = [
    ...entrees,
    { nom: "Aucun État cartographié", couleur: TERRE },
    ...(visibles.some((t) => t.selectionne) ? [{ nom: "Contour épais : territoires sélectionnés", couleur: PAPIER }] : []),
  ];
  const positions: { x: number; rang: number; nom: string; couleur: string }[] = [];
  let x = 0, rang = 0;
  for (const p of pastilles) {
    const w = 13 + pdf.largeur(p.nom, 7.5) + 14;
    if (x && x + w > large) [x, rang] = [0, rang + 1];
    positions.push({ x, rang, ...p });
    x += w;
  }
  const source =
    "Données : Cliopatria v0.2.1, Seshat Global History Databank (Bennett et al., 2025), CC BY 4.0 ; côtes GSHHG ; terres et lacs actuels Natural Earth ; noms Wikidata. " +
    "Les frontières du passé sont débattues : cette carte montre une version possible." +
    (entrees.length ? " Une même teinte réunit un État et ses successeurs (convention)." : "");
  const lignesSource = pdf.couper(source, large, 6.5);
  const hautTitre = 46;
  const hautBas = 10 + (rang + 1) * 12 + lignesSource.length * 8.5;

  pdf.page(L, H);
  const titre = titreCarte(v);
  const tt = Math.min(20, (20 * large) / pdf.largeur(titre, 20, 1));
  pdf.texte(titre, (L - pdf.largeur(titre, tt, 1)) / 2, BORD + 18, tt, ENCRE, 1);

  const dispo = H - BORD - hautTitre - hautBas - PIED;
  const k = Math.min(large / lx, dispo / ly);
  const lm = lx * k, hm = ly * k, x0 = (L - lm) / 2, y0 = BORD + hautTitre;
  const point = ([lat, lon]: [number, number]): [number, number] => [x0 + (lon - ouest) * k, y0 + (merc(nord) - merc(lat)) * k];
  // Points plus proches que 0,2 pt : invisibles à l'impression, on les saute pour un fichier léger.
  const tracer = (a: Anneau) => {
    const pts: [number, number][] = [];
    for (const q of a) {
      const p = point(q), d = pts[pts.length - 1];
      if (!d || Math.abs(p[0] - d[0]) + Math.abs(p[1] - d[1]) > 0.2) pts.push(p);
    }
    return pts;
  };
  const dessiner = (p: Anneau[], s: Parameters<PdfVectoriel["forme"]>[1]) => {
    const anneaux = p.map(tracer).filter((a) => a.length > 2);
    if (anneaux.length) pdf.forme(anneaux, s);
  };

  const numerotes: { n: number; nom: string; couleur: string }[] = [];
  const sansPlace: string[] = [];
  pdf.decoupe(x0, y0, lm, hm, () => {
    pdf.rect(x0, y0, lm, hm, { fond: EAU });
    for (const p of terres) dessiner(p, { fond: TERRE, trait: TERRE, epaisseur: 0.4 });
    // Grands dessous, petits dessus (ordre reçu) ; couleurs mêlées au fond comme à l'écran.
    for (const t of visibles) for (const p of t.latlngs) dessiner(p, { fond: meler(t.remplissage, TERRE, 0.68), trait: meler(t.contour, TERRE, 1), epaisseur: 0.45 });
    for (const p of lacs) dessiner(p, { fond: EAU });
    for (const t of visibles) if (t.selectionne) for (const p of t.latlngs) dessiner(p, { trait: ENCRE, epaisseur: 1.4 });

    const posees: Rect[] = [];
    for (const t of visibles) {
      const [a, b] = [point([t.boite[1][0], t.boite[0][1]]), point([t.boite[0][0], t.boite[1][1]])];
      // Territoire coupé par le bord : le nom se place dans sa partie visible.
      const [g, d, h, bas] = [Math.max(a[0], x0), Math.min(b[0], x0 + lm), Math.max(a[1], y0), Math.min(b[1], y0 + hm)];
      if (d <= g || bas <= h) continue;
      let [cx, cy] = point(t.centre);
      if (cx < x0 || cx > x0 + lm || cy < y0 || cy > y0 + hm) [cx, cy] = [(g + d) / 2, (h + bas) / 2];
      const essayer = (lignes: string[], taille: number, gras: 0 | 1) => {
        const w = Math.max(...lignes.map((l) => pdf.largeur(l, taille, gras))), hl = taille * 1.1;
        const px = Math.max(x0 + 1, Math.min(x0 + lm - w - 1, cx - w / 2));
        const r = { x0: px - 1, x1: px + w + 1, y0: cy - (hl * lignes.length) / 2, y1: cy + (hl * lignes.length) / 2 };
        if (chevauche(r, posees)) return false;
        posees.push(r);
        lignes.forEach((l, i) => pdf.texte(l, px + (w - pdf.largeur(l, taille, gras)) / 2, r.y0 + hl * i + taille * 0.9, taille, ENCRE, gras, PAPIER));
        return true;
      };
      // Le nom sur une ligne, sinon sur deux ; en dernier recours un numéro renvoyant à la page « Petits territoires ».
      const taille = d - g > 90 && bas - h > 40 ? 8.5 : 6.5;
      const tient = (lignes: string[]) => lignes.every((l) => pdf.largeur(l, taille, 1) <= (d - g) * 1.15) && bas - h >= taille * lignes.length * 1.2;
      const enDeux = pdf.couper(t.nom, Math.max((d - g) * 1.1, pdf.largeur(t.nom, taille, 1) * 0.55), taille, 1);
      if (tient([t.nom]) && essayer([t.nom], taille, 1)) continue;
      const motsEntiers = enDeux.join(" ").replace(/\u00a0/g, " ") === t.nom.replace(/\u00a0/g, " ").trim(); // jamais un mot coupé en deux
      if (enDeux.length === 2 && motsEntiers && tient(enDeux) && essayer(enDeux, taille, 1)) continue;
      const n = numerotes.length + 1;
      if (essayer([String(n)], 5.5, 0)) numerotes.push({ n, nom: t.nom, couleur: t.remplissage });
      else sansPlace.push(t.nom);
    }
  });
  pdf.rect(x0, y0, lm, hm, { trait: ENCRE2, epaisseur: 0.8 });

  let y = y0 + hm + 12;
  for (const p of positions) {
    const py = y + p.rang * 12;
    pdf.rect(BORD + p.x, py - 7, 9, 9, { fond: p.couleur === TERRE ? TERRE : meler(p.couleur, TERRE, 0.68), trait: ENCRE2, epaisseur: p.couleur === PAPIER ? 1.4 : 0.4 });
    pdf.texte(p.nom, BORD + p.x + 13, py + 0.5, 7.5, ENCRE);
  }
  y += (rang + 1) * 12;
  for (const l of lignesSource) pdf.texte(l, BORD, (y += 8.5) - 2, 6.5, ENCRE2);

  if (numerotes.length || sansPlace.length) index(pdf, titre, numerotes, sansPlace);
}

/** Pages « index » : le nom des territoires trop petits pour être écrits sur la carte. */
function index(pdf: PdfVectoriel, titre: string, numerotes: { n: number; nom: string; couleur: string }[], sansPlace: string[]) {
  const L = A4.court, H = A4.long, colonnes = 3, col = (L - 2 * BORD) / colonnes, bas = H - PIED - 8;
  let y = 0, c = 0, haut = 0;
  const nouvelle = () => {
    pdf.page(L, H);
    pdf.texte("Petits territoires", BORD, BORD + 14, 14, ENCRE, 1);
    pdf.texte(titre, BORD, BORD + 28, 8, ENCRE2);
    haut = y = BORD + 50;
    c = 0;
  };
  const avancer = (h: number) => {
    if (y + h <= bas) return;
    if (++c === colonnes) nouvelle();
    y = haut;
  };
  nouvelle();
  for (const t of numerotes) {
    const lignes = pdf.couper(t.nom, col - 44, 8);
    avancer(lignes.length * 10 + 2);
    const x = BORD + c * col;
    pdf.texte(String(t.n), x, y, 8, ENCRE, 1);
    pdf.rect(x + 19, y - 7, 8, 8, { fond: meler(t.couleur, TERRE, 0.68), trait: ENCRE2, epaisseur: 0.4 });
    for (const l of lignes) {
      pdf.texte(l, x + 32, y, 8, ENCRE);
      y += 10;
    }
    y += 2;
  }
  if (!sansPlace.length) return;
  const reste = pdf.couper("Trop petits ou trop serrés pour être repérés sur la carte : " + sansPlace.join(", ") + ".", col - 8, 8);
  y += 6;
  for (const l of reste) {
    avancer(10);
    pdf.texte(l, BORD + c * col, y, 8, ENCRE2);
    y += 10;
  }
}

/** Couleur CSS (#hex ou hsl) posée avec `part` d'opacité sur un fond : le résultat en #hex. */
export function meler(couleur: string, fond: string, part: number): string {
  const a = rgb(couleur), b = rgb(fond);
  return "#" + a.map((v, i) => Math.round(v * part + b[i] * (1 - part)).toString(16).padStart(2, "0")).join("");
}

export function rgb(c: string): [number, number, number] {
  const h = /^hsl\(\s*([\d.]+)[ ,]+([\d.]+)%[ ,]+([\d.]+)%/.exec(c);
  if (h) {
    const [t, s, l] = [Number(h[1]), Number(h[2]) / 100, Number(h[3]) / 100];
    const f = (n: number) => {
      const k = (n + t / 30) % 12;
      return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
    };
    return [f(0), f(8), f(4)];
  }
  const x = c.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16) || 0) as [number, number, number];
}
