// Copie les données publiques du site et les images citées dans un dossier (utilisé par le dépôt privé de sauvegarde).
// La clé « publique » est lue sur le site en ligne : aucune clé n'est écrite ici.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";
import { collecter } from "../../src/sauvegarde/collecte.ts";

const SITE = "https://gryfenfer123.github.io/Carte-Geopolitique/";
const dossier = resolve(process.argv[2] ?? "sauvegarde");
const lire = async (u) => {
  const r = await fetch(u);
  if (!r.ok) throw new Error(`${u} : ${r.status}`);
  return r.text();
};

let url, cle;
const aVoir = [...(await lire(SITE)).matchAll(/(?:src|href)="([^"]+\.js)"/g)].map((m) => new URL(m[1], SITE).href);
for (const script of aVoir) {
  const s = await lire(script);
  url ||= s.match(/https:\/\/[a-z0-9]{20}\.supabase\.co/)?.[0];
  cle ||= s.match(/sb_publishable_[A-Za-z0-9_-]{10,}|eyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/)?.[0];
  if (url && cle) break;
}
if (!url || !cle) throw new Error("Adresse ou clé publique introuvable sur le site en ligne.");

const { fichiers, bilan } = await collecter(createClient(url, cle), () => {});
// Réservées aux comptes connectés : absentes de la copie automatique, ce n'est pas une erreur.
const problemes = bilan.problemes.filter((p) => !p.startsWith("table favorite_boards : permission denied"));
if (!bilan.tables.countries || !bilan.tables.dossier_sections) problemes.push("Données principales vides : copie refusée.");
if (problemes.length) {
  console.error(problemes.join("\n"));
  process.exit(1); // on garde la copie précédente, et GitHub prévient par e-mail
}

rmSync(join(dossier, "donnees"), { recursive: true, force: true });
rmSync(join(dossier, "images"), { recursive: true, force: true });
for (const f of fichiers) {
  const chemin = resolve(dossier, f.nom);
  if (!chemin.startsWith(dossier + "/")) throw new Error(`Nom de fichier refusé : ${f.nom}`);
  mkdirSync(dirname(chemin), { recursive: true });
  // Une ligne par enregistrement : l'historique montre précisément ce qui a changé.
  const contenu = f.nom.startsWith("donnees/")
    ? `[\n${JSON.parse(new TextDecoder().decode(f.contenu)).map((l) => JSON.stringify(l)).join(",\n")}\n]\n`
    : f.contenu;
  writeFileSync(chemin, contenu);
}
console.log(`Sauvegarde faite : ${Object.values(bilan.tables).reduce((a, b) => a + b, 0)} lignes, ${bilan.images} images.`);
