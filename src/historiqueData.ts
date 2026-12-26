// ---------------------------------------------------------------------------
// Carte historique — chargement des données (réseau + mémoire).
//
// L'index (≈ 0,5 Mo, ≈ 150 Ko une fois compressé par le serveur) est chargé une
// fois ; les tracés, eux, sont répartis en 167 fichiers de ~450 Ko (≈ 160 Ko
// compressés) classés dans l'ordre où les entités apparaissent dans l'histoire :
// on ne télécharge que ceux dont l'année affichée a besoin (de 1 à 37 fichiers,
// soit ≈ 0,1 à 6 Mo), puis on les garde. Anticipation de l'ouverture : voir
// historiqueAnticipation.ts.
// Format : voir scripts/historique/preparer_cliopatria.py.
// ---------------------------------------------------------------------------

import { fixerEchelle, lignesALAnnee, morceauDeTrace, morceauxNecessaires, morceauxParImportance } from "./historiqueModel";
import type { CouleursFamilles } from "./historiqueCouleurs";
import type { HistoriqueIndex, Ligne, NomsFr, TraceCodee } from "./historiqueModel";

const BASE = import.meta.env.BASE_URL + "data/historique/";

/** Année affichée à la première ouverture de la carte historique. */
export const ANNEE_DE_DEPART = 1500;

let promesseIndex: Promise<HistoriqueIndex> | null = null;
const charges = new Map<number, TraceCodee[]>();
const enCours = new Map<number, Promise<void>>();

export function chargerIndex(): Promise<HistoriqueIndex> {
  if (!promesseIndex) {
    promesseIndex = fetch(BASE + "index.json")
      .then((r) => {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json() as Promise<HistoriqueIndex>;
      })
      .then((idx) => {
        fixerEchelle(idx);
        return idx;
      })
      .catch((e) => {
        promesseIndex = null; // permet de réessayer plus tard
        throw e;
      });
  }
  return promesseIndex;
}

let promesseNoms: Promise<NomsFr | null> | null = null;

/** Noms français (noms_fr.json). Jamais bloquant : en cas d'échec on affiche les noms d'origine. */
export function chargerNomsFr(): Promise<NomsFr | null> {
  promesseNoms ??= fetch(BASE + "noms_fr.json")
    .then((r) => {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json() as Promise<NomsFr>;
    })
    .catch((e) => {
      console.warn("Vue historique : noms français indisponibles, noms d'origine affichés", e);
      return null;
    });
  return promesseNoms;
}

let promesseCouleurs: Promise<CouleursFamilles | null> | null = null;

/** Couleurs par famille (couleurs.json). Jamais bloquant : sans lui, on garde les couleurs tirées du nom. */
export function chargerCouleurs(): Promise<CouleursFamilles | null> {
  promesseCouleurs ??= fetch(BASE + "couleurs.json")
    .then((r) => {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json() as Promise<CouleursFamilles>;
    })
    .catch((e) => {
      console.warn("Vue historique : couleurs par famille indisponibles", e);
      return null;
    });
  return promesseCouleurs;
}

function chargerMorceau(numero: number): Promise<void> {
  if (charges.has(numero)) return Promise.resolve();
  let p = enCours.get(numero);
  if (!p) {
    p = fetch(BASE + "geo_" + String(numero).padStart(3, "0") + ".json")
      .then((r) => {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json() as Promise<TraceCodee[]>;
      })
      .then((traces) => {
        charges.set(numero, traces);
      })
      .finally(() => {
        enCours.delete(numero);
      });
    enCours.set(numero, p);
  }
  return p;
}

/** Charge (si besoin) tous les fichiers nécessaires pour dessiner ces lignes. */
export function assurerTraces(index: HistoriqueIndex, lignes: Ligne[]): Promise<void> {
  return Promise.all(morceauxNecessaires(index, lignes).map(chargerMorceau)).then(() => undefined);
}

export type OptionsEtapes = {
  /** Nombre de fichiers téléchargés en même temps (4 par défaut). */
  concurrence?: number;
  /** Appelé chaque fois qu'un fichier vient d'arriver (pour dessiner au fur et à mesure). */
  surMorceau?: (numero: number) => void;
  /** Renvoie vrai quand la demande est dépassée : on cesse de lancer de nouveaux téléchargements. */
  annule?: () => boolean;
};

/**
 * Comme assurerTraces, mais par étapes : les fichiers qui portent les plus grands territoires d'abord, quelques-uns à la fois,
 * avec un signal à chaque arrivée. La carte peut ainsi apparaître avant la fin du téléchargement, et une demande dépassée
 * (curseur déplacé) n'occupe plus la connexion.
 */
export async function assurerTracesParEtapes(index: HistoriqueIndex, lignes: Ligne[], options: OptionsEtapes = {}): Promise<void> {
  const file = morceauxParImportance(index, lignes);
  const travailleur = async () => {
    for (;;) {
      if (options.annule?.()) return;
      const numero = file.shift();
      if (numero === undefined) return;
      const dejaLa = charges.has(numero);
      await chargerMorceau(numero);
      if (!dejaLa) options.surMorceau?.(numero);
    }
  };
  await Promise.all(Array.from({ length: Math.min(options.concurrence ?? 4, file.length) }, travailleur));
}

/** Index, noms français et couleurs (les petits fichiers) : à demander à un moment calme, sans bloquer rien. */
export function anticiperDonneesLegeres(): void {
  void Promise.all([chargerIndex(), chargerNomsFr(), chargerCouleurs()]).catch(() => {});
}

let anticipation: Promise<void> | null = null;

/**
 * Prépare l'ouverture de la carte : petits fichiers, puis fichiers de tracés de l'année de départ. À lancer quand la personne
 * s'approche du bouton : le vrai chargement qui suit retrouve ces téléchargements (déjà faits ou en cours) au lieu de les refaire.
 */
export function anticiperOuverture(annee: number = ANNEE_DE_DEPART): void {
  anticipation ??= Promise.all([chargerIndex(), chargerNomsFr(), chargerCouleurs()])
    .then(([index]) => assurerTracesParEtapes(index, lignesALAnnee(index, annee), { concurrence: 3 }))
    .catch(() => {
      anticipation = null; // sans importance : l'ouverture réessaiera
    });
}

/** Le tracé codé d'une ligne, s'il est déjà chargé. */
export function traceChargee(index: HistoriqueIndex, idTrace: number): TraceCodee | undefined {
  const numero = morceauDeTrace(index, idTrace);
  return charges.get(numero)?.[idTrace - index.morceaux[numero][0]];
}
