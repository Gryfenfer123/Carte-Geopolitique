// Guerres et batailles sur la carte : données et regroupement des symboles (sans écran).
import donnees from "./conflits.json";

export type Conflit = {
  id: string; nom: string; date: string; pays: string; categorie: string; note?: string;
  points: { nom: string; lon: number; lat: number }[]; zones?: string[]; sources: string[];
};
export type Marque = { conflit: Conflit; lieu: string; lon: number; lat: number };

export const CONFLITS: Conflit[] = Object.entries(donnees as Record<string, Omit<Conflit, "id">>).map(([id, c]) => ({ id, ...c }));
export const conflitDeLaFiche = (id: string) => CONFLITS.find((c) => c.id === id) ?? null;

/** Une seule fois chaque événement, même raconté par deux fiches. */
export function sansDoublons(liste: Conflit[]): Conflit[] {
  return [...new Map(liste.map((c) => [c.nom + "|" + c.date, c])).values()];
}

/** Regroupe les symboles trop proches à l'écran (position en pixels fournie par la carte). */
export function regrouper<T>(marques: T[], pixel: (m: T) => { x: number; y: number }, ecart = 24): T[][] {
  const groupes: { x: number; y: number; liste: T[] }[] = [];
  for (const m of marques) {
    const p = pixel(m);
    const g = groupes.find((q) => Math.hypot(q.x - p.x, q.y - p.y) < ecart);
    if (g) g.liste.push(m);
    else groupes.push({ ...p, liste: [m] });
  }
  return groupes.map((g) => g.liste);
}
