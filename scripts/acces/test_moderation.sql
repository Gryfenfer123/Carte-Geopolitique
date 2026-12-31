-- Test de acces_v6 sur une base locale jetable (jamais sur Supabase), avec de faux comptes : u1 admin, u2 modérateur, u3 et u5 contributeurs, u4 lecteur.
--   createdb essai ; psql -d essai -f scripts/acces/base_locale.sql ; psql -d essai -f supabase/acces/acces_v6.sql (deux fois) ;
--   psql -v ON_ERROR_STOP=1 -d essai -f scripts/acces/test_moderation.sql
-- S'arrête à la première erreur ; « TOUT EST BON » à la fin sinon.
create schema t; grant usage on schema t to public;
create function t.id(i int) returns uuid language sql immutable as $$ select ('00000000-0000-0000-0000-00000000000'||i)::uuid $$;
create procedure t.moi(i int) language plpgsql as $$ begin
  reset role; perform set_config('request.jwt.claims', case when i > 0 then json_build_object('sub', t.id(i))::text else '' end, false);
  if i > 0 then set role authenticated; elsif i = 0 then set role anon; end if; end $$;   -- -1 = script d'administration
create function t.egal(quoi text, eu anyelement, voulu anyelement) returns void language plpgsql as $$ begin
  if eu is distinct from voulu then raise exception 'ÉCHEC % : obtenu %, attendu %', quoi, eu, voulu; end if; end $$;
create function t.refuse(quoi text, requete text) returns void language plpgsql as $$ begin
  begin execute requete; exception when others then return; end; raise exception 'ÉCHEC % : autorisé', quoi; end $$;
create function t.prop(cle uuid) returns uuid language sql security definer as $$ select id from public.contributions where root_key = cle::text and status = 'en_attente' order by opened_at desc limit 1 $$;

-- contenu publié de départ
insert into dossier_categories(id, name, created_by) values (t.id(9), 'Thème', t.id(1));
insert into dossier_sections(id, category_id, owner_type, owner_id, title) values (md5('s1')::uuid, t.id(9), 'country', 'FRA', 'S1'), (md5('s2')::uuid, t.id(9), 'country', 'FRA', 'S2');
insert into dossier_entries(id, section_id, category_id, owner_type, owner_id, type, title, body_html, created_by)
  select md5(n)::uuid, md5('s1')::uuid, t.id(9), 'country', 'FRA', k, n, '<p>x</p>', t.id(3) from (values ('e1','text'),('e2','text'),('e3','text'),('frise','frise'),('arbre','genealogy')) v(n, k);
insert into timeline_events(id, title, date_year) values (md5('ev')::uuid, 'ev', 1900), (md5('ev2')::uuid, 'ev2', 1901);
insert into timeline_event_fiches(entry_id, event_id) values (md5('e3')::uuid, md5('ev')::uuid);
insert into genealogy_legend_items(id, owner_type, owner_id, color, label) values (md5('leg')::uuid, 'entry', md5('arbre')::uuid::text, 'red', 'L');
insert into genealogy_members(id, owner_type, owner_id, name, legend_item_id) values (md5('m1')::uuid, 'entry', md5('arbre')::uuid::text, 'M1', md5('leg')::uuid), (md5('m2')::uuid, 'entry', md5('arbre')::uuid::text, 'M2', null);
insert into genealogy_relations(id, member_a_id, member_b_id) values (md5('r1')::uuid, md5('m1')::uuid, md5('m2')::uuid);

-- 1) contributeur : ajout en attente, signature imposée
call t.moi(3);
insert into dossier_entries(id, section_id, category_id, owner_type, owner_id, type, title, created_by, validation, proposed_by)
  values (md5('n1')::uuid, md5('s1')::uuid, t.id(9), 'country', 'FRA', 'text', 'nouveau', t.id(1), 'validated', t.id(1));
