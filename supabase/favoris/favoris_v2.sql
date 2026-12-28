-- favoris_v2 — Favoris strictement personnels : retrait des droits inutiles (demande de Martin, 2026-12-28).
-- Prérequis : favoris_v1. Idempotente, sans suppression de données. Ne touche que favorite_boards.
--
-- Les règles par ligne (favoris_v1) ne s'appliquent pas à TRUNCATE : on retire ce droit, et les autres
-- droits dont le site ne se sert pas. Il reste : lire, créer, modifier — chacun sa seule ligne.

revoke all on public.favorite_boards from public, anon;
revoke delete, truncate, references, trigger on public.favorite_boards from authenticated;
grant select, insert, update on public.favorite_boards to authenticated;
