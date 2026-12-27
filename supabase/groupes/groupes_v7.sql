-- groupes_v7 — année de création des organisations (chantier « groupes », 2026-12-27).
-- Prérequis : groupes_v5 exécuté. Sources : docs/sources/groupes.md, section « Dates de création ».
-- Idempotente, non destructive (deux colonnes ajoutées), RLS inchangée.

alter table groups add column if not exists founded_year int;
alter table groups add column if not exists founded_note text;

update groups g set founded_year = v.y, founded_note = v.n
from (values
  ('ASEAN', 1967, 'Déclaration de Bangkok, 8 août 1967.'),
  ('BRICS', 2006, 'Pas de traité fondateur : groupe formalisé en 2006, premier sommet en 2009, Afrique du Sud ajoutée en 2010-2011.'),
  ('Commonwealth', 1949, 'Commonwealth moderne : Déclaration de Londres. Forme antérieure : statut de Westminster, 1931.'),
  ('Conseil de sécurité de l''ONU', 1945, 'Charte des Nations unies en vigueur le 24 octobre 1945 ; première réunion en janvier 1946.'),
  ('Espace Schengen', 1995, 'Frontières intérieures supprimées en 1995. Accord signé en 1985, convention en 1990.'),
  ('Mercosur', 1991, 'Traité d''Asunción signé le 26 mars 1991, en vigueur le 29 novembre 1991.'),
  ('OCS (Organisation de coopération de Shanghai)', 2001, 'Déclaration de Shanghai, 15 juin 2001 ; charte en vigueur en 2003.'),
  ('OIF (Organisation internationale de la Francophonie)', 1970, 'Convention de Niamey, 20 mars 1970 (ACCT) ; nom actuel depuis 2005.'),
  ('OMC (Organisation mondiale du commerce)', 1995, 'Accord de Marrakech signé en 1994, en vigueur le 1er janvier 1995.'),
  ('OPEP (Organisation des pays exportateurs de pétrole)', 1960, 'Conférence de Bagdad, 10-14 septembre 1960.'),
  ('OTAN', 1949, 'Traité de Washington signé le 4 avril 1949, en vigueur le 24 août 1949.'),
  ('Union africaine', 2002, 'Lancée en juillet 2002 à Durban (Acte constitutif signé en 2000). Succède à l''OUA, fondée en 1963.'),
  ('Union européenne', 1993, 'Traité de Maastricht signé en 1992, en vigueur le 1er novembre 1993. Précédée de la CEE (1957).'),
  ('Zone euro', 1999, 'Lancement de l''euro le 1er janvier 1999 (11 pays) ; pièces et billets en 2002.')
) as v(name, y, n)
where g.name = v.name and g.kind = 'organisation';
