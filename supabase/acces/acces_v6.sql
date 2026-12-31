-- acces_v6 — Modération : ce que fait un contributeur reste « en attente » jusqu'à validation ; journal de toutes les modifications ;
-- la structure (catégories, sections, groupes, pays, liste des indicateurs…) est réservée aux administrateurs.
-- Demande de Martin, 2026-12-28 ; spec : docs/specs/moderation.md. Écrite d'abord sous le nom acces_v1, jamais exécutée ; renumérotée v6
-- le 2026-12-31 parce qu'elle remplace deux fonctions de acces_v5 (export et suppression de compte) et doit donc passer après.
-- Idempotente. AUCUNE donnée supprimée : toutes les lignes existantes deviennent « validated ».
--
-- Contenu modérable (10 tables) : dossier_entries, genealogy_members, genealogy_relations, genealogy_member_statuses,
--   genealogy_legend_items, genealogy_foreign_states, timeline_events, timeline_items, timeline_event_fiches, timeline_placements.
-- Structure (liste au § 6b) : administrateurs. Tout le reste : modérateurs et administrateurs.

-- 1) Contributions (regroupement) et journal ------------------------------------------------------------------------------------------
create table if not exists public.contributions (
  id uuid primary key default gen_random_uuid(),
  author uuid,                       -- vidé si la personne supprime son compte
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
language sql immutable set search_path to '' as $$
  select case tbl
    when 'dossier_entries' then (case rec->>'type' when 'text' then 'Fiche' when 'photo' then 'Photo' when 'hemicycle' then 'Hémicycle' when 'frise' then 'Frise' when 'genealogy' then 'Arbre' else coalesce(rec->>'type','Entrée') end) || ' « ' || coalesce(rec->>'title','') || ' »'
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
    update public.contributions set last_action_at = clock_timestamp() where id = cid;
  end if;
  return cid;
end $$;

-- Condition SQL « cette ligne = cette clé » à partir de la clé JSON.
create or replace function public.moderation_where(key jsonb, alias text default 't') returns text
language sql immutable set search_path to '' as $$
  select string_agg(format('%I.%I = %L', alias, k, key->>k), ' and ') from jsonb_object_keys(key) k;
$$;

-- 4) Déclencheur : met en attente ce que fait un contributeur, journalise tout -------------------------------------------------------
-- Arguments : (1) colonnes de STRUCTURE (changer = réservé aux administrateurs), (2) colonnes de MISE EN PAGE (ignorées, non journalisées),
--             (3) colonnes de la clé primaire.
-- Avant l'écriture : décide (appliquer, mettre en attente, refuser). Après un ajout : l'inscrit au journal (après seulement, pour ne pas
-- journaliser un « ajouter ou modifier » qui se révèle être une modification).
-- « app.moderation_apply » n'est posé que par les fonctions de ce fichier : aucune fonction ouverte au navigateur ne permet de le choisir.
create or replace function public.moderation_trigger() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  protegees text[] := string_to_array(coalesce(TG_ARGV[0], ''), ',');
  ignorees  text[] := string_to_array(coalesce(TG_ARGV[1], ''), ',');
  cles      text[] := string_to_array(TG_ARGV[2], ',');
  techniques text[] := array['validation','proposed_by','contribution_id','created_by','created_at','history'];
  rk int; rrole text; staff boolean; a_soi boolean; cascade boolean := pg_trigger_depth() > 1;
  rec_new jsonb; rec_old jsonb; key jsonb; lbl text; fixes jsonb;
  chg_keys text[]; chg_before jsonb; chg_after jsonb;
  root record; cid uuid;
