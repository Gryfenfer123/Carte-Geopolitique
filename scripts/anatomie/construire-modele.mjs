// Construit le modèle 3D allégé de l'atlas d'anatomie à partir de BodyParts3D 4.0 (CC BY 4.0, voir docs/sources/anatomie.md).
// Usage : node scripts/anatomie/construire-modele.mjs <dossier des listes> <dossier isa .obj> <dossier part-of .obj> [--liste]
// --liste : contrôle seulement le rattachement des pièces au catalogue, sans rien écrire.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { MeshoptSimplifier } from "three/examples/jsm/libs/meshopt_simplifier.module.js";

const ici = dirname(fileURLToPath(import.meta.url));
const [listes, isa, partof, option] = process.argv.slice(2);
const SORTIE = join(ici, "../../public/data/anatomie/modele");
const SYSTEMES = ["peau", "muscle", "muscle-profond", "os", "articulation", "nerf", "coeur", "artere", "veine", "respiratoire", "digestif", "urinaire", "endocrinien", "lymphatique", "sens", "reproducteur"];

// 1. Catalogue --------------------------------------------------------------
const nu = (n) => n.toLowerCase().replace(/\b(left|right) /g, "").trim();
const structures = readFileSync(join(ici, "structures.txt"), "utf8")
  .split(/\r?\n/)
  .filter((l) => l.trim() && !l.startsWith("#"))
  .map((l) => {
    const c = l.split("|").map((x) => x.trim());
    if (c.length !== 9) throw new Error(`Ligne à ${c.length} colonnes : ${l}`);
    const [cle, nom, latin, syn, sys, reg, cotes, fiche, motifs] = c;
    for (const s of sys.split(",")) if (!SYSTEMES.includes(s)) throw new Error(`Système inconnu « ${s} » : ${cle}`);
    return {
      cle, nom, latin, syn: syn ? syn.split(",").map((x) => x.trim()) : [], sys: sys.split(","), reg: reg.split(","), double: cotes === "2", fiche: fiche || cle,
      motifs: motifs.split(";").map((m) => ({ exact: !m.includes("*"), re: new RegExp("^" + m.trim().split("*").map((x) => x.replace(/[.()+?]/g, "\\$&")).join(".*") + "$") })),
    };
  });
if (new Set(structures.map((s) => s.cle)).size !== structures.length) throw new Error("Clé en double dans le catalogue.");

// 2. Concepts du modèle -> pièces -------------------------------------------
const concepts = new Map();
for (const f of ["isa_element_parts.txt", "partof_element_parts.txt"])
  for (const l of readFileSync(join(listes, f), "utf8").split(/\r?\n/).slice(1)) {
    const [, nom, el] = l.split("\t");
    if (!el) continue;
    const k = nom.toLowerCase().trim();
    if (!concepts.has(k)) concepts.set(k, new Set());
    concepts.get(k).add(el.trim());
  }
// Une pièce va à la structure dont le concept est le plus précis (le moins de pièces) ; à égalité, un nom exact l'emporte sur un joker.
const choix = new Map();
for (const [nom, els] of concepts) {
  const n = nu(nom);
  for (const s of structures) {
    const m = s.motifs.find((x) => x.re.test(n));
    if (!m) continue;
    const rang = els.size + (m.exact ? 0 : 0.5);
    for (const e of els) if (!choix.has(e) || rang < choix.get(e).rang) choix.set(e, { rang, s });
  }
}
const toutes = new Map();
for (const [nom, els] of concepts) for (const e of els) if (!toutes.has(e) || els.size < toutes.get(e).n) toutes.set(e, { n: els.size, nom });
const oubliees = [...toutes].filter(([e]) => !choix.has(e)).map(([e, x]) => `${e} ${x.nom}`);
const vides = structures.filter((s) => ![...choix.values()].some((c) => c.s === s)).map((s) => s.cle);
console.log(`Structures : ${structures.length} ; pièces rattachées : ${choix.size}/${toutes.size}`);
if (vides.length) console.log("Structures sans pièce :", vides.join(", "));
if (oubliees.length) console.log("Pièces non rattachées :\n  " + oubliees.join("\n  "));
if (option === "--liste") process.exit(0);

