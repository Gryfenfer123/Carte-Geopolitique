// Animation « vie d'un volcan » : tout est recalculé à partir du temps écoulé (modele.ts), donc pause, reprise,
// retour au début et choix d'une étape donnent toujours la même image.
import type { Contexte } from "../outilScientifique";
import { couches, DUREE, DUREE_ETAPE, etat, ETAPES, type Scenario } from "./modele";
import { hasard } from "./scene";

const L = 800;
const SOL = 330;
const AXE = 400;
/** Demi-largeur et hauteur du volcan achevé : un bouclier est bien plus large que haut. */
const FORMES: Record<Scenario, [number, number]> = { composite: [230, 215], bouclier: [380, 74] };
const NOMS: Record<Scenario, string> = { composite: "Volcan composite", bouclier: "Volcan bouclier" };
const TEINTES = { lave: ["#6d4c41", "#7c5647", "#62433a", "#745046"], cendre: ["#dcc79f", "#cbb287"] };

function forme(s: Scenario, t: number): string {
  const [l, h] = FORMES[s].map((v) => v * t);
  const c = s === "composite" ? 0.3 : 0.55; // creux du profil
  const haut = SOL - h;
  const bec = Math.min(12, l * 0.1);
  return `M${AXE - l} ${SOL}Q${AXE - l * c} ${SOL - h * (s === "composite" ? 0.16 : 0.8)} ${AXE - bec} ${haut}h${bec * 2}Q${AXE + l * c} ${SOL - h * (s === "composite" ? 0.16 : 0.8)} ${AXE + l} ${SOL}Z`;
}
const flanc = (s: Scenario, t: number, cote: 1 | -1): string => {
  const [l, h] = FORMES[s].map((v) => v * t);
  const c = s === "composite" ? 0.3 : 0.55;
  return `M${AXE + cote * 6} ${SOL - h}Q${AXE + cote * l * c} ${SOL - h * (s === "composite" ? 0.16 : 0.8)} ${AXE + cote * l} ${SOL - 1}`;
};

function el<K extends keyof HTMLElementTagNameMap>(balise: K, classe: string, texte = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(balise);
  e.className = classe;
  if (texte) e.textContent = texte;
  return e;
}

export type Lecteur = { element: HTMLElement; entrer: () => void; sortir: () => void; redessiner: () => void };

