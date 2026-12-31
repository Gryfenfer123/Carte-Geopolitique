// « Mesurer » : sismogramme interactif, comparateur de magnitudes et échelle d'intensité EMS-98.
import { arrivees, arrondi, DISTANCES, DUREE, rapports, signal, type Arrivees } from "./modele";
import { bouton, el, type Contexte } from "../outilScientifique";

const L = 1000;
const X0 = 20;
const abscisse = (t: number): number => X0 + (t / DUREE) * (L - X0 - 10);
type Phase = keyof Arrivees;
const PHASES: readonly { cle: Phase; fiche: string; nom: string; couleur: string; texte: string }[] = [
  { cle: "p", fiche: "onde-p", nom: "Ondes P", couleur: "#1f6fd1", texte: "La première secousse au-dessus du bruit de fond. Les ondes P sont les plus rapides." },
  { cle: "s", fiche: "onde-s", nom: "Ondes S", couleur: "#d9480f", texte: "Un deuxième paquet, plus ample. L'écart avec les ondes P donne la distance du séisme." },
  { cle: "surface", fiche: "onde-surface", nom: "Ondes de surface", couleur: "#7b3fb5", texte: "Des oscillations plus lentes et plus grandes, qui durent longtemps." },
];
const trace = (a: Arrivees): string =>
  "M" + Array.from({ length: 2101 }, (_, i) => (i / 2100) * DUREE).map((t) => `${abscisse(t).toFixed(1)} ${(130 - 92 * signal(t, a)).toFixed(1)}`).join("L");
const minutes = (s: number): string => (s < 60 ? `${Math.round(s)} s` : `${Math.floor(s / 60)} min ${String(Math.round(s % 60)).padStart(2, "0")} s`);

/** Tracé fixe, pour les fiches et les cartes. */
export const vignetteSismogramme = (): string => {
  const a = arrivees(DISTANCES.depart);
  return `<svg viewBox="0 0 1000 260" aria-hidden="true"><rect width="1000" height="260" fill="#fffdf6"/><path d="${trace(a)}" fill="none" stroke="#1b2447" stroke-width="2.5"/>${PHASES.map((p) => `<path d="M${abscisse(a[p.cle])} 20V240" stroke="${p.couleur}" stroke-width="4"/><text x="${abscisse(a[p.cle]) + 8}" y="40" style="font:700 26px var(--font-ui)" fill="${p.couleur}">${p.nom}</text>`).join("")}</svg>`;
};

