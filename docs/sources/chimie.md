# Sources — chantier chimie (2026-12-30)

Format : titre — lien — licence — fiabilité. Affichage : uniquement dans la page « Sources » (`src/sourcesIntegrees.ts`).

- mendeleev 1.4.0 (paquet Python, compile NIST, CIAAW et ouvrages de référence) — <https://github.com/lmmentum/mendeleev> — MIT — fiabilité : bonne pour les propriétés physiques ; **pistes pour les noms de pays et découvreurs (non repris)**. Données figées dans `public/data/chimie/elements.json` par `scripts/chimie/generer.py`.
- CIAAW (IUPAC), poids atomiques standard — <https://www.ciaaw.org/atomic-weights.htm> — fiabilité : référence. Sert à la table des nombres de masse entre crochets (éléments sans poids standard : Tc, Pm, Po…).
- NIST, tableau périodique — <https://www.nist.gov/pml/periodic-table-elements> — domaine public — référence (recoupement).
- USGS, Mineral Commodity Summaries — <https://www.usgs.gov/centers/national-minerals-information-center/mineral-commodity-summaries> — domaine public — référence ; les pays producteurs et taux de recyclage affichés sont **à recouper** (aucun chiffre de production n'est écrit).
- Textes (origine du nom, usages, économie, précautions) et découvertes : rédigés à la main (`scripts/chimie/textes_*.py`, `decouvertes.py`), faits classiques non contestés ; priorités contestées signalées (Rf, Db, Sg, No, Lr).

- Wikimedia Commons — photographies : image d'infobox de l'article anglais de chaque élément (API Wikipédia), repli sur la propriété P18 de Wikidata ; auteur et licence lus dans les métadonnées de chaque fichier (`scripts/chimie/photos.py`, relevé le 2026-12-30). Licences libres seulement ; le crédit est affiché sous la photo (exception prévue à la règle « sources dans l'onglet Sources »). Exclus : dessins SVG (Md, No, Lr, Rf, Db), photo sans lien direct (Mc), alliage (Fm). Aucune photo pour Rf, Sg–Og (trop peu d'atomes) ; Fm, Md, No, Lr : aucune photo libre.
- Dureté — Samsonov (1968) et Harris et al. (2002), relevées par la page de données Wikipédia « Hardnesses of the elements » (`scripts/chimie/durete.py`) — fiabilité : bonne, mais valeurs très dépendantes de l'état du métal (donc indicatives).
- Résistivité électrique à 20 °C — CRC Handbook of Chemistry and Physics, relevée par la page de données Wikipédia « Electrical resistivities of the elements » (`scripts/chimie/resistivite.py`) — 37 métaux seulement (valeurs à 293 K clairement renseignées).
- Production 2025 — USGS Mineral Commodity Summaries 2026 (<https://doi.org/10.3133/mcs2026>, domaine public), reprise en CSV <https://datahub.io/core/world-mineral-production> (`scripts/chimie/production.py`) — estimations ; 39 éléments ; « autres pays » exclus du classement. Remplace les anciens pays producteurs et taux de recyclage de mendeleev (retirés, car non sourcés précisément).

Limites : Z ≥ 104 : propriétés non mesurées et prévisions publiées en désaccord (ex. masse volumique prévue du rutherfordium de 17 à 23 g/cm³) : rien n'est écrit (règle de désaccord) ; résistivité absente pour les non-métaux, lanthanides lourds et actinides (pas de valeur à 293 K claire) ; dureté absente pour les gaz, liquides et éléments sans mesure.