begin
  if current_setting('app.moderation_apply', true) = 'refus' and TG_OP = 'DELETE' and TG_TABLE_NAME = 'timeline_events' then
    return null;  -- retirer un rattachement refusé ne doit pas emporter l'événement publié
  end if;
  if uid is null or current_setting('app.moderation_apply', true) in ('on', 'refus') then
    return case TG_OP when 'DELETE' then OLD else NEW end;  -- scripts d'administration / validation : pas de mise en attente
  end if;
  select role, public.role_rank(role) into rrole, rk from public.profiles where id = uid;
  rk := coalesce(rk, 0);
  staff := rk >= public.role_rank('moderator');

  if TG_OP <> 'DELETE' then rec_new := to_jsonb(NEW); end if;
  if TG_OP <> 'INSERT' then rec_old := to_jsonb(OLD); end if;
  select jsonb_object_agg(c, coalesce(rec_old, rec_new)->c) into key from unnest(cles) c;
  lbl := public.moderation_label(TG_TABLE_NAME, coalesce(rec_new, rec_old));

  ---------------------------------------------------------------- AJOUT
  if TG_OP = 'INSERT' and TG_WHEN = 'BEFORE' then
    if staff then
      NEW.validation := 'validated'; NEW.proposed_by := null; NEW.contribution_id := null;
      return NEW;
    end if;
    select * into root from public.moderation_root(TG_TABLE_NAME, rec_new);
    NEW := jsonb_populate_record(NEW, jsonb_build_object('created_by', uid));  -- on ne signe pas à la place d'un autre
    NEW.validation := 'pending'; NEW.proposed_by := uid;
    NEW.contribution_id := public.moderation_contribution(uid, root.root_table, root.root_key, root.root_label);
    return NEW;
  end if;
  if TG_OP = 'INSERT' then  -- AFTER
    insert into public.journal_modifications (author, author_role, action, table_name, row_key, label, after, statut, contribution_id)
      values (uid, rrole, 'ajout', TG_TABLE_NAME, key, lbl, rec_new - techniques, case when staff then 'appliquee' else 'en_attente' end, NEW.contribution_id);
    return null;
  end if;

  a_soi := OLD.validation = 'pending' and OLD.proposed_by is not distinct from uid;

  ---------------------------------------------------------------- MODIFICATION
  if TG_OP = 'UPDATE' then
    -- personne ne change à la main l'état de validation : seules les fonctions du § 5 le font
    NEW.validation := OLD.validation; NEW.proposed_by := OLD.proposed_by; NEW.contribution_id := OLD.contribution_id;
    if not staff then
      select jsonb_object_agg(c, rec_old->c) into fixes from unnest(array['created_by','created_at']) c where rec_old ? c;
      if fixes is not null then NEW := jsonb_populate_record(NEW, fixes); end if;
    end if;
    rec_new := to_jsonb(NEW);
    select array_agg(j.key), jsonb_object_agg(j.key, rec_old->j.key), jsonb_object_agg(j.key, j.value)
      into chg_keys, chg_before, chg_after
      from jsonb_each(rec_new) j
     where rec_old->j.key is distinct from j.value;
    if chg_keys is null then return NEW; end if;                        -- rien de changé
    if chg_keys && (protegees || cles) and rk < public.role_rank('admin') then
      raise exception 'Modifier la structure (emplacement, rattachement) est réservé aux administrateurs.' using errcode = '42501';
    end if;
    if chg_keys <@ (ignorees || techniques) then                        -- seulement de la mise en page
      if staff or a_soi then return NEW; end if;
      return OLD;                                                       -- un contributeur ne déplace pas ce qui est publié
    end if;
    chg_before := chg_before - ignorees - techniques; chg_after := chg_after - ignorees - techniques;
    -- « cascade » : la base vide un lien vers un élément supprimé ; l'annuler casserait la cohérence
    if staff or (cascade and not a_soi) then
      insert into public.journal_modifications (author, author_role, action, table_name, row_key, label, before, after, statut)
        values (uid, rrole, 'modification', TG_TABLE_NAME, key, lbl, chg_before, chg_after, 'appliquee');
      return NEW;
    end if;
    -- contributeur modifiant SA propre ligne encore en attente : elle le reste, le journal garde l'état courant
    if a_soi then
      update public.journal_modifications set after = rec_new - techniques, label = lbl
       where table_name = TG_TABLE_NAME and row_key = key and action = 'ajout' and statut = 'en_attente' and contribution_id = OLD.contribution_id;
      update public.contributions set last_action_at = clock_timestamp() where id = OLD.contribution_id;
      return NEW;
    end if;
    -- contributeur modifiant une ligne publiée : proposition, la ligne d'origine ne bouge pas
    select * into root from public.moderation_root(TG_TABLE_NAME, rec_old);
    cid := public.moderation_contribution(uid, root.root_table, root.root_key, root.root_label);
    insert into public.journal_modifications (author, author_role, action, table_name, row_key, label, before, after, statut, contribution_id)
      values (uid, rrole, 'modification', TG_TABLE_NAME, key, lbl, chg_before, chg_after, 'en_attente', cid);
    return OLD;
  end if;

  ---------------------------------------------------------------- SUPPRESSION
  if not staff and a_soi then                                           -- il retire sa propre ligne en attente
    update public.journal_modifications set statut = 'refusee', note = 'Retiré par son auteur', reviewed_at = now()
     where table_name = TG_TABLE_NAME and row_key = key and statut = 'en_attente' and author = uid;
    update public.contributions c set status = 'refusee', note = 'Retiré par son auteur', reviewed_at = now()
     where c.id = OLD.contribution_id and c.status = 'en_attente'
       and not exists (select 1 from public.journal_modifications j where j.contribution_id = c.id and j.statut = 'en_attente');
    return OLD;
  end if;
  if not staff and cascade and TG_TABLE_NAME = 'timeline_events' then
    return null;                                                        -- ménage automatique des événements sans fiche : pas au nom d'un contributeur
  end if;
  if staff or cascade then
    insert into public.journal_modifications (author, author_role, action, table_name, row_key, label, before, statut)
      values (uid, rrole, 'suppression', TG_TABLE_NAME, key, lbl, rec_old - techniques, 'appliquee');
    return OLD;
  end if;
  select * into root from public.moderation_root(TG_TABLE_NAME, rec_old);
  cid := public.moderation_contribution(uid, root.root_table, root.root_key, root.root_label);
  insert into public.journal_modifications (author, author_role, action, table_name, row_key, label, before, statut, contribution_id)
    values (uid, rrole, 'suppression', TG_TABLE_NAME, key, lbl, rec_old - techniques, 'en_attente', cid);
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
    execute format('drop trigger if exists moderation_journal_trg on public.%I', r.t);
    execute format('create trigger moderation_journal_trg after insert on public.%I for each row execute function public.moderation_trigger(%L, %L, %L)',
                   r.t, r.protegees, r.ignorees, r.cles);
  end loop;
