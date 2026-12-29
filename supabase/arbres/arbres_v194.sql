-- arbres_v194 — demande n°3 (tâche arbres-05, « gère ça toi-même »), exécutée le 28/12/2026.
-- Supprime deux fiches d'arbre inutiles : « Palatinat-Deux-Ponts (Suède) » (doublon vide de
-- « Arbre Palatinat-Deux-Ponts (Suède) ») et « MAISON DE HABSBOURG » (1 fiche « Suite dans
-- l'unification », pas une personne). Sauvegardes avant suppression ; idempotente.
create table if not exists public.arbres_v194_sauvegarde_entries as select * from public.dossier_entries where id in ('a19ba0b6-9d7f-5121-837b-40cda646ea38','49c99143-99ac-47a6-a76e-0ed6d66ddae3');
create table if not exists public.arbres_v194_sauvegarde_members as select * from public.genealogy_members where owner_id in ('a19ba0b6-9d7f-5121-837b-40cda646ea38','49c99143-99ac-47a6-a76e-0ed6d66ddae3');
create table if not exists public.arbres_v194_sauvegarde_foreign_states as select * from public.genealogy_foreign_states where owner_id in ('a19ba0b6-9d7f-5121-837b-40cda646ea38','49c99143-99ac-47a6-a76e-0ed6d66ddae3');
delete from public.genealogy_foreign_states where owner_id in ('a19ba0b6-9d7f-5121-837b-40cda646ea38','49c99143-99ac-47a6-a76e-0ed6d66ddae3');
delete from public.genealogy_members where owner_id = '49c99143-99ac-47a6-a76e-0ed6d66ddae3' and owner_type = 'entry';
delete from public.dossier_entries where id in ('a19ba0b6-9d7f-5121-837b-40cda646ea38','49c99143-99ac-47a6-a76e-0ed6d66ddae3');
