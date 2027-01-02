// Quiz général : sur des données inventées pour l'essai, chaque bonne réponse doit être vraie, chaque
// mauvaise réponse fausse, et rien ne doit sortir de données absentes.
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const charger = createRequire(import.meta.url);
const { construireQuizGeneral, contient, THEMES, CLASSEMENTS, annee } = charger("../../node_modules/.cache/quiz-general/quizGeneralModel.js");

let graine = 11;
const alea = () => ((graine = (graine * 16807) % 2147483647) / 2147483647);

const L = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const pays = [...L].slice(0, 24).map((l, i) => ({
  iso: l.repeat(3), nom: `Pays ${l}${l}${l}`, continent: i % 2 ? "Europe" : "Asia",
  capitale: `Cap ${l}${l}`, drapeau: true, forme: true, onu: true, connu: i < 12,
  mesures: Object.fromEntries(CLASSEMENTS.map((r) => [r.id, { v: r.ratio ? 2 ** i : i * 25, y: 2024 }])),
  monnaie: `Monnaie ${l}${l}`, fete: `${i + 1} mai`, hymne: `Chant ${l}${l}`,
}));
const membres = pays.slice(0, 8).map((p) => p.iso);
const d = {
  pays,
  indicateurs: CLASSEMENTS.map((r) => ({ id: r.id, nom: r.id, unite: "", decimales: 1 })),
  villes: pays.flatMap((p, i) => [
    { nom: p.capitale, iso: p.iso, milliers: 1200 + i * 10, capitale: true },
    { nom: `Port ${p.iso}`, iso: p.iso, milliers: 2100 * 1.4 ** i, capitale: false },
  ]),
  organisations: [{ nom: "Club", fondation: 1949, note: "Créé en 1949.", membres, lies: [...membres, "IIII"] }],
  evenements: [1215, 1453, 1492, 1648, 1789, 1815, 1919, 1945, 1957, 1991, -52].map((a) => ({ phrase: `Fait de ${a}`, annee: a })),
  merveilles: [1, 2, 3, 4, 5, 6].map((i) => ({ nom: `Merveille ${i}`, iso: pays[i].iso, categorie: i % 2 ? "unesco" : "monde", photo: `photo${i}.jpg`, date: null })),
};
const parNom = new Map(pays.map((p) => [p.nom, p]));

const vus = new Set();
for (const difficulte of ["facile", "moyen", "difficile"]) {
  for (let tirage = 0; tirage < 40; tirage++) {
    const quiz = construireQuizGeneral(d, { nombre: 20, difficulte, themes: [] }, alea);
    assert.ok(quiz.length >= 15, `assez de questions (${difficulte} : ${quiz.length})`);
    assert.equal(new Set(quiz.map((q) => q.question + (q.visuel?.iso ?? q.visuel?.url ?? "") + q.choix[q.bonne].texte)).size, quiz.length, "pas deux fois la même question");
    for (const q of quiz) {
      vus.add(q.theme);
      const textes = q.choix.map((c) => c.texte);
      const bonne = q.choix[q.bonne];
      assert.equal(q.choix.length, difficulte === "facile" ? 3 : 4, q.question);
      assert.equal(new Set(textes).size, textes.length, "choix en double : " + q.question);
      assert.ok(q.explication, "explication présente");
      let m;
      if (q.question === "Quel pays a ce drapeau ?" || q.question === "Quel pays a cette silhouette ?") assert.equal(bonne.iso, q.visuel.iso);
      if ((m = q.question.match(/^(Pays \w+) : quelle est la capitale \?$/))) assert.equal(bonne.texte, parNom.get(m[1]).capitale);
      if ((m = q.question.match(/^(Pays \w+) : quelle est la monnaie \?$/))) assert.equal(bonne.texte, parNom.get(m[1]).monnaie);
      if (q.question.startsWith("Quel pays est membre")) {
        assert.ok(membres.includes(bonne.iso));
        assert.ok(q.choix.every((c) => c === bonne || !d.organisations[0].lies.includes(c.iso)), "une autre réponse est aussi liée à l'organisation");
      }
      if (q.question.startsWith("Quel pays n'est pas membre")) {
        assert.ok(!d.organisations[0].lies.includes(bonne.iso));
        assert.ok(q.choix.every((c) => c === bonne || membres.includes(c.iso)));
      }
      if (q.question.startsWith("En quelle année a été créée")) assert.equal(bonne.texte, "1949");
      if ((m = q.question.match(/^En quelle année : fait de (-?\d+) \?$/))) assert.equal(bonne.texte, annee(Number(m[1])));
      if (q.question.startsWith("Lequel de ces événements")) {
        const ans = textes.map((t) => Number(t.replace("Fait de ", "")));
        assert.equal(ans[q.bonne], Math.min(...ans));
      }
      if (q.theme === "records") {
        const r = CLASSEMENTS.find((x) => x.plus === q.question || x.moins === q.question);
        const valeurs = q.choix.map((c) => parNom.get(c.texte).mesures[r.id].v);
        assert.equal(valeurs[q.bonne], (r.moins === q.question ? Math.min : Math.max)(...valeurs), q.question);
      }
      if (q.question === "Quelle est la ville la plus peuplée ?") {
        const v = textes.map((t) => d.villes.find((x) => x.nom === t).milliers);
        assert.equal(v[q.bonne], Math.max(...v));
      }
    }
  }
}
assert.deepEqual([...vus].sort(), THEMES.map((t) => t.id).sort(), "tous les thèmes sortent");

const seul = construireQuizGeneral(d, { nombre: 5, difficulte: "moyen", themes: ["capitales"] }, alea);
assert.ok(seul.length === 5 && seul.every((q) => q.theme === "capitales"), "le choix d'un thème est respecté");

const vide = { pays: [], indicateurs: [], villes: [], organisations: [], evenements: [], merveilles: [] };
assert.equal(construireQuizGeneral(vide, { nombre: 10, difficulte: "moyen", themes: [] }, alea).length, 0, "aucune donnée, aucune question");
assert.ok(contient("Himno Nacional de Guatemala", "Guatemala") && contient("Que Dieu défende la Nouvelle-Zélande", "Nouvelle-Zélande"), "un texte qui nomme le pays est repéré");
assert.ok(!contient("La Marche de la République", "République du Congo"), "« république » ne suffit pas");
console.log("Quiz général : tout est juste.");