end $$;

-- 5) Valider / refuser une contribution ----------------------------------------------------------------------------------------------
-- p_vu : « last_action_at » affiché au modérateur ; si l'auteur a modifié sa proposition depuis, on refuse de valider sans relire.
-- p_forcer : appliquer même si l'élément publié a été modifié par quelqu'un d'autre depuis la proposition.
create or replace function public.valider_contribution(p_id uuid, p_vu timestamptz default null, p_forcer boolean default false) returns void
language plpgsql security definer set search_path = public as $$
declare c record; l record; sets text; cond text; actuel jsonb; n int;
begin
  if not public.has_role('moderator') then raise exception 'Réservé aux modérateurs et administrateurs.' using errcode = '42501'; end if;
  select * into c from public.contributions where id = p_id for update;
  if not found or c.status <> 'en_attente' then raise exception 'Cette proposition a déjà été traitée.' using errcode = 'P0001'; end if;
  if p_vu is not null and c.last_action_at > p_vu then
    raise exception 'L''auteur a modifié sa proposition entre-temps : relis-la avant de valider.' using errcode = 'P0001';
  end if;
  if not p_forcer then
    for l in select * from public.journal_modifications where contribution_id = p_id and statut = 'en_attente' and action = 'modification' order by id loop
      execute format('select to_jsonb(t) from public.%I t where %s', l.table_name, public.moderation_where(l.row_key)) into actuel;
      if actuel is not null and exists (select 1 from jsonb_each(l.before) b where actuel->b.key is distinct from b.value and actuel->b.key is distinct from l.after->b.key) then
        raise exception 'L''élément % a été modifié depuis cette proposition.', coalesce(l.label, '') using errcode = 'P0002';
      end if;
    end loop;
  end if;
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
    get diagnostics n = row_count;
    update public.journal_modifications set reviewed_by = auth.uid(), reviewed_at = now(),
           statut = case when n = 0 then 'refusee' else 'appliquee' end,
           note = case when n = 0 then 'Élément supprimé entre-temps' else note end
     where id = l.id;
  end loop;
  update public.contributions set status = 'appliquee', reviewed_by = auth.uid(), reviewed_at = now() where id = p_id;
  perform set_config('app.moderation_apply', 'off', true);
