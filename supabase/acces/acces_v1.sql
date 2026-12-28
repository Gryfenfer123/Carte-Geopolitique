-- acces_v1 — Modération : les actions des contributeurs sont « en attente » jusqu'à validation ; journal de toutes les modifications ;
-- la structure (catégories, sections, groupes, pays, indicateurs…) est réservée aux administrateurs.
-- Demande de Martin, 2026-12-28 ; spec : docs/specs/moderation.md. Chantier acces. Prérequis : design_v5 exécuté (has_role / role_rank).
-- Idempotente. AUCUNE donnée supprimée : toutes les lignes existantes deviennent « validated ».
-- Retour arrière : voir docs/specs/moderation.md (§ Retour arrière) ; les anciennes règles étaient droits_insert = contributeur, droits_update/droits_delete = modérateur.
--
-- Contenu (modérable) : dossier_entries, genealogy_members, genealogy_relations, genealogy_member_statuses, genealogy_legend_items,
--   genealogy_foreign_states, timeline_events, timeline_items, timeline_event_fiches, timeline_placements.
-- Tout le reste (écriture) : administrateurs seulement.

-- 1) Contributions (regroupement) et journal ------------------------------------------------------------------------------------------
create table if not exists public.contributions (
  id uuid primary key default gen_random_uuid(),
  author uuid not null,
  root_table text not null,
  root_key text not null,
  label text,
  status text not null default 'en_attente' check (status in ('en_attente','appliquee','refusee')),
  opened_at timestamptz not null default now(),
  last_action_at timestamptz not null default now(),
  reviewed_by uuid,
  reviewed_at timestamptz,
  note text
);
create index if not exists contributions_status_idx on public.contributions (status, last_action_at desc);
create index if not exists contributions_author_idx on public.contributions (author, root_table, root_key, status);

create table if not exists public.journal_modifications (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  author uuid,
  author_role text,
  action text not null check (action in ('ajout','modification','suppression')),
  table_name text not null,
  row_key jsonb not null,
  label text,
  before jsonb,
  after jsonb,
  statut text not null check (statut in ('en_attente','appliquee','refusee')),
  contribution_id uuid references public.contributions(id) on delete set null,
  reviewed_by uuid,
  reviewed_at timestamptz,
  note text
);
create index if not exists journal_at_idx on public.journal_modifications (at desc);
create index if not exists journal_statut_idx on public.journal_modifications (statut, at desc);
create index if not exists journal_contribution_idx on public.journal_modifications (contribution_id);

alter table public.contributions enable row level security;
alter table public.journal_modifications enable row level security;
drop policy if exists contributions_select on public.contributions;
create policy contributions_select on public.contributions for select using (public.has_role('moderator') or author = auth.uid());
drop policy if exists journal_select on public.journal_modifications;
create policy journal_select on public.journal_modifications for select using (public.has_role('moderator') or author = auth.uid());
-- aucune règle d'écriture : seules les fonctions de ce fichier (security definer) écrivent ; personne ne peut effacer le journal.
revoke insert, update, delete, truncate on public.contributions, public.journal_modifications from anon, authenticated;

-- 2) Colonnes de validation sur les tables de contenu ----------------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['dossier_entries','genealogy_members','genealogy_relations','genealogy_member_statuses','genealogy_legend_items',
                           'genealogy_foreign_states','timeline_events','timeline_items','timeline_event_fiches','timeline_placements'] loop
    execute format('alter table public.%I add column if not exists validation text not null default %L', t, 'validated');
    execute format('alter table public.%I add column if not exists proposed_by uuid', t);
    execute format('alter table public.%I add column if not exists contribution_id uuid references public.contributions(id) on delete set null', t);
    if not exists (select 1 from pg_constraint where conname = t || '_validation_chk') then
      execute format('alter table public.%I add constraint %I check (validation in (%L,%L,%L))', t, t || '_validation_chk', 'validated','pending','rejected');
    end if;
  end loop;
end $$;

