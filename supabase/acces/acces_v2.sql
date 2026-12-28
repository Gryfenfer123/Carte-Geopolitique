-- acces_v2 (2026-12-28) — l'inscription ne doit jamais échouer à cause d'un nom d'utilisateur déjà pris.
-- Avant : handle_new_user() mettait « partie avant le @ » comme nom, et `profiles.username` est UNIQUE :
-- alex@hotmail.fr puis alex@gmail.com => la 2e inscription plantait (« Database error saving new user »).
-- Maintenant : si le nom est pris, on ajoute un petit numéro (alex, alex2, alex3…). Aucune donnée existante touchée.
-- Idempotente (create or replace). Retour arrière : remettre l'ancien corps (insert simple sans boucle).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  base text := coalesce(nullif(split_part(new.email, '@', 1), ''), 'compte');
  nom  text := base;
  n    int  := 1;
begin
  while exists (select 1 from public.profiles where username = nom) loop
    n := n + 1;
    nom := base || n::text;
  end loop;
  insert into public.profiles (id, username) values (new.id, nom);
  return new;
end;
$$;
