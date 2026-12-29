// ---------------------------------------------------------------------------
// Frises — ancien module « immersif ». Le bouton « Plein écran » a été retiré à la demande de Martin (2026-12-29). (La mini-carte « où en est-on » a été retirée à la demande de Martin,
// 2026-11-03 ; `refresh` est conservé pour ne pas toucher aux appels de frise.ts.)
// ---------------------------------------------------------------------------

export function initFriseImmersive(_opts: { main: HTMLElement; scroll: HTMLElement }) {
  return { refresh() {} };
}
