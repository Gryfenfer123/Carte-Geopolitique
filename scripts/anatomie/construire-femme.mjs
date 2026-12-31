// Construit le modèle féminin allégé à partir du « 3D Reference Organ Set, United Female » du Human Reference Atlas
// (HuBMAP, CC BY 4.0, voir docs/sources/anatomie.md).
// Usage : node scripts/anatomie/construire-femme.mjs <3d-vh-f-united.glb>
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { Matrix4, Quaternion, Vector3 } from "three";
import { MeshoptSimplifier } from "three/examples/jsm/libs/meshopt_simplifier.module.js";

const ici = dirname(fileURLToPath(import.meta.url));
const SORTIE = join(ici, "../../public/data/anatomie/modele-femme");

// clé | nom | latin | systèmes | régions | motif sur le chemin des nœuds (sans « VH_F_ ») | « 2 » si droite et gauche
// Le premier motif qui convient l'emporte. Les clés communes avec l'homme partagent la même fiche.
const S = (cle, nom, latin, sys, reg, motif, double = false) => ({ cle, nom, latin, sys: sys.split(","), reg: reg.split(","), re: new RegExp(motif, "i"), double });
const STRUCTURES = [
  S("peau", "Peau", "Cutis", "peau", "tete,cou,thorax,abdomen,bassin,dos,bras,jambe", "/skin(/|$)"),
  S("graisse-sous-cutanee", "Graisse sous la peau de l'abdomen", "Panniculus adiposus", "graisse", "abdomen", "subcutaneous_abdominal"),
  S("graisse-viscerale", "Graisse viscérale (grand omentum)", "Omentum majus", "graisse,digestif", "abdomen", "visceral_adipose"),
  S("glande-mammaire", "Glandes mammaires", "Glandula mammaria", "reproducteur", "thorax", "mammary_gland", true),
  S("ovaire", "Ovaires", "Ovarium", "reproducteur,endocrinien", "bassin", "/ovary/", true),
  S("trompe-uterine", "Trompes utérines", "Tuba uterina", "reproducteur", "bassin", "fallopian_tube/|uterine_tube", true),
  S("col-uterus", "Col de l'utérus", "Cervix uteri", "reproducteur", "bassin", "cervix"),
  S("uterus", "Utérus", "Uterus", "reproducteur", "bassin", "/uterus/"),
  S("vagin", "Vagin", "Vagina", "reproducteur", "bassin", "/vagina"),
  S("ligaments-uterus", "Ligaments de l'utérus et des ovaires", "Ligamenta uteri", "reproducteur", "bassin", "ligaments_of_uterus"),
  S("cerveau", "Cerveau", "Cerebrum", "nerf", "tete", "Allen_brain"),
  S("moelle", "Moelle épinière", "Medulla spinalis", "nerf", "dos,cou", "spinal_cord"),
  S("nerf-optique", "Nerfs de l'œil", "Nervi oculi", "nerf,sens", "tete", "nerves_of_eye", true),
  S("oeil", "Yeux", "Oculus", "sens", "tete", "/eyes/", true),
  S("muscles-oeil", "Muscles de l'œil", "Musculi bulbi", "muscle-profond", "tete", "muscles_of_eye", true),
  S("glandes-salivaires", "Glandes salivaires", "Glandulae salivariae", "digestif", "tete", "salivary"),
  S("langue", "Langue", "Lingua", "digestif", "tete", "tongue"),
  S("gencives", "Gencives", "Gingiva", "digestif", "tete", "gingiva"),
  S("dents", "Dents", "Dentes", "digestif", "tete", "tooth"),
  S("bouche", "Parois de la bouche et palais", "Cavitas oris", "digestif", "tete", "/mouth/"),
  S("amygdales", "Amygdales palatines", "Tonsilla palatina", "lymphatique", "tete,cou", "palatine_tonsil", true),
  S("foie", "Foie", "Hepar", "digestif", "abdomen", "/liver/"),
  S("vesicule-biliaire", "Vésicule biliaire", "Vesica biliaris", "digestif", "abdomen", "/gallbladder_/"),
  S("voies-biliaires", "Voies biliaires", "Ductus biliares", "digestif", "abdomen", "biliary_tree"),
  S("pancreas", "Pancréas", "Pancreas", "digestif,endocrinien", "abdomen", "/pancreas/"),
  S("duodenum", "Duodénum", "Duodenum", "digestif", "abdomen", "duodenum"),
  S("jejunum", "Jéjunum", "Jejunum", "digestif", "abdomen", "jejenum|jejunum"),
  S("ileon", "Iléon", "Ileum", "digestif", "abdomen,bassin", "/ileum"),
  S("caecum", "Cæcum", "Caecum", "digestif", "abdomen", "caecum|ileocecal"),
  S("appendice", "Appendice vermiforme", "Appendix vermiformis", "digestif", "abdomen,bassin", "appendix"),
  S("colon-ascendant", "Côlon ascendant", "Colon ascendens", "digestif", "abdomen", "ascending_colon|hepatic_flexure"),
  S("colon-transverse", "Côlon transverse", "Colon transversum", "digestif", "abdomen", "transverse_colon"),
  S("colon-descendant", "Côlon descendant", "Colon descendens", "digestif", "abdomen", "descending_colon|splenic_flexure"),
  S("colon-sigmoide", "Côlon sigmoïde", "Colon sigmoideum", "digestif", "abdomen,bassin", "sigmoid"),
  S("rectum", "Rectum", "Rectum", "digestif", "bassin", "rectum"),
  S("rein", "Reins", "Ren", "urinaire", "abdomen,dos", "/kidney", true),
  S("uretere", "Uretères et bassinets", "Ureter", "urinaire", "abdomen,bassin", "renal_pelvis|ureter", true),
  S("vessie", "Vessie", "Vesica urinaria", "urinaire", "bassin", "urinary_bladder"),
  S("valves", "Valves du cœur", "Valvae cordis", "coeur", "thorax", "/heart/.*valve"),
  S("coeur", "Cœur", "Cor", "coeur", "thorax", "/heart/"),
  S("vaisseaux", "Vaisseaux sanguins des organes", "Vasa sanguinea", "artere", "thorax,abdomen,bassin,tete", "blood_vasculature"),
  S("poumons", "Poumons", "Pulmones", "respiratoire", "thorax", "/lungs/", true),
  S("larynx", "Larynx", "Larynx", "respiratoire", "cou", "/larynx/"),
  S("trachee", "Trachée", "Trachea", "respiratoire", "cou,thorax", "trachea_of"),
  S("bronches-segmentaires", "Bronches", "Bronchi", "respiratoire", "thorax", "bronchi"),
  S("rate", "Rate", "Splen", "lymphatique", "abdomen", "/spleen/"),
  S("thymus", "Thymus", "Thymus", "lymphatique", "thorax,cou", "thymus"),
  S("noeud-lymphatique", "Nœud lymphatique (exemple)", "Nodus lymphaticus", "lymphatique", "abdomen", "lymph_node"),
  S("sternum", "Sternum", "Sternum", "os", "thorax", "sternum|manubrium"),
  S("disques", "Disques intervertébraux", "Disci intervertebrales", "articulation", "dos", "intervertebral"),
  S("vertebres", "Vertèbres", "Vertebrae", "os", "dos,cou,thorax,abdomen", "vertebral_column/.*vertebra(/|$)"),
  S("sacrum", "Sacrum et coccyx", "Os sacrum", "os", "bassin,dos", "sacrum|coccyx"),
  S("os-coxal", "Os coxal (os iliaque)", "Os coxae", "os", "bassin", "ilium|/pelvis/", true),
  S("genou", "Os et ligaments du genou", "Genu", "os,articulation", "jambe", "knee|lower_limb", true),
];
// Le placenta (grossesse) n'est pas montré : le corps de référence est hors grossesse.
const IGNORE = /placenta/i;

