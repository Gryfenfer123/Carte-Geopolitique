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
# Ajouts du 2026-12-29 (Corée du Sud, Indonésie, Irlande, Nouvelle-Zélande)
g idn.zip https://data.humdata.org/dataset/84a1d98a-790b-4d66-9d14-bbfa48500802/resource/54b70ea8-1606-45b3-8f71-fbfb22734559/download/idn_admin_boundaries.geojson.zip
mkdir -p idn && unzip -oq idn.zip idn_admin2.geojson -d idn
git clone -q --depth 1 --filter=blob:none --sparse https://github.com/vuski/admdongkor.git kor && git -C kor sparse-checkout set ver20261001
arc(){ curl -sSfG -m 600 -o "$1" "$2/query" --data-urlencode where=1=1 --data-urlencode "outFields=$3" -d outSR=4326 -d f=geojson -d maxAllowableOffset=0.002 -d geometryPrecision=4 -d orderByFields=OBJECTID -d "resultOffset=${4:-0}"; }
NZ=https://services2.arcgis.com/vKb0s8tBIA3bdocZ/arcgis/rest/services
arc nzr.json "$NZ/Regional_Council_2025/FeatureServer/0" "*"
arc nzt.json "$NZ/Territorial_Authority_2026/FeatureServer/0" "*"
# Irlande : un polygone par île, donc plusieurs pages de 2000.
for i in 0 1 2 3 4; do arc irl_$i.json https://services-eu1.arcgis.com/FH5XCsx8rYXqnjF5/arcgis/rest/services/National_Statutory_Boundaries_-_Local_Authorities__Ungeneralised_-_2026/FeatureServer/3 ENG_NAME_VALUE,GLE_NAME_VALUE $((i*2000)); done
# Sept pays du 2026-12-30 (Maroc, Algérie ; les autres viennent de Natural Earth) : lancer aussi telecharger-sept-pays.sh dans le même dossier.
