// Grossissement des symboles de la carte selon le zoom (demande de Martin, 2026-12-30). Logique pure.
// Discret en vue d'ensemble, puis progressif et sans à-coups jusqu'au zoom rapproché.
export const echelleSymboles = (zoom: number): number => Math.round((1.12 + 0.58 * Math.min(1, Math.max(0, (zoom - 3) / 6))) * 1000) / 1000;
