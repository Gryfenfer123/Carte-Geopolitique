-- securite_v5 (2026-12-31) — prérequis : securite_v2.
-- 1. Retire à nouveau les droits inutiles sur les tables créées depuis securite_v2.
-- 2. Règle le défaut : une table créée ensuite ne donne plus ces droits d'elle-même.
--    Une nouvelle table reste lisible par défaut (RLS décide) ; les membres connectés gardent insert/update/delete.
-- 3. La liste des comptes n'est plus publique : chacun lit son profil, l'administrateur les lit tous.
-- Aucune donnée touchée. Idempotente.
-- Retour arrière :
--   alter default privileges for role postgres in schema public grant all on tables to anon, authenticated;
--   drop policy if exists profiles_select_soi_ou_admin on public.profiles;
--   create policy profiles_select_all on public.profiles for select using (true);
--   grant select on public.profiles to anon; grant insert, delete on public.profiles to authenticated;
revoke truncate, references, trigger on all tables in schema public from anon, authenticated;
revoke insert, update, delete on all tables in schema public from anon;

alter default privileges for role postgres in schema public
  revoke insert, update, delete, truncate, references, trigger on tables from anon;
alter default privileges for role postgres in schema public
  revoke truncate, references, trigger on tables from authenticated;

drop policy if exists profiles_select_all on public.profiles;
drop policy if exists profiles_select_soi_ou_admin on public.profiles;
create policy profiles_select_soi_ou_admin on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));
revoke select on public.profiles from anon;
revoke insert, delete on public.profiles from authenticated;