end $$;

-- Refuser (modérateur) ou retirer sa propre proposition (auteur). L'ajout devient « rejected » (invisible) et le journal garde le texte.
-- Les simples rattachements (une seule ligne possible par couple) sont retirés, sinon plus personne ne pourrait refaire le même ; ils restent au journal.
create or replace function public.refuser_contribution(p_id uuid, p_note text default null) returns void
language plpgsql security definer set search_path = public as $$
declare c record; l record; motif text := nullif(left(trim(p_note), 500), '');
begin
  select * into c from public.contributions where id = p_id for update;
  if not public.has_role('moderator') then
    if auth.uid() is null or c.author is distinct from auth.uid() then
      raise exception 'Réservé aux modérateurs, aux administrateurs et à l''auteur.' using errcode = '42501';
    end if;
    motif := 'Retiré par son auteur';
  end if;
  if c.id is null or c.status <> 'en_attente' then raise exception 'Cette proposition a déjà été traitée.' using errcode = 'P0001'; end if;
  perform set_config('app.moderation_apply', 'refus', true);
  for l in select * from public.journal_modifications where contribution_id = p_id and statut = 'en_attente' and action = 'ajout' loop
    if l.table_name in ('genealogy_member_statuses','genealogy_foreign_states','timeline_event_fiches','timeline_placements') then
      execute format('delete from public.%I t where validation = %L and %s', l.table_name, 'pending', public.moderation_where(l.row_key));
    else
      execute format('update public.%I t set validation = %L where %s', l.table_name, 'rejected', public.moderation_where(l.row_key));
    end if;
  end loop;
  update public.journal_modifications set statut = 'refusee', reviewed_by = auth.uid(), reviewed_at = now(), note = motif where contribution_id = p_id and statut = 'en_attente';
  update public.contributions set status = 'refusee', reviewed_by = auth.uid(), reviewed_at = now(), note = motif where id = p_id;
  perform set_config('app.moderation_apply', 'off', true);
end $$;

-- Noms des auteurs pour les écrans « À valider » et « Journal » (la liste des comptes n'est lisible que par l'administrateur).
create or replace function public.auteurs_contributions() returns table (id uuid, nom text)
language sql stable security definer set search_path = public as $$
  select p.id, p.username from public.profiles p
   where public.has_role('moderator')
     and (exists (select 1 from public.contributions c where c.author = p.id) or exists (select 1 from public.journal_modifications j where p.id in (j.author, j.reviewed_by)));
$$;

revoke all on function public.moderation_label(text, jsonb), public.moderation_root(text, jsonb), public.moderation_where(jsonb, text),
  public.moderation_contribution(uuid, text, text, text), public.moderation_trigger(),
  public.valider_contribution(uuid, timestamptz, boolean), public.refuser_contribution(uuid, text), public.auteurs_contributions() from public, anon, authenticated;
