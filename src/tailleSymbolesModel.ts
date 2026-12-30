// Grossissement des symboles de la carte selon le zoom (demande de Martin, 2026-12-30). Logique pure.
// Petit en vue monde, puis nettement plus grand (jusqu’à 2,5 fois au zoom 8) : la première version (1,12 à 1,7) ne se voyait pas assez (retour de Martin).
export const echelleSymboles = (zoom: number): number => Math.round((1 + 1.5 * Math.min(1, Math.max(0, (zoom - 3) / 5))) * 1000) / 1000;
