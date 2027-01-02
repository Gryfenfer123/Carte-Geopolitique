// Quiz des favoris : les questions ne sortent que de ce qui est fourni, sans doublon ni réponse ambiguë.
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const charger = createRequire(import.meta.url);
const m = (nom) => charger(`../../node_modules/.cache/quiz/${nom}.js`);
const { construireQuiz, normaliser } = m("quizModel");
const { faitsDuTexte, lireDate, phrases } = m("quizTexte");
const { faitsEvenements, faitsPersonnes, lignesInfos } = m("quizFaits");

// Un tirage reproductible.
let graine = 7;
const alea = () => ((graine = (graine * 16807) % 2147483647) / 2147483647);
const quiz = (faits, reserve = [], viviers = new Map(), reglages = { nombre: 30, difficulte: "moyen" }) =>
  construireQuiz(faits, reserve, viviers, reglages, alea);

// Comme dans les dossiers : l'étiquette (date ou terme) est en gras en tête de ligne.
const texte = (t) => ({ type: "texte", gras: t.includes(" : ") ? t.slice(0, t.indexOf(" : ") + 2) : null, texte: t, autresGras: [] });
const blocs = [
  texte("1214 : bataille de Bouvines"),
  texte("1515 : bataille de Marignan"),
  texte("1648 : traités de Westphalie"),
  texte("1815 : congrès de Vienne"),
  texte("1919 : traité de Versailles"),
  texte("Souveraineté : pouvoir suprême exercé par l’État sur son territoire"),
  texte("Suzeraineté : autorité d’un État sur un autre qui garde son gouvernement"),
  texte("Protectorat : régime où un État protège et contrôle les affaires extérieures d’un autre"),
  texte("Annexion : rattachement forcé d’un territoire à un État"),
];
const faits = faitsDuTexte(blocs, "Dossier d’essai", "Dossier d’essai");
assert.ok(faits.length >= 8, "des faits sont tirés des dates et des définitions");

const q = quiz(faits);
assert.ok(q.length >= 6, "des questions sont construites : " + q.length);
const source = normaliser(blocs.map((b) => b.texte).join(" "));
for (const x of q) {
  assert.ok(x.choix.length === 4, "quatre réponses en moyen");
  assert.equal(new Set(x.choix.map(normaliser)).size, x.choix.length, "pas deux réponses identiques");
  for (const c of x.choix) assert.ok(source.includes(normaliser(c)), "aucune réponse inventée : " + c);
  assert.ok(x.bonne >= 0 && x.bonne < x.choix.length);
}
assert.equal(new Set(q.map((x) => normaliser(x.explication))).size, q.length, "pas deux fois la même information");
assert.ok(quiz(faits, [], new Map(), { nombre: 3, difficulte: "facile" }).every((x) => x.choix.length === 3), "trois réponses en facile");
assert.equal(quiz(faits, [], new Map(), { nombre: 3, difficulte: "difficile" }).length, 3, "le nombre demandé est respecté");
assert.deepEqual(quiz(faits.slice(0, 1)), [], "pas de question sans au moins deux mauvaises réponses réelles");
assert.deepEqual(faitsDuTexte([texte("Il y a beaucoup à dire ici.")], "x", "x"), [], "rien à tirer d’un texte sans fait net");

assert.equal(lireDate("Août 2003 – décembre 2014").famille, "date:periode");
assert.equal(lireDate("Fin 2014").famille, "date:annee");
assert.equal(lireDate("Résolution 1973"), null, "un texte numéroté n’est pas une date");
assert.equal(lireDate("14 juillet 1789").famille, "date:jour");
assert.equal(lireDate("1789").famille, "date:annee");
assert.equal(phrases("Louis IX meurt en 1270 à Tunis. Son fils lui succède.").length, 2);

const evenements = [1, 2, 3, 4].map((i) => ({ titre: "Traité numéro " + "ABCD"[i - 1], y: 1000 + i * 100, m: null, d: null, vers: false, finY: null }));
assert.ok(quiz(faitsEvenements(evenements, "Frise", "Frise")).length >= 2, "les événements donnent des questions de dates");

const membres = ["Aline", "Bruno", "Chloé", "David", "Élise"].map((nom, i) => ({ id: "m" + i, nom, titre: "", naissance: 1200 + i * 10, mort: 1250 + i * 10, dynastie: "", principal: false }));
const noms = new Map(membres.map((x) => [x.id, x.nom]));
const personnes = faitsPersonnes(membres, [{ a: "m0", b: "m1", type: "parent" }], noms, "Arbre", "Arbre");
const parente = personnes.filter((f) => f.famille.startsWith("personne") && /Bruno/.test(f.question + f.reponse));
assert.ok(parente.length, "les liens de parenté donnent des questions");

assert.deepEqual(lignesInfos("Monnaie : euro\nLangue(s) parlée(s) : français").map((l) => l[0]), ["Monnaie", "Langue(s) parlée(s)"]);
console.log("✔ quiz : questions tirées des seules données fournies, sans doublon");
