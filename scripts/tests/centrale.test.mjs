// Contrôle du schéma « Fonctionnement d'une centrale nucléaire » (2026-12-31) : chaque zone du dessin a sa fiche, chaque fiche
// est atteignable, chaque renvoi de source existe, aucun texte vide.
import { readFileSync } from "node:fs";
const lire = (c) => readFileSync(new URL(`../../${c}`, import.meta.url), "utf8");
const contenu = JSON.parse(lire("public/data/chimie/centrale-nucleaire.json"));
const scene = lire("src/centrale/scene.ts");
const echecs = [];
const verifie = (ok, msg) => { if (!ok) echecs.push(msg); };

const zones = new Set([...scene.matchAll(/zone\(\s*"([a-z]+)"/g)].map((m) => m[1]));
const legende = new Set([...scene.matchAll(/\{ cle: "([a-z]+)"/g)].map((m) => m[1]));
const fiches = Object.keys(contenu.fiches);
for (const z of zones) verifie(fiches.includes(z), `zone « ${z} » sans fiche`);
for (const f of fiches) if (f !== "essentiel") verifie(zones.has(f), `fiche « ${f} » sans zone dans le dessin`);
for (const l of legende) verifie(fiches.includes(l), `entrée de légende « ${l} » sans fiche`);
for (const obligatoire of ["reacteur", "combustible", "cuve", "barres", "pressuriseur", "generateur", "turbine", "alternateur", "transformateur", "condenseur", "tour", "primaire", "secondaire", "refroidissement", "essentiel"])
  verifie(fiches.includes(obligatoire), `fiche demandée absente : ${obligatoire}`);

contenu.sources.forEach((s, i) => verifie(/^https:\/\//.test(s.url) && s.titre, `source ${i} incomplète`));
verifie(new Set(contenu.sources.map((s) => s.url)).size === contenu.sources.length, "sources en double");
for (const [cle, f] of Object.entries(contenu.fiches)) {
  verifie(f.titre && f.sections.length > 0, `${cle} : fiche vide`);
  for (const sec of f.sections) for (const l of sec.lignes) {
    verifie(l.l && l.t, `${cle} : ligne vide`);
    for (const i of l.s ?? []) verifie(Number.isInteger(i) && i >= 0 && i < contenu.sources.length, `${cle} « ${l.l} » : source ${i} inexistante`);
    // Toute ligne de fait doit être sourcée ; seules les lignes de cadrage pédagogique en sont dispensées.
    if (!(l.s?.length) && !["Sur le schéma", "Précision", "Déchets", "Lecture du comparatif", "Un schéma pédagogique"].includes(l.l)) echecs.push(`${cle} « ${l.l} » : aucune source`);
  }
}
// Les fiches de la rubrique « filières » couvrent les quatre technologies demandées.
const filieres = contenu.fiches.essentiel.sections.find((s) => s.titre === "Les filières de réacteurs")?.lignes.map((l) => l.l).join(" ") ?? "";
for (const m of ["REP", "REB", "rapides", "SMR"]) verifie(filieres.includes(m), `comparatif : ${m} absent`);

if (echecs.length) { console.error(echecs.join("\n")); process.exit(1); }
console.log(`centrale : ${zones.size} zones, ${fiches.length} fiches, ${contenu.sources.length} sources — OK`);