// 3. Géométrie ---------------------------------------------------------------
await MeshoptSimplifier.ready;
const fichiers = new Map();
for (const d of [partof, isa]) if (d && existsSync(d)) for (const f of readdirSync(d)) if (f.endsWith(".obj")) fichiers.set(f.slice(0, -4), join(d, f));

function lireObj(chemin) {
  const pos = [];
  const idx = [];
  const vus = new Map();
  const table = [];
  for (const l of readFileSync(chemin, "utf8").split("\n")) {
    if (l.startsWith("v ")) {
      const [, x, y, z] = l.trim().split(/\s+/).map(Number);
      const k = `${x},${y},${z}`; // sommets identiques soudés : sinon chaque facette est isolée et rien ne s'allège
      if (!vus.has(k)) {
        vus.set(k, pos.length / 3);
        pos.push(x, z, -y); // modèle : z vers le haut, face vers -y ; écran : y vers le haut, face vers +z
      }
      table.push(vus.get(k));
    } else if (l.startsWith("f ")) {
      const s = l.trim().split(/\s+/).slice(1).map((v) => table[parseInt(v) - 1]);
      for (let i = 2; i < s.length; i++) if (s[0] !== s[i - 1] && s[i - 1] !== s[i] && s[0] !== s[i]) idx.push(s[0], s[i - 1], s[i]);
    }
  }
  return { pos: new Float32Array(pos), idx: new Uint32Array(idx) };
}

// Écart toléré en millimètres : les petites pièces (œil, cerveau, main) gardent leur détail, les grandes surfaces s'allègent.
function alleger({ pos, idx }) {
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < pos.length; i++) { min[i % 3] = Math.min(min[i % 3], pos[i]); max[i % 3] = Math.max(max[i % 3], pos[i]); }
  const taille = Math.max(...max.map((v, k) => v - min[k]));
  const ecart = Math.min(0.55, Math.max(0.06, taille * 0.003));
  const [res] = MeshoptSimplifier.simplify(idx, pos, 3, 0, ecart, ["ErrorAbsolute"]);
  const neuf = new Map();
  const p = [];
  const ix = Array.from(res, (v) => {
    if (!neuf.has(v)) { neuf.set(v, neuf.size); p.push(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]); }
    return neuf.get(v);
  });
  return { p, ix };
}

// 4. Regroupement par pièce sélectionnable (structure + côté), puis par fichier (premier système de la structure)
const pieces = new Map();
let avant = 0, apres = 0;
for (const [e, { s }] of choix) {
  if (!fichiers.has(e)) { console.log("Fichier 3D absent :", e, s.cle); continue; }
  const brut = lireObj(fichiers.get(e));
  const { p, ix } = alleger(brut);
  avant += brut.idx.length / 3; apres += ix.length / 3;
  if (!ix.length) continue;
  // Contrôle : une pièce placée loin de toutes ses régions déclarées trahit un mauvais rattachement.
  const HAUTEURS = { tete: [1400, 1660], cou: [1300, 1560], thorax: [1050, 1480], abdomen: [880, 1320], bassin: [700, 1100], dos: [880, 1560], bras: [600, 1480], jambe: [-90, 1060] };
  let y = 0;
  for (let i = 1; i < p.length; i += 3) y += p[i];
  y /= p.length / 3;
  if (s.cle !== "peau" && !s.reg.some((r) => y >= HAUTEURS[r][0] && y <= HAUTEURS[r][1])) console.log(`Hors région : ${s.cle} (${e}) à ${Math.round(y)} mm`);
  let somme = 0;
  for (let i = 0; i < p.length; i += 3) somme += p[i];
  const cote = s.double ? (somme < 0 ? "d" : "g") : ""; // modèle vu de face : la droite du corps est du côté des x négatifs
  const cle = cote ? `${s.cle}-${cote}` : s.cle;
  if (!pieces.has(cle)) pieces.set(cle, { s, cote, p: [], ix: [] });
  const q = pieces.get(cle);
  const base = q.p.length / 3;
  for (const v of p) q.p.push(v);
  for (const v of ix) q.ix.push(v + base);
}

