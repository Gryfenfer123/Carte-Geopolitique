
## 2027-01-01 — Couvertures Histoire et Droit remplacées (conversation « Préparer le site à la mise en ligne »)
- Martin : « remplace les pour le moments, je ferrai un choix ensuite ». `supabase/images/images_v5.sql` exécutée et contrôlée :
  retour aux deux images libres déjà sourcées (`docs/sources/images.md`), celles de Martin copiées dans `images_remplacees`.
- Non fait : Gastronomie (Wikimedia limite les demandes) ; choix définitif de Martin. Non vérifié : couvertures pas revues à l'écran.
- Prochaine étape : Gastronomie, puis les 19 portraits restants.

## 2027-01-01 — Portraits d'origine inconnue remplacés (conversation « Préparer le site à la mise en ligne »)
- `supabase/images/images_v4.sql` exécutée et contrôlée : 282 portraits remplacés par des images libres de Wikimedia Commons, 3 photos d'enfants
  retirées, anciennes adresses copiées dans `images_remplacees`. Détail et licences : `docs/sources/images.md`.
- Onglet « Sources » corrigé : les adresses `thumb.wikimedia.org` y perdaient le nom du fichier (toutes réunies sous « thumb »),
  donc l'auteur et la licence. `src/sourcesImagesModel.ts`, essayé sur les six formes d'adresses utilisées.
- Non fait : 18 portraits sans image libre fiable ; origine de 3 couvertures (Histoire, Droit, Gastronomie) à demander à Martin ;
  anciens fichiers du stockage à exporter puis effacer avant l'ouverture.
- À remplacer aussi : Honoré V de Monaco (`dced5c23`), image hébergée sur Wikipédia en anglais et non sur Commons (licence non lue).
- Non vérifié : 201 images posées sans avoir été vues (cadrage, ressemblance).
- Prochaine étape : textes alternatifs des images, puis les 18 restants.

## 2026-12-30 — Sources des images centralisées (conversation « Global 5 »)
- Nouvelle catégorie dans « Sources », avec recherche, filtre « à compléter » et saisie par les modérateurs.
- Crédits retirés : dirigeants, fêtes du Royaume-Uni, merveilles, bases de lancement, plans de ville, drapeaux historiques,
  images des textes (la donnée est conservée).
- Migration `supabase/images/images_v3.sql` exécutée (table ajoutée, aucune donnée modifiée).
- Non fait : lien cliquable vers le contenu qui utilise l'image (le nom du contenu est affiché).
- Non vérifié : enregistrement réel avec un vrai compte.
