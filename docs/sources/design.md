# Sources — chantier design

Ce fichier note la provenance de ce que le chantier design apporte : polices, références de conception,
données d'illustration. Les **données du site** (indicateurs, frontières) gardent leurs fiches dans les
fichiers des autres chantiers ; le design ne crée aucune donnée.

| Date | Ce qui a été fait / touché | Source (titre, auteur ou organisme) | Lien précis | Licence / droits | Fiabilité |
|---|---|---|---|---|---|
| 2026-12-25 | Police des titres et des chiffres (Bodoni Moda), installée en local | Paquet npm `@fontsource-variable/bodoni-moda` 6.0.0 — fichier LICENSE : « Copyright 2020 The Bodoni Moda Project Authors » | https://fontsource.org/fonts/bodoni-moda (projet d'origine : https://github.com/indestructible-type/Bodoni) | SIL Open Font License 1.1 (usage, modification et redistribution permis) | Élevée (licence lue dans le paquet installé) |
| 2026-12-25 | Police de l'interface (Bricolage Grotesque), installée en local | Paquet npm `@fontsource-variable/bricolage-grotesque` 6.0.0 — fichier LICENSE : « Copyright 2022 The Bricolage Grotesque Project Authors » | https://fontsource.org/fonts/bricolage-grotesque (projet d'origine : https://github.com/ateliertriay/bricolage) | SIL Open Font License 1.1 | Élevée (licence lue dans le paquet installé) |
| 2026-12-25 | Silhouettes de la carte timbre : dérivées des tracés déjà présents dans le site, aucune donnée nouvelle | `public/data/raw/SOV.json` du dépôt (tracés déjà utilisés par la carte ; leur origine est décrite dans `docs/ARCHITECTURE.md` et `docs/DECISIONS.md`, pas de fiche de sources dédiée à ce jour) | — | Non vérifiée ici | À confirmer par le chantier carte |
| 2026-12-25 | Chiffres de la carte timbre (population, PIB par habitant) : réutilisation des données Our World in Data déjà dans le site, avec année et tampon de source affichés | `public/data/raw/OWID_DATA.json` du dépôt (données Our World in Data déjà utilisées par le panneau Indicateurs ; pas de fiche de sources dédiée à ce jour) | https://ourworldindata.org | Non vérifiée ici | À confirmer par le chantier indicateurs |