select t.egal('ajout en attente', validation, 'pending'), t.egal('signature', created_by, t.id(3)), t.egal('proposé par', proposed_by, t.id(3)) from dossier_entries where id = md5('n1')::uuid;
-- il ne peut pas se valider lui-même
update dossier_entries set validation = 'validated' where id = md5('n1')::uuid;
update dossier_entries set validation = 'validated', title = 'nouveau 2', created_by = t.id(1), proposed_by = null, contribution_id = null where id = md5('n1')::uuid;
select t.egal('auto-validation', validation, 'pending'), t.egal('titre', title, 'nouveau 2'), t.egal('signature 2', created_by, t.id(3)) from dossier_entries where id = md5('n1')::uuid;
select t.egal('journal à jour', after->>'title', 'nouveau 2') from journal_modifications where row_key->>'id' = md5('n1')::uuid::text;
select t.egal('journal sans identité', count(*), 0::bigint) from journal_modifications where after ?| array['created_by','proposed_by','history'];
-- modifier / supprimer du publié = proposition
update dossier_entries set title = 'e1 bis' where id = md5('e1')::uuid;
update dossier_entries set title = 'e1 ter' where id = md5('e1')::uuid;
update dossier_entries set favorite = true where id = md5('e1')::uuid;
delete from dossier_entries where id = md5('e2')::uuid;
select t.egal('publié intact', title || favorite, 'e1false') from dossier_entries where id = md5('e1')::uuid;
select t.egal('pas supprimé', count(*), 1::bigint) from dossier_entries where id = md5('e2')::uuid;
select t.egal('regroupé', count(distinct contribution_id), 1::bigint) from journal_modifications where row_key->>'id' = md5('e1')::uuid::text;
select t.refuse('déplacer', format('update dossier_entries set section_id = %L where id = %L', md5('s2')::uuid, md5('e1')::uuid));
select t.refuse('changer l''identifiant', format('update dossier_entries set id = gen_random_uuid() where id = %L', md5('e1')::uuid));
select t.refuse('créer une section', format('insert into dossier_sections(category_id, owner_type, owner_id, title) values (%L, %L, %L, %L)', t.id(9), 'country', 'FRA', 'x'));
select t.refuse('écrire une source', 'insert into site_sources(titre) values (''x'')');
select t.refuse('valider', format('select valider_contribution(%L)', t.prop(md5('n1')::uuid)));
select t.refuse('appel interne 1', 'select moderation_contribution(auth.uid(), ''a'', ''b'', ''c'')');
select t.refuse('appel interne 2', 'select moderation_root(''dossier_entries'', ''{}'')');
select t.refuse('écrire au journal', 'delete from journal_modifications');
select t.refuse('écrire une proposition', 'update contributions set status = ''appliquee''');
select t.egal('noms cachés', count(*), 0::bigint) from auteurs_contributions();
-- supprimer un membre publié : rien ne bouge, ni ses liens
delete from genealogy_members where id = md5('m2')::uuid;
select t.egal('lien gardé', count(*), 1::bigint) from genealogy_relations;
-- événement : modification proposée (la colonne calculée sort_key ne doit pas gêner la validation)
update timeline_events set date_year = 1950 where id = md5('ev2')::uuid;
insert into timeline_events(id, title, date_year) values (md5('ev3')::uuid, 'ev3', 1960);
insert into timeline_placements(frise_entry_id, event_id) values (md5('frise')::uuid, md5('ev')::uuid);
insert into timeline_event_fiches(entry_id, event_id) values (md5('e1')::uuid, md5('ev2')::uuid);

