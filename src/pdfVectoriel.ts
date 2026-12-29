// Petit écrivain de PDF « vectoriel » : traits, aplats, images JPEG et vrai texte dans une police TrueType
// incorporée (accents compris, texte sélectionnable et net à tous les zooms). Sans dépendance, sans DOM.
// Comme l'écrivain commun (pdfImages.ts), il ajoute sur chaque page la mention de provenance (pdfProvenance.ts).
// Repère : origine en HAUT à gauche, unités en points (1/72 pouce).

import { commandesMention, couleurMention, MENTION_PAR_DEFAUT } from "./pdfProvenance.js";

export type Police = {
  octets: Uint8Array;
  parEm: number;
  montee: number;
  descente: number;
  boite: number[];
  glyphe: (code: number) => number;
  avance: (gid: number) => number;
};

export function lirePolice(octets: Uint8Array): Police {
  const v = new DataView(octets.buffer, octets.byteOffset, octets.byteLength);
  const tables = new Map<string, number>();
  for (let i = 0; i < v.getUint16(4); i++) {
    const p = 12 + i * 16;
    tables.set(String.fromCharCode(...octets.subarray(p, p + 4)), v.getUint32(p + 8));
  }
  const t = (nom: string) => {
    const p = tables.get(nom);
    if (p === undefined) throw new Error("Police illisible (table " + nom + ")");
    return p;
  };
  const head = t("head"), hhea = t("hhea"), hmtx = t("hmtx"), cmap = t("cmap");
  const parEm = v.getUint16(head + 18);
  const nbAvances = v.getUint16(hhea + 34);
  const carte = new Map<number, number>();
  for (let i = 0; i < v.getUint16(cmap + 2); i++) {
    const s = cmap + v.getUint32(cmap + 4 + i * 8 + 4);
    const format = v.getUint16(s);
    if (format === 4) {
      const n = v.getUint16(s + 6) / 2;
      for (let k = 0; k < n; k++) {
        const fin = v.getUint16(s + 14 + k * 2), debut = v.getUint16(s + 16 + n * 2 + k * 2);
        const delta = v.getUint16(s + 16 + n * 4 + k * 2), pos = s + 16 + n * 6 + k * 2;
        const decal = v.getUint16(pos);
        for (let c = debut; c <= fin && c !== 0xffff; c++) {
          let g = decal ? v.getUint16(pos + decal + (c - debut) * 2) : c;
          if (!decal || g) g = (g + delta) & 0xffff;
          if (g) carte.set(c, g);
        }
      }
    } else if (format === 12) {
      for (let k = 0; k < v.getUint32(s + 12); k++) {
        const p = s + 16 + k * 12;
        const debut = v.getUint32(p), fin = v.getUint32(p + 4), g = v.getUint32(p + 8);
        for (let c = debut; c <= fin; c++) carte.set(c, g + c - debut);
      }
    }
  }
  return {
    octets,
    parEm,
    montee: v.getInt16(hhea + 4),
    descente: v.getInt16(hhea + 6),
    boite: [36, 38, 40, 42].map((d) => v.getInt16(head + d)),
    glyphe: (code) => carte.get(code) ?? 0,
    avance: (gid) => v.getUint16(hmtx + Math.min(gid, nbAvances - 1) * 4),
  };
}

export type ImagePdf = { jpeg: Uint8Array; largeur: number; hauteur: number };
type Style = { fond?: string; trait?: string; epaisseur?: number; rayon?: number; tirets?: number[] };

const n2 = (v: number) => String(Math.round(v * 100) / 100);
const couleur = (hex: string) => {
  const h = hex.replace("#", "");
  const l = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  return [0, 2, 4].map((i) => n2((parseInt(l.slice(i, i + 2), 16) || 0) / 255)).join(" ");
};

export class PdfVectoriel {
  private pages: { l: number; h: number; ops: string[] }[] = [];
  private ops: string[] = [];
  private h = 0;
  private utilises = [new Map<number, number>(), new Map<number, number>()];
  private polices: [Police, Police];
  private images: ImagePdf[];

  constructor(polices: [Police, Police], images: ImagePdf[] = []) {
    this.polices = polices;
    this.images = images;
  }

  page(l: number, h: number) {
    this.ops = [];
    this.h = h;
    this.pages.push({ l, h, ops: this.ops });
  }

  private code(c: string, gras: 0 | 1): number {
    const p = this.polices[gras];
    // Caractère absent de la police : lettre sans accent, sinon « ? ».
    return p.glyphe(c.codePointAt(0)!) || p.glyphe(c.normalize("NFD").codePointAt(0)!) || p.glyphe(63);
  }

  largeur(s: string, taille: number, gras: 0 | 1 = 0): number {
    const p = this.polices[gras];
    let w = 0;
    for (const c of s) w += p.avance(this.code(c === "\u202f" || c === "\u00a0" ? " " : c, gras));
    return (w / p.parEm) * taille;
  }

