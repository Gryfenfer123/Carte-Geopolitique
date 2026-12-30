# Sources — chantier chimie (2026-12-30)

Format : titre — lien — licence — fiabilité. Affichage : uniquement dans la page « Sources » (`src/sourcesIntegrees.ts`).

- mendeleev 1.4.0 (paquet Python, compile NIST, CIAAW et ouvrages de référence) — <https://github.com/lmmentum/mendeleev> — MIT — fiabilité : bonne pour les propriétés physiques ; **pistes pour les noms de pays et découvreurs (non repris)**. Données figées dans `public/data/chimie/elements.json` par `scripts/chimie/generer.py`.
- CIAAW (IUPAC), poids atomiques standard — <https://www.ciaaw.org/atomic-weights.htm> — fiabilité : référence. Sert à la table des nombres de masse entre crochets (éléments sans poids standard : Tc, Pm, Po…).
- NIST, tableau périodique — <https://www.nist.gov/pml/periodic-table-elements> — domaine public — référence (recoupement).
- USGS, Mineral Commodity Summaries — <https://www.usgs.gov/centers/national-minerals-information-center/mineral-commodity-summaries> — domaine public — référence ; les pays producteurs et taux de recyclage affichés sont **à recouper** (aucun chiffre de production n'est écrit).
- Textes (origine du nom, usages, économie, précautions) et découvertes : rédigés à la main (`scripts/chimie/textes_*.py`, `decouvertes.py`), faits classiques non contestés ; priorités contestées signalées (Rf, Db, Sg, No, Lr).

Limites : conductivité électrique qualitative seulement ; dureté absente ; Z ≥ 104 : propriétés non mesurées, non affichées ; aucune photographie intégrée (ajout possible en édition, avec crédit).