-- 2) autre contributeur, lecteur, visiteur : ne voient pas l'attente
call t.moi(5);
select t.egal('autre contributeur', (select count(*) from dossier_entries where validation = 'pending') + (select count(*) from journal_modifications) + (select count(*) from contributions), 0::bigint);
update dossier_entries set title = 'volé' where id = md5('n1')::uuid;
select t.refuse('retirer la proposition d''un autre', format('select refuser_contribution(%L)', t.prop(md5('n1')::uuid)));
call t.moi(4);
select t.egal('lecteur', (select count(*) from dossier_entries where validation = 'pending') + (select count(*) from journal_modifications), 0::bigint);
select t.refuse('lecteur ajoute', 'insert into timeline_events(title, date_year) values (''x'', 1)');
call t.moi(0);
select t.egal('visiteur', (select count(*) from dossier_entries where validation = 'pending') + (select count(*) from journal_modifications), 0::bigint);
select t.refuse('visiteur valide', format('select valider_contribution(%L)', t.prop(md5('n1')::uuid)));

-- 3) modérateur
call t.moi(2);
select t.egal('modérateur voit', title, 'nouveau 2') from dossier_entries where id = md5('n1')::uuid;
select t.egal('noms visibles', count(*), 1::bigint) from auteurs_contributions();
select t.refuse('section par modérateur', format('insert into dossier_sections(category_id, owner_type, owner_id, title) values (%L, %L, %L, %L)', t.id(9), 'country', 'FRA', 'x'));
select t.refuse('sous-catégorie par modérateur', format('select supprimer_sous_categorie(%L)', md5('s2')::uuid));
insert into site_sources(titre) values ('source');
select t.refuse('proposition modifiée depuis', format('select valider_contribution(%L, %L)', t.prop(md5('n1')::uuid), '2000-01-01'));
select valider_contribution(t.prop(md5('n1')::uuid));
select t.egal('validé', validation, 'validated') from dossier_entries where id = md5('n1')::uuid;
-- conflit : l'élément a changé depuis la proposition
update dossier_entries set title = 'e1 modérateur' where id = md5('e1')::uuid;
select t.egal('direct', title, 'e1 modérateur') from dossier_entries where id = md5('e1')::uuid;
select t.refuse('conflit', format('select valider_contribution(%L)', t.prop(md5('e1')::uuid)));
select valider_contribution(t.prop(md5('e1')::uuid), null, true);
select t.egal('forcé', title, 'e1 ter') from dossier_entries where id = md5('e1')::uuid;
select valider_contribution(t.prop(md5('e2')::uuid));
select t.egal('suppression validée', count(*), 0::bigint) from dossier_entries where id = md5('e2')::uuid;
select t.egal('signature conservée', created_by, t.id(3)) from dossier_entries where id = md5('e1')::uuid;
select t.egal('attente frises', count(*), 4::bigint) from journal_modifications j join contributions c on c.id = j.contribution_id where c.root_key = '*' and j.statut = 'en_attente';
call t.moi(-1); create table t.frises as select id from contributions where root_key = '*'; grant select on t.frises to public;
-- 4) refus : rattachements retirés, événement publié conservé, ajout invisible, on peut refaire le même rattachement
call t.moi(2);
select refuser_contribution(id, 'non sourcé') from t.frises;
select t.egal('événement publié conservé', count(*), 1::bigint) from timeline_events where id = md5('ev2')::uuid and date_year = 1901;
select t.egal('refusé invisible', count(*), 0::bigint) from timeline_events where id = md5('ev3')::uuid;
select t.egal('refusé au journal', count(*), 1::bigint) from journal_modifications where label like '%ev3%' and statut = 'refusee' and note = 'non sourcé';
select t.refuse('déjà traitée', format('select valider_contribution(%L)', (select id from t.frises)));
insert into timeline_placements(frise_entry_id, event_id) values (md5('frise')::uuid, md5('ev')::uuid);
insert into timeline_event_fiches(entry_id, event_id) values (md5('e1')::uuid, md5('ev2')::uuid);
-- ... puis une modification d'événement, validée cette fois
call t.moi(3);
update timeline_events set date_year = 1950 where id = md5('ev2')::uuid;
call t.moi(2);
select valider_contribution(id) from contributions where root_key = '*' and status = 'en_attente';
select t.egal('événement validé', date_year || '-' || sort_key, '1950-19500000') from timeline_events where id = md5('ev2')::uuid;
-- suppression validée d'un membre : ses liens partent, un lien vers une légende supprimée est vidé
select valider_contribution(t.prop(md5('arbre')::uuid));
select t.egal('membre et lien', (select count(*) from genealogy_members where id = md5('m2')::uuid) + (select count(*) from genealogy_relations), 0::bigint);
delete from genealogy_legend_items where id = md5('leg')::uuid;
select t.egal('légende vidée', legend_item_id, null::uuid) from genealogy_members where id = md5('m1')::uuid;

