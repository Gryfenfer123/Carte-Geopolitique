# Sources — chantier `securite`

Ce chantier n'ajoute aucune donnée au site. Références techniques :

| Sujet | Source | Lien | Fiabilité |
|---|---|---|---|
| Politique de sécurité du contenu (CSP) | W3C, Content Security Policy Level 3 | https://www.w3.org/TR/CSP3/ | Référence officielle (brouillon de travail) |

Essai du 2026-12-29 (version construite, Chrome sans écran) : carte, fiche pays, dossier, menus et export d'image sans blocage ; non essayés : usage connecté, ajout d'image, recherche d'adresse des plans.

## Textes légaux (2026-12-30)

| Donnée | Source | Lien | Fiabilité |
|---|---|---|---|
| Mentions exigées, dont nom, adresse et téléphone de l'hébergeur | Légifrance, loi n° 2024-449 du 21 mai 2024 | https://www.legifrance.gouv.fr/jorf/article_jo/JORFARTI000049563632 | Officielle |
| Adresse de GitHub, Inc. et téléphone | RIPE NCC, liste des membres | https://www.ripe.net/membership/member-support/list-of-members/us/github/ | Registre tenu par le RIPE |
| Raison sociale de l'hébergeur de la base | Supabase, politique de confidentialité | https://supabase.com/privacy | Officielle |
| Adresse de Supabase Pte. Ltd. | Reprises du registre ACRA de Singapour | https://www.companies.sg/business/202005760H/SUPABASE-PTE-LTD ; https://recordowl.com/company/supabase-pte-ltd ; https://sg.ltddir.com/companies/supabase-pte-ltd/ | Secondaire (même registre d'origine), à revérifier avant ouverture |

## Contrôle avant mise en ligne (2026-12-31)

| Sujet | Source | Lien | Fiabilité |
|---|---|---|---|
| Version précise des actions utilisées pour publier le site | Étiquettes des dépôts officiels `actions/*` (relevées par `git ls-remote`) | https://github.com/actions/checkout/releases ; https://github.com/actions/setup-node/releases ; https://github.com/actions/upload-pages-artifact/releases ; https://github.com/actions/deploy-pages/releases | Officielle |

## Bouton « Signaler » (2026-12-31)

| Sujet | Source | Lien | Fiabilité |
|---|---|---|---|
| Signalement des contenus illicites : mécanisme électronique facile d'accès, contenu d'un signalement (raisons, emplacement, nom et e-mail, bonne foi), accusé de réception, décision | Règlement (UE) 2022/2065 (services numériques), article 16 | https://eur-lex.europa.eu/eli/reg/2022/2065/oj/fra ; lu dans la reproduction https://www.springlex.eu/fr/packages/dsa/dsa-regulation/article-16/ | Texte de loi, donc référence ; lu en résumé sur une reproduction, pas directement sur EUR-Lex : à relire avant l'ouverture |
