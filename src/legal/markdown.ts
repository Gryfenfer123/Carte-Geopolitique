// Mini lecteur de Markdown (sans DOM, sans HTML) pour afficher les textes légaux de docs/legal/.
// Il ne produit que des blocs de données ; l'affichage se fait avec textContent (jamais innerHTML).
export type Inline = { k: "t" | "b" | "i" | "a"; t: string; href?: string };
export type Bloc =
  | { t: "h"; n: number; i: Inline[] }
  | { t: "p"; i: Inline[] }
  | { t: "ul" | "ol"; items: Inline[][] }
  | { t: "table"; tete: Inline[][]; lignes: Inline[][][] };

export function inline(s: string): Inline[] {
  const out: Inline[] = [];
  const re = /\*\*([^*]+)\*\*|\*([^*]+)\*|\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g;
  let dernier = 0, m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    if (m.index > dernier) out.push({ k: "t", t: s.slice(dernier, m.index) });
    if (m[1] !== undefined) out.push({ k: "b", t: m[1] });
    else if (m[2] !== undefined) out.push({ k: "i", t: m[2] });
    else out.push({ k: "a", t: m[3], href: m[4] });
    dernier = m.index + m[0].length;
  }
  if (dernier < s.length) out.push({ k: "t", t: s.slice(dernier) });
  return out;
}

const cellules = (l: string) => l.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => inline(c.trim()));

export function lireMarkdown(texte: string): Bloc[] {
  const lignes = texte.replace(/\r/g, "").split("\n");
  const blocs: Bloc[] = [];
  let para: string[] = [];
  const fermer = () => { if (para.length) { blocs.push({ t: "p", i: inline(para.join(" ")) }); para = []; } };
  for (let k = 0; k < lignes.length; k++) {
    const l = lignes[k];
    if (!l.trim()) { fermer(); continue; }
    const h = /^(#{1,4})\s+(.*)$/.exec(l);
    if (h) { fermer(); blocs.push({ t: "h", n: h[1].length, i: inline(h[2]) }); continue; }
    if (/^\s*\|/.test(l) && /^\s*\|[\s:|-]+\|\s*$/.test(lignes[k + 1] ?? "")) {
      fermer();
      const tete = cellules(l); k += 2; const rows: Inline[][][] = [];
      while (k < lignes.length && /^\s*\|/.test(lignes[k])) { rows.push(cellules(lignes[k])); k++; }
      k--; blocs.push({ t: "table", tete, lignes: rows }); continue;
    }
    const li = /^\s*(?:[-*]|(\d+)\.)\s+(.*)$/.exec(l);
    if (li) {
      fermer();
      const type = li[1] ? "ol" : "ul"; const items: Inline[][] = [inline(li[2])];
      while (k + 1 < lignes.length) {
        const s = lignes[k + 1];
        const n = /^\s*(?:[-*]|(\d+)\.)\s+(.*)$/.exec(s);
        if (n && (n[1] ? "ol" : "ul") === type) { items.push(inline(n[2])); k++; }
        else if (/^\s{2,}\S/.test(s) && !n) { items[items.length - 1].push(...inline(" " + s.trim())); k++; }
        else break;
      }
      blocs.push({ t: type, items }); continue;
    }
    if (/^>\s?/.test(l)) { para.push(l.replace(/^>\s?/, "")); continue; }
    para.push(l.trim());
  }
  fermer();
  return blocs;
}

/** Vrai tant que le texte contient des blancs à remplir (« [À COMPLÉTER … » ou « [À CONFIRMER … »). */
export const estProvisoire = (texte: string) => /\[À (COMPLÉTER|CONFIRMER|vérifier)/.test(texte);