rmSync(SORTIE, { recursive: true, force: true });
mkdirSync(SORTIE, { recursive: true });
// Format d'un fichier (compressé gzip) : pour chaque pièce, positions Int16 (dixièmes de millimètre… × 20) puis indices
// (Uint16 ou Uint32) en différences successives ; les tailles sont dans catalogue.json.
const ECHELLE = 20;
const catalogue = { echelle: ECHELLE, fichiers: {}, structures: [] };
const parFichier = new Map();
for (const [cle, q] of pieces) {
  const f = q.s.sys[0];
  if (!parFichier.has(f)) parFichier.set(f, []);
  parFichier.get(f).push([cle, q]);
}
let total = 0;
for (const [f, liste] of parFichier) {
  const morceaux = [];
  let oct = 0;
  catalogue.fichiers[f] = { pieces: [] };
  for (const [cle, q] of liste) {
    const n = q.p.length / 3;
    const min = [0, 1, 2].map((k) => { let m = Infinity; for (let i = k; i < q.p.length; i += 3) m = Math.min(m, q.p[i]); return Math.floor(m); });
    const pos = new Uint16Array(q.p.length);
    for (let i = 0; i < q.p.length; i++) {
      const v = Math.round((q.p[i] - min[i % 3]) * ECHELLE);
      if (v > 65535) throw new Error("Pièce trop grande : " + cle);
      pos[i] = v;
    }
    // Colonnes x, y, z séparées et en différences : gzip les serre beaucoup mieux.
    const col = new Uint16Array(pos.length);
    for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) col[k * n + i] = pos[i * 3 + k] - (i ? pos[(i - 1) * 3 + k] : 0);
    const ind = new Uint32Array(q.ix.length);
    for (let i = 0; i < ind.length; i++) { const d = q.ix[i] - (i ? q.ix[i - 1] : 0); ind[i] = (d << 1) ^ (d >> 31); }
    const court = ind.every((v) => v < 65536);
    const bi = court ? new Uint16Array(ind) : ind;
    for (const b of [col, bi]) {
      const buf = Buffer.from(b.buffer, b.byteOffset, b.byteLength);
      const reste = (4 - (buf.length % 4)) % 4;
      morceaux.push(buf, Buffer.alloc(reste));
      oct += buf.length + reste;
    }
    catalogue.fichiers[f].pieces.push([cle, n, q.ix.length, court ? 2 : 4, ...min]);
  }
  const gz = gzipSync(Buffer.concat(morceaux), { level: 9 });
  total += gz.length;
  catalogue.fichiers[f].octets = gz.length;
  writeFileSync(join(SORTIE, `${f}.bin`), gz);
  console.log(`${f.padEnd(16)} ${String(liste.length).padStart(4)} pièces ${(gz.length / 1e6).toFixed(2)} Mo`);
}
for (const s of structures) {
  const cotes = ["d", "g"].filter((c) => pieces.has(`${s.cle}-${c}`));
  if (!pieces.has(s.cle) && !cotes.length) continue;
  catalogue.structures.push({ c: s.cle, n: s.nom, l: s.latin, ...(s.syn.length ? { y: s.syn } : {}), s: s.sys, r: s.reg, ...(cotes.length ? { k: cotes.join("") } : {}), ...(s.fiche !== s.cle ? { f: s.fiche } : {}) });
}
writeFileSync(join(SORTIE, "catalogue.json"), JSON.stringify(catalogue));
console.log(`Triangles : ${Math.round(avant)} -> ${Math.round(apres)} ; total ${(total / 1e6).toFixed(2)} Mo ; ${catalogue.structures.length} structures, ${pieces.size} pièces`);
