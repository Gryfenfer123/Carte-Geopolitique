// Où se situe un pays parmi les autres pour un chiffre donné ? Logique pure (aucun accès à la page).
//
// Les valeurs comparées sont, pour chaque pays, la dernière année disponible — exactement ce que montre déjà
// la carte colorée du panneau Indicateurs. On n'invente donc rien : on met en rang des chiffres déjà affichés.
import type { OwidData } from "./owid";

export interface Position {
  /** Rang du pays (1 = valeur la plus haute). Les ex æquo partagent le meilleur rang. */
  rang: number;
  /** Nombre de pays qui ont une valeur pour ce chiffre. */
  total: number;
  /** Nombre de pays ayant exactement la même valeur (1 = valeur unique). */
  exAequo: number;
  /** Part (0 à 1) des pays dont la valeur est STRICTEMENT plus basse. */
  partInferieure: number;
}

/** Valeurs d'un indicateur pour tous les pays, triées de la plus basse à la plus haute. */
export function valeursTriees(data: OwidData, indicateur: string): number[] {
  const out: number[] = [];
  for (const iso of Object.keys(data)) {
    const e = data[iso][indicateur];
    if (e && Number.isFinite(e.v)) out.push(e.v);
  }
  return out.sort((a, b) => a - b);
}

// Nombre d'éléments strictement plus petits que v (tableau trié croissant).
function borneBasse(a: number[], v: number): number {
  let lo = 0;
  let hi = a.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (a[mid] < v) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

// Nombre d'éléments plus petits ou égaux à v.
function borneHaute(a: number[], v: number): number {
  let lo = 0;
  let hi = a.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (a[mid] <= v) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

export function position(tries: number[], v: number): Position {
  const n = tries.length;
  const bas = borneBasse(tries, v);
  const haut = borneHaute(tries, v);
  return { rang: n - haut + 1, total: n, exAequo: haut - bas, partInferieure: n ? bas / n : 0 };
}