  /** Coupe en lignes d'au plus `max` de large, sans jamais perdre de caractère. */
  couper(s: string, max: number, taille: number, gras: 0 | 1 = 0): string[] {
    const lignes: string[] = [];
    let ligne = "";
    // Ponctuation française : « » : ; ! ? restent collés à leur mot.
    const colle = s.trim().replace(/ +(?=[»:;!?])/g, "\u00a0").replace(/« +/g, "«\u00a0");
    for (let mot of colle.split(/[ \n\t]+/)) {
      const essai = ligne ? ligne + " " + mot : mot;
      if (this.largeur(essai, taille, gras) <= max) {
        ligne = essai;
        continue;
      }
      if (ligne) lignes.push(ligne);
      while (mot.length > 1 && this.largeur(mot, taille, gras) > max) {
        let k = mot.length - 1;
        while (k > 1 && this.largeur(mot.slice(0, k), taille, gras) > max) k--;
        lignes.push(mot.slice(0, k));
        mot = mot.slice(k);
      }
      ligne = mot;
    }
    if (ligne) lignes.push(ligne);
    return lignes;
  }

  /** `halo` : liseré de cette couleur autour des lettres (noms posés sur une carte). */
  texte(s: string, x: number, y: number, taille: number, teinte: string, gras: 0 | 1 = 0, halo?: string) {
    let hex = "";
    for (const c of s) {
      const car = c === "\u202f" || c === "\u00a0" ? " " : c;
      const g = this.code(car, gras);
      this.utilises[gras].set(g, car.codePointAt(0)!);
      hex += g.toString(16).padStart(4, "0");
    }
    const ecrit = `${n2(x)} ${n2(this.h - y)} Td <${hex}> Tj ET`;
    if (halo) this.ops.push(`q ${couleur(halo)} RG ${n2(taille * 0.28)} w 1 j BT /F${gras} ${n2(taille)} Tf 1 Tr ${ecrit} Q`);
    this.ops.push(`BT /F${gras} ${n2(taille)} Tf ${couleur(teinte)} rg ${ecrit}`);
  }

  /** Forme fermée à plusieurs contours ; un contour à l'intérieur d'un autre fait un trou (règle pair-impair). */
  forme(anneaux: [number, number][][], s: Style) {
    const chemin = anneaux.map((a) => a.map(([x, y], i) => `${n2(x)} ${n2(this.h - y)} ${i ? "l" : "m"}`).join(" ") + " h").join(" ");
    const o = ["q"];
    if (s.fond) o.push(couleur(s.fond) + " rg");
    if (s.trait) o.push(couleur(s.trait) + " RG", n2(s.epaisseur ?? 1) + " w", "1 J 1 j");
    o.push(chemin, s.fond && s.trait ? "B*" : s.fond ? "f*" : "S", "Q");
    this.ops.push(o.join(" "));
  }

  private peindre(chemin: string, s: Style) {
    const o = ["q"];
    if (s.fond) o.push(couleur(s.fond) + " rg");
    if (s.trait) o.push(couleur(s.trait) + " RG", n2(s.epaisseur ?? 1) + " w", "1 J 1 j");
    if (s.tirets) o.push(`[${s.tirets.join(" ")}] 0 d`);
    o.push(chemin, s.fond && s.trait ? "B" : s.fond ? "f" : "S", "Q");
    this.ops.push(o.join(" "));
  }

  private contour(x: number, y: number, l: number, h: number, r = 0): string {
    const b = this.h - y - h, d = x + l, t = this.h - y;
    r = Math.max(0, Math.min(r, l / 2, h / 2));
    if (!r) return `${n2(x)} ${n2(b)} ${n2(l)} ${n2(h)} re`;
    const k = r * 0.4477;
    const p = (...v: number[]) => v.map(n2).join(" ");
    return [
      `${p(x + r, b)} m ${p(d - r, b)} l ${p(d - k, b, d, b + k, d, b + r)} c`,
      `${p(d, t - r)} l ${p(d, t - k, d - k, t, d - r, t)} c`,
      `${p(x + r, t)} l ${p(x + k, t, x, t - k, x, t - r)} c`,
      `${p(x, b + r)} l ${p(x, b + k, x + k, b, x + r, b)} c h`,
    ].join(" ");
  }

  rect(x: number, y: number, l: number, h: number, s: Style) {
    this.peindre(this.contour(x, y, l, h, s.rayon), s);
  }

  ligne(points: [number, number][], s: Style) {
    this.peindre(points.map(([x, y], i) => `${n2(x)} ${n2(this.h - y)} ${i ? "l" : "m"}`).join(" "), { ...s, fond: undefined });
  }

  /** Exécute `dessin` sans que rien ne dépasse du rectangle. */
  decoupe(x: number, y: number, l: number, h: number, dessin: () => void, rayon = 0) {
    this.ops.push("q " + this.contour(x, y, l, h, rayon) + " W n");
    dessin();
    this.ops.push("Q");
  }

  image(i: number, x: number, y: number, l: number, h: number) {
    this.ops.push(`q ${n2(l)} 0 0 ${n2(h)} ${n2(x)} ${n2(this.h - y - h)} cm /I${i} Do Q`);
  }