-- 3) Fonctions utilitaires --------------------------------------------------------------------------------------------------------------
create or replace function public.moderation_label(tbl text, rec jsonb) returns text
language sql immutable as $$
  select case tbl
    when 'dossier_entries' then coalesce(rec->>'type','entrée') || ' « ' || coalesce(rec->>'title','') || ' »'
    when 'genealogy_members' then 'Membre « ' || coalesce(rec->>'name','') || ' »'
    when 'genealogy_relations' then 'Lien (' || coalesce(rec->>'relation_type','') || ')'
    when 'genealogy_member_statuses' then 'Anneau de membre'
    when 'genealogy_legend_items' then 'Légende « ' || coalesce(rec->>'label','') || ' »'
    when 'genealogy_foreign_states' then 'Membre étranger'
    when 'timeline_events' then 'Événement « ' || coalesce(rec->>'title','') || ' »'
    when 'timeline_items' then 'Élément de frise « ' || coalesce(rec->>'title','') || ' »'
    when 'timeline_event_fiches' then 'Fiche liée à un événement'
    when 'timeline_placements' then 'Événement placé sur une frise'
    else tbl end;
$$;

-- Objet racine d'une action : le texte, l'arbre ou la frise concerné (sert à regrouper en une seule contribution).
create or replace function public.moderation_root(tbl text, rec jsonb, out root_table text, out root_key text, out root_label text)
language plpgsql stable security definer set search_path = public as $$
declare tree text;
begin
  if tbl = 'dossier_entries' then
    root_table := 'dossier_entries'; root_key := rec->>'id'; root_label := rec->>'title';
  elsif tbl in ('genealogy_members','genealogy_member_statuses','genealogy_legend_items','genealogy_foreign_states') then
    tree := rec->>'owner_id';
  elsif tbl = 'genealogy_relations' then
    select owner_id into tree from public.genealogy_members where id = (rec->>'member_a_id')::uuid;
  else
    root_table := 'timeline'; root_key := '*'; root_label := 'Frises : événements et éléments';
  end if;
  if tree is not null then
    root_table := 'dossier_entries'; root_key := tree;
    select 'Arbre « ' || title || ' »' into root_label from public.dossier_entries where id::text = tree;
  end if;
  if root_table is null then root_table := tbl; root_key := coalesce(rec->>'id','*'); root_label := tbl; end if;
  if tbl = 'dossier_entries' then root_label := public.moderation_label(tbl, rec); end if;
end $$;

create or replace function public.moderation_contribution(p_author uuid, rt text, rk text, lbl text) returns uuid
language plpgsql security definer set search_path = public as $$
declare cid uuid;
begin
  select id into cid from public.contributions
   where author = p_author and root_table = rt and root_key = rk and status = 'en_attente' and last_action_at > now() - interval '30 minutes'
   order by last_action_at desc limit 1;
  if cid is null then
    insert into public.contributions (author, root_table, root_key, label) values (p_author, rt, rk, lbl) returning id into cid;
  else
    update public.contributions set last_action_at = now() where id = cid;
  end if;
  return cid;
end $$;

-- Condition SQL « cette ligne = cette clé » à partir de la clé JSON.
create or replace function public.moderation_where(key jsonb, alias text default 't') returns text
language sql immutable as $$
  select string_agg(format('%I.%I::text = %L', alias, k, key->>k), ' and ') from jsonb_object_keys(key) k;
$$;

-- 4) Déclencheur : met en attente ce que fait un contributeur, journalise tout -------------------------------------------------------
-- Arguments : (1) colonnes de STRUCTURE (changer = réservé aux administrateurs), (2) colonnes de MISE EN PAGE (ignorées, non journalisées),
--             (3) colonnes de la clé primaire.
create or replace function public.moderation_trigger() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  protegees text[] := string_to_array(coalesce(TG_ARGV[0], ''), ',');
  ignorees  text[] := string_to_array(coalesce(TG_ARGV[1], ''), ',');
  cles      text[] := string_to_array(TG_ARGV[2], ',');
  moderation text[] := array['validation','proposed_by','contribution_id'];
  rk int; rank_contrib int := public.role_rank('contributor'); rank_mod int := public.role_rank('moderator'); rank_admin int := public.role_rank('admin');
  rrole text;
  rec_new jsonb; rec_old jsonb; k text; key jsonb;
  chg_keys text[]; chg_before jsonb; chg_after jsonb; chg_hors_mise_en_page text[];
  root record; cid uuid; existe boolean; lbl text; staff boolean;
