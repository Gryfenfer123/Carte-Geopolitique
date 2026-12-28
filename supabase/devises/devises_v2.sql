-- devises_v2 (2026-12-28) — alerte « plusieurs taux » moins bruyante. Prérequis : devises_v1 exécutée. Idempotente, aucune donnée supprimée.
-- Constat après le premier relevé : une banque isolée qui publie pour 100 unités (yen, won, dong) déclenchait l'alerte.
-- Désormais : il faut AU MOINS DEUX sources écartées de plus de 5 %, sans compter les écarts d'un facteur 100 (unité différente).
create or replace function public.devises_mesurer_ecarts() returns void
language plpgsql security definer set search_path = public as $$
declare j jsonb := public.devises_lire('rates?base=USD&expand=providers');
begin
  update public.devises v set ecart_sources = s.ecart
  from (
    select l->>'quote' as code,
      case when count(*) filter (where r.ratio is not null and abs(r.ratio - 1) > 0.05) >= 2
        then max(abs(r.ratio - 1)) filter (where r.ratio is not null) else 0 end as ecart
    from jsonb_array_elements(j) l
    cross join lateral jsonb_array_elements(l->'providers') p
    cross join lateral (select (p->>'rate')::numeric / nullif((l->>'rate')::numeric, 0) as brut) b
    cross join lateral (select case
      when b.brut between 90 and 110 or b.brut between 0.009 and 0.011 then null else b.brut end as ratio) r
    where (p->>'date')::date >= (l->>'date')::date - 10
    group by 1
    having not bool_and(coalesce((p->>'excluded')::boolean, false)) -- parité officielle : pas d'alerte
  ) s where s.code = v.code;
  -- Les monnaies à parité officielle n'ont pas d'alerte.
  update public.devises v set ecart_sources = 0
  where v.code in (select l->>'quote' from jsonb_array_elements(j) l
    where (select bool_and(coalesce((p->>'excluded')::boolean, false)) from jsonb_array_elements(l->'providers') p));
end $$;
revoke all on function public.devises_mesurer_ecarts() from public, anon, authenticated;
