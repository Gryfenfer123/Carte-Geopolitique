import assert from "node:assert/strict";
import { cleImage, fichierCommons, incomplete, regrouper } from "../src/sourcesImagesModel.ts";

const a = "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Louis_XIV.jpg/250px-Louis_XIV.jpg";
const b = "https://commons.wikimedia.org/wiki/Special:FilePath/Louis%20XIV.jpg?width=360";
assert.equal(fichierCommons(a), "Louis XIV.jpg");
assert.equal(cleImage(a), cleImage(b));
const r = regrouper([{ src: a, contenu: "Arbre A" }, { src: b, contenu: "Arbre B", auteur: "Rigaud" }, { src: "https://x.test/photo.jpg", contenu: "Fiche C" }]);
assert.equal(r.length, 2, "une seule référence pour une image réutilisée");
const louis = r.find((x) => x.auteur === "Rigaud")!;
assert.deepEqual(louis.usages, ["Arbre A", "Arbre B"]);
assert.equal(incomplete(louis), false);
assert.equal(incomplete(r.find((x) => x !== louis)!), true);
console.log("sources des images : OK");