begin
  if uid is null or current_setting('app.moderation_apply', true) = 'on' then
    return case TG_OP when 'DELETE' then OLD else NEW end;  -- scripts d'administration / validation : pas de mise en attente
  end if;
  select role, public.role_rank(role) into rrole, rk from public.profiles where id = uid;
  rk := coalesce(rk, 0);
  staff := rk >= rank_mod;

  if TG_OP <> 'DELETE' then rec_new := to_jsonb(NEW); end if;
  if TG_OP <> 'INSERT' then rec_old := to_jsonb(OLD); end if;
  select jsonb_object_agg(c, coalesce(rec_new, rec_old)->c) into key from unnest(cles) c;
  lbl := public.moderation_label(TG_TABLE_NAME, coalesce(rec_new, rec_old));

  ---------------------------------------------------------------- AJOUT
  if TG_OP = 'INSERT' then
    -- un « upsert » sur une ligne existante est en réalité une modification : elle sera traitée par la branche UPDATE
    execute format('select exists (select 1 from public.%I t where %s)', TG_TABLE_NAME, public.moderation_where(key)) into existe;
    if existe then return NEW; end if;
    if staff then
      NEW.validation := 'validated';
      insert into public.journal_modifications (author, author_role, action, table_name, row_key, label, after, statut)
        values (uid, rrole, 'ajout', TG_TABLE_NAME, key, lbl, rec_new - 'history', 'appliquee');
      return NEW;
    end if;
    -- contributeur
    NEW.validation := 'pending'; NEW.proposed_by := uid;
    select * into root from public.moderation_root(TG_TABLE_NAME, rec_new);
    cid := public.moderation_contribution(uid, root.root_table, root.root_key, root.root_label);
    NEW.contribution_id := cid;
    insert into public.journal_modifications (author, author_role, action, table_name, row_key, label, after, statut, contribution_id)
      values (uid, rrole, 'ajout', TG_TABLE_NAME, key, lbl, rec_new - 'history', 'en_attente', cid);
    return NEW;
  end if;

  ---------------------------------------------------------------- MODIFICATION
  if TG_OP = 'UPDATE' then
    select array_agg(j.key), jsonb_object_agg(j.key, rec_old->j.key), jsonb_object_agg(j.key, j.value)
      into chg_keys, chg_before, chg_after
      from jsonb_each(rec_new) j
     where rec_old->j.key is distinct from j.value and j.key <> all (moderation);
    if chg_keys is null then return NEW; end if;                       -- rien de changé
    if chg_keys && protegees and rk < rank_admin then
      raise exception 'Modifier la structure (emplacement, rattachement) est réservé aux administrateurs.' using errcode = '42501';
    end if;
    select array_agg(c) into chg_hors_mise_en_page from unnest(chg_keys) c where c <> all (ignorees);
    if chg_hors_mise_en_page is null then                               -- seulement de la mise en page
      if rk < rank_mod then return OLD; end if;                         -- un contributeur ne déplace pas les cartes
      return NEW;
    end if;
    chg_before := chg_before - ignorees; chg_after := chg_after - ignorees;
    if staff then
      insert into public.journal_modifications (author, author_role, action, table_name, row_key, label, before, after, statut)
        values (uid, rrole, 'modification', TG_TABLE_NAME, key, lbl, chg_before - 'history', chg_after - 'history', 'appliquee');
      return NEW;
    end if;
    -- contributeur modifiant SA propre ligne encore en attente : la ligne reste en attente, le journal garde l'état courant
    if OLD.validation = 'pending' and OLD.proposed_by = uid then
      NEW.validation := 'pending'; NEW.proposed_by := OLD.proposed_by; NEW.contribution_id := OLD.contribution_id;
      update public.journal_modifications set after = rec_new - 'history'
       where table_name = TG_TABLE_NAME and row_key = key and action = 'ajout' and statut = 'en_attente' and contribution_id = OLD.contribution_id;
      update public.contributions set last_action_at = now() where id = OLD.contribution_id;
      return NEW;
    end if;
    -- contributeur modifiant une ligne validée : proposition, la ligne d'origine ne bouge pas
    select * into root from public.moderation_root(TG_TABLE_NAME, rec_old);
    cid := public.moderation_contribution(uid, root.root_table, root.root_key, root.root_label);
    insert into public.journal_modifications (author, author_role, action, table_name, row_key, label, before, after, statut, contribution_id)
      values (uid, rrole, 'modification', TG_TABLE_NAME, key, lbl, chg_before - 'history', chg_after - 'history', 'en_attente', cid);
    return OLD;
  end if;

  ---------------------------------------------------------------- SUPPRESSION
  if staff then
    insert into public.journal_modifications (author, author_role, action, table_name, row_key, label, before, statut)
      values (uid, rrole, 'suppression', TG_TABLE_NAME, key, lbl, rec_old - 'history', 'appliquee');
    return OLD;
  end if;
  if OLD.validation = 'pending' and OLD.proposed_by = uid then          -- il retire sa propre ligne en attente
    update public.journal_modifications set statut = 'refusee', note = 'Retiré par son auteur', reviewed_at = now()
     where table_name = TG_TABLE_NAME and row_key = key and statut = 'en_attente' and author = uid;
    return OLD;
  end if;
  select * into root from public.moderation_root(TG_TABLE_NAME, rec_old);
  cid := public.moderation_contribution(uid, root.root_table, root.root_key, root.root_label);
  insert into public.journal_modifications (author, author_role, action, table_name, row_key, label, before, statut, contribution_id)
    values (uid, rrole, 'suppression', TG_TABLE_NAME, key, lbl, rec_old - 'history', 'en_attente', cid);
  return null;                                                          -- la ligne n'est pas supprimée avant validation
