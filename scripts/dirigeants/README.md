# Synchro des dirigeants (Wikidata → base)

Relie les dirigeants du site à Wikidata (identifiant, photo, date de prise de poste). **Aucun accès à la base ni secret** : le script lit un export JSON et écrit un fichier SQL à relire puis exécuter.

1. Exporter les lignes actuelles de `country_leaders` (id, country_id, name, status) en `leaders_db.json`.
2. `python3 synchro_wikidata.py --db leaders_db.json --out sortie/`
3. Résultats : `liens.sql` (mises à jour gardées par `where id=… and name=… and end_date is null`), `ecarts.md` (dirigeants sans correspondance, titulaires Wikidata absents du site), `holders.json`, `commons_cache.json`.
4. Relire `ecarts.md`, exécuter le SQL, vérifier le nombre de lignes reliées.

Règles : correspondance par nom exact dans le même pays seulement ; `liens_manuels.json` pour les variantes d'orthographe vérifiées à la main ; date affichée seulement si `start_verified`. Wikimedia limite le débit (429) : relancer plus tard pour les crédits photo (reprise via `commons_cache.json`).
