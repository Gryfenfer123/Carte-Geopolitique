// Valeur de l'indicateur affiché sur la carte, au survol d'un pays ou à l'appui sur écran tactile
// (demande de Martin, 2026-12-28). Sans indicateur, l'infobulle habituelle (le nom seul) est conservée.
import "./survolIndicateur.css";

export type DonneeSurvol = { libelle: string; valeur: string | null; unite: string; annee: number | null };

const ligne = (classe: string, texte: string) => {
  const e = document.createElement("span");
  e.className = classe;
  e.textContent = texte;
  return e;
};

function contenu(titre: string, d: DonneeSurvol): HTMLElement[] {
  const valeur = d.valeur === null ? "Pas de donnée" : d.unite ? `${d.valeur} ${d.unite}` : d.valeur;
  return [
    ligne("si-pays", titre),
    ligne("si-libelle", d.libelle),
    ligne("si-valeur", valeur),
    ...(d.annee === null ? [] : [ligne("si-annee", "Année de référence : " + d.annee)]),
  ];
}

/** Remplit l'infobulle de la carte avec la valeur ; `false` s'il n'y a pas d'indicateur. */
export function remplirSurvol(infobulle: HTMLElement, titre: string, d: DonneeSurvol | null): boolean {
  infobulle.classList.toggle("avec-indicateur", !!d);
  if (!d) return false;
  infobulle.replaceChildren(...contenu(titre, d));
  return true;
}

// --- Écran tactile : pas de survol, l'appui affiche un encadré fixe en haut de la carte -----------------------------
let tactile = false;
document.addEventListener("pointerdown", (e) => (tactile = e.pointerType !== "mouse"), true);

let epingle: HTMLButtonElement | null = null;
let minuterie = 0;

export function cacherEpingle(): void {
  epingle?.remove();
  epingle = null;
  window.clearTimeout(minuterie);
}

/** À appeler au clic sur un pays : la fiche du pays s'ouvre comme d'habitude, la valeur reste visible au-dessus. */
export function epinglerSurAppui(titre: string, d: DonneeSurvol | null): void {
  cacherEpingle();
  if (!tactile || !d) return;
  epingle = document.createElement("button");
  epingle.type = "button";
  epingle.className = "survol-epingle";
  epingle.setAttribute("aria-label", "Masquer la valeur de l'indicateur");
  epingle.append(...contenu(titre, d));
  epingle.addEventListener("click", cacherEpingle);
  document.body.append(epingle);
  minuterie = window.setTimeout(cacherEpingle, 8000);
}