end $$;

do $$
declare r record;
begin
  for r in select * from (values
    ('dossier_entries',          'section_id,category_id,owner_type,owner_id,type', 'history,updated_at,favorite', 'id'),
    ('genealogy_members',        'owner_type,owner_id',                              'pos_x,pos_y',                 'id'),
    ('genealogy_relations',      '',                                                 '',                            'id'),
    ('genealogy_member_statuses','owner_type,owner_id',                              'position',                    'id'),
    ('genealogy_legend_items',   'owner_type,owner_id',                              'position',                    'id'),
    ('genealogy_foreign_states', 'owner_type,owner_id,member_id',                    'pos_x,pos_y,updated_at',      'member_id,owner_type,owner_id'),
    ('timeline_events',          '',                                                 'updated_at,sort_key',         'id'),
    ('timeline_items',           'owner_type,owner_id',                              'position',                    'id'),
    ('timeline_event_fiches',    '',                                                 '',                            'entry_id'),
    ('timeline_placements',      'frise_entry_id',                                   'side,stem_length',            'frise_entry_id,event_id')
  ) as v(t, protegees, ignorees, cles) loop
    execute format('drop trigger if exists moderation_trg on public.%I', r.t);
    execute format('create trigger moderation_trg before insert or update or delete on public.%I for each row execute function public.moderation_trigger(%L, %L, %L)',
                   r.t, r.protegees, r.ignorees, r.cles);
  end loop;
end $$;

