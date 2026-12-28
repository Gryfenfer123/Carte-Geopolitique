-- acces_v4 (2026-12-28) — fermer l'appel direct (API) aux fonctions de déclencheur des comptes.
-- Conseil du contrôle de sécurité Supabase : handle_new_user() et profiles_champs_proteges() ne servent qu'aux
-- déclencheurs (qui continuent de fonctionner : le droit d'exécution n'est pas vérifié au déclenchement).
-- Idempotente, non destructive. Retour arrière : grant execute on function … to public;
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.profiles_champs_proteges() from public, anon, authenticated;
