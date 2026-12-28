-- devises_v1 (2026-12-28) — taux de change : stockage de l'historique et actualisation quotidienne automatique.
-- Prérequis : aucun. Idempotente. AJOUT seulement (aucune donnée ni règle existante touchée).
--
-- Source : Frankfurter (https://api.frankfurter.dev/v2), taux officiels de banques centrales, moyenne des
-- publications (voir docs/sources/devises.md). La base interroge le service elle-même : pg_cron + extension http.
-- Stockage : « combien d'unités de la devise vaut 1 dollar US », une ligne par devise et par année
-- (clé du jour « MMJJ »). Le site en déduit n'importe quelle paire.

create extension if not exists http with schema extensions;
create extension if not exists pg_cron;

create table if not exists public.devises (
  code text primary key check (code ~ '^[A-Z]{3}$'),
  nom_en text not null,
  debut date,                 -- premier jour stocké
  fin date,                   -- dernier jour publié
  ecart_sources numeric,      -- écart relatif maximal entre banques centrales au dernier relevé (0.12 = 12 %)
  maj timestamptz not null default now()
);

create table if not exists public.taux_devises (
  devise text not null check (devise ~ '^[A-Z]{3}$'),
  annee int not null,
  valeurs jsonb not null,
  primary key (devise, annee)
);

-- Une seule ligne : quand a eu lieu la dernière actualisation réussie, et la dernière tentative.
create table if not exists public.devises_etat (
  id int primary key default 1 check (id = 1),
  derniere_reussite timestamptz,
  derniere_tentative timestamptz,
  erreur text
);
insert into public.devises_etat (id) values (1) on conflict do nothing;

alter table public.devises enable row level security;
alter table public.taux_devises enable row level security;
alter table public.devises_etat enable row level security;
-- Lecture publique ; AUCUNE règle d'écriture : seule la fonction d'actualisation (propriétaire) écrit.
drop policy if exists devises_lecture on public.devises;
create policy devises_lecture on public.devises for select using (true);
drop policy if exists taux_devises_lecture on public.taux_devises;
create policy taux_devises_lecture on public.taux_devises for select using (true);
drop policy if exists devises_etat_lecture on public.devises_etat;
create policy devises_etat_lecture on public.devises_etat for select using (true);

-- Appel du service. Toute réponse anormale lève une erreur : rien n'est alors écrit.
create or replace function public.devises_lire(chemin text) returns jsonb
language plpgsql set search_path = public, extensions as $$
declare r extensions.http_response; j jsonb;
begin
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT', '60');
  r := extensions.http_get('https://api.frankfurter.dev/v2/' || chemin);
  if r.status <> 200 then raise exception 'service de taux : réponse %', r.status; end if;
  j := r.content::jsonb;
  if jsonb_typeof(j) <> 'array' then raise exception 'service de taux : réponse illisible'; end if;
  return j;
end $$;

-- Charge la période demandée (par tranches d'un an) et complète l'existant sans jamais effacer.
create or replace function public.devises_charger(depuis date, jusqua date) returns int
language plpgsql security definer set search_path = public as $$
declare d date := depuis; f date; j jsonb; total int := 0; n int;
begin
  while d <= jusqua loop
    f := least(jusqua, make_date(extract(year from d)::int, 12, 31));
    j := public.devises_lire(format('rates?base=USD&from=%s&to=%s', d, f));
    insert into public.taux_devises as t (devise, annee, valeurs)
      select x.quote, extract(year from x.date)::int, jsonb_object_agg(to_char(x.date, 'MMDD'), x.rate)
      from jsonb_to_recordset(j) as x(date date, quote text, rate numeric)
      where x.rate > 0 and x.quote in (select code from public.devises)
      group by 1, 2
    on conflict (devise, annee) do update set valeurs = t.valeurs || excluded.valeurs;
    get diagnostics n = row_count;
    total := total + n;
    d := f + 1;
  end loop;
  -- Le dollar est le pivot : il n'est pas renvoyé par le service, il vaut 1 par définition.
  update public.devises v set
    debut = s.debut, fin = s.fin, maj = now()
  from (
    select devise,
      min(to_date(annee::text || k, 'YYYYMMDD')) debut,
      max(to_date(annee::text || k, 'YYYYMMDD')) fin
    from public.taux_devises, lateral jsonb_object_keys(valeurs) k group by devise
  ) s where s.devise = v.code;
  return total;
end $$;

-- Liste des monnaies (les métaux et cryptomonnaies du service sont écartés).
create or replace function public.devises_lister() returns void
language plpgsql security definer set search_path = public as $$
begin
  insert into public.devises (code, nom_en)
    select x.iso_code, x.name
    from jsonb_to_recordset(public.devises_lire('currencies')) as x(iso_code text, name text, type text)
    where x.type = 'currency' and x.iso_code ~ '^[A-Z]{3}$'
  on conflict (code) do update set nom_en = excluded.nom_en;
end $$;

-- Écart entre les banques centrales : signale les monnaies à plusieurs taux (contrôles des changes…).
-- Une monnaie dont toutes les sources sont écartées suit une parité officielle : pas d'alerte.
create or replace function public.devises_mesurer_ecarts() returns void
language plpgsql security definer set search_path = public as $$
declare j jsonb := public.devises_lire('rates?base=USD&expand=providers');
begin
  update public.devises v set ecart_sources = s.ecart
  from (
    select l->>'quote' as code,
      case when bool_and(coalesce((p->>'excluded')::boolean, false)) then 0
        else max(abs((p->>'rate')::numeric / nullif((l->>'rate')::numeric, 0) - 1)) end as ecart
    from jsonb_array_elements(j) l, jsonb_array_elements(l->'providers') p
    where (p->>'date')::date >= (l->>'date')::date - 10
    group by 1
  ) s where s.code = v.code;
end $$;

-- Actualisation quotidienne. En cas d'échec, les dernières valeurs valides restent ; l'erreur est notée.
create or replace function public.devises_actualiser() returns text
language plpgsql security definer set search_path = public as $$
declare depuis date; lignes int; msg text;
begin
  update public.devises_etat set derniere_tentative = now() where id = 1;
  begin
    -- Les 20 derniers jours (publications tardives et corrections), ou depuis la dernière réussite si plus ancienne.
    select least(current_date - 20, coalesce(derniere_reussite::date - 5, current_date - 20)) into depuis
      from public.devises_etat where id = 1;
    perform public.devises_lister();
    lignes := public.devises_charger(depuis, current_date);
    if lignes = 0 then raise exception 'service de taux : aucune valeur reçue'; end if;
  exception when others then
    get stacked diagnostics msg = message_text;
    update public.devises_etat set erreur = left(msg, 300) where id = 1;
    return 'échec : ' || msg;
  end;
  update public.devises_etat set derniere_reussite = now(), erreur = null where id = 1;
  begin
    perform public.devises_mesurer_ecarts();
  exception when others then null; -- l'alerte d'écart n'empêche pas l'actualisation
  end;
  return 'ok : ' || lignes || ' lignes';
end $$;

-- Personne depuis le site ne peut déclencher ces fonctions.
revoke all on function public.devises_lire(text) from public, anon, authenticated;
revoke all on function public.devises_charger(date, date) from public, anon, authenticated;
revoke all on function public.devises_lister() from public, anon, authenticated;
revoke all on function public.devises_mesurer_ecarts() from public, anon, authenticated;
revoke all on function public.devises_actualiser() from public, anon, authenticated;

-- Deux passages par jour (heures UTC) : le second rattrape un échec du premier.
select cron.schedule('devises-actualisation', '23 5,17 * * *', 'select public.devises_actualiser()');
