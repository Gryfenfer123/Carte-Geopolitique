// Liens automatiques : seuls les noms propres deviennent des liens (nomPropre.ts, autoLinkMatcher.ts).
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { decoderMots, normaliser, occurrenceValide, regleDeLien, type RegleLien } from "../src/nomPropre.ts";
import { buildMatcher, findMatches } from "../src/autoLinkMatcher.ts";

const mots = decoderMots(readFileSync("public/data/raw/MOTS_COMMUNS_FR.txt", "utf8"));
const noms = new Set(["Paris", "Orange", "Somme", "Écosse"].map(normaliser));
const v = { mots, noms };

const titres = [
  "Économie", "Géographie", "Politique", "Démocratie", "République", "Monarchie", "Parlement", "Gouvernement", "Population", "Agriculture",
  "Industrie", "Commerce", "Religion", "Société", "Territoire", "Frontière", "Ressource", "Guerre", "Bataille", "Gouvernement français",
  "Économie de la France", "France", "Paris", "Charlemagne", "Verdun", "OTAN", "États-Unis", "Écosse", "Seconde Guerre mondiale", "Guerre froide",
  "Bataille de Verdun", "Traité de Versailles", "Union européenne", "Crise économique", "Napoléon Ier",
];
const liste = titres.flatMap((label) => {
  const regle = regleDeLien(label, v);
  return regle ? [{ label, regle }] : [];
});
const matcher = buildMatcher<{ label: string; regle: RegleLien }>(liste);
const liens = (texte: string) =>
  findMatches(matcher, texte)
    .filter((m) => occurrenceValide(m.item.regle, texte.slice(m.index, m.index + m.length), texte.slice(0, m.index)))
    .map((m) => texte.slice(m.index, m.index + m.length));

assert.deepEqual(liens("La France possède une économie développée."), ["France"]);
assert.deepEqual(liens("Le gouvernement français a annoncé une réforme."), []);
assert.deepEqual(liens("Gouvernement, population et commerce : la démocratie et la république."), []);
assert.deepEqual(liens("La Seconde Guerre mondiale a suivi le traité de Versailles."), ["Seconde Guerre mondiale", "traité de Versailles"]);
assert.deepEqual(liens("La bataille de Verdun, puis la guerre froide ; à Paris, l'Union européenne et l'OTAN."), ["bataille de Verdun", "guerre froide", "Paris", "Union européenne", "OTAN"]);
assert.deepEqual(liens("Charlemagne, Napoléon Ier, les États-Unis et l'Écosse."), ["Charlemagne", "Napoléon Ier", "États-Unis", "Écosse"]);
assert.deepEqual(liens("L'économie de la France, une crise économique, des paris et une orange."), ["France"]);
console.log("✔ liens automatiques : noms propres seulement");
