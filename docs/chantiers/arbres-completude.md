# Arbres — complétude : qui manque encore ? (file de travail)

Demande de Martin (26/12/2026) : des arbres **complets** pour toutes les dynasties — mères et épouses, filles et sœurs mariées à une autre dynastie, avec les liens entre arbres.
Règles : celles du § 5.3 du contexte (descendants ayant un rôle historique, toujours avec leur mère/épouse), preuve selon `CLAUDE.md` règle 8 ; source de référence par arbre notée dans `docs/sources/arbres-completude.md`.

## Critère décisif (précisé par Martin, 26/12/2026)
Le but est de **relier tous les arbres entre eux par des ponts**, pas d'ajouter toute la famille.
- On ajoute une personne seulement si elle est **importante** (a régné, ou est mère/épouse d'un souverain) **ou** si elle **relie deux personnes importantes** (ex. une fille mariée à un membre d'une autre dynastie qui a régné, dans le même pays ou ailleurs : elle apparaît alors dans les deux arbres, avec le lien).
- Une sœur ou une fille mariée à quelqu'un qui n'a pas régné et n'apparaîtra dans aucun arbre : **on ne l'ajoute pas**.
- Priorité de travail : repérer les ponts manquants (une personne déjà présente dans un arbre dont le conjoint, le père, la mère ou un enfant est dans un autre arbre sans lien) avant de compléter les familles.

## Méthode (pilote : Ottomans, v188)
1. Lister dans l'arbre les membres sans mère (un seul parent relié) ou sans conjoint alors qu'ils ont des enfants.
2. Chercher une source de référence (encyclopédie nationale, ouvrage savant ; Wikipédia/Wikidata = pistes seulement) ; si l'identité est douteuse ou discutée : ne rien écrire, ou suivre la convention enseignée en la notant.
3. Ajouter mère/épouse, puis filles et sœurs mariées à une autre dynastie (créées dans l'arbre de leur famille, reliées au conjoint) ; une migration `arbres_vN.sql` idempotente par arbre.

## État
- Ottomans : **fait pour les mères des sultans** (20 femmes, v188). Reste : princes et princesses importants (Mustafa, Bayezid, Mihrimah…), mères des sultans d'avant 1500 non listées par TDV, épouses du XIXe s.
- Autres arbres : à faire, dans l'ordre du tableau ci-dessous (les plus incomplets d'abord).

## Arbres où des membres n'ont qu'un seul parent relié (total sur ces lignes : 887)

| Arbre | Membres | Un seul parent | Parent sans conjoint |
|---|---|---|---|
| Empereurs du Japon | 124 | 97 | 63 |
| Zhou | 43 | 36 | 29 |
| Goryeo | 37 | 35 | 23 |
| Joseon | 34 | 29 | 21 |
| Empire byzantin | 48 | 25 | 18 |
| Rois de Gwynedd | 34 | 20 | 13 |
| Zengides | 20 | 19 | 12 |
| Argéades | 21 | 18 | 14 |
| Sapa Inca | 19 | 18 | 12 |
| Riourikides | 89 | 18 | 6 |
| Alaouites | 18 | 17 | 12 |
| Samanides | 18 | 17 | 9 |
| Han | 110 | 17 | 6 |
| Tang | 23 | 16 | 11 |
| Husseinites | 19 | 16 | 10 |
| Ghaznévides | 17 | 16 | 8 |
| Ming | 20 | 15 | 11 |
| Rois de Suède (Moyen Âge) | 79 | 15 | 2 |
| Sultanat de Delhi | 30 | 14 | 11 |
| Al Said | 15 | 14 | 10 |
| Gengiskhanides (Yuan) | 27 | 14 | 8 |
| Al Sabah | 16 | 14 | 8 |
| Hasmonéens et Hérodiens | 20 | 14 | 8 |
| Al Nahyan | 15 | 14 | 7 |
| Mérinides | 19 | 13 | 9 |
| Qalawunides | 15 | 13 | 4 |
| Safavides | 13 | 12 | 11 |
| Séleucides | 15 | 12 | 9 |
| Song | 19 | 12 | 7 |
| Rois de Norvège | 59 | 12 | 5 |
| Bagrationi | 14 | 11 | 12 |
| Shah | 13 | 11 | 10 |
| Al Khalifa | 12 | 11 | 9 |
| Qing | 16 | 11 | 9 |
| Royaume de Navarre | 27 | 11 | 8 |
| Timourides | 15 | 11 | 6 |
| Ottomans | 60 | 11 | 5 |
| Ptolémées | 22 | 11 | 2 |
| Empire moghol | 15 | 10 | 9 |
| Trpimirović | 16 | 10 | 7 |
| Maison d'Estridsen | 26 | 10 | 6 |
| Al Saoud | 15 | 10 | 6 |
| Habsbourg | 98 | 10 | 6 |
| Tokugawa | 15 | 9 | 8 |
| Qajars | 10 | 9 | 8 |
| Rois zoulous | 10 | 9 | 7 |
| Durrani et Barakzaï | 12 | 9 | 7 |
| Cao Wei | 25 | 9 | 5 |
| Konbaung | 10 | 9 | 5 |
| Dynastie de Méhémet-Ali | 15 | 9 | 5 |
| Abbassides | 14 | 9 | 5 |
| Visconti | 15 | 9 | 3 |
| Jin (Sima) | 57 | 9 | 2 |
| Shu Han | 18 | 9 | 1 |
| Sassanides | 11 | 8 | 8 |
| Sultans de Yogyakarta | 10 | 8 | 8 |
| Anjou-Naples | 19 | 8 | 7 |
| Omeyyades | 12 | 8 | 5 |
| Krum | 14 | 8 | 4 |
| Maison de Savoie | 92 | 8 | 2 |

## Rappel des règles de fond (déjà décidées — `contexte` § 5.3, `DECISIONS.md` 2026-10-22/23)
- Une personne est **créée dans son arbre d'origine** (la dynastie de sa famille) et n'y a qu'**une seule fiche** ; dans l'autre arbre elle apparaît comme **membre étranger « épinglé »** (`pinned`, v36), jamais comme second exemplaire. « Retirer de cet arbre » = masquage, jamais suppression de lien.
- Épouse d'une famille **sans arbre** : placée dans l'arbre en cours et **signalée** pour correction. C'est le cas des 20 mères ottomanes de la v188 (esclaves/concubines sans dynastie) : à signaler dans la liste des personnes hors de leur arbre.
- Un pays n'a que les dynasties qui y ont régné ; une dynastie venue d'ailleurs a sa branche principale dans son pays d'origine.