export function creerSismogramme(ouvrir: Contexte["ouvrir"]): HTMLElement {
  const bloc = el("div", "");
  const cadre = el("div", "sei-cadre");
  const lecture = el("div", "sei-lecture");
  lecture.setAttribute("aria-live", "polite");
  let km: number = DISTANCES.depart;
  let question = -1; // indice de l'onde cherchée ; -1 : lecture libre
  const dire = (titre: string, texte: string, fiche = ""): void => {
    lecture.replaceChildren(el("b", "", titre), el("span", "", texte));
    if (fiche) lecture.append(" ", bouton("Lire la fiche", "btn-small", () => ouvrir(fiche, lecture)));
  };
  const accueil = (): void => {
    const a = arrivees(km);
    dire(`Séisme à ${km} km : les ondes S arrivent ${minutes(a.s - a.p)} après les ondes P.`, "Cliquez sur une zone colorée pour la comprendre, ou déplacez le curseur de distance.");
  };
  const dessiner = (): void => {
    const a = arrivees(km);
    const fins: Arrivees = { p: a.s, s: a.surface, surface: DUREE };
    // À courte distance, S et ondes de surface sont proches : les noms sont posés à des hauteurs différentes.
    cadre.innerHTML = `<svg viewBox="0 0 ${L} 262" role="group" aria-label="Sismogramme d'illustration"><rect width="${L}" height="262" fill="#fffdf6"/>
<path d="M${X0} 130H${L - 10}" stroke="#c9c2b0"/>${PHASES.map((p, i) => `<g class="sei-zone-t" data-phase="${i}" role="button" tabindex="0" aria-label="${p.nom}"><rect x="${abscisse(a[p.cle])}" y="8" width="${Math.max(6, abscisse(fins[p.cle]) - abscisse(a[p.cle]))}" height="222" fill="${p.couleur}"/><path d="M${abscisse(a[p.cle])} 8V230" stroke="${p.couleur}" stroke-width="3"/><text class="sei-t2" x="${abscisse(a[p.cle]) + 6}" y="${26 + (i === 1 ? 20 : 0)}" style="fill:${p.couleur}">${p.nom}</text></g>`).join("")}
<path d="${trace(a)}" fill="none" stroke="#1b2447" stroke-width="1.8" pointer-events="none"/>
${[0, 60, 120, 180, 240, 300, 360].map((t) => `<path d="M${abscisse(t)} 230v7" stroke="#10243d"/><text class="sei-t" x="${abscisse(t)}" y="254" text-anchor="${t ? "middle" : "start"}">${t ? `${t / 60} min` : "0 min"}</text>`).join("")}</svg>`;
    cadre.classList.toggle("sei-question", question >= 0);
  };
  const interroger = (i: number): void => {
    question = i;
    dessiner();
    dire(`À vous : cliquez là où commencent les ${PHASES[i].nom.replace("Ondes", "ondes")}.`, "Repérez l'endroit où le tracé change d'allure.");
  };
  const repondre = (x: number): void => {
    const a = arrivees(km);
    const t = ((x - X0) / (L - X0 - 10)) * DUREE;
    const p = PHASES[question];
    if (Math.abs(t - a[p.cle]) > 14) {
      dire("Pas tout à fait.", t < a[p.cle] ? "Regardez un peu plus à droite, là où le mouvement s'amplifie." : "Regardez un peu plus à gauche, au tout début du changement.");
      return;
    }
    if (question < 2) return interroger(question + 1);
    question = -1;
    dessiner();
    essai.textContent = "Refaire l'exercice";
    dire("Bravo, les trois arrivées sont trouvées.", "Changez la distance pour voir comment elles s'écartent.");
  };
  const clic = (e: Event): boolean => {
    const svg = cadre.querySelector("svg")!;
    if (question >= 0) {
      if (!(e instanceof MouseEvent)) return false;
      const r = svg.getBoundingClientRect();
      repondre(((e.clientX - r.left) / r.width) * L);
      return true;
    }
    const z = (e.target as Element).closest<SVGElement>("[data-phase]");
    if (!z) return false;
    for (const x of cadre.querySelectorAll("[data-phase]")) x.classList.toggle("sei-ici", x === z);
    const p = PHASES[Number(z.dataset.phase)];
    dire(`${p.nom} : arrivée ${minutes(arrivees(km)[p.cle])} après le début du séisme`, p.texte, p.fiche);
    return true;
  };
  cadre.addEventListener("click", clic);
  cadre.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && clic(e)) e.preventDefault();
  });
  const commandes = el("div", "sei-commandes");
  const [curseur, regle] = creerCurseur("Distance entre le séisme et la station", DISTANCES.min, DISTANCES.max, 50, km, (v) => `${v} km`, (v) => {
    km = v;
    if (question >= 0) question = -1;
    dessiner();
    accueil();
  });
  void regle;
  const essai = bouton("M'exercer à le lire", "btn-primary", () => interroger(0));
  commandes.append(curseur, essai);
  dessiner();
  accueil();
  bloc.append(cadre, commandes, lecture, el("p", "sei-note", "Tracé d'illustration, pas un enregistrement réel. Les arrivées sont calculées avec des vitesses moyennes constantes (P : 8 km/s, S : 4,6 km/s, surface : 3,5 km/s) ; dans la réalité, elles varient avec la profondeur et les roches."));
  return bloc;
}

export function creerCurseur(nom: string, min: number, max: number, pas: number, depart: number, ecrire: (v: number) => string, change: (v: number) => void): [HTMLElement, (v: number) => void] {
  const l = el("label", "sei-curseur");
  const t = el("span", "");
  const i = el("input", "");
  Object.assign(i, { type: "range", min: String(min), max: String(max), step: String(pas), value: String(depart) });
  const montrer = (v: number): void => {
    t.textContent = `${nom} : ${ecrire(v)}`;
    i.setAttribute("aria-valuetext", ecrire(v));
  };
  i.addEventListener("input", () => (montrer(Number(i.value)), change(Number(i.value))));
  montrer(depart);
  l.append(t, i);
  return [l, (v) => ((i.value = String(v)), montrer(v))];
}

