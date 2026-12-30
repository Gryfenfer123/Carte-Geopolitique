// Vérifie que toute table créée par une migration est sauvegardée (ou explicitement ignorée), et que le .zip est lisible.
import { readdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { TABLES, IGNOREES } from "../../src/sauvegarde/tables.ts";
import { zip } from "../../src/sauvegarde/zip.ts";

const creees = new Set();
for (const f of readdirSync("supabase", { recursive: true })) {
  if (!String(f).endsWith(".sql")) continue;
  const sql = readFileSync(join("supabase", String(f)), "utf8").replace(/--.*$/gm, "");
  for (const m of sql.matchAll(/create table\s+(?:if not exists\s+)?(?:public\.)?"?([a-z_0-9]+)"?\s*(?:\(|as\b)/gi)) creees.add(m[1].toLowerCase());
}
const oubliees = [...creees].filter((t) => !TABLES.includes(t) && !IGNOREES.test(t));
if (oubliees.length) throw new Error(`Tables absentes de src/sauvegarde/tables.ts : ${oubliees.join(", ")}`);

const chemin = join(tmpdir(), "essai-sauvegarde.zip");
writeFileSync(chemin, Buffer.from(await zip([{ nom: "donnees/é.json", contenu: new TextEncoder().encode("[1]") }]).arrayBuffer()));
execFileSync("unzip", ["-tq", chemin]);
rmSync(chemin);
console.log(`✔ sauvegarde : ${creees.size} tables des migrations couvertes, archive lisible.`);
