-- acces_v7 : l'historique des rôles disparaît avec le compte (2027-01-01).
-- Pourquoi : l'essai de suppression dans la vraie base a montré que l'identifiant de la personne restait dans
-- role_changes. Un lien vers auth.users le supprime en cascade, que le compte soit supprimé par la personne ou par Supabase.
-- Idempotente ; aucune ligne supprimée à l'exécution (aucune ligne orpheline, vérifié avant). Essai : scripts/acces/test_suppression.sql.
do $m$
begin
  if not exists (select 1 from pg_constraint where conrelid = 'public.role_changes'::regclass and conname = 'role_changes_user_id_fkey') then
    alter table public.role_changes add constraint role_changes_user_id_fkey
      foreign key (user_id) references auth.users(id) on delete cascade;
  end if;
end $m$;
create index if not exists role_changes_user_id_idx on public.role_changes (user_id);  -- rend la cascade immédiate
