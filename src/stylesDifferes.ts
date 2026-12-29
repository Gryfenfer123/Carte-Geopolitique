// Feuilles de style des écrans chargés à la demande (arbres, frises, carte historique).
// Elles restent chargées au démarrage, DANS CET ORDRE : plusieurs règles se redéfinissent d'une
// feuille à l'autre, et les charger plus tard changerait l'apparence du site.
import "./genealogyLod.css";
import "./friseLayout.css";
import "./friseAtlas.css";
import "./friseMulti.css";
import "./friseReigns.css";
import "./friseTheme.css";
import "./friseLegendeBas.css";
import "./historique.css";
