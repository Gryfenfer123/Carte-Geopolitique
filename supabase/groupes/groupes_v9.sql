-- groupes_v9 — correction de deux précisions de date de groupes_v8 (chantier « groupes », 2026-12-27).
-- Pourquoi : deux détails (adhésion du Yémen à la Ligue arabe, élargissement d'Alma-Ata de la CEI) n'avaient
-- pas de source de référence dans mon relevé : « dans le doute on n'écrit pas ». On garde le fait sourcé.
-- Idempotente, non destructive (deux textes mis à jour).
update groups set founded_note = 'Accord de Minsk du 8 décembre 1991.'
 where name = 'CEI (Communauté des États indépendants)' and kind = 'organisation';
update groups set founded_note = 'Pacte de la Ligue des États arabes signé au Caire le 22 mars 1945. Siège au Caire.'
 where name = 'Ligue arabe' and kind = 'organisation';
