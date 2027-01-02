-- images_v5 : couvertures Histoire et Droit d'origine inconnue remplacées (2027-01-01, demande de Martin, en attendant son choix).
-- Images déjà vérifiées (auteur, licence) : docs/sources/images.md, « Couvertures remplacées le 2026-12-28 ».
-- Les deux fiches ont déjà une ligne dans images_remplacees (images_v1) : la clé est élargie à l'ancienne adresse,
-- sinon la copie des adresses actuelles serait ignorée. Aucun fichier supprimé. Idempotente : ne remplace que ces deux
-- fichiers précis, jamais une couverture que Martin choisirait ensuite.
do $m$
begin
  if (select count(*) from information_schema.key_column_usage where table_schema = 'public' and table_name = 'images_remplacees'
      and constraint_name = 'images_remplacees_pkey') = 2 then
    alter table public.images_remplacees drop constraint images_remplacees_pkey;
    alter table public.images_remplacees add constraint images_remplacees_pkey primary key (table_name, row_id, ancienne_url);
  end if;
end $m$;
with n(court, fichier, url) as (values
  ('428a2e75', '1798506255567-ju59i5-image.jpg', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a7/Eug%C3%A8ne_Delacroix_-_La_libert%C3%A9_guidant_le_peuple.jpg/960px-Eug%C3%A8ne_Delacroix_-_La_libert%C3%A9_guidant_le_peuple.jpg'),
  ('2e9d4603', '1798506243335-o8tux3-image.jpg', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/54/Justitia-ffm001.jpg/960px-Justitia-ffm001.jpg')),
c as (select t.id, t.image_url, t.image_position, n.url from public.dossier_categories t
  join n on n.court = left(t.id::text, 8) and t.image_url like '%/' || n.fichier),
s as (insert into public.images_remplacees (table_name, row_id, ancienne_url, ancien_cadrage, nouvelle_url)
  select 'dossier_categories', id, image_url, image_position::text, url from c on conflict do nothing returning 1),
u as (update public.dossier_categories t set image_url = c.url, image_position = '50% 50%' from c where t.id = c.id returning 1)
select (select count(*) from s) as copiees, (select count(*) from u) as remplacees;
