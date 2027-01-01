-- securite_v8 (2027-01-01) — prérequis : acces_v5 (table `consentements`), design_v5 (`profiles_role_guard`).
-- 1) L'accord donné à l'inscription (cases « 15 ans » et « conditions ») est enregistré dès la création du compte, même quand il faut
--    d'abord cliquer sur le lien reçu par e-mail : avant, il était perdu dans ce cas.
-- 2) Un compte créé sans passer par le formulaire du site n'a aucun accord enregistré : il reste simple lecteur (il ne peut rien publier)
--    tant qu'il n'a pas accepté les textes dans « Mon compte ». Les droits déjà accordés ne changent pas.
-- Non destructif, rejouable. Retour arrière : rejouer `handle_new_user` (acces_v4) et `profiles_role_guard` (design_v5).
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  demande text := nullif(btrim(new.raw_user_meta_data->>'username'), '');
  accord text := btrim(new.raw_user_meta_data->>'conditions');
  base text; nom text; n int := 1;
begin
  if demande is not null then
    if demande !~ '^[A-Za-z0-9._-]{3,20}$' then raise exception 'username_invalide'; end if;
    if exists (select 1 from public.profiles where lower(username) = lower(demande)) then raise exception 'username_pris'; end if;
    nom := demande;
  else
    base := left(coalesce(nullif(regexp_replace(split_part(new.email, '@', 1), '[^A-Za-z0-9._-]', '', 'g'), ''), 'compte'), 17);
    nom := base;
    while exists (select 1 from public.profiles where lower(username) = lower(nom)) loop
      n := n + 1; nom := base || n::text;
    end loop;
  end if;
  insert into public.profiles (id, username) values (new.id, nom);
  -- Valeur envoyée par le navigateur : seule une version de la forme attendue est gardée, sinon l'accord sera redemandé.
  if accord ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}-v[0-9]{1,3}$' then
    insert into public.consentements (user_id, version) values (new.id, accord) on conflict do nothing;
  end if;
  return new;
end $$;

create or replace function public.profiles_role_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.role is distinct from old.role then
    if old.role = 'admin' and new.role <> 'admin'
       and not exists (select 1 from public.profiles where role = 'admin' and id <> old.id) then
      raise exception 'Impossible de retirer le dernier administrateur.';
    end if;
    if public.role_rank(new.role) > public.role_rank(old.role)
       and not exists (select 1 from public.consentements where user_id = old.id) then
      raise exception 'Cette personne doit d''abord accepter les conditions du site dans « Mon compte ».';
    end if;
    insert into public.role_changes (user_id, old_role, new_role, changed_by)
    values (old.id, old.role, new.role, auth.uid());
  end if;
  return new;
end $$;
