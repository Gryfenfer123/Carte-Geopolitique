// Guerres et batailles sur la carte : les données (sans écran).
import donnees from "./conflits.json";

export type Conflit = {
  id: string; nom: string; date: string; pays: string; categorie: string; note?: string;
  points: { nom: string; lon: number; lat: number }[]; zones?: string[]; sources: string[];
};

export const CONFLITS: Conflit[] = Object.entries(donnees as Record<string, Omit<Conflit, "id">>).map(([id, c]) => ({ id, ...c }));
export const conflitDeLaFiche = (id: string) => CONFLITS.find((c) => c.id === id) ?? null;
