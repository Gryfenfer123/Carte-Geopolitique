// Formats d'affichage choisis par la personne (Paramètres → Langue et région). Posés par preferences/formats.ts.
// Accès par `globalThis.atlasFormats?.…` : les modules de logique pure restent sans import et, sans ce réglage
// (tests), gardent exactement leur affichage d'origine.
interface AtlasFormats {
  /** Date chiffrée choisie, ou null si l'on garde le format du site (ou si la date est avant J.-C.). */
  date(annee: number, mois: number, jour: number): string | null;
  /** Instant (création, modification…) dans le fuseau et le format de date choisis. */
  instant(d: Date, options?: Intl.DateTimeFormatOptions): string;
  nombre(v: number, options?: Intl.NumberFormatOptions): string;
  /** Surface fournie en km², rendue dans l'unité choisie. */
  surface(km2: number): { valeur: number; unite: string };
  /** « 12 $ US » ou « $ 12 US » selon la position choisie ; les autres unités ne changent pas. */
  avecUnite(nombre: string, unite: string): string;
  decimales(unite: string, decimales: number): number;
}
declare var atlasFormats: AtlasFormats | undefined;
