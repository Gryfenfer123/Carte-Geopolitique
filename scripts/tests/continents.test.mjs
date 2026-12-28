import assert from "node:assert/strict";
import fs from "node:fs";
import { boiteContinent, CONTINENTS } from "../../node_modules/.cache/continents/continentsModel.js";

const geo = JSON.parse(fs.readFileSync(new URL("../../public/data/countries.geojson", import.meta.url)));
const ent = geo.features.map((f) => ({ continent: f.properties.continent, iso: f.properties.iso_a3, geometry: f.geometry }));
assert.deepEqual(CONTINENTS.map((c) => c.nom), ["Afrique", "Amérique du Nord", "Amérique du Sud", "Asie", "Europe", "Océanie", "Antarctique"]);
const B = Object.fromEntries(CONTINENTS.map((c) => [c.id, boiteContinent(ent, c.cle)]));
const contient = (b, lon, lat) => {
  const l = b.est > 180 && lon < 0 ? lon + 360 : lon;
  return lat >= b.sud && lat <= b.nord && l >= b.ouest && l <= b.est;
};
for (const c of CONTINENTS) assert.ok(B[c.id], "boîte pour " + c.nom);

// villes connues dans leur continent
const cas = [
  ["europe", 2.35, 48.86, "Paris"], ["europe", -21.9, 64.1, "Reykjavik"], ["europe", 37.6, 55.75, "Moscou"],
  ["afrique", 36.8, -1.29, "Nairobi"], ["afrique", -17.4, 14.7, "Dakar"], ["afrique", 47.5, -18.9, "Antananarivo"],
  ["amerique-nord", -74, 40.7, "New York"], ["amerique-nord", -149.9, 61.2, "Anchorage"], ["amerique-nord", -79.5, 9, "Panama"],
  ["amerique-sud", -58.4, -34.6, "Buenos Aires"], ["amerique-sud", -67.7, -53.8, "Terre de Feu"],
  ["asie", 77.2, 28.6, "Delhi"], ["asie", 139.7, 35.7, "Tokyo"], ["asie", 104, 1.3, "Singapour"], ["asie", 129.7, 62, "Iakoutsk"], ["asie", -170, 66, "Tchoukotka"],
  ["oceanie", 151.2, -33.9, "Sydney"], ["oceanie", 174.8, -41.3, "Wellington"], ["oceanie", 147, -6.7, "Papouasie"],
  ["antarctique", 0, -80, "Antarctique"],
];
for (const [id, lon, lat, nom] of cas) assert.ok(contient(B[id], lon, lat), nom + " doit être dans la boîte " + id + " " + JSON.stringify(B[id]));

// ce qui ne doit PAS étirer un continent
assert.ok(!contient(B.europe, -53, 4), "la Guyane n'étire pas l'Europe");
assert.ok(B.europe.est <= 60.5, "l'Europe s'arrête à l'Oural");
assert.ok(B["amerique-nord"].ouest > -170 && B["amerique-nord"].sud > 5, "ni Hawaï ni les îles lointaines n'étirent l'Amérique du Nord");
assert.ok(B.oceanie.est < 180 && B.oceanie.ouest > 100, "Océanie raisonnable : " + JSON.stringify(B.oceanie));
assert.ok(B.afrique.ouest > -20, "les îles du Cap-Vert n'étirent pas l'Afrique");
assert.ok(B.antarctique.sud >= -85 && B.antarctique.ouest === -180 && B.antarctique.est === 180, "Antarctique : tout le tour, limité par la projection");
assert.ok(B.asie.est > 180, "l'Asie chevauche l'antiméridien (Tchoukotka)");
// masse terrestre principale : les îles proches y sont, les îles lointaines et polaires non
assert.ok(B.europe.nord < 72, "ni le Svalbard ni la Nouvelle-Zemble n'étirent l'Europe vers le nord : " + B.europe.nord);
assert.ok(B.europe.ouest < -20, "l'Islande reste dans l'Europe");
for (const [id, lon, lat, nom] of [
  ["europe", 14, 37.5, "Sicile"], ["europe", -8, 53.5, "Irlande"], ["europe", 9, 40, "Sardaigne"],
  ["oceanie", 146.5, -42, "Tasmanie"], ["amerique-nord", -79, 22, "Cuba"], ["amerique-nord", -72.5, 19, "Haïti"],
  ["asie", 125, -9, "Timor"], ["asie", 80.7, 7.5, "Sri Lanka"], ["asie", 121, 24, "Taïwan"], ["asie", 143, 43, "Hokkaido"],
  ["afrique", 47.5, -19, "Madagascar"],
]) assert.ok(contient(B[id], lon, lat), nom + " est une île proche : doit être dans la boîte " + id);
assert.ok(B.asie.nord < 78, "ni la Terre du Nord ni les îles de Nouvelle-Sibérie n'étirent l'Asie : " + B.asie.nord);
assert.ok(B.oceanie.est < 179, "ni Fidji ni les îles du Pacifique n'étirent l'Océanie : " + B.oceanie.est);
// Amérique du Nord : le cadre suit les terres continentales, pas les îles de l'Arctique
assert.ok(B["amerique-nord"].nord < 73, "ni l'archipel arctique ni le Groenland ne fixent le nord : " + B["amerique-nord"].nord);
assert.ok(B["amerique-nord"].est < -50, "le Groenland ne tire pas le cadre vers l'est : " + B["amerique-nord"].est);
for (const [lon, lat, nom] of [[-156.7, 71.3, "Utqiaġvik (nord de l'Alaska)"], [-52.7, 47.6, "Terre-Neuve"], [-82, 24.6, "Floride"]])
  assert.ok(contient(B["amerique-nord"], lon, lat), nom + " doit rester dans le cadre");
console.log("continents : OK");
