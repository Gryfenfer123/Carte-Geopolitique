# Journal — chantier indicateurs

- 2026-12-26 — Chiffres à source unique comparés à d'autres sources (Census, OTAN, FMI, CNUCED, PIK, Climate Watch) ; contredits retirés ; nombre de sources affiché sur la fiche. Prochaine étape : classement et évolution.
- 2026-12-26 — Tous les chiffres réimportés depuis les organismes officiels avec contrôle (`scripts/indicateurs/importer.py`), source affichée, OTAN/UE « Non ». Prochaine étape : revérifier les écartés utiles, puis développer l'outil (classement, évolution).

## Points ouverts
- Contrôle seulement « recopie » ou absent pour une partie des indicateurs (voir `docs/sources/indicateurs.md`).
- Médecins : France, États-Unis, Chine, Italie écartés (OMS et Banque mondiale divergent) ; chercher une 3e source (OCDE).
- Droits de réutilisation à vérifier avant ouverture au public (SIPRI, Transparency, Energy Institute…).
- `nb_ambassades` retiré (aucun fichier source récupérable).
- Effectifs militaires : dernière année 2020.
- Tables Supabase `indicators` / `indicator_values` inutilisées par le site.