grant execute on function public.valider_contribution(uuid, timestamptz, boolean), public.refuser_contribution(uuid, text), public.auteurs_contributions() to authenticated;

-- 6) Règles d'accès (RLS) ---------------------------------------------------------------------------------------------------------------
do $$
declare t text; p record; niveau text;
begin
  -- 6a) contenu : le contributeur écrit (le déclencheur met en attente) ; lecture = validé pour tous, en attente pour l'auteur et les modérateurs ;
  --     refusé = nulle part sur le site (le texte reste lisible dans le journal)
  foreach t in array array['dossier_entries','genealogy_members','genealogy_relations','genealogy_member_statuses','genealogy_legend_items',
                           'genealogy_foreign_states','timeline_events','timeline_items','timeline_event_fiches','timeline_placements'] loop
    for p in select policyname from pg_policies where schemaname = 'public' and tablename = t and cmd = 'SELECT' loop
      execute format('drop policy %I on public.%I', p.policyname, t);
    end loop;
    execute format('create policy moderation_select on public.%I for select using (validation = %L or (validation = %L and (public.has_role(%L) or proposed_by = auth.uid())))', t, 'validated', 'pending', 'moderator');
    execute format('drop policy if exists droits_insert on public.%I', t);
    execute format('create policy droits_insert on public.%I for insert with check (public.has_role(%L))', t, 'contributor');
    execute format('drop policy if exists droits_update on public.%I', t);
    execute format('create policy droits_update on public.%I for update using (public.has_role(%L)) with check (public.has_role(%L))', t, 'contributor', 'contributor');
    execute format('drop policy if exists droits_delete on public.%I', t);
    execute format('create policy droits_delete on public.%I for delete using (public.has_role(%L))', t, 'contributor');
  end loop;
  -- 6b) tout le reste : un contributeur n'écrit pas ; structure = administrateur, autres contenus = modérateur (rien n'est élargi)
  for p in select tablename, policyname, cmd from pg_policies
            where schemaname = 'public' and policyname in ('droits_insert','droits_update','droits_delete') and tablename <> 'app_settings'
              and tablename <> all (array['dossier_entries','genealogy_members','genealogy_relations','genealogy_member_statuses','genealogy_legend_items',
                                          'genealogy_foreign_states','timeline_events','timeline_items','timeline_event_fiches','timeline_placements']) loop
    niveau := case when p.tablename = any (array['dossier_categories','dossier_sections','groups','group_categories','group_members','countries','country_links',
                                                 'indicators','indicator_categories','timeline_categories']) then 'admin' else 'moderator' end;
    if p.cmd = 'INSERT' then
      execute format('alter policy %I on public.%I with check (public.has_role(%L))', p.policyname, p.tablename, niveau);
    elsif p.cmd = 'UPDATE' then
      execute format('alter policy %I on public.%I using (public.has_role(%L)) with check (public.has_role(%L))', p.policyname, p.tablename, niveau, niveau);
    else
      execute format('alter policy %I on public.%I using (public.has_role(%L))', p.policyname, p.tablename, niveau);
    end if;
  end loop;
end $$;

-- 7) Suppressions de structure : même règle que les tables (administrateur) -------------------------------------------------------------
do $$
declare f text; def text;
begin
  foreach f in array array['public.supprimer_theme(uuid,uuid)','public.supprimer_sous_categorie(uuid)'] loop
    def := pg_get_functiondef(f::regprocedure);
    if position('has_role(''moderator'')' in def) > 0 then execute replace(def, 'has_role(''moderator'')', 'has_role(''admin'')'); end if;
  end loop;
end $$;

