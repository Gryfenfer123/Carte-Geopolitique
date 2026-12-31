// Branchement de la page d'accueil : quand elle s'affiche, comment on en sort, comment on y revient.
// La carte se charge derrière pendant ce temps : elle est prête quand on y entre.
import { doitAfficher } from "./accueilModel";
import type { construirePage } from "./page";
import type { PaysDuGlobe } from "./globe";

const CLE = "atlas-accueil-vu";
const ICONE = '<svg class="icon-svg" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 11 9-7 9 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-6h4v6"/></svg>';

const dejaEntre = (): boolean => { try { return localStorage.getItem(CLE) === "1"; } catch { return false; } };
const memoriser = (): void => { try { localStorage.setItem(CLE, "1"); } catch { /* navigation privée : l'accueil reviendra à la prochaine visite */ } };
const cliquer = (selecteur: string): void => document.querySelector<HTMLElement>(selecteur)?.click();

export function initAccueil(deps: { pays: () => Promise<PaysDuGlobe[]>; echec: () => void }): void {
  const racine = document.createElement("div");
  racine.id = "accueil";
  racine.hidden = true;
  let page: Promise<ReturnType<typeof construirePage>> | null = null;
  let sortie = 0;

  const recherche = document.getElementById("search")!;
  const maison = recherche.parentElement!; // place de la recherche sur la carte
  const viderRecherche = () => {
    const champ = document.getElementById("search-input") as HTMLInputElement;
    champ.value = "";
    champ.dispatchEvent(new Event("input"));
  };

  function sortir(depuisLeGlobe = false): void {
    if (racine.hidden || racine.classList.contains("sort")) return;
    memoriser();
    maison.appendChild(recherche);
    document.body.classList.remove("accueil-ouvert"); // la carte réapparaît derrière, avant la fin de l'effet
    void page?.then((p) => p.globe.arreter());
    const fini = () => { racine.hidden = true; racine.classList.remove("sort", "plonge"); };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return fini();
    racine.classList.add("sort");
    racine.classList.toggle("plonge", depuisLeGlobe);
    sortie = window.setTimeout(fini, depuisLeGlobe ? 900 : 260);
  }

  function ouvrir(): void {
    window.clearTimeout(sortie);
    racine.classList.remove("sort", "plonge");
    document.body.classList.add("accueil-ouvert");
    racine.hidden = false;
    racine.scrollTop = 0;
    page ??= import("./page").then((m) => m.construirePage(racine, {
      pays: deps.pays,
      entrer: sortir,
      encyclopedie: () => { sortir(); cliquer("#notions-btn"); },
      compte: () => cliquer("#auth-trigger"),
    }));
    page.then((p) => {
      if (racine.hidden || racine.classList.contains("sort")) return; // déjà reparti pendant le chargement
      viderRecherche();
      p.placeRecherche.appendChild(recherche);
      p.globe.demarrer();
    }).catch((e) => {
      console.error("Accueil non chargé :", e);
      page = null;
      racine.hidden = true;
      document.body.classList.remove("accueil-ouvert");
      deps.echec();
    });
  }

  // Un résultat choisi depuis l'accueil s'ouvre sur la carte (après l'action du résultat lui-même).
  recherche.addEventListener("click", (e) => {
    if (!racine.hidden && (e.target as Element).closest("#search-results button")) sortir();
  });

  // Retour à l'accueil : la marque du site (en haut à gauche) et une entrée du menu. On range d'abord ce qui est ouvert sur la carte.
  const revenir = () => { cliquer('#rail [data-rail="carte"]'); ouvrir(); };
  const entree = document.createElement("button");
  entree.type = "button";
  entree.className = "rail-item";
  entree.dataset.rail = "accueil";
  entree.title = "Revenir à l'accueil";
  entree.setAttribute("aria-label", "Accueil");
  entree.innerHTML = `${ICONE}<span class="rail-label">Accueil</span>`;
  entree.addEventListener("click", revenir);
  document.querySelector("#rail .rail-group")?.prepend(entree);
  const marque = document.getElementById("shell-brand");
  if (marque) {
    marque.setAttribute("role", "button");
    marque.tabIndex = 0;
    marque.title = "Revenir à l'accueil";
    marque.addEventListener("click", revenir);
    marque.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); revenir(); } });
  }
  racine.addEventListener("accueil:ouvrir", ouvrir); // bouton « Retour » du navigateur (design/navHistory.ts)

  document.body.appendChild(racine);
  if (doitAfficher({ dejaEntre: dejaEntre(), hash: location.hash })) ouvrir();
}
