# Réoptimiser le site — méthode à suivre à chaque fois

Demande de Martin (2026-12-26) : il ajoute sans cesse du code ; à chaque réactivation du chantier
optimisation, **tout** remesurer et réoptimiser en profondeur, avec des essais répétés.

## 1. Préparer
- `git pull --rebase`, puis `git log` depuis la dernière entrée du journal `docs/chantiers/optimisation.md` :
  les nouveautés sont les premières suspectes.
- Créer une branche de sauvegarde : `git push origin HEAD:refs/heads/sauvegarde-avant-…`.

## 2. Exporter les vraies données (lecture seule)
Connecteur Supabase, `execute_sql` avec `_save_result_to_file: true`, en deux fois (taille) :

```sql
select json_build_object('countries',(select json_agg(t order by ctid) from countries t), …) d
```
Une clé par table, même forme pour chacune. Tables : celles de `TABLES` dans `src/memoireDonnees.ts`
(ignorer celles qui n'existent pas). Puis `python3 scripts/mesure/extraire.py /tmp/donnees fichier1 fichier2`.
Les données ne vont **pas** dans le dépôt.

## 3. Mesurer
```bash
npm run build && npx vite preview --port 4173 &
python3 scripts/mesure/banc.py /tmp/donnees             # ordinateur rapide
python3 scripts/mesure/banc.py /tmp/donnees --lent 4    # petit ordinateur
python3 scripts/mesure/banc.py /tmp/donnees --profil "arbre Wittelsbach"   # quoi coûte
```
`trouve: False` = un bouton a changé : corriger le scénario. Ajouter un scénario pour chaque nouvel écran.

## 4. Ce qu'il faut regarder
- Blocage > 100 ms sur un geste courant : profiler et corriger.
- `base` > 2 sur un geste après le démarrage : la mémoire ne sert pas (nouvelle table ? tri sur du texte ?).
- Poids du code au démarrage (`npm run build`) : un nouvel écran doit être chargé à la demande
  (`src/ecransDifferes.ts`, styles dans `src/stylesDifferes.ts`).
- Redessin complet déclenché dans une boucle ou par chaque réponse de la base.
- Calculs « chaque élément contre tous les autres » sur les arbres, frises, liens.
- Images : poids et chargement (`src/imagesDossiers.ts`).
- Sur le vrai site (navigateur intégré) : chargement, demandes en double, erreurs.

## 5. Prouver que rien ne change
Même résultat avant/après (comparaison de sorties ou de captures), `npm run check:repo`, `npm run build`,
`npm run test:memoire`, `npm run test:dbguard`, `npm run test:groupbacklink` ; puis déploiement vérifié.
