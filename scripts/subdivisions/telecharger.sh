#!/usr/bin/env bash
# Télécharge les données sources des subdivisions dans le dossier donné (voir docs/sources/carte.md).
set -euo pipefail
d="${1:?usage : telecharger.sh <dossier vide>}"; mkdir -p "$d"; cd "$d"
g(){ curl -sSf -m 600 -o "$1" "$2"; }
NE=https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson
g ne_admin1.geojson $NE/ne_10m_admin_1_states_provinces.geojson
g ne_pp.geojson $NE/ne_10m_populated_places.geojson
g uk.geojson "https://services1.arcgis.com/ESMARspQHYMw9BZ9/arcgis/rest/services/Counties_and_Unitary_Authorities_December_2025_Boundaries_UK_BUC/FeatureServer/0/query?where=1%3D1&outFields=*&outSR=4326&f=geojson"
E=https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data
g pop.json "$E/demo_r_pjanaggr3?format=JSON&time=2024&sex=T&age=TOTAL"
g area.json "$E/reg_area3?format=JSON&time=2023&landuse=TOTAL&unit=KM2"
g nuts.geojson https://gisco-services.ec.europa.eu/distribution/v2/nuts/geojson/NUTS_RG_03M_2024_4326.geojson
g us.csv https://www2.census.gov/programs-surveys/popest/datasets/2020-2025/state/totals/NST-EST2025-ALLDATA.csv
g br.json "https://servicodados.ibge.gov.br/api/v3/agregados/4714/periodos/2022/variaveis/93%7C6318?localidades=N3%5Ball%5D"
g cog.csv https://www.insee.fr/fr/statistiques/fichier/8377162/v_departement_2025.csv
g cheflieux.json "https://geo.api.gouv.fr/communes?fields=nom,code&format=json"
g cities.zip https://download.geonames.org/export/dump/cities5000.zip && unzip -oq cities.zip