const fd = readFileSync(process.argv[2]);
const longueurJson = fd.readUInt32LE(12);
const g = JSON.parse(fd.subarray(20, 20 + longueurJson));
const bin = fd.subarray(20 + longueurJson + 8);
const TYPES = { 5121: [Uint8Array, "readUInt8", 1], 5123: [Uint16Array, "readUInt16LE", 2], 5125: [Uint32Array, "readUInt32LE", 4], 5126: [Float32Array, "readFloatLE", 4] };
function lire(i, largeur) {
  const a = g.accessors[i], v = g.bufferViews[a.bufferView];
  const [Tableau, methode, taille] = TYPES[a.componentType];
  const pas = v.byteStride || taille * largeur;
  const debut = (v.byteOffset || 0) + (a.byteOffset || 0);
  const out = new Tableau(a.count * largeur);
  for (let k = 0; k < a.count; k++) for (let c = 0; c < largeur; c++) out[k * largeur + c] = bin[methode](debut + k * pas + c * taille);
  return out;
}

// Pièces dans le repère commun (mètres, y vers le haut, face vers +z, droite du corps vers les x négatifs).
const brutes = [];
const oubliees = new Set();
function parcourir(i, parent, chemin) {
  const n = g.nodes[i];
  const local = new Matrix4();
  if (n.matrix) local.fromArray(n.matrix);
  else local.compose(new Vector3(...(n.translation || [0, 0, 0])), new Quaternion(...(n.rotation || [0, 0, 0, 1])), new Vector3(...(n.scale || [1, 1, 1])));
  const monde = parent.clone().multiply(local);
  const ici_ = `${chemin}/${(n.name || "").replace(/VH_F_/g, "")}`;
  if (n.mesh != null && !IGNORE.test(ici_)) {
    const s = STRUCTURES.find((x) => x.re.test(ici_ + "/"));
    if (!s) oubliees.add(ici_);
    else
      for (const p of g.meshes[n.mesh].primitives) {
        const pos = new Float32Array(lire(p.attributes.POSITION, 3));
        const v = new Vector3();
        for (let k = 0; k < pos.length; k += 3) {
          v.set(pos[k], pos[k + 1], pos[k + 2]).applyMatrix4(monde);
          pos.set([v.x * 1000, v.y * 1000, v.z * 1000], k);
        }
        const idx = p.indices != null ? Uint32Array.from(lire(p.indices, 1)) : Uint32Array.from({ length: pos.length / 3 }, (_, k) => k);
        brutes.push({ s, chemin: ici_, pos, idx });
      }
  }
  for (const c of n.children || []) parcourir(c, monde, ici_);
}
for (const r of g.scenes[0].nodes) parcourir(r, new Matrix4(), "");
if (oubliees.size) console.log("Non rattachés :", [...oubliees].join("\n  "));

