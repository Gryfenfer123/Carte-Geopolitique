# Journal — chantier biologie

Demande de Martin (2026-12-30) : Encyclopédie › Sciences › Biologie, trois outils indépendants (cycle de l'eau, cycle du carbone, carte des plaques), fiches au centre et modifiables, sources dans « Sources », aucun raccourci ailleurs.

- **2026-12-30** : dossier + cycle de l'eau livrés (`src/biologie/`, `biologie_v1`). Prochaine étape : cycle du carbone, puis plaques tectoniques.

Reste sur le cycle de l'eau : illustrations dans les fiches, chiffres à relire sur page entière et temps de séjour à recouper, essai sur vrai téléphone. Images des fiches : l'éditeur commun ne gère que du texte.

- **2026-12-30 (2)** : cycle du carbone livré (réservoirs, flèches par catégorie, isolement d'un réservoir, masquage de catégories, valeurs au choix, rubrique « Approfondir »). Prochaine étape : carte des plaques tectoniques.

Reste sur le cycle du carbone : pas d'illustrations dans les fiches ; stocks du GIEC relevés via Globaia (à relire sur la figure 5.12) ; chiffres issus d'extraits, à relire sur page entière ; détails de la définition du carbone, de l'effet de serre et du captage à sourcer davantage ; essai sur vrai téléphone.

- **2026-12-30 (3), demande de Martin** : le schéma s'ouvrait DERRIÈRE le dossier (`#dossier-view` à 9999, l'outil à 4000), donc « rien ne se passait » (eau et carbone ; le test d'origine n'incluait pas le dossier). Corrigé dans `src/outilPleinEcran.ts`/`.css` (10010, fermeture avec le dossier), désormais commun avec Chimie. Boutons alignés, légende cliquable (`legende.ts`). Testé avec un dossier simulé, pas sur le vrai site.

## 2026-12-31 — Arbre de l'évolution du vivant (demande de Martin, partie 3)

- Carte dans Encyclopédie › Sciences › Biologie, bouton « Explorer l'arbre interactif » (rien ne s'ouvre tout seul).
- Modules : `src/biologie/arbre{Modele,Vue,Fiche,Panneaux,Outil}.ts`, `arbre.css` ; données `public/data/biologie/arbre.json`
  (ne pas modifier à la main : `python3 scripts/biologie/arbre.py`). Fiches modifiables par les modérateurs
  (table `carte_fiches`, catégorie `biologie-arbre`), sans migration. Test : `npm run test:arbre-vivant`.
- Choix : arbre couché, sans ordre « du simple au complexe » ; trois domaines, en expliquant que les eucaryotes
  sont issus des archées ; éponges / cténaires et ordres de Laurasiathériens laissés au même niveau (débats).
- Incomplet : beaucoup de groupes n'ont ni date d'apparition, ni reproduction, ni répartition (pas de source lue) ;
  pas d'image d'espèce fossile ; pas de photo pour l'humain ; comparateur sans date de séparation.
- Reste de la demande : centrale nucléaire (Chimie), structure de la Terre et de l'atmosphère (dossier
  « Sciences de la Terre ») — Martin n'a envoyé que la partie 3, les parties 1 et 2 sont à redemander.
