// ---------------------------------------------------------------------------
// Pont D3 <-> Leaflet.
//
// L'artifact original dessine tout (frontières, ports, câbles, hémicycles...)
// via D3, en appelant une fonction `projection([lon, lat]) -> [x, y]` et un
// générateur de tracé `path` basés sur une projection Equal Earth fixe.
//
// Ici, `projection` et `path` sont recréés pour pointer vers la projection
// Mercator de Leaflet (celle des vraies tuiles), en suivant son zoom/pan en
// temps réel. Le reste du code D3 de l'artifact (qui ne fait qu'appeler
// `projection(...)` ou `path(...)`) peut donc être réutilisé tel quel — seule
// la "carte de fond" change.
// ---------------------------------------------------------------------------
import * as d3 from "d3";
import type L from "leaflet";

const RAYON = 6378137;
const LATITUDE_MAX = 85.0511287798;
const ECHELLE = 0.5 / (Math.PI * RAYON);
const RADIAN = Math.PI / 180;

/** Position en pixels (arrondie) d'un point à un niveau de zoom : mêmes formules que L.CRS.EPSG3857. */
function pixelMercator(lon: number, lat: number, zoom: number): [number, number] {
  const sin = Math.sin(Math.max(Math.min(LATITUDE_MAX, lat), -LATITUDE_MAX) * RADIAN);
  const taille = 256 * Math.pow(2, zoom);
  return [
    Math.round(taille * (ECHELLE * (RAYON * lon * RADIAN) + 0.5)),
    Math.round(taille * (-ECHELLE * ((RAYON * Math.log((1 + sin) / (1 - sin))) / 2) + 0.5)),
  ];
}

export function createGeoBridge(map: L.Map) {
  // Fonction "point" appelable directement — couvre tous les appels du code
  // source du type `projection([lon, lat])` (ports, câbles, villes, POI...).
  function projection(lonlat: [number, number]): [number, number] {
    const p = map.latLngToLayerPoint([lonlat[1], lonlat[0]] as L.LatLngTuple);
    return [p.x, p.y];
  }

  // Version "stream" pour d3.geoPath (tracés de polygones/lignes : frontières,
  // territoires contestés, contours de groupes...).
  // Un zoom recalcule des dizaines de milliers de sommets : on fait ici le calcul de Leaflet
  // (Web Mercator, arrondi au pixel) sans créer trois objets à chaque sommet. Résultat identique.
  const mercator = (map.options.crs?.code ?? "EPSG:3857") === "EPSG:3857";
  const transform = d3.geoTransform({
    point(lon: number, lat: number) {
      if (!mercator) {
        const p = map.latLngToLayerPoint([lat, lon] as L.LatLngTuple);
        this.stream.point(p.x, p.y);
        return;
      }
      const origine = map.getPixelOrigin();
      const [x, y] = pixelMercator(lon, lat, map.getZoom());
      this.stream.point(x - origine.x, y - origine.y);
    },
  });
  const path = d3.geoPath(transform as unknown as d3.GeoProjection);

  return { projection, path };
}
