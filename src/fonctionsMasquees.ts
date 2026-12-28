// ---------------------------------------------------------------------------
// FONCTIONS MASQUÉES, PAS ABANDONNÉES.
// ⚠️ NE RIEN SUPPRIMER SANS L'ACCORD EXPLICITE DE MARTIN (sa demande du 2026-12-28), même lors d'un ménage du dépôt
// et même si le code paraît inutilisé : ni le code, ni les styles, ni la table de la base, ni les données.
//
// « Liens entre pays » : pas encore développé et sans place trouvée sur le site. Code conservé : src/links.ts,
// styles des liens (src/styles/fin.css, coque-et-controles.css), éléments #toggle-all-links et #timeline-bar
// (src/mainGabarit.ts), recherche (src/search.ts), table `country_links`.
// Pour le réafficher : passer la valeur à true.
// NB : src/links.ts porte AUSSI les subdivisions administratives (États-Unis), qui restent visibles.
// ---------------------------------------------------------------------------
export const LIENS_ENTRE_PAYS_VISIBLES: boolean = false;