// Pieds au même niveau que ceux du modèle masculin (environ -20 mm).
let bas = Infinity;
for (const b of brutes) if (b.s.cle === "peau") for (let k = 1; k < b.pos.length; k += 3) bas = Math.min(bas, b.pos[k]);
const DECALAGE = -20 - bas;
for (const b of brutes) for (let k = 1; k < b.pos.length; k += 3) b.pos[k] += DECALAGE;

await MeshoptSimplifier.ready;
function alleger({ pos, idx }, peau) {
  const vus = new Map(), p0 = [], table = new Uint32Array(pos.length / 3);
  for (let k = 0; k < pos.length / 3; k++) {
    const cle = `${pos[k * 3].toFixed(2)},${pos[k * 3 + 1].toFixed(2)},${pos[k * 3 + 2].toFixed(2)}`;
    if (!vus.has(cle)) { vus.set(cle, p0.length / 3); p0.push(pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2]); }
    table[k] = vus.get(cle);
  }
  const ix0 = Uint32Array.from(idx, (v) => table[v]);
  const sommets = new Float32Array(p0);
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (let k = 0; k < p0.length; k++) { min[k % 3] = Math.min(min[k % 3], p0[k]); max[k % 3] = Math.max(max[k % 3], p0[k]); }
  const taille = Math.max(...max.map((v, k) => v - min[k]));
  const ecart = peau ? 1.2 : Math.min(1.2, Math.max(0.12, taille * 0.008));
  const [res] = MeshoptSimplifier.simplify(ix0, sommets, 3, 0, ecart, ["ErrorAbsolute"]);
  const neuf = new Map(), p = [];
  const ix = Array.from(res, (v) => {
    if (!neuf.has(v)) { neuf.set(v, neuf.size); p.push(sommets[v * 3], sommets[v * 3 + 1], sommets[v * 3 + 2]); }
    return neuf.get(v);
  });
  return { p, ix };
}

