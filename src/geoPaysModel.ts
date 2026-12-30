// Dossier d'un pays › Géographie : quelle sous-catégorie reçoit quels éléments de la carte. Logique pure, sans DOM.
export type ElementGeo = { c: "ressource" | "fleuve" | "lac"; s: string; n: string; p: string[]; groupe: string };
export type Bloc = "hydro" | "ressources" | "subdivisions" | "outremer" | "villes";

const RUBRIQUES: Record<string, Bloc> = {
  Hydrologie: "hydro",
  "Gestion des ressources": "ressources",
  "Subdivisions administratives": "subdivisions",
  "Géographie territoriale": "outremer",
  "Géographie urbaine": "villes",
};

export const blocsDe = (theme: string | undefined, rubrique: string | null): Bloc[] => {
  const b = theme === "Géographie" && rubrique ? RUBRIQUES[rubrique] : undefined;
  return b ? [b] : [];
};

/** Ancien thème « Géographie » de l'Encyclopédie : retiré de l'écran (Martin, 2026-12-30), son contenu est dans les pays.
 *  La ligne reste en base (rien n'est supprimé) ; elle ne contient aucune fiche. */
export const themeRetire = (id: string): boolean => id === "67656f00-0000-4000-8000-00000000000c";

const simple = (s: string): string => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/’/g, "'").toLowerCase().trim();
export const memePays = (nom: string, noms: readonly string[]): boolean => noms.some((n) => simple(n) === simple(nom));

/** Pays que les données de la carte nomment autrement que la liste des pays. */
export const AUTRES_NOMS: Record<string, string> = { SWZ: "Eswatini", MKD: "Macédoine du Nord", CHN: "Tibet (Chine)" };

/** Par groupe (type d'élément), groupes et noms dans l'ordre alphabétique. */
export function trier(liste: readonly ElementGeo[]): [string, ElementGeo[]][] {
  const m = new Map<string, ElementGeo[]>();
  for (const e of [...liste].sort((a, b) => a.n.localeCompare(b.n, "fr"))) {
    const g = m.get(e.groupe);
    if (g) g.push(e);
    else m.set(e.groupe, [e]);
  }
  return [...m].sort(([a], [b]) => a.localeCompare(b, "fr"));
}