export function creerMagnitudes(): HTMLElement {
  const bloc = el("div", "");
  let a = 5;
  let b = 7;
  const mw = (v: number): string => v.toLocaleString("fr-FR", { minimumFractionDigits: 1 });
  const chiffres = el("div", "sei-chiffres");
  const calculer = (): void => {
    const [petit, grand] = a < b ? [a, b] : [b, a];
    const r = rapports(a, b);
    const carte = (n: string, texte: string): HTMLElement => {
      const p = el("p", "");
      p.append(el("strong", "", n), texte);
      return p;
    };
    chiffres.replaceChildren(
      ...(a === b
        ? [carte("Même magnitude", "Déplacez un des curseurs pour comparer deux séismes.")]
        : [
            carte(`${arrondi(r.amplitude)} fois plus grande`, `Amplitude sur l'enregistrement : un séisme de ${mw(grand)} comparé à un séisme de ${mw(petit)}, à la même distance.`),
            carte(`${arrondi(r.energie)} fois plus grande`, "Énergie libérée à la source (ordre de grandeur)."),
          ]),
    );
  };
  const commandes = el("div", "sei-commandes");
  commandes.append(creerCurseur("Premier séisme, magnitude", 3, 9, 0.5, a, mw, (v) => ((a = v), calculer()))[0], creerCurseur("Second séisme, magnitude", 3, 9, 0.5, b, mw, (v) => ((b = v), calculer()))[0]);
  calculer();
  bloc.append(commandes, chiffres);
  return bloc;
}

const COULEURS_EMS = ["#f4f6f8", "#dfeefa", "#bfe0f2", "#a5ddc9", "#c3e58c", "#f3ec7a", "#ffd45c", "#ffb347", "#ff8a3d", "#f05a35", "#d0342c", "#9c1f3f"];
const ROMAINS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
export function creerDegres(lignes: () => { l: string; t: string }[]): HTMLElement {
  const bloc = el("div", "");
  const rangee = el("div", "sei-degres");
  const lecture = el("div", "sei-lecture");
  lecture.setAttribute("aria-live", "polite");
  const choisir = (i: number): void => {
    [...rangee.children].forEach((x, k) => x.setAttribute("aria-pressed", String(k === i)));
    const d = lignes()[i];
    lecture.replaceChildren(el("b", "", d?.l ?? ROMAINS[i]), el("span", "", d?.t ?? ""));
  };
  ROMAINS.forEach((r, i) => {
    const x = bouton(r, "", () => choisir(i));
    x.style.background = COULEURS_EMS[i];
    if (i > 9) x.style.color = "#fff";
    x.setAttribute("aria-label", `Degré ${r}`);
    rangee.append(x);
  });
  choisir(5);
  bloc.append(rangee, lecture);
  return bloc;
}
/** Une magnitude, plusieurs intensités : les cercles autour de l'épicentre, déformés par un bassin de sédiments. */
export const vignetteIntensite = (): string =>
  `<svg viewBox="0 0 600 270" aria-hidden="true"><rect width="600" height="270" fill="#eef3ea"/>${[[250, 118, 3], [190, 92, 5], [128, 64, 6], [62, 32, 7]].map(([x, y, d]) => `<ellipse cx="270" cy="140" rx="${x}" ry="${y}" fill="${COULEURS_EMS[d]}" stroke="#7b7468"/>`).join("")}<ellipse cx="452" cy="104" rx="44" ry="24" fill="${COULEURS_EMS[6]}" stroke="#7b7468" stroke-dasharray="6 4"/><path d="M270 142l-13-27a15 15 0 1 1 26 0z" fill="#1b2447"/>${[[270, 162, "VIII"], [168, 146, "VII"], [104, 146, "VI"], [45, 146, "IV"], [452, 110, "VII"]].map(([x, y, t]) => `<text class="sei-t2" x="${x}" y="${y}" text-anchor="middle">${t}</text>`).join("")}<text class="sei-t sei-blanc" x="588" y="66" text-anchor="end">sol meuble : secousses amplifiées</text><text class="sei-t sei-blanc" x="300" y="262" text-anchor="middle">Une seule magnitude, une intensité différente selon le lieu (exemple fictif)</text></svg>`;