const pieces = new Map();
let avant = 0, apres = 0;
for (const b of brutes) {
  const { p, ix } = alleger(b, b.s.cle === "peau");
  avant += b.idx.length / 3; apres += ix.length / 3;
  if (!ix.length) continue;
  let somme = 0;
  for (let k = 0; k < p.length; k += 3) somme += p[k];
  const cote = b.s.double ? (somme < 0 ? "d" : "g") : "";
  const cle = cote ? `${b.s.cle}-${cote}` : b.s.cle;
  if (!pieces.has(cle)) pieces.set(cle, { s: b.s, p: [], ix: [] });
  const q = pieces.get(cle);
  const base = q.p.length / 3;
  for (const v of p) q.p.push(v);
  for (const v of ix) q.ix.push(v + base);
}

// Même format que construire-modele.mjs (lu par src/anatomie/modele.ts).
rmSync(SORTIE, { recursive: true, force: true });
mkdirSync(SORTIE, { recursive: true });
const ECHELLE = 20;
const catalogue = { echelle: ECHELLE, fichiers: {}, structures: [] };
const parFichier = new Map();
for (const [cle, q] of pieces) {
  if (!parFichier.has(q.s.sys[0])) parFichier.set(q.s.sys[0], []);
  parFichier.get(q.s.sys[0]).push([cle, q]);
}
let total = 0;
for (const [f, liste] of parFichier) {
  const morceaux = [];
  catalogue.fichiers[f] = { pieces: [] };
  for (const [cle, q] of liste) {
    const n = q.p.length / 3;
    const min = [0, 1, 2].map((k) => { let m = Infinity; for (let i = k; i < q.p.length; i += 3) m = Math.min(m, q.p[i]); return Math.floor(m); });
    const col = new Uint16Array(n * 3);
    for (let k = 0; k < 3; k++) {
      let prec = 0;
      for (let i = 0; i < n; i++) {
        const v = Math.round((q.p[i * 3 + k] - min[k]) * ECHELLE);
        if (v > 65535) throw new Error("Pièce trop grande : " + cle);
        col[k * n + i] = v - prec;
        prec = v;
      }
    }
    const ind = Uint32Array.from(q.ix, (v, i) => { const d = v - (i ? q.ix[i - 1] : 0); return (d << 1) ^ (d >> 31); });
    const court = ind.every((v) => v < 65536);
    for (const b of [col, court ? new Uint16Array(ind) : ind]) {
      const buf = Buffer.from(b.buffer, b.byteOffset, b.byteLength);
      morceaux.push(buf, Buffer.alloc((4 - (buf.length % 4)) % 4));
    }
    catalogue.fichiers[f].pieces.push([cle, n, q.ix.length, court ? 2 : 4, ...min]);
  }
  const gz = gzipSync(Buffer.concat(morceaux), { level: 9 });
  total += gz.length;
  catalogue.fichiers[f].octets = gz.length;
  writeFileSync(join(SORTIE, `${f}.bin`), gz);
  console.log(`${f.padEnd(16)} ${String(liste.length).padStart(4)} pièces ${(gz.length / 1e6).toFixed(2)} Mo`);
}
for (const s of STRUCTURES) {
  const cotes = ["d", "g"].filter((c) => pieces.has(`${s.cle}-${c}`));
  if (!pieces.has(s.cle) && !cotes.length) { console.log("Structure sans pièce :", s.cle); continue; }
  catalogue.structures.push({ c: s.cle, n: s.nom, l: s.latin, s: s.sys, r: s.reg, ...(cotes.length ? { k: cotes.join("") } : {}) });
}
writeFileSync(join(SORTIE, "catalogue.json"), JSON.stringify(catalogue));
console.log(`Triangles : ${Math.round(avant)} -> ${Math.round(apres)} ; total ${(total / 1e6).toFixed(2)} Mo`);
