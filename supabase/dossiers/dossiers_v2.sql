-- dossiers_v2 (2026-12-29, demande de Martin) : supprimer un thème ou une sous-catégorie sans perdre de contenu,
-- et supprimer le thème vide « Histoire des idées » de l'encyclopédie. Idempotente.
-- Les clés étrangères effacent en cascade : ces fonctions déplacent d'abord le contenu, dans la même transaction.
-- security invoker : les règles d'accès (RLS) s'appliquent ; le rôle est aussi vérifié, sinon le déplacement serait
-- ignoré en silence.

create or replace function public.supprimer_theme(p_theme uuid, p_vers uuid default null) returns void
language plpgsql security invoker set search_path to 'public' as $$
declare v_space text;
begin
  if not public.has_role('moderator') then raise exception 'Droits insuffisants.' using errcode = '42501'; end if;
  select space into v_space from dossier_categories where id = p_theme for update;
  if v_space is null then return; end if;
  if exists (select 1 from dossier_sections where category_id = p_theme)
     or exists (select 1 from dossier_entries where category_id = p_theme) then
    if p_vers is null or p_vers = p_theme
       or not exists (select 1 from dossier_categories where id = p_vers and space = v_space) then
      raise exception 'Ce thème n''est pas vide : choisissez le thème qui recevra son contenu.';
    end if;
    update dossier_sections set category_id = p_vers where category_id = p_theme;
    update dossier_entries set category_id = p_vers where category_id = p_theme;
  end if;
  delete from dossier_categories where id = p_theme;
end $$;

create or replace function public.supprimer_sous_categorie(p_id uuid) returns void
language plpgsql security invoker set search_path to 'public' as $$
declare v_parent uuid;
begin
  if not public.has_role('moderator') then raise exception 'Droits insuffisants.' using errcode = '42501'; end if;
  select parent_section_id into v_parent from dossier_sections where id = p_id for update;
  if not found then return; end if;
  update dossier_entries set section_id = v_parent where section_id = p_id;
  update dossier_sections set parent_section_id = v_parent where parent_section_id = p_id;
  delete from dossier_sections where id = p_id;
end $$;

revoke all on function public.supprimer_theme(uuid, uuid) from public, anon;
revoke all on function public.supprimer_sous_categorie(uuid) from public, anon;
grant execute on function public.supprimer_theme(uuid, uuid) to authenticated;
grant execute on function public.supprimer_sous_categorie(uuid) to authenticated;

-- « Histoire des idées » : seulement s'il est toujours vide.
delete from public.dossier_categories c
where c.space = 'encyclopedie' and c.name = 'Histoire des idées'
  and not exists (select 1 from public.dossier_sections s where s.category_id = c.id)
  and not exists (select 1 from public.dossier_entries e where e.category_id = c.id);
