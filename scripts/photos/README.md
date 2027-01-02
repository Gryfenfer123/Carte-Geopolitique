# Récolte de portraits (v60)
- `recolte-wikipedia.js` : à exécuter dans le navigateur de Martin (origine du site, pour accéder à Supabase et à l'API
  Wikipédia). Il lit les membres sans photo, cherche la page Wikipédia (fr puis en), ne garde l'image que si le résumé cite
  l'année de naissance ou de mort. Résultat dans `window.__P`. Un tri a ensuite écarté blasons, sceaux, monnaies, cartes et
  homonymes évidents.
- `portraits-v60.txt` : les 209 portraits retenus (`id|lien`, `~` = début `https://upload.wikimedia.org/wikipedia/commons/`),
  d'où est tiré `supabase/schema_v60.sql`.
Pour une nouvelle vague : relancer le script, trier, puis écrire une migration `arbres_vN.sql` du même modèle que v60
(`update … where photo_url is null`, jamais d'écrasement).

# Deuxième récolte (v178, 2026-12)
Faite depuis le navigateur du site (le shell n'atteint pas Wikimedia). Pour chaque fiche sans photo ayant au moins une année :
recherche Wikidata (fr puis en) → on garde l'entité seulement si humain, avec image (P18), année de naissance/décès concordante
et aucune année contradictoire, et un mot du nom dans le libellé. Licence lue sur Commons (domaine public, CC0, CC BY, CC BY-SA
seulement). Tri manuel : monnaies, sceaux, statues, bustes, scènes, bâtiments écartés.
`portraits-v178.txt` : `id|chemin|licence|auteur|Wikidata` (`O:` devant le chemin = fichier original, sans miniature).
La migration `supabase/arbres/arbres_v178.sql` construit le lien (miniature 500 px) à partir du chemin ; les 723 fiches sans
aucune année ne peuvent pas être identifiées automatiquement.
- v179 : 108 fiches (portraits-v179.txt), vague 2 tous types d'images.

## Cadrage et suivi
- Chaque photo posée reçoit un cadrage (`#cadre=…`, voir `src/photoFraming.ts`) calculé d'après ses dimensions : pièces/sceaux et images en paysage = image entière, portraits hauts = visée plus haute.
- Fiche de suivi : `python3 scripts/photos/suivi.py <export.json>` (export = id 8 car., name, dynasty, title, b, d, np, wiki). Garde les cases cochées. Ids cherchés sans résultat : `scripts/photos/etat-recherche.txt` (`id|raison`).

## Remplacement des images d'origine inconnue (images_v2, 2026-12-28)
`portraits-images-v2.txt` : `id|chemin|licence|auteur|Wikidata` des 530 portraits posés par `supabase/images/images_v2.sql`.

## Suite du remplacement (images_v4, 2027-01-01)
`portraits-images-v4.txt` : `id|chemin|licence|auteur|Wikidata|vu ou non vu` des 282 portraits posés par `supabase/images/images_v4.sql`.
Wikimedia bloque les téléchargements rapides : rester lent, ne pas contourner.