-- 5) Valider / refuser une contribution (modérateur ou administrateur) ---------------------------------------------------------------
create or replace function public.valider_contribution(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare l record; sets text; cond text;
begin
  if not public.has_role('moderator') then raise exception 'Réservé aux modérateurs et administrateurs.' using errcode = '42501'; end if;
  perform set_config('app.moderation_apply', 'on', true);
  for l in select * from public.journal_modifications where contribution_id = p_id and statut = 'en_attente' order by id loop
    cond := public.moderation_where(l.row_key);
    if l.action = 'ajout' then
      execute format('update public.%I t set validation = %L where %s', l.table_name, 'validated', cond);
    elsif l.action = 'modification' then
      select string_agg(format('%I = s.%I', k, k), ', ') into sets from jsonb_object_keys(l.after) k;
      execute format('update public.%I t set %s from (select * from jsonb_populate_record(null::public.%I, %L::jsonb)) s where %s',
                     l.table_name, sets, l.table_name, l.after, cond);
    else
      execute format('delete from public.%I t where %s', l.table_name, cond);
    end if;
  end loop;
  update public.journal_modifications set statut = 'appliquee', reviewed_by = auth.uid(), reviewed_at = now() where contribution_id = p_id and statut = 'en_attente';
  update public.contributions set status = 'appliquee', reviewed_by = auth.uid(), reviewed_at = now() where id = p_id;
  perform set_config('app.moderation_apply', 'off', true);
end $$;

create or replace function public.refuser_contribution(p_id uuid, p_note text default null) returns void
language plpgsql security definer set search_path = public as $$
declare l record;
begin
  if not public.has_role('moderator') then raise exception 'Réservé aux modérateurs et administrateurs.' using errcode = '42501'; end if;
  perform set_config('app.moderation_apply', 'on', true);
  for l in select * from public.journal_modifications where contribution_id = p_id and statut = 'en_attente' and action = 'ajout' loop
    execute format('update public.%I t set validation = %L where %s', l.table_name, 'rejected', public.moderation_where(l.row_key));
  end loop;
  update public.journal_modifications set statut = 'refusee', reviewed_by = auth.uid(), reviewed_at = now(), note = p_note where contribution_id = p_id and statut = 'en_attente';
  update public.contributions set status = 'refusee', reviewed_by = auth.uid(), reviewed_at = now(), note = p_note where id = p_id;
  perform set_config('app.moderation_apply', 'off', true);
end $$;

revoke all on function public.valider_contribution(uuid), public.refuser_contribution(uuid, text) from public, anon;
grant execute on function public.valider_contribution(uuid), public.refuser_contribution(uuid, text) to authenticated;

-- 6) Règles d'accès (RLS) ---------------------------------------------------------------------------------------------------------------
do $$
declare t text; p record;
begin
  -- 6a) contenu : le contributeur écrit (le déclencheur met en attente) ; lecture = validé pour tous, en attente pour l'auteur et les modérateurs
  foreach t in array array['dossier_entries','genealogy_members','genealogy_relations','genealogy_member_statuses','genealogy_legend_items',
                           'genealogy_foreign_states','timeline_events','timeline_items','timeline_event_fiches','timeline_placements'] loop
    for p in select policyname from pg_policies where schemaname = 'public' and tablename = t and cmd = 'SELECT' loop
      execute format('drop policy %I on public.%I', p.policyname, t);
    end loop;
    execute format('create policy moderation_select on public.%I for select using (validation = %L or public.has_role(%L) or proposed_by = auth.uid())', t, 'validated', 'moderator');
    execute format('drop policy if exists droits_insert on public.%I', t);
    execute format('create policy droits_insert on public.%I for insert with check (public.has_role(%L))', t, 'contributor');
    execute format('drop policy if exists droits_update on public.%I', t);
    execute format('create policy droits_update on public.%I for update using (public.has_role(%L)) with check (public.has_role(%L))', t, 'contributor', 'contributor');
    execute format('drop policy if exists droits_delete on public.%I', t);
    execute format('create policy droits_delete on public.%I for delete using (public.has_role(%L))', t, 'contributor');
  end loop;
  -- 6b) tout le reste : écriture réservée aux administrateurs (structure, pays, groupes, indicateurs, carte, sources…)
  for p in select tablename, policyname, cmd from pg_policies
            where schemaname = 'public' and policyname in ('droits_insert','droits_update','droits_delete')
              and tablename <> all (array['dossier_entries','genealogy_members','genealogy_relations','genealogy_member_statuses','genealogy_legend_items',
                                          'genealogy_foreign_states','timeline_events','timeline_items','timeline_event_fiches','timeline_placements']) loop
    if p.cmd = 'INSERT' then
      execute format('alter policy %I on public.%I with check (public.has_role(%L))', p.policyname, p.tablename, 'admin');
    elsif p.cmd = 'UPDATE' then
      execute format('alter policy %I on public.%I using (public.has_role(%L)) with check (public.has_role(%L))', p.policyname, p.tablename, 'admin', 'admin');
    else
      execute format('alter policy %I on public.%I using (public.has_role(%L))', p.policyname, p.tablename, 'admin');
    end if;
  end loop;
end $$;
