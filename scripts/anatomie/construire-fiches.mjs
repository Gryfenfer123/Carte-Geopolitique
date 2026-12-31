// Assemble public/data/anatomie/fiches.json à partir de scripts/anatomie/fiches/*.txt et du catalogue du modèle.
// Format d'un fichier : « == cle | Titre » ouvre une fiche, « # Rubrique » une rubrique, « Libellé :: texte » une ligne.
// Une structure sans texte reçoit une fiche honnête « à compléter » (les noms viennent du catalogue).
// Usage : node scripts/anatomie/construire-fiches.mjs
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ici = dirname(fileURLToPath(import.meta.url));
const donnees = join(ici, "../../public/data/anatomie");
// Catalogues des deux corps ; une structure commune garde une seule fiche.
const lireCatalogue = (d) => JSON.parse(readFileSync(join(donnees, d, "catalogue.json"), "utf8")).structures;
const structures = lireCatalogue("modele");
structures.push(...lireCatalogue("modele-femme").filter((s) => !structures.some((x) => x.c === s.c)));

const ecrites = {};
for (const nom of readdirSync(join(ici, "fiches")).filter((f) => f.endsWith(".txt")).sort()) {
  let fiche, rubrique;
  readFileSync(join(ici, "fiches", nom), "utf8").split(/\r?\n/).forEach((ligne, i) => {
    const l = ligne.trim();
    const ou = `${nom}:${i + 1}`;
    if (!l) return;
    if (l.startsWith("== ")) {
      const [cle, titre] = l.slice(3).split("|").map((x) => x.trim());
      if (!titre || ecrites[cle]) throw new Error(`Fiche sans titre ou en double (${ou}) : ${cle}`);
      fiche = ecrites[cle] = { titre, sections: [] };
      rubrique = undefined;
    } else if (l.startsWith("# ")) {
      fiche.sections.push((rubrique = { titre: l.slice(2), lignes: [] }));
    } else {
      const j = l.indexOf(" :: ");
      if (j < 0 || !rubrique) throw new Error(`Ligne illisible (${ou}) : ${l}`);
      const t = l.slice(j + 4);
      if (t.length > 4000) throw new Error(`Texte trop long (${ou})`);
      rubrique.lignes.push({ l: l.slice(0, j), t });
    }
  });
}

const fiches = {};
for (const s of structures) {
  const cle = s.f ?? s.c;
  fiches[cle] ??= ecrites[cle] ?? {
    titre: s.n,
    sections: [{ titre: "Fiche à compléter", lignes: [{ l: "État", t: "Le texte détaillé de cette fiche n'est pas encore rédigé. Les noms et le rattachement ci-dessus viennent du modèle anatomique." }] }],
  };
}
// Fiches thématiques (sans structure dans le modèle) : « Comprendre le corps humain ».
for (const [cle, f] of Object.entries(ecrites)) fiches[cle] ??= f;

const sources = [
  { titre: "Human Reference Atlas (HuBMAP), 3D Reference Organ Set, United Female, CC BY 4.0 (modèle 3D féminin)", url: "https://humanatlas.io/3d-reference-library" },
  { titre: "NCBI Bookshelf (NIH), Clinical Guidelines on Overweight and Obesity, glossaire", url: "https://www.ncbi.nlm.nih.gov/books/NBK84544/" },
  { titre: "NHLBI (NIH), How the Heart Works", url: "https://www.nhlbi.nih.gov/health/heart" },
  { titre: "National Eye Institute (NIH), How the Eyes Work", url: "https://www.nei.nih.gov/learn-about-eye-health/healthy-vision/how-eyes-work" },
  { titre: "NIDCD (NIH), How Do We Hear?", url: "https://www.nidcd.nih.gov/health/how-do-we-hear" },
  { titre: "NCI SEER Training Modules, Reproductive System", url: "https://training.seer.cancer.gov/anatomy/reproductive/" },
  { titre: "NCI SEER Training Modules, Thyroid Gland", url: "https://training.seer.cancer.gov/anatomy/endocrine/glands/thyroid.html" },
  { titre: "NCI SEER Training Modules, Lymphatic System", url: "https://training.seer.cancer.gov/anatomy/lymphatic/" },
  { titre: "NIGMS (NIH), Circadian Rhythms", url: "http://www.nigms.nih.gov/education/fact-sheets/Pages/circadian-rhythms" },
  { titre: "BodyParts3D, © The Database Center for Life Science, CC BY 4.0 (modèle 3D)", url: "https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html" },
  { titre: "OpenStax, Anatomy and Physiology 2e, CC BY-NC-SA 4.0 (faits repris et reformulés en français)", url: "https://openstax.org/details/books/anatomy-and-physiology-2e" },
];
writeFileSync(join(donnees, "fiches.json"), JSON.stringify({ sources, fiches }));
const n = Object.keys(fiches).length;
console.log(`${n} fiches, dont ${Object.keys(ecrites).length} rédigées.`);
