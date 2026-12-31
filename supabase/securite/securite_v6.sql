-- securite_v6 (2026-12-31) — prérequis : securite_v5. Corrige securite_v5.
-- La règle de lecture de `profiles` écrite en v5 contenait des sous-requêtes « (select …) ». Comme la règle
-- profiles_update_self relit elle-même `profiles`, Postgres refusait toute modification d'un profil
-- (« infinite recursion detected »). Même règle, sans sous-requête : ne pas les remettre.
-- Aucune donnée touchée. Idempotente. Retour arrière : voir securite_v5.
drop policy if exists profiles_select_soi_ou_admin on public.profiles;
create policy profiles_select_soi_ou_admin on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_admin());
