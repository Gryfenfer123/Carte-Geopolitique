// Chargement (à la demande, une seule fois) des données UNESCO : index légers pour la carte, paquets de fiches pour les fiches.
import { lireBiens, lireElements } from "./unescoModel";
import type { Bien, ElementPCI } from "./unescoModel";

const base = import.meta.env.BASE_URL + "data/";
const json = async (chemin: string): Promise<unknown> => {
  const r = await fetch(base + chemin);
  if (!r.ok) throw new Error("HTTP " + r.status + " " + chemin);
  return r.json();
};
function unefois<T>(f: () => Promise<T>): () => Promise<T> {
  let p: Promise<T> | null = null;
  return () => (p ??= f().catch((e) => ((p = null), Promise.reject(e)))); // permet de réessayer après un échec
}

export const chargerBiens = unefois<Bien[]>(async () => lireBiens(await json("raw/UNESCO_PM.json")));
export const chargerElements = unefois<ElementPCI[]>(async () => lireElements(await json("raw/UNESCO_PCI.json")));

export type FicheBien = {
  en: string; pays: string[]; iso: string[]; annee: number; autres: string | null; cat: "C" | "N" | "M"; crit: string | null; ha: number | null;
  crit_incomplet: boolean; nc: number; transfr: boolean; peril: boolean; periln: string | null; region: string | null; presentation: string | null;
  ouv: { texte?: string; synthese?: string; criteres?: string[]; integrite?: string; authenticite?: string; protection?: string } | null;
};
export type FicheElement = { en: string; liste: "RL" | "USL" | "Art18"; annee: number; iso: string[]; description: string | null; description_en: string | null; url: string; domaines: string | null; whc: string | null };

const paquets = new Map<string, Promise<Record<string, unknown>>>();
function paquet(dossier: "patrimoine" | "immateriel", n: number): Promise<Record<string, unknown>> {
  const cle = dossier + n;
  let p = paquets.get(cle);
  if (!p) {
    p = json(`fiches/${dossier}/${n}.json`) as Promise<Record<string, unknown>>;
    p.catch(() => paquets.delete(cle));
    paquets.set(cle, p);
  }
  return p;
}
export const ficheBien = async (id: number) => (await paquet("patrimoine", Math.floor(id / 100)))[String(id)] as FicheBien | undefined;
export const ficheElement = async (ref: number) => (await paquet("immateriel", Math.floor(ref / 200)))[String(ref)] as FicheElement | undefined;
