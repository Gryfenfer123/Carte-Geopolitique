// ---------------------------------------------------------------------------
// Carte historique — le drapeau en haut de la fiche d'un État (chargement + affichage).
// Le choix du drapeau (logique pure) est dans historiqueDrapeauModel.ts ; les données, dans drapeaux.json.
// ---------------------------------------------------------------------------

import { NATURES, cleDrapeau, drapeauPourAnnee } from "./historiqueDrapeauModel";
import type { Drapeaux } from "./historiqueDrapeauModel";
import { formatAnnee, formatPeriode } from "./historiqueModel";

const BASE = import.meta.env.BASE_URL + "data/historique/";

let promesse: Promise<Drapeaux | null> | null = null;

/** Les drapeaux (drapeaux.json). Jamais bloquant : sans lui, la fiche dit simplement qu'aucun drapeau n'est référencé. */
export function chargerDrapeaux(): Promise<Drapeaux | null> {
  promesse ??= fetch(BASE + "drapeaux.json")
    .then((r) => (r.ok ? (r.json() as Promise<Drapeaux>) : null))
    .catch(() => null);
  return promesse;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, classe: string, texte?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = classe;
  if (texte) e.textContent = texte;
  return e;
}

/**
 * Le bloc « drapeau » de la fiche : l'image du drapeau en vigueur cette année, sa période et sa source ;
 * ou, s'il n'y en a pas de référencé pour cette année, une mention claire (jamais le drapeau d'une autre époque).
 */
export function blocDrapeau(drapeaux: Drapeaux | null, qid: string, annee: number, nomEtat: string): HTMLElement {
  const p = qid ? drapeauPourAnnee(drapeaux, qid, annee) : null;
  const bloc = el("figure", p ? "fe-drapeau" : "fe-drapeau fe-drapeau-absent");
  if (!p) {
    bloc.append(el("figcaption", "fe-drapeau-legende", `Aucun emblème référencé en ${formatAnnee(annee)}`));
    bloc.title = "Aucun drapeau, blason ou autre emblème n'est encore référencé pour cet État à cette année.";
    return bloc;
  }
  const periode = p[1] === null ? `depuis ${formatAnnee(p[0])}` : formatPeriode(p[0], p[1]);
  const associe = p[6] != null; // image non datée : drapeau associé, ou autre emblème (blason, bannière…)
  const nat = NATURES[p[6] ?? "drapeau"];
  const nomNature = nat.nom;
  const reconstitution = p[6] === "reconstitution"; // image moderne la plus connue : jamais présentée comme d'époque
  const legende = el(
    "figcaption",
    "fe-drapeau-legende",
    reconstitution
      ? "Reconstitution moderne : l'image la plus connue, pas un drapeau d'époque"
      : !associe
      ? `Drapeau en vigueur en ${formatAnnee(annee)} (${periode})`
      : p[6] === "associe"
        ? "Drapeau associé à cet État (usage traditionnel ou reconstitué, non daté)"
        : `${nat.genre === "f" ? "Bannière associée" : `${nomNature[0].toUpperCase()}${nomNature.slice(1)} associé`} à cet État (représentait l'État, non daté ; pas un drapeau au sens moderne)`,
  );
  if (p[7] === "unique") legende.append(" · source unique");
  const img = el("img", "fe-drapeau-img");
  // Image copiée sur le site, sinon chargée par le navigateur depuis Wikimedia Commons (miniature de la page du fichier)
  img.src = p[2] ? BASE + "drapeaux/" + p[2] : p[4].replace("/wiki/File:", "/wiki/Special:FilePath/") + "?width=320";
  img.alt = `${nomNature[0].toUpperCase()}${nomNature.slice(1)} de ${nomEtat} (${periode})`;
  img.loading = "lazy";
  img.decoding = "async";
  img.referrerPolicy = "no-referrer";
  // Si Commons ne répond pas : on le dit au lieu de laisser une image cassée
  img.addEventListener("error", () => {
    img.remove();
    bloc.classList.add("fe-drapeau-absent");
    legende.textContent = `${reconstitution ? "Reconstitution moderne" : associe ? (nat.genre === "f" ? "Bannière associée" : `${nomNature[0].toUpperCase()}${nomNature.slice(1)} associé`) : "Drapeau référencé"} pour ${formatAnnee(annee)} (${periode}), image momentanément indisponible`;
  });
  bloc.append(img, legende);
  return bloc;
}

/** Remplit (ou rafraîchit) l'emplacement d'emblème de l'encadré posé sur la carte. Une réponse en retard est ignorée. */
export async function poserEmbleme(place: HTMLElement, qid: string, nomSource: string, annee: number, nomEtat: string): Promise<void> {
  const demande = `${cleDrapeau(qid, nomSource)}@${annee}`;
  place.dataset.demande = demande;
  const drapeaux = await chargerDrapeaux();
  if (place.dataset.demande === demande) place.replaceChildren(blocDrapeau(drapeaux, cleDrapeau(qid, nomSource), annee, nomEtat));
}
