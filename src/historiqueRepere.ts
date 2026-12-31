// Repérage dans le temps de la carte historique : la barre des grandes périodes (pour sauter loin) et la règle graduée
// (pour avancer finement). Logique pure dans historiqueRepereModel.ts ; la carte elle-même reste dans historicalMap.ts.

import "./historique-repere.css";
import { formatAnnee } from "./historiqueModel";
import { ZOOMS, anneeSurPeriodes, graduations, periodeDe, periodes, positionSurPeriodes, siecle } from "./historiqueRepereModel";

export function creerRepere(min: number, max: number, choisir: (annee: number, immediat: boolean) => void) {
  const liste = periodes(min, max);
  let annee = min;
  let zoom = 1;

  const element = document.createElement("div");
  element.className = "repere";
  element.innerHTML = `
    <div class="repere-lieu"><strong id="historical-slider-year"></strong><span class="repere-epoque"></span></div>
    <div class="repere-periodes">
      ${liste.map((p, i) => `<button type="button" data-i="${i}" style="flex-grow:${p.part}" title="${formatAnnee(p.debut)} – ${formatAnnee(p.fin)}">${p.nom}</button>`).join("")}
      <span class="repere-marque"></span>
    </div>
    <div class="repere-bas">
      <div class="repere-regle" tabindex="0" role="slider" aria-label="Année" aria-valuemin="${min}" aria-valuemax="${max}"><div class="repere-traits"></div></div>
      <div class="repere-zoom">${ZOOMS.map((z, i) => `<button type="button" data-zoom="${i}">${z.nom}</button>`).join("")}</div>
    </div>`;
  const q = <T extends HTMLElement>(s: string) => element.querySelector<T>(s)!;
  const lieu = q(".repere-lieu strong");
  const epoque = q(".repere-epoque");
  const barre = q(".repere-periodes");
  const marque = q(".repere-marque");
  const regle = q(".repere-regle");
  const traits = q(".repere-traits");

  function dessinerRegle() {
    const { etendue, pas, fin } = ZOOMS[zoom];
    const de = annee - etendue / 2;
    traits.replaceChildren(
      ...graduations(de, de + etendue, pas, fin, min, max).map((g) => {
        const t = document.createElement("i");
        t.style.left = `${g.position * 100}%`;
        if (g.grand) {
          t.className = "grand";
          t.textContent = formatAnnee(g.annee);
        }
        return t;
      }),
    );
  }

  function afficher(an: number) {
    annee = an;
    lieu.textContent = formatAnnee(an);
    const p = periodeDe(liste, an);
    epoque.textContent = `${p.nom} · ${siecle(an)}`;
    marque.style.left = `${positionSurPeriodes(liste, an) * 100}%`;
    barre.querySelectorAll("button").forEach((b, i) => b.classList.toggle("courante", liste[i] === p));
    regle.setAttribute("aria-valuenow", String(an));
    regle.setAttribute("aria-valuetext", formatAnnee(an));
    element.querySelectorAll<HTMLElement>("[data-zoom]").forEach((b, i) => b.classList.toggle("courante", i === zoom));
    dessinerRegle();
  }

  // Barre des périodes : un clic (ou un glissement) va à l'endroit touché.
  const allerSurBarre = (x: number, immediat: boolean) => {
    const r = barre.getBoundingClientRect();
    choisir(anneeSurPeriodes(liste, (x - r.left) / r.width), immediat);
  };
  // Règle : glisser fait défiler le temps sous le repère central ; un simple clic va à l'année touchée.
  let depart: { x: number; annee: number; glisse: boolean; barre: boolean } | null = null;
  for (const [cible, surBarre] of [[barre, true], [regle, false]] as const) {
    cible.addEventListener("pointerdown", (e) => {
      depart = { x: e.clientX, annee, glisse: false, barre: surBarre };
      cible.setPointerCapture(e.pointerId);
      if (surBarre) allerSurBarre(e.clientX, false);
    });
    cible.addEventListener("pointermove", (e) => {
      if (!depart) return;
      if (depart.barre) return allerSurBarre(e.clientX, false);
      if (Math.abs(e.clientX - depart.x) > 3) depart.glisse = true;
      if (depart.glisse) choisir(Math.round(depart.annee - ((e.clientX - depart.x) / regle.clientWidth) * ZOOMS[zoom].etendue), false);
    });
    cible.addEventListener("pointerup", (e) => {
      if (depart && !depart.barre && !depart.glisse) {
        const r = regle.getBoundingClientRect();
        choisir(Math.round(annee + ((e.clientX - r.left) / r.width - 0.5) * ZOOMS[zoom].etendue), true);
      }
      depart = null;
    });
    cible.addEventListener("pointercancel", () => (depart = null));
  }
  // Clavier : entrée sur une période = son début ; flèches sur la règle = un an (dix avec Page préc./suiv.).
  barre.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest("button");
    if (b && e.detail === 0) choisir(liste[Number(b.dataset.i)].debut, true);
  });
  regle.addEventListener("keydown", (e) => {
    const pas = ({ ArrowLeft: -1, ArrowRight: 1, PageDown: -10, PageUp: 10 } as Record<string, number>)[e.key];
    if (!pas) return;
    e.preventDefault();
    choisir(annee + pas, false);
  });
  regle.addEventListener("wheel", (e) => {
    e.preventDefault();
    choisir(annee + Math.sign(e.deltaY || e.deltaX) * ZOOMS[zoom].fin, false);
  }, { passive: false });
  element.querySelectorAll<HTMLElement>("[data-zoom]").forEach((b) =>
    b.addEventListener("click", () => {
      zoom = Number(b.dataset.zoom);
      afficher(annee);
    }),
  );

  return { element, afficher, chargement: (on: boolean) => lieu.classList.toggle("loading", on) };
}