export function creerAnimation({ fiches, ouvrir }: Contexte): Lecteur {
  let scenario: Scenario = "composite";
  let t = 0;
  let marche = false;
  let image = 0;
  let avant = 0;
  let vu = false;

  const element = el("section", "volc-vue volc-animation");
  const choix = el("div", "bio-filtres");
  choix.setAttribute("role", "group");
  choix.setAttribute("aria-label", "Exemple de volcan");
  const cadre = el("div", "volc-ecran");
  const commandes = el("div", "volc-commandes");
  const bouton = (texte: string, classe: string, clic: () => void): HTMLButtonElement => {
    const b = el("button", classe, texte);
    b.type = "button";
    b.addEventListener("click", clic);
    return b;
  };
  const lire = bouton("", "btn-primary", () => {
    if (t >= DUREE) t = 0;
    basculer(!marche);
  });
  const recommencer = bouton("Recommencer", "btn-small", () => {
    t = 0;
    basculer(true);
  });
  const curseur = el("input", "volc-curseur");
  curseur.type = "range";
  curseur.min = "0";
  curseur.max = String(DUREE);
  curseur.step = "0.1";
  curseur.setAttribute("aria-label", "Avancement de l'animation");
  curseur.addEventListener("input", () => {
    t = Number(curseur.value);
    basculer(false);
  });
  commandes.append(lire, recommencer, curseur);
  const etapes = el("ol", "volc-etapes");
  const note = el("p", "volc-note");
  const detail = bouton("Lire la fiche de cette animation", "btn-small", () => ouvrir(`anim-${scenario}`, detail));
  element.append(choix, cadre, commandes, etapes, note, detail);

  const h = hasard(12);
  const bouffees = Array.from({ length: 70 }, (_, i) => ({ u: i / 70, v: h() - 0.5, r: 0.7 + h() * 0.6, c: ["#8b878d", "#77737a", "#9f9ba1"][i % 3] }));
  const grains = Array.from({ length: 44 }, () => ({ x: h(), y: h() }));
  let pieces: { q: (s: string) => SVGElement; couches: SVGElement[]; bouffees: SVGElement[]; grains: SVGElement[] };

  const monter = (): void => {
    const liste = couches(scenario);
    let nl = 0;
    let nc = 0;
    const dessins = liste.map((c) => `<path data-couche fill="${c.lave ? TEINTES.lave[nl++ % 4] : TEINTES.cendre[nc++ % 2]}" stroke="#3b262055"/>`);
    cadre.innerHTML = `<svg viewBox="0 0 ${L} 500" role="img" aria-label="Animation : ${NOMS[scenario]}">
<defs><linearGradient id="va-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb2d8"/><stop offset="1" stop-color="#e9f1ec"/></linearGradient><radialGradient id="va-chaud"><stop offset="0" stop-color="#ffd34d"/><stop offset="0.5" stop-color="#ff8a1f"/><stop offset="1" stop-color="#e23c17"/></radialGradient>
<clipPath id="va-relief"><path data-p="decoupe" clip-rule="evenodd"/></clipPath></defs>
<rect width="${L}" height="${SOL + 2}" fill="url(#va-ciel)"/>
<path d="M0 ${SOL}V300Q200 282 400 300T800 296V${SOL}Z" fill="#8bab86"/>
<g data-p="panache"></g><g data-p="pluie" fill="#5b5650"></g>
<path d="M0 ${SOL}H800V500H0Z" fill="#b9a27c"/><path d="M0 376Q200 366 400 378T800 376V500H0Z" fill="#8d817a"/><path d="M0 432Q200 426 400 436T800 434V500H0Z" fill="#6f6a70"/>
<path d="M${AXE} 440V${SOL - 1}" data-p="dyke" class="va-magma"/>
<g clip-path="url(#va-relief)"><g>${[...dessins].reverse().join("")}</g><path data-p="tube" class="va-magma"/><path data-p="ravins" fill="none" stroke="#33201a" stroke-opacity="0.5" stroke-width="3"/></g>
<path data-p="lave1" class="va-lave"/><path data-p="lave2" class="va-lave"/><g data-p="fontaine" class="va-fontaine"></g>
<ellipse data-p="poche" cx="${AXE}" cy="452" fill="url(#va-chaud)" stroke="#a8331d" stroke-width="4"/>
<g data-p="bulles" fill="#fff3cf"></g></svg>`;
    const svg = cadre.querySelector("svg")!;
    const q = (n: string): SVGElement => svg.querySelector<SVGElement>(`[data-p="${n}"]`)!;
    q("panache").innerHTML = bouffees.map((b) => `<circle fill="${b.c}"/>`).join("");
    q("pluie").innerHTML = grains.map(() => `<circle r="2"/>`).join("");
    q("bulles").innerHTML = Array.from({ length: 12 }, () => `<circle r="3"/>`).join("");
    q("fontaine").innerHTML = [-16, -8, 0, 8, 16].map((x) => `<path data-x="${x}"/>`).join("");
    pieces = { q, couches: [...svg.querySelectorAll<SVGElement>("[data-couche]")].reverse(), bouffees: [...q("panache").children] as SVGElement[], grains: [...q("pluie").children] as SVGElement[] };
  };

  const peindre = (): void => {
    const e = etat(scenario, t);
    const { q } = pieces;
    const taille = Math.max(...e.tailles);
    const hauteur = FORMES[scenario][1] * taille;
    const creux = e.effondrement * (scenario === "composite" ? 58 : 84);
    const sommet = SOL - hauteur + creux * (scenario === "composite" ? 0.8 : 0.24);
    pieces.couches.forEach((p, i) => {
      p.style.display = e.tailles[i] > 0.01 ? "" : "none";
      p.setAttribute("d", forme(scenario, e.tailles[i]));
    });
    q("decoupe").setAttribute("d", `M0 0H${L}V500H0Z` + (creux > 1 ? (scenario === "composite" ? `M${AXE - creux} ${SOL - hauteur - 20}h${creux * 2}Q${AXE + creux * 0.8} ${sommet} ${AXE} ${sommet}T${AXE - creux} ${SOL - hauteur - 20}Z` : `M${AXE - creux} ${SOL - hauteur - 20}h${creux * 2}L${AXE + creux * 0.9} ${sommet}H${AXE - creux * 0.9}Z`) : ""));
    q("poche").setAttribute("rx", String(150 * (0.5 + e.reservoir / 2)));
    q("poche").setAttribute("ry", String(30 * (0.35 + e.reservoir * 0.65)));
    const haut = 440 - (440 - SOL) * e.montee;
    q("dyke").setAttribute("d", `M${AXE} 440V${haut}`);
    q("dyke").style.opacity = e.montee > 0.01 ? "1" : "0";
    q("tube").setAttribute("d", `M${AXE} ${SOL + 2}V${SOL - hauteur + 4}`);
    q("tube").style.opacity = String(taille > 0.05 ? 1 - e.repos * 0.6 : 0);
    q("ravins").setAttribute("d", [-0.62, -0.36, 0.34, 0.6].map((k) => `M${AXE + k * FORMES[scenario][0] * 0.34} ${SOL - hauteur * 0.62}L${AXE + k * FORMES[scenario][0]} ${SOL}`).join(""));
    q("ravins").style.opacity = String(e.repos);
    for (const [n, cote] of [["lave1", 1], ["lave2", -1]] as const) {
      const p = q(n);
      p.setAttribute("d", flanc(scenario, Math.max(0.1, taille), cote));
      p.setAttribute("pathLength", "1");
      p.style.strokeDasharray = `${e.coulee * (cote === 1 ? 1 : 0.7)} 2`;
      p.style.opacity = e.coulee > 0.02 ? "1" : "0";
    }
    [...q("fontaine").children].forEach((p, i) => {
      const x = Number((p as SVGElement).dataset.x);
      const f = (scenario === "bouclier" ? 1 : 0.55) * e.coulee * (34 + 12 * Math.sin(t * 9 + i * 1.7));
      p.setAttribute("d", `M${AXE + x * 0.3} ${sommet}Q${AXE + x} ${sommet - f * 1.6} ${AXE + x * 1.6} ${sommet - f * 0.5}`);
    });
    q("fontaine").style.opacity = e.coulee > 0.05 ? "1" : "0";
    pieces.bouffees.forEach((c, i) => {
      const b = bouffees[i];
      const u = (b.u + t * 0.16) % 1;
      const force = e.panache;
      const montant = u * (90 + 210 * force);
      c.setAttribute("cx", String(AXE + b.v * (16 + u * 130 * force) + u * u * 90));
      c.setAttribute("cy", String(sommet - montant));
      c.setAttribute("r", String((8 + u * 34) * b.r * (0.4 + force * 0.6)));
      c.style.opacity = String(Math.min(1, force * 1.6) * (1 - u * 0.55));
    });
    pieces.grains.forEach((c, i) => {
      const g = grains[i];
      const y = (g.y + t * 0.35) % 1;
      c.setAttribute("cx", String(AXE - 190 + g.x * 440));
      c.setAttribute("cy", String(80 + y * (SOL - 84)));
      c.style.opacity = e.panache > 0.4 ? String((e.panache - 0.4) * 1.5) : "0";
    });
    [...q("bulles").children].forEach((c, i) => {
      const u = (i / 12 + t * 0.12) % 1;
      c.setAttribute("cx", String(AXE - 78 + ((i * 53) % 156)));
      c.setAttribute("cy", String(466 - u * 26));
      (c as SVGElement).style.opacity = String(e.reservoir * (1 - u));
    });
    curseur.value = String(t);
    curseur.setAttribute("aria-valuetext", `Étape ${e.etape + 1} sur ${ETAPES}`);
    [...etapes.children].forEach((li, i) => {
      li.classList.toggle("volc-active", i === e.etape);
      li.toggleAttribute("aria-current", i === e.etape);
    });
  };

  const boucle = (maintenant: number): void => {
    if (!marche || !element.isConnected) return void (image = 0);
    t = Math.min(DUREE, t + Math.min(0.1, (maintenant - avant) / 1000));
    avant = maintenant;
    peindre();
    if (t >= DUREE) return basculer(false);
    image = requestAnimationFrame(boucle);
  };
  function basculer(vers: boolean): void {
    marche = vers;
    cancelAnimationFrame(image);
    lire.textContent = marche ? "Mettre en pause" : t <= 0 ? "Lancer l'animation" : t >= DUREE ? "Revoir l'animation" : "Reprendre l'animation";
    peindre();
    if (!marche) return;
    avant = performance.now();
    image = requestAnimationFrame(boucle);
  }

  const redessiner = (): void => {
    const [suite, retenir] = fiches[`anim-${scenario}`]?.sections ?? [];
    etapes.replaceChildren(
      ...(suite?.lignes ?? []).slice(0, ETAPES).map((ligne, i) => {
        const li = el("li", "");
        const b = bouton("", "", () => {
          t = i * DUREE_ETAPE + 0.01;
          basculer(true);
        });
        b.append(el("strong", "", `${i + 1}. ${ligne.l}`), el("span", "", ligne.t));
        li.append(b);
        return li;
      }),
    );
    note.textContent = retenir?.lignes.map((l) => `${l.l} : ${l.t}`).join(" ") ?? "";
    for (const b of choix.children) b.setAttribute("aria-pressed", String((b as HTMLElement).dataset.scenario === scenario));
    peindre();
  };
  for (const s of Object.keys(NOMS) as Scenario[]) {
    const b = bouton(NOMS[s], "btn-small sci-choix", () => {
      scenario = s;
      t = 0;
      monter();
      redessiner();
      basculer(true);
    });
    b.dataset.scenario = s;
    choix.append(b);
  }
  monter();
  basculer(false);
  redessiner();
  return {
    element,
    /** Première visite : l'animation part seule, sauf si l'appareil demande moins de mouvement. */
    entrer: () => {
      if (!vu && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) basculer(true);
      vu = true;
    },
    sortir: () => basculer(false),
    redessiner,
  };
}
