-- design_v12 — correction de design_v11 (2026-12-28) : Tô Lâm (Vietnam) cumule deux fonctions prises à des dates
-- différentes (secrétaire général du Parti : 2024 ; président : 2026). La date n'est pas affichée tant que Martin
-- n'a pas choisi laquelle montrer. Idempotente, sans suppression.
update public.country_leaders set start_date='2024-05-22', start_verified=false, synced_at=now()
where country_id='VNM' and name='Tô Lâm' and end_date is null and start_date='2026-04-07';