-- 5) cascades au nom d'un contributeur
call t.moi(3);
insert into genealogy_legend_items(id, owner_type, owner_id, color, label) values (md5('l3')::uuid, 'entry', md5('arbre')::uuid::text, 'blue', 'L3');
call t.moi(2);
update genealogy_members set legend_item_id = md5('l3')::uuid where id = md5('m1')::uuid;
call t.moi(3);
delete from genealogy_legend_items where id = md5('l3')::uuid;   -- sa propre légende, reprise entre-temps par un membre publié
insert into dossier_entries(id, section_id, category_id, owner_type, owner_id, type, title) values (md5('n5')::uuid, md5('s1')::uuid, t.id(9), 'country', 'FRA', 'text', 'n5');
call t.moi(2); insert into timeline_events(id, title, date_year) values (md5('ev5')::uuid, 'ev5', 5);
call t.moi(3); insert into timeline_event_fiches(entry_id, event_id) values (md5('n5')::uuid, md5('ev5')::uuid);
delete from dossier_entries where id = md5('n5')::uuid;           -- retire sa fiche : l'événement publié reste
call t.moi(-1);
select t.egal('pas de lien cassé', count(*), 0::bigint) from genealogy_members m where legend_item_id is not null and not exists (select 1 from genealogy_legend_items l where l.id = m.legend_item_id);
select t.egal('fiche retirée', count(*), 0::bigint) from timeline_event_fiches where entry_id = md5('n5')::uuid;
select t.egal('événement gardé', count(*), 1::bigint) from timeline_events where id = md5('ev5')::uuid;
select t.egal('retrait par l''auteur', status, 'refusee') from contributions where root_key = md5('n5')::uuid::text;

-- 6) administrateur : structure
call t.moi(1);
insert into dossier_sections(category_id, owner_type, owner_id, title) values (t.id(9), 'country', 'FRA', 'S3');
update dossier_entries set section_id = md5('s2')::uuid where id = md5('e1')::uuid;
select supprimer_sous_categorie(md5('s2')::uuid);
select t.egal('fiche remontée', section_id, null::uuid) from dossier_entries where id = md5('e1')::uuid;
select t.refuse('effacer le journal', 'delete from journal_modifications');

-- 7) départ d'un contributeur ayant une proposition en attente
call t.moi(3);
insert into dossier_entries(id, section_id, category_id, owner_type, owner_id, type, title) values (md5('n7')::uuid, md5('s1')::uuid, t.id(9), 'country', 'FRA', 'text', 'n7');
select t.egal('export', jsonb_array_length(exporter_mes_donnees()->'journal') > 5, true);
select supprimer_mon_compte();
call t.moi(-1);
select t.egal('plus de nom', (select count(*) from dossier_entries where created_by = t.id(3) or proposed_by = t.id(3)) + (select count(*) from journal_modifications where author = t.id(3)) + (select count(*) from contributions where author = t.id(3)) + (select count(*) from auth.users where id = t.id(3)), 0::bigint);
call t.moi(2);
select valider_contribution(t.prop(md5('n7')::uuid));
select t.egal('validable après départ', validation, 'validated') from dossier_entries where id = md5('n7')::uuid;
call t.moi(-1);
select 'TOUT EST BON' as resultat;