-- 8) Compte : l'export contient les propositions ; la suppression les garde sans auteur --------------------------------------------------
create or replace function public.exporter_mes_donnees() returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare r record; n bigint; contrib jsonb := '{}'::jsonb; moi uuid := auth.uid();
begin
  if moi is null then raise exception 'Connexion requise.' using errcode = '42501'; end if;
  for r in select * from public.colonnes_auteur() loop
    execute format('select count(*) from public.%I where %I = $1', r.tbl, r.col) into n using moi;
    if n > 0 then contrib := contrib || jsonb_build_object(r.tbl || '.' || r.col, n); end if;
  end loop;
  return jsonb_build_object(
    'exporte_le', now(),
    'compte', (select to_jsonb(p) from public.profiles p where p.id = moi),
    'email', (select email from auth.users where id = moi),
    'consentements', coalesce((select jsonb_agg(to_jsonb(c)) from public.consentements c where c.user_id = moi), '[]'::jsonb),
    'demandes_contributeur', coalesce((select jsonb_agg(to_jsonb(d)) from public.demandes_contributeur d where d.user_id = moi), '[]'::jsonb),
    'demandes_retrait', coalesce((select jsonb_agg(to_jsonb(d)) from public.demandes_retrait d where d.user_id = moi), '[]'::jsonb),
    'changements_de_role', coalesce((select jsonb_agg(to_jsonb(x)) from public.role_changes x where x.user_id = moi), '[]'::jsonb),
    'favoris', coalesce((select jsonb_agg(to_jsonb(f)) from public.favorite_boards f where f.user_id = moi), '[]'::jsonb),
    'propositions', coalesce((select jsonb_agg(to_jsonb(c) - 'reviewed_by') from public.contributions c where c.author = moi), '[]'::jsonb),
    'journal', coalesce((select jsonb_agg(to_jsonb(j) - 'reviewed_by' order by j.id) from public.journal_modifications j where j.author = moi), '[]'::jsonb),
    'contributions_par_table', contrib
  );
end $$;
revoke all on function public.exporter_mes_donnees() from public, anon;
grant execute on function public.exporter_mes_donnees() to authenticated;


create or replace function public.supprimer_mon_compte() returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare r record; n bigint; total bigint := 0; moi uuid := auth.uid(); nb_admin int;
begin
  if moi is null then raise exception 'Connexion requise.' using errcode = '42501'; end if;
  -- on ne supprime pas le dernier administrateur
  if exists (select 1 from public.profiles where id = moi and role = 'admin') then
    select count(*) into nb_admin from public.profiles where role = 'admin';
    if nb_admin <= 1 then raise exception 'Vous êtes le dernier administrateur : nommez-en un autre avant de supprimer ce compte.'; end if;
  end if;
  perform set_config('app.moderation_apply', 'on', true);  -- sinon l'effacement du nom deviendrait une « proposition »
  for r in select * from public.colonnes_auteur() loop
    execute format('update public.%I set %I = null where %I = $1', r.tbl, r.col, r.col) using moi;
    get diagnostics n = row_count; total := total + n;
  end loop;
  update public.demandes_contributeur set decided_by = null where decided_by = moi;
  update public.demandes_retrait set decided_by = null where decided_by = moi;
  update public.demandes_retrait set user_id = null where user_id = moi;   -- on garde la demande traitée, sans le lien avec la personne
  update public.role_changes set changed_by = null where changed_by = moi;
  update public.contributions set author = null where author = moi;
  update public.contributions set reviewed_by = null where reviewed_by = moi;
  update public.journal_modifications set author = null where author = moi;
  update public.journal_modifications set reviewed_by = null where reviewed_by = moi;
  delete from auth.users where id = moi;  -- supprime en cascade profil, favoris, demandes, consentements, sessions
  perform set_config('app.moderation_apply', 'off', true);
  return jsonb_build_object('contributions_anonymisees', total);
end $$;
revoke all on function public.supprimer_mon_compte() from public, anon;
grant execute on function public.supprimer_mon_compte() to authenticated;
