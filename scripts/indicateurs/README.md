# Indicateurs : mise à jour des chiffres

    pip install openpyxl py7zr
    python3 scripts/indicateurs/importer.py

- Les fichiers bruts sont gardés dans `~/.cache/carte-indicateurs` (variable `INDIC_CACHE`).
  **Vider ce dossier pour retélécharger les données récentes.**
- `tiers.py` : les sources indépendantes en plus (tableau `TIERS` d'`importer.py`).
- `sources.py` : un lecteur par organisme. `importer.py` : le tableau `PLAN` (source, contrôle, tolérance).
- Certaines adresses contiennent une édition (PNUD 2026, SIPRI 1949-2025, Transparency 2025, ogives 2026,
  listes OTAN/UE) : les changer à la sortie de l'édition suivante, et mettre à jour `CONSULTE`.
- Après l'import : lire `docs/sources/indicateurs-ecarts.csv`, puis `npm run check:repo` et `npm run build`.

## Séries par année

L'importeur écrit aussi `public/data/raw/series/<id>.json` = `{iso3: [[année, valeur], …]}` (depuis 1950, ou le début de la source), pour les pays
qui ont une valeur affichée et au moins deux années. Chaque année passe le même contrôle, à année égale : une année
contredite est laissée de côté. Rien pour l'OTAN, l'UE et les ogives nucléaires (un seul état à jour).

- `refugies.py` : lecteurs HCR, UNRWA et IDMC. `ARBITRES` (dans `importer.py`) : quand le contrôle contredit, une source
  en plus qui confirme la source affichée permet de garder le chiffre.

- `crises.py` : conflits (UCDP), ventes d’armes (SIPRI, API de armstransfers.sipri.org), morts en migration (OIM), taux
  d’asile et flux pays à pays (HCR, écrits dans `flux_refugies.json`).

- `ressources.py` : production (EIA), minerais (USGS, fichier MCS 2026 : à changer chaque année), céréales (FAO),
  presse (RSF, un fichier par an) et aide donnée (OCDE).
