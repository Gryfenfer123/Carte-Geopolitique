# Journal du chantier quiz (rubrique « Quiz » du menu)

- 2027-01-02 — **quiz général, première version** (demande de Martin) : entrée « Quiz » dans le menu, à côté de Sources et de l'Encyclopédie. 9 thèmes (drapeaux, silhouettes, capitales, classements, villes, organisations, histoire, merveilles, monnaies/fêtes/hymnes), tout mélangé ou au choix, 10, 20 ou 30 questions, trois difficultés, correction à chaque question, bilan. Rien n'est enregistré, aucune donnée ajoutée, aucune migration. Vérifié : `test:quiz-general`, typage, construction ; les 46 événements existent en base ; navigateur (ordinateur) avec une base **simulée** (extrait réel, dates d'événements factices). Non vérifié : vrai contenu en ligne dans le navigateur, photos des merveilles (bloquées depuis l'atelier). Prochaine étape : retours de Martin.

## Règles de cette version (rien d'inventé)
- Capitale posée seulement si celle de la base concorde avec `VILLES.json` (ONU, World Urbanization Prospects 2025).
- Monnaie, fête nationale, hymne : seulement les 141 pays de la liste vérifiée de `design_v1` (aucun pays européen) ; une fête sans date est écartée.
- Histoire : seuls les événements de frise listés dans `quizGeneralEvenements.ts`.
- Laissés de côté : textes des dossiers, arbres généalogiques, dirigeants (changent avec le temps), définitions des indicateurs, merveilles disparues.

## À savoir
- Vu en passant (données des pays, autre chantier) : des capitales de la base paraissent fausses (Royaume-Uni « Hamilton », Italie « Cité du Vatican », Vatican « Rome »). Le quiz les écarte.
