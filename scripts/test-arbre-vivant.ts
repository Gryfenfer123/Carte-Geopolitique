// Vérifie les données et la logique de l'arbre de l'évolution du vivant.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ancetreCommun, chemin, comparer, disposer, indexer, rechercher, sectionsNoeud, type Donnees } from "../src/biologie/arbreModele.ts";

const d = JSON.parse(readFileSync(new URL("../public/data/biologie/arbre.json", import.meta.url), "utf8")) as Donnees;
const i = indexer(d.noeuds);
const commun = (a: string, b: string) => ancetreCommun(i, a, b).id;

assert.equal(d.noeuds.filter((n) => !n.parent).length, 1);
for (const n of d.noeuds) assert.equal(chemin(i, n.id).at(-1)!.id, "vivant", n.id);
assert.equal(commun("humain", "chimpanze"), "pan_homo");
assert.equal(commun("oiseaux", "crocodiles"), "archosaures");
assert.equal(commun("cetaces", "hippopotames"), "whippomorphes");
assert.equal(commun("chiropteres", "chevaux"), "laurasiatheres");
assert.equal(commun("champignons", "plantes"), "eucaryotes");
assert.ok(comparer(i, "humain", "chimpanze").partages.length > 3);
assert.equal(rechercher(d.noeuds, "eponge")[0].id, "eponges");
assert.equal(rechercher(d.noeuds, "ornithorynque")[0].id, "monotremes");
assert.equal(disposer(i, new Set(["vivant"])).places.length, 1);
assert.equal(disposer(i, new Set()).places.length, d.noeuds.length);

// Chaque information affichée a au moins une source existante.
const txt = (x: { s: number[] } | undefined, ou: string) => x && assert.ok(x.s.length && x.s.every((k) => d.sources[k]), ou);
for (const n of d.noeuds) {
  for (const x of [n.classification, n.parente, n.repro, n.repartition, n.diversite, n.exemples, n.particularites, n.appar, ...(n.car ?? [])]) txt(x, n.id);
  if (n.appar) assert.ok(d.periodes.some((p) => p.id === n.appar!.periode), n.id);
  assert.ok(n.id === "vivant" || sectionsNoeud(n).length, n.id);
}
for (const x of d.periodes) txt(x, x.id);
for (const x of d.extinctions) for (const c of [x.contexte, x.etabli, x.causes, x.touches, x.suites]) txt(c, x.id);
for (const l of d.lignees) (assert.ok(i.par.has(l.noeud)), txt(l.note, l.id), l.etapes.forEach((e) => txt(e, l.id)));
console.log(`Arbre du vivant : ${d.noeuds.length} groupes, ${d.sources.length} sources — OK`);
