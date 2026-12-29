-- design_v13 — Dates des fiches : la création ne change jamais ; la « dernière modification » ne bouge que si le CONTENU change.
-- Idempotente, sans suppression de données, aucune ligne existante modifiée (les anciennes fiches gardent leurs dates telles qu'enregistrées).
-- Contenu = titre, texte, légende, étiquettes, sources, photo, lien, hémicycle, type, statut.
-- Ne comptent PAS : changer de catégorie/sous-catégorie, étoile « favori », historique des versions.
create or replace function public.garder_dates_fiche() returns trigger
language plpgsql as $$
begin
  new.created_at := old.created_at;  -- la date de création ne change jamais
  if (new.title, new.body_html, new.caption, new.tags, new.sources, new.photo_url, new.link_url, new.link_label, new.hemicycle_data, new.type, new.status)
     is distinct from
     (old.title, old.body_html, old.caption, old.tags, old.sources, old.photo_url, old.link_url, old.link_label, old.hemicycle_data, old.type, old.status) then
    new.updated_at := now();         -- vraie modification enregistrée : date posée par le serveur
  else
    new.updated_at := old.updated_at; -- rien de nouveau dans le contenu : la date ne bouge pas
  end if;
  return new;
end $$;
drop trigger if exists garder_dates_fiche on public.dossier_entries;
create trigger garder_dates_fiche before update on public.dossier_entries
  for each row execute function public.garder_dates_fiche();
