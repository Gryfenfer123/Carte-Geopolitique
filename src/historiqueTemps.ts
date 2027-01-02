// Se déplacer dans le temps (carte historique et comparaison) : une seule réglette, qu'on fait glisser, avec des onglets
// « Tout » ou une période pour viser plus finement. Logique pure dans historiqueRepereModel.ts ; la carte reste chez l'appelant.

import "./historique-temps.css";
import { formatAnnee } from "./historiqueModel";
import { echelle, graduations, lireAnnee, pasPour, periodeDe, periodes, siecle } from "./historiqueRepereModel";
import type { Periode } from "./historiqueRepereModel";

const ATTENTE_REPETITION_MS = 350;
const CADENCE_REPETITION_MS = 70;

export function creerTemps(min: number, max: number, choisir: (annee: number) => void) {
  const liste = periodes(min, max);
  let annee = min;
  let mode: Periode | null = null; // null = tout le temps d'un coup

  const element = document.createElement("div");
  element.className = "temps";
  element.innerHTML = `
    <div class="temps-haut">
      <div class="temps-onglets" role="group" aria-label="Échelle de la réglette">
        <button type="button" data-i="-1">Tout</button>
        ${liste.map((p, i) => `<button type="button" data-i="${i}" title="${formatAnnee(p.debut)} – ${formatAnnee(p.fin)}">${p.nom}</button>`).join("")}
      </div>
      <span class="temps-epoque"></span>
      <div class="temps-outils"></div>
    </div>
    <div class="temps-bas">
      <div class="temps-annee">
        <button type="button" data-pas="-1" title="Un an en arrière (maintenir pour défiler)" aria-label="Un an en arrière">‹</button>
        <input type="text" class="temps-champ" aria-label="Année" title="Taper une année (−52 = 52 av. J.-C.)" autocomplete="off" spellcheck="false">
        <button type="button" data-pas="1" title="Un an en avant (maintenir pour défiler)" aria-label="Un an en avant">›</button>
      </div>
      <div class="temps-piste" tabindex="0" role="slider" aria-label="Année" aria-valuemin="${min}" aria-valuemax="${max}">
        <div class="temps-fond"></div>
        <span class="temps-bouton"></span>
        <span class="temps-bulle" hidden></span>
      </div>
    </div>`;
  const q = <T extends HTMLElement>(s: string) => element.querySelector<T>(s)!;
  const champ = q<HTMLInputElement>(".temps-champ");
  const epoque = q(".temps-epoque");
  const piste = q(".temps-piste");
  const fond = q(".temps-fond");
  const bouton = q(".temps-bouton");
  const bulle = q(".temps-bulle");

  function dessinerFond() {
    const e = echelle(liste, mode);
    const trait = (an: number, position: number, grand: boolean) => {
      const t = document.createElement("i");
      t.style.left = `${position * 100}%`;
      if (grand) {
        // Aux deux bouts, l'année écrite reste dans la réglette au lieu de déborder sur les boutons.
        t.className = position < 0.03 ? "grand debut" : position > 0.97 ? "grand fin" : "grand";
        t.textContent = formatAnnee(an);
      }
      return t;
    };
    if (mode) {
      const { pas, fin } = pasPour(mode.fin - mode.debut);
      fond.replaceChildren(...graduations(mode.debut, mode.fin, pas, fin, min, max).filter((g) => g.annee < mode!.fin || mode!.fin === max).map((g) => trait(g.annee, e.position(g.annee), g.grand)));
    } else {
      // Vue d'ensemble : une bande par période, avec son année de début.
      fond.replaceChildren(
        ...liste.map((p, i) => {
          const bande = document.createElement("b");
          const de = e.position(p.debut);
          bande.style.left = `${de * 100}%`;
          bande.style.width = `${((i === liste.length - 1 ? 1 : e.position(liste[i + 1].debut)) - de) * 100}%`;
          return bande;
        }),
        ...liste.map((p) => trait(p.debut, e.position(p.debut), true)),
      );
    }
    element.querySelectorAll<HTMLElement>(".temps-onglets button").forEach((b) => b.classList.toggle("courante", (liste[Number(b.dataset.i)] ?? null) === mode));
  }

  function afficher(an: number) {
    annee = an;
    const p = periodeDe(liste, an);
    if (mode && mode !== p) {
      mode = p; // on sort de la période : l'onglet suit
      dessinerFond();
    }
    champ.value = formatAnnee(an);
    epoque.textContent = `${p.nom} · ${siecle(an)}`;
    bouton.style.left = `${echelle(liste, mode).position(an) * 100}%`;
    piste.setAttribute("aria-valuenow", String(an));
    piste.setAttribute("aria-valuetext", formatAnnee(an));
  }

  const borner = (an: number) => Math.max(min, Math.min(max, an));
  const aller = (an: number) => {
    if (borner(an) !== annee) choisir(borner(an));
  };

  element.querySelectorAll<HTMLButtonElement>(".temps-onglets button").forEach((b) =>
    b.addEventListener("click", () => {
      mode = liste[Number(b.dataset.i)] ?? null;
      dessinerFond();
      // Choisir une période où l'on n'est pas amène à son début.
      if (mode && periodeDe(liste, annee) !== mode) choisir(mode.debut);
      else afficher(annee);
    }),
  );

  // Réglette : un clic va à l'année touchée, un glissement fait suivre la carte ; le survol annonce l'année visée.
  const anneeSous = (x: number) => {
    const r = piste.getBoundingClientRect();
    return echelle(liste, mode).annee((x - r.left) / r.width);
  };
  let glisse = false;
  const annoncer = (x: number) => {
    const an = anneeSous(x);
    bulle.hidden = false;
    bulle.textContent = formatAnnee(an);
    bulle.style.left = `${echelle(liste, mode).position(an) * 100}%`;
    return an;
  };
  piste.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    glisse = true;
    piste.setPointerCapture(e.pointerId);
    piste.focus({ preventScroll: true });
    e.preventDefault();
    aller(annoncer(e.clientX));
  });
  piste.addEventListener("pointermove", (e) => {
    const an = annoncer(e.clientX);
    if (glisse) aller(an);
  });
  const lacher = () => (glisse = false);
  piste.addEventListener("pointerup", lacher);
  piste.addEventListener("pointercancel", lacher);
  piste.addEventListener("pointerleave", () => (bulle.hidden = true));
  piste.addEventListener("wheel", (e) => {
    e.preventDefault();
    aller(annee + Math.sign(e.deltaY || e.deltaX) * (e.shiftKey ? 10 : 1));
  }, { passive: false });
  piste.addEventListener("keydown", (e) => {
    const dix = e.shiftKey ? 10 : 1;
    const pas = ({ ArrowLeft: -dix, ArrowRight: dix, PageDown: -10, PageUp: 10, Home: min - annee, End: max - annee } as Record<string, number>)[e.key];
    if (pas === undefined) return;
    e.preventDefault();
    aller(annee + pas);
  });

  // ‹ et › : un an par clic, défilement tant qu'on maintient.
  element.querySelectorAll<HTMLButtonElement>("button[data-pas]").forEach((b) => {
    const pas = Number(b.dataset.pas);
    let attente: number | undefined;
    let repetition: number | undefined;
    const arreter = () => {
      window.clearTimeout(attente);
      window.clearInterval(repetition);
    };
    b.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      aller(annee + pas);
      attente = window.setTimeout(() => (repetition = window.setInterval(() => aller(annee + pas), CADENCE_REPETITION_MS)), ATTENTE_REPETITION_MS);
    });
    for (const fin of ["pointerup", "pointerleave", "pointercancel"]) b.addEventListener(fin, arreter);
    b.addEventListener("click", (e) => {
      if (e.detail === 0) aller(annee + pas); // clavier : la souris est déjà traitée au pointerdown
    });
  });

  champ.addEventListener("focus", () => champ.select());
  champ.addEventListener("change", () => {
    const an = lireAnnee(champ.value);
    if (an === null) afficher(annee);
    else choisir(borner(an));
  });
  champ.addEventListener("keydown", (e) => {
    if (e.key === "Enter") champ.blur();
  });

  dessinerFond();

  return {
    element,
    /** Endroit où l'appelant pose ses propres commandes (lecture…). */
    outils: q(".temps-outils"),
    afficher,
    chargement: (on: boolean) => champ.classList.toggle("loading", on),
  };
}
