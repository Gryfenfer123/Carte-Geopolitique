// Met en forme l'affichage seulement : aucune valeur enregistrée n'est convertie ni modifiée. Sans DOM.
import type { Preferences } from "./modele";

export const MI2_PAR_KM2 = 0.3861021585424458; // 1 mile = 1,609344 km exactement (mile international)

const fini = (n: number) => String(n).padStart(2, "0");

export function creerFormats(p: Preferences): AtlasFormats {
  const fuseau = p.fuseau === "auto" ? undefined : p.fuseau;
  const date = (a: number, m: number, j: number): string | null => {
    if (p.date === "site" || a <= 0 || !m || !j) return null;
    if (p.date === "amj") return `${String(a).padStart(4, "0")}-${fini(m)}-${fini(j)}`;
    return p.date === "jma" ? `${fini(j)}/${fini(m)}/${a}` : `${fini(m)}/${fini(j)}/${a}`;
  };
  const nombre = (v: number, options?: Intl.NumberFormatOptions): string => {
    if (p.nombre === "fr") return new Intl.NumberFormat("fr-FR", options).format(v);
    const en = new Intl.NumberFormat("en-US", options).format(v);
    return p.nombre === "point" ? en.replace(/,/g, "\u202f") : en;
  };
  return {
    date,
    nombre,
    instant(d, options = { day: "numeric", month: "long", year: "numeric" }) {
      const zone = { ...options, timeZone: fuseau };
      if (p.date === "site" || !options.year) return new Intl.DateTimeFormat("fr-FR", zone).format(d);
      const parties = new Intl.DateTimeFormat("en-US", { timeZone: fuseau, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(d);
      const v = (t: string) => Number(parties.find((x) => x.type === t)?.value);
      const jour = date(v("year"), v("month"), v("day"))!;
      if (!options.hour && !options.timeStyle) return jour;
      return `${jour} ${new Intl.DateTimeFormat("fr-FR", { timeZone: fuseau, hour: "2-digit", minute: "2-digit" }).format(d)}`;
    },
    surface: (km2) => (p.surface === "mi2" ? { valeur: Math.round(km2 * MI2_PAR_KM2), unite: "mi²" } : { valeur: km2, unite: "km²" }),
    avecUnite(n, unite) {
      return p.symbole === "avant" && unite.startsWith("$") ? `$\u00a0${n}${unite.slice(1) ? " " + unite.slice(1).trim() : ""}` : `${n} ${unite}`;
    },
    decimales: (unite, d) => (p.decimales !== "auto" && unite.startsWith("$") ? Number(p.decimales) : d),
  };
}
