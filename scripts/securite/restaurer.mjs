// Fabrique le fichier SQL qui remet une copie dans une base VIDE. Ne se connecte à rien.
// Usage : node restaurer.mjs <dossier de la copie> > restauration.sql
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const dossier = process.argv[2] ?? ".";
const [avant, apres] = readFileSync(join(dossier, "structure.sql"), "utf8").split("-- @donnees\n");
if (!apres) throw new Error("structure.sql incomplet.");
const sql = ["\\set ON_ERROR_STOP on", "begin;", avant];
for (const f of readdirSync(join(dossier, "donnees")).filter((f) => f.endsWith(".json")).sort()) {
  const table = f.slice(0, -5);
  if (!/^[a-z0-9_]+$/.test(table)) throw new Error(`Nom refusé : ${f}`);
  const json = readFileSync(join(dossier, "donnees", f), "utf8");
  if (!JSON.parse(json).length) continue;
  const marque = "$sauvegarde$";
  if (json.includes(marque)) throw new Error(`${f} contient la marque de séparation.`);
  // Les colonnes calculées par la base sont laissées à la base.
  sql.push(`do $charger$
declare colonnes text;
  inconnues text;
begin
  -- Une colonne ajoutée après le plan serait perdue sans le dire : on arrête plutôt.
  select string_agg(k, ', ') into inconnues from json_object_keys((${marque}${JSON.stringify(JSON.parse(json)[0])}${marque})::json) k
    where not exists (select 1 from pg_attribute where attrelid = 'public.${table}'::regclass and attname = k and not attisdropped);
  if inconnues is not null then raise exception 'structure.sql est en retard : colonnes inconnues dans ${table} (%)', inconnues; end if;
  select string_agg(quote_ident(attname), ',' order by attnum) into colonnes from pg_attribute
    where attrelid = 'public.${table}'::regclass and attnum > 0 and not attisdropped and attgenerated = '';
  execute format('insert into public.${table} (%s) overriding system value select %s from json_populate_recordset(null::public.${table}, $1)', colonnes, colonnes)
    using ${marque}${json}${marque}::json;
end $charger$;`);
}
// Les compteurs reprennent après le plus grand numéro restauré.
sql.push(`do $compteurs$
declare r record;
begin
  for r in select c.relname as t, a.attname as col, pg_get_serial_sequence(format('public.%I', c.relname), a.attname) as s
    from pg_class c join pg_attribute a on a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped
    where c.relnamespace = 'public'::regnamespace and c.relkind = 'r' loop
    if r.s is not null then
      execute format('select setval(%L, coalesce((select max(%I) from public.%I), 0) + 1, false)', r.s, r.col, r.t);
    end if;
  end loop;
end $compteurs$;`);
sql.push(apres, "commit;");
process.stdout.write(sql.join("\n") + "\n");
