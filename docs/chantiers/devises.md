# Chantier « devises » (taux de change) — journal

## Dernières nouvelles (la plus récente en haut)
- 2026-12-28 — **Comparer des monnaies** (demande de Martin) : bouton « Taux et conversion » dans la carte du pays, graphique, convertisseur, actualisation quotidienne par la base (devises_v1, exécutée) et historique chargé. Vérifié : build, tests, navigateur isolé (ordinateur, téléphone, jour/nuit) avec de vrais taux ; historique 1948→2026 en base ; taux comparés à la BCE (écart < 0,6 %). devises_v2 : alerte « plusieurs taux » corrigée. Non vérifié : la fenêtre sur le site en ligne, le premier passage automatique.
  Prochaine étape : Martin essaie sur le site ; contrôler le lendemain que la mise à jour automatique est bien passée (`devises_etat`).

## Comment ça marche
- Base : `devises`, `taux_devises` (1 USD = x, une ligne par monnaie et par année), `devises_etat`. Lecture publique, aucune écriture depuis le site.
- Tâche `devises-actualisation` (pg_cron) à 05:23 et 17:23 UTC → `devises_actualiser()` : recharge les 20 derniers jours (ou depuis la dernière réussite). En cas d'échec, rien n'est effacé et l'erreur est notée.
- Le service limite la vitesse (réponse 429) : pour recharger tout l'historique, avancer par quelques années par minute.
- Si le projet Supabase est mis en pause (offre gratuite, inactivité), la mise à jour s'arrête ; la fenêtre affiche alors le retard.

## Touches hors chantier (une ligne de branchement chacune)
`main.ts`, `design/index.ts`, `design/navHistory.ts` (bouton Retour), `scripts/check-repo.mjs`, `package.json` (test).
