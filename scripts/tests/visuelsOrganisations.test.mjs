// Chaque entrée de visuels.json doit pointer un fichier existant, de genre connu ; aucun nom vide.
import fs from "node:fs"; import assert from "node:assert/strict";
const d = "public/data/organisations/";
const t = JSON.parse(fs.readFileSync(d + "visuels.json", "utf8"));
for (const [nom, v] of Object.entries(t)) {
  assert.ok(nom.trim(), "nom vide");
  assert.ok(["logo", "drapeau"].includes(v.genre), nom + " : genre inconnu");
  assert.ok(fs.existsSync(d + v.fichier), nom + " : fichier absent " + v.fichier);
}
console.log("visuelsOrganisations : OK (" + Object.keys(t).length + " organisations)");
