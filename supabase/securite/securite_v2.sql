-- securite_v2 (2026-12-30) — prérequis : securite_v1 (aucune dépendance technique).
-- Retire des droits dont le site ne se sert pas. Aucune donnée touchée, lecture publique inchangée.
-- Retour arrière :
--   grant truncate, references, trigger on all tables in schema public to anon, authenticated;
--   grant insert, update, delete on all tables in schema public to anon;
--   grant execute on function public.profiles_role_guard(), public.rls_auto_enable(),
--     public.timeline_delete_orphan_event() to public, anon, authenticated;
--   alter function public.role_rank(text) reset search_path;
--   alter function public.garder_dates_fiche() reset search_path;
revoke truncate, references, trigger on all tables in schema public from anon, authenticated;
revoke insert, update, delete on all tables in schema public from anon;
revoke execute on function public.profiles_role_guard(), public.rls_auto_enable(),
  public.timeline_delete_orphan_event() from public, anon, authenticated;
alter function public.role_rank(text) set search_path = public;
alter function public.garder_dates_fiche() set search_path = public;
