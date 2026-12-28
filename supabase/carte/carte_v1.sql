-- carte_v1 — Notes modifiables des éléments de la carte (encadré d'aperçu, demande de Martin, 2026-12-28).
-- Prérequis : design_v5 exécuté (fonction public.has_role). Idempotente, ne supprime aucune donnée.
-- Une ligne = la note saisie par un modérateur pour un élément (port, détroit, base…) ; sans ligne,
-- la carte affiche sa note d'origine.

create table if not exists public.carte_notes (
  categorie   text not null check (char_length(categorie) between 1 and 40),
  cle         text not null check (char_length(cle) between 1 and 200),
  note        text not null check (char_length(note) between 1 and 2000),
  updated_by  uuid default auth.uid(),
  updated_at  timestamptz not null default now(),
  primary key (categorie, cle)
);
alter table public.carte_notes enable row level security;

drop policy if exists carte_notes_lecture on public.carte_notes;
create policy carte_notes_lecture on public.carte_notes for select using (true);
drop policy if exists droits_insert on public.carte_notes;
create policy droits_insert on public.carte_notes for insert with check (public.has_role('moderator'));
drop policy if exists droits_update on public.carte_notes;
create policy droits_update on public.carte_notes for update using (public.has_role('moderator')) with check (public.has_role('moderator'));
drop policy if exists droits_delete on public.carte_notes;
create policy droits_delete on public.carte_notes for delete using (public.has_role('moderator'));
