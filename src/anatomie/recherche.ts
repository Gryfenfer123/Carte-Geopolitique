// Atlas d'anatomie : recherche par nom français, latin ou synonyme (logique pure).
import type { Structure } from "./modele";

export const plier = (t: string): string =>
  t.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/œ/g, "oe").replace(/[’']/g, " ").replace(/\s+/g, " ").trim();

export function chercher(structures: Structure[], saisie: string, couche = "", region = "", limite = 60): Structure[] {
  const mots = plier(saisie).split(" ").filter(Boolean);
  if (!mots.length && !couche && !region) return [];
  const notes: [number, Structure][] = [];
  for (const s of structures) {
    if (couche && !s.s.includes(couche)) continue;
    if (region && !s.r.includes(region)) continue;
    const nom = plier(s.n);
    const tout = [nom, plier(s.l), ...(s.y ?? []).map(plier)].join(" | ");
    if (!mots.every((m) => tout.includes(m))) continue;
    const phrase = mots.join(" ");
    notes.push([nom.startsWith(phrase) ? 0 : nom.includes(phrase) ? 1 : 2, s]);
  }
  return notes
    .sort((a, b) => a[0] - b[0] || a[1].n.localeCompare(b[1].n, "fr"))
    .slice(0, limite)
    .map(([, s]) => s);
}
