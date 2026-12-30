#!/usr/bin/env bash
# Télécharge les contours du Maroc et de l'Algérie dans le dossier donné (le même que pour telecharger.sh ; voir docs/sources/carte.md).
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
d="${1:?usage : telecharger-sept-pays.sh <dossier>}"; mkdir -p "$d"; cd "$d"
g(){ curl -sSf -m 600 -o "$1" "$2"; }
# Afrique du Sud, Nigeria, Égypte, Tchéquie, Iran : Natural Earth (ne_admin1.geojson, déjà téléchargé par telecharger.sh).
# Maroc : régions (geoBoundaries, d'après OpenStreetMap). L'API donne l'adresse du fichier.
g mar_meta.json https://www.geoboundaries.org/api/current/gbOpen/MAR/ADM1/
g mar_adm1.json "$(node -e 'console.log(JSON.parse(require("fs").readFileSync("mar_meta.json","utf8")).gjDownloadURL)')"
# Algérie : les 69 wilayas (relations OpenStreetMap listées dans sept-pays.mjs), 10 par requête, contours complets.
ids=$(node --input-type=module -e 'import { RELATIONS_OSM_DZ as r } from "'"$here"'/sept-pays.mjs"; console.log(r.join(" "))')
n=0; set -- $ids; rm -f dza_part_*.json
while [ $# -gt 0 ]; do
  lot=""; for k in 1 2 3 4 5 6 7 8 9 10; do [ $# -gt 0 ] && { lot="$lot,R$1"; shift; }; done
  curl -sSf -m 300 -A "CarteGeopolitique-atlas/1.0" -o dza_part_$n.json "https://nominatim.openstreetmap.org/lookup?format=geojson&polygon_geojson=1&osm_ids=${lot#,}"
  n=$((n+1)); sleep 2
done
node -e 'const fs=require("fs");const fc=fs.readdirSync(".").filter(f=>/^dza_part_/.test(f)).flatMap(f=>JSON.parse(fs.readFileSync(f,"utf8")).features.map(x=>({type:"Feature",properties:{osm_id:x.properties.osm_id},geometry:x.geometry})));fs.writeFileSync("dza_osm.json",JSON.stringify({type:"FeatureCollection",features:fc}))'
