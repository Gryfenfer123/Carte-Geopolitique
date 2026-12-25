-- ============================================================
-- groupes_v5 — un groupe = une organisation, avec des statuts de membres
-- Prérequis : groupes_v1 à v4 exécutées.
-- Demande de Martin (2026-12-25) : « un groupe est une organisation » ;
-- plus de groupes éclatés (OTAN en 3, UE en 2, Conseil de sécurité en 2) :
-- une organisation + un STATUT par pays (membre, candidat, partenaire…).
--
-- Ce que fait cette migration (aucune suppression, aucune donnée nouvelle) :
--  1. groups.kind : 'organisation' (affiché), 'liste' (liste thématique, mise de côté),
--     'fusionne' (ancien sous-groupe fondu dans une organisation) ; groups.merged_into.
--  2. group_members.status / status_rank : statut du pays dans l'organisation.
--  3. Les 5 listes thématiques passent en kind='liste' (non affichées dans « Groupes »).
--  4. OTAN, UE, Conseil de sécurité : les membres des sous-groupes sont copiés dans
--     l'organisation avec leur statut ; les entrées de dossier et les liens sont rattachés
--     à l'organisation ; les sous-groupes passent en 'fusionne' (conservés, non affichés).
--  5. Correction : la ligne « -99 » (ce n'est pas un pays) reçoit le statut technique
--     « Hors liste » (rang 99) : le site ignore les rangs ≥ 90, l'UE affiche donc 27 membres.
--     La ligne n'est pas supprimée (suppression = décision de Martin).
-- Les statuts reprennent les appartenances DÉJÀ en base : aucune appartenance n'est créée
-- ni modifiée. Les listes à vérifier sont notées dans docs/sources/groupes.md.
--
-- Retour arrière : update groups set kind='organisation', merged_into=null where kind='fusionne';
--   update groups set kind='organisation' where kind='liste';
--   (les copies de membres sont inoffensives ; les entrées déplacées se retrouvent par
--   groups.merged_into si besoin).
-- Idempotente. Droits : inchangés (politiques existantes de groups / group_members).
-- ============================================================

alter table public.groups add column if not exists kind text not null default 'organisation';
alter table public.groups drop constraint if exists groups_kind_check;
alter table public.groups add constraint groups_kind_check check (kind in ('organisation','liste','fusionne'));
alter table public.groups add column if not exists merged_into uuid references public.groups(id) on delete set null;

alter table public.group_members add column if not exists status text not null default 'Membre';
alter table public.group_members add column if not exists status_rank smallint not null default 0;

-- 3. Listes thématiques mises de côté
update public.groups set kind = 'liste'
where kind = 'organisation' and name in (
  'Commerce mondial des armes (SIPRI)',
  'GNL — Terminaux mondiaux (ensemble de départ)',
  'Minerais critiques — concentration extrême de production (ensemble de départ)',
  'Puissances nucléaires',
  'Routes de la soie — Belt and Road Initiative (échantillon illustratif)'
);

-- 4. Fusions : (organisation, ancien sous-groupe, statut, rang)
create temp table fusion(main uuid, sub uuid, statut text, rang smallint) on commit drop;
insert into fusion values
  ('ffdd3a51-8c60-53f0-baa3-bbb944672416','5c462313-ffe3-5564-94cc-a5d21bd8f317','Partenaire pour la paix',1),
  ('ffdd3a51-8c60-53f0-baa3-bbb944672416','918a344b-f5ce-541e-8877-1c43eff9330d','Partenaire dans le monde',2),
  ('2d2f1d60-d18b-5e4e-bcdc-60e89f9beb31','0ceb6d63-1d23-5021-abb3-098ba897b0ab','Pays candidat',1),
  ('7d4d5fb8-cb64-5dfb-a365-12d4dd990621','b9024ce8-1155-5d86-9309-4dc793d8266c','Membre élu (2026)',1);

-- statut des membres d'origine de chaque organisation
update public.group_members set status='Membre', status_rank=0
 where group_id in ('ffdd3a51-8c60-53f0-baa3-bbb944672416','2d2f1d60-d18b-5e4e-bcdc-60e89f9beb31');
update public.group_members set status='Membre permanent', status_rank=0
 where group_id = '7d4d5fb8-cb64-5dfb-a365-12d4dd990621';

-- ligne qui n'est pas un pays (UE)
update public.group_members set status='Hors liste', status_rank=99
 where group_id='2d2f1d60-d18b-5e4e-bcdc-60e89f9beb31' and country_id='-99';

-- copie des membres des sous-groupes avec leur statut (sans doublon)
insert into public.group_members (group_id, country_id, status, status_rank)
select f.main, m.country_id, f.statut, f.rang
from fusion f join public.group_members m on m.group_id = f.sub
on conflict (group_id, country_id) do nothing;

-- entrées de dossier et sections rattachées à l'organisation
update public.dossier_entries e set owner_id = f.main::text
from fusion f where e.owner_type = 'group' and e.owner_id::text = f.sub::text;
update public.dossier_sections s set owner_id = f.main::text
from fusion f where s.owner_type = 'group' and s.owner_id::text = f.sub::text;

-- liens entre entités (pays / groupes) qui pointaient vers un sous-groupe
update public.country_links l set entity_a_id = f.main::text
from fusion f where l.entity_a_kind = 'group' and l.entity_a_id::text = f.sub::text;
update public.country_links l set entity_b_id = f.main::text
from fusion f where l.entity_b_kind = 'group' and l.entity_b_id::text = f.sub::text;

-- anciens sous-groupes : conservés, non affichés
update public.groups g set kind = 'fusionne', merged_into = f.main
from fusion f where g.id = f.sub;

-- noms d'organisation
update public.groups set name = 'Union européenne' where id = '2d2f1d60-d18b-5e4e-bcdc-60e89f9beb31' and name like 'UE — États membres%';
update public.groups set name = 'Conseil de sécurité de l''ONU' where id = '7d4d5fb8-cb64-5dfb-a365-12d4dd990621' and name like 'Membres permanents%';
