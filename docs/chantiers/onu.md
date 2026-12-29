# Chantier « onu » — journal

Périmètre : le dossier de l'ONU ; opérations de maintien de la paix (calque « casques bleus », aperçu au clic, fiche).
Données : `scripts/onu/generer.py` → `public/data/raw/ONU_OMP.json` (modifier le script, puis le relancer). Sources : [`../sources/onu.md`](../sources/onu.md).

## Dernières nouvelles (la plus récente en haut)

- 2026-12-28 — Demande de Martin « Développement du dossier ONU » : 71 opérations (10 en cours), boutons dans le dossier, casques bleus avec légende, encadré puis fiche. Aucune migration.
- **À revoir** : FINUL après le 31/12/2026 (bascule seule en « terminée ») ; UNFICYP 31/01/2027, UNMISS 30/04/2027, FNUOD 30/06/2027. Compléter les fiches peu documentées (FUNU I, DOMREP, UNSF surtout).

## 2026-12-29 — Fiche de l'ONU : encadré « Maintien de la paix » (chantier design)
- Mise en forme seule : le bloc « Maintien de la paix sur la carte » de la fiche du groupe ONU devient un encadré titré « Maintien de la paix » (casque + titre, sous-titre « Sur la carte », phrase d'introduction, trois boutons, puis la note « Ne sont pas comptées ici… » dans un cadre à part). Aucun texte, chiffre, date ni source modifié ; mêmes boutons, même comportement ; même emplacement (`groupHero.ts` inchangé).
- Fichiers : `src/onuDossier.ts` (structure), `src/design/onu.css` (styles `.onu-encadre`…). La légende de la carte (`onuCarte.ts`) n'est pas touchée.
- Vérifié : typecheck, check:repo, build ; rendu Jour, Nuit et mobile (390 px) en navigateur ; le bouton « Toutes depuis 1948 » ferme le dossier et affiche 73 casques. Non vérifié : la fiche ONU réelle en ligne (test sur un jeu de données de test).
