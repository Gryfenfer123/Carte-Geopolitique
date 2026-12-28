# Sources du chantier favoris

2026-12-29 : export PDF, aucune donnée ajoutée. Logiciel ajouté : modern-screenshot 4.7.0, https://github.com/qq15725/modern-screenshot, licence MIT (paquet npm officiel).

2026-12-28 : couleur des liens et exemplaires multiples, aucune donnée ajoutée.

2026-12-28 : audit du bouton et plein écran, aucune donnée ajoutée.

Aucune donnée, image ni texte extérieur : le tableau ne fait qu’afficher des pages déjà présentes sur le site.

2026-12-28 : favoris personnels, aucune donnée ajoutée.

2026-12-28 : zones de texte et images des cartes, aucune donnée ajoutée. Les images ne sont pas copiées : drapeaux = `public/data/raw/FLAG_SVG_ISO2.json` (version 4:3 déjà utilisée sur le site), portraits = `genealogy_members.photo_url`, illustrations = `dossier_sections.cover_image_url` et `dossier_entries.photo_url`. Leurs auteurs et licences restent ceux notés par les chantiers qui les ont ajoutées.

2026-12-28 : **drapeaux d'organisations sur les cartes Favoris** (6 images dans `public/data/organisations/`, table de correspondance `visuels.json`, clé = nom exact du groupe).

| Organisation (groupe du site) | Image | Source précise | Licence | Fiabilité |
|---|---|---|---|---|
| Union européenne | drapeau-eu.svg | paquet npm `flag-icons` 7.10.0, `flags/4x3/eu.svg` (https://github.com/lipis/flag-icons) | MIT (paquet) ; dessin du drapeau officiel | bonne : même collection que les drapeaux des pays déjà sur le site |
| ONU | drapeau-un.svg | idem, `un.svg` | idem | idem |
| OTAN | drapeau-nato.svg | idem, `nato.svg` | idem | idem |
| Ligue arabe | drapeau-arab.svg | idem, `arab.svg` | idem | idem |
| ASEAN | drapeau-asean.svg | idem, `asean.svg` | idem | idem |
| Union africaine | drapeau-afu.svg | idem, `afu.svg` | idem | idem |

Règle suivie : drapeau officiel seulement quand une source libre le fournit ; **aucune image n'est inventée ni prise sur un site sans licence claire**. Les autres organisations (G7, G20, BRICS, FMI, OMS, etc.) n'ont donc **pas** d'image pour l'instant : leurs logos sont des marques protégées et Wikimedia Commons (autre source libre prévue) n'a pas pu être interrogé depuis mon espace (limite de débit, erreurs 429). Le script de secours `scripts/favoris/visuels_organisations.py` complète `visuels.json` sans rien écraser (logo Wikidata P154 sinon drapeau P41, uniquement si la licence Commons est libre : domaine public, CC0, CC BY, CC BY-SA). Remarque : une licence libre couvre le droit d'auteur, pas le droit des marques ; usage ici personnel et pédagogique.
