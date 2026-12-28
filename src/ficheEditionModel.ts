// Fiches des éléments de la carte : le contenu MODIFIABLE (demande de Martin, 2026-12-28). Logique pure, sans écran.
// Une fiche modifiée = une liste de rubriques ; chaque rubrique = des lignes « libellé / texte ». Un seul format pour
// toutes les catégories (ports, détroits, capitales…). Tout est du texte brut : il n'est jamais lu comme du HTML.
import type { ContenuFiche, ElementCarte, InfoCategorie } from "./ficheElementModel";

export type Ligne = { l: string; t: string; s?: number[] };
export type SectionEd = { titre: string; lignes: Ligne[] };

export const LIMITES = { sections: 40, lignes: 60, titre: 120, libelle: 160, texte: 4000 } as const;
export const TITRE_REPERES = "Repères de la carte";

const propre = (v: unknown, max: number): string => (typeof v === "string" ? v.replace(/\r\n?/g, "\n").trim().slice(0, max) : "");

/**
 * Point de départ de l'édition : ce que la fiche montre aujourd'hui (repères, note, rubriques sourcées).
 * Avec `inclureVides`, les rubriques prévues mais pas encore documentées apparaissent en lignes vides à remplir.
 */
export function sectionsDepart(
  element: ElementCarte,
  note: string | null | undefined,
  contenu: ContenuFiche | undefined,
  info: InfoCategorie,
  inclureVides = true,
): SectionEd[] {
  const sections: SectionEd[] = [];
  const reperes: Ligne[] = element.donnees.map(([l, t]) => ({ l, t }));
  if (note) reperes.push({ l: "Note de la carte", t: note });
  if (reperes.length) sections.push({ titre: TITRE_REPERES, lignes: reperes });
  for (const sec of info.sections) {
    const lignes: Ligne[] = [];
    for (const [cle, libelle] of sec.champs) {
      const v = contenu?.champs[cle];
      if (v) lignes.push({ l: libelle, t: v.texte, s: v.s });
      else if (inclureVides) lignes.push({ l: libelle, t: "" });
    }
    if (lignes.length) sections.push({ titre: sec.titre, lignes });
  }
  return sections;
}

/** Nettoie avant d'enregistrer : espaces, tailles maximales, lignes sans texte et rubriques vides retirées. */
export function nettoyer(entree: SectionEd[]): SectionEd[] {
  const sortie: SectionEd[] = [];
  for (const sec of entree.slice(0, LIMITES.sections)) {
    const lignes: Ligne[] = [];
    for (const lg of sec.lignes.slice(0, LIMITES.lignes)) {
      const t = propre(lg.t, LIMITES.texte);
      if (!t) continue;
      const ligne: Ligne = { l: propre(lg.l, LIMITES.libelle) || "Information", t };
      const s = (lg.s ?? []).filter((n) => Number.isInteger(n) && n >= 0 && n < 1000);
      if (s.length) ligne.s = s;
      lignes.push(ligne);
    }
    if (lignes.length) sortie.push({ titre: propre(sec.titre, LIMITES.titre) || "Rubrique", lignes });
  }
  return sortie;
}

/** Relit ce que la base renvoie ; tout ce qui n'a pas la bonne forme est écarté (jamais de plantage). */
export function lireSections(brut: unknown): SectionEd[] | null {
  if (!Array.isArray(brut)) return null;
  const secs: SectionEd[] = [];
  for (const b of brut) {
    if (!b || typeof b !== "object" || !Array.isArray((b as SectionEd).lignes)) continue;
    secs.push({
      titre: String((b as SectionEd).titre ?? ""),
      lignes: (b as SectionEd).lignes.map((x) => ({
        l: String(x?.l ?? ""),
        t: String(x?.t ?? ""),
        ...(Array.isArray(x?.s) ? { s: x.s.filter((n: unknown) => typeof n === "number") } : {}),
      })),
    });
  }
  return nettoyer(secs);
}

/** Deux fiches ont-elles exactement le même contenu ? (contrôle après enregistrement) */
export const memeContenu = (a: SectionEd[], b: SectionEd[]): boolean => JSON.stringify(nettoyer(a)) === JSON.stringify(nettoyer(b));
