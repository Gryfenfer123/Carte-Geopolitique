// Transmet le grossissement au style (variable CSS) à chaque changement de zoom. Les positions et les clics ne changent pas.
import type L from "leaflet";
import { echelleSymboles } from "./tailleSymbolesModel";
import "./tailleSymboles.css";

export function suivreTailleSymboles(map: L.Map): void {
  const appliquer = () => document.documentElement.style.setProperty("--echelle-symboles", String(echelleSymboles(map.getZoom() ?? 3)));
  map.on("zoom viewreset load", appliquer);
  appliquer();
}