  get nombreDePages() {
    return this.pages.length;
  }

  sortie(): Uint8Array {
    const enc = new TextEncoder();
    const objets: { corps: string; flux?: Uint8Array }[] = [];
    const reserver = () => objets.push({ corps: "" });
    const ajouter = (corps: string, flux?: Uint8Array) => objets.push({ corps, flux });
    const catalogue = reserver(), arbre = reserver();
    const helvetica = ajouter("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
    const mention = { ...MENTION_PAR_DEFAUT, couleur: couleurMention("#1b2346", "#fffaf1") };
    const flux = (dico: string, o: Uint8Array) => ajouter(`<< ${dico} /Length ${o.length} >>`, o);

    const polices = this.polices.map((p, i) => {
      const glyphes = [...this.utilises[i]].sort((a, b) => a[0] - b[0]);
      const u = (v: number) => Math.round((v * 1000) / p.parEm);
      const nom = i ? "Atlas-Bold" : "Atlas-Regular";
      const fichier = flux(`/Length1 ${p.octets.length}`, p.octets);
      const desc = ajouter(`<< /Type /FontDescriptor /FontName /${nom} /Flags 32 /FontBBox [${p.boite.map(u).join(" ")}] /ItalicAngle 0 /Ascent ${u(p.montee)} /Descent ${u(p.descente)} /CapHeight ${u(p.montee)} /StemV 80 /FontFile2 ${fichier} 0 R >>`);
      const cid = ajouter(`<< /Type /Font /Subtype /CIDFontType2 /BaseFont /${nom} /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ${desc} 0 R /CIDToGIDMap /Identity /W [${glyphes.map(([g]) => `${g} [${u(p.avance(g))}]`).join(" ")}] >>`);
      const paires = glyphes.map(([g, c]) => {
        const utf16 = String.fromCodePoint(c).split("").map((x) => x.charCodeAt(0).toString(16).padStart(4, "0")).join("");
        return `<${g.toString(16).padStart(4, "0")}> <${utf16}>`;
      });
      let blocs = "";
      for (let k = 0; k < paires.length; k += 100) {
        const b = paires.slice(k, k + 100);
        blocs += `${b.length} beginbfchar\n${b.join("\n")}\nendbfchar\n`;
      }
      const uni = flux("", enc.encode(`/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CMapName /Atlas def /CMapType 2 def 1 begincodespacerange <0000> <FFFF> endcodespacerange\n${blocs}endcmap CMapName currentdict /CMap defineresource pop end end`));
      return ajouter(`<< /Type /Font /Subtype /Type0 /BaseFont /${nom} /Encoding /Identity-H /DescendantFonts [${cid} 0 R] /ToUnicode ${uni} 0 R >>`);
    });
    const images = this.images.map((im) => flux(`/Type /XObject /Subtype /Image /Width ${im.largeur} /Height ${im.hauteur} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode`, im.jpeg));
    const ressources = `<< /Font << /F0 ${polices[0]} 0 R /F1 ${polices[1]} 0 R /FMention ${helvetica} 0 R >> /XObject << ${images.map((n, i) => `/I${i} ${n} 0 R`).join(" ")} >> >>`;
    const pages = this.pages.map((pg) => {
      const contenu = flux("", enc.encode([...pg.ops, commandesMention({ largeur: pg.l }, mention)].join("\n")));
      return ajouter(`<< /Type /Page /Parent ${arbre} 0 R /MediaBox [0 0 ${n2(pg.l)} ${n2(pg.h)}] /Resources ${ressources} /Contents ${contenu} 0 R >>`);
    });
    objets[catalogue - 1].corps = `<< /Type /Catalog /Pages ${arbre} 0 R >>`;
    objets[arbre - 1].corps = `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((p) => p + " 0 R").join(" ")}] >>`;

    const morceaux: Uint8Array[] = [];
    const positions: number[] = [];
    let taille = 0;
    const ecrire = (x: string | Uint8Array) => {
      const o = typeof x === "string" ? enc.encode(x) : x;
      morceaux.push(o);
      taille += o.length;
    };
    ecrire("%PDF-1.5\n");
    ecrire(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));
    objets.forEach((o, i) => {
      positions[i] = taille;
      ecrire(`${i + 1} 0 obj\n${o.corps}\n`);
      if (o.flux) {
        ecrire("stream\n");
        ecrire(o.flux);
        ecrire("\nendstream\n");
      }
      ecrire("endobj\n");
    });
    const table = taille;
    ecrire(`xref\n0 ${objets.length + 1}\n0000000000 65535 f \n`);
    for (const p of positions) ecrire(`${String(p).padStart(10, "0")} 00000 n \n`);
    ecrire(`trailer\n<< /Size ${objets.length + 1} /Root ${catalogue} 0 R >>\nstartxref\n${table}\n%%EOF\n`);
    const tout = new Uint8Array(taille);
    let ici = 0;
    for (const m of morceaux) {
      tout.set(m, ici);
      ici += m.length;
    }
    return tout;
  }
}
