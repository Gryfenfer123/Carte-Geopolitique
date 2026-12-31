// L'animation du séisme en sept étapes. Tout découle d'un seul instant T : on peut l'arrêter, le reprendre ou sauter à une étape.
import { couches, deplacer, etat, rayons, xFaille, type Coupe } from "./modele";
import { boucle } from "./boucle";
import { bouton, el } from "../outilScientifique";
import { TERRAINS, trames } from "./scene";

const C: Coupe = { largeur: 1000, xf: 400, ys: 170, pente: 62, fonds: [208, 262, 322, 600], relief: (x) => 170 + 3 * Math.sin(x / 60) * Math.min(1, Math.abs(x - 400) / 150) };
const GLISSEMENT = 76;
const FIN = 8.2; // la dernière étape dure plus longtemps : le sol continue de bouger
const SECONDES = 4; // durée d'une étape
const FOYER = { x: xFaille(C, 450), y: 450 };
const MAISONS = [250, 660, 726, 880];
const fleche = (x: number, angle: number): string => `<path transform="translate(${x} 520) rotate(${angle})" d="M-52 -10H16V-28L58 0L16 28V10H-52Z" fill="#e07b00" stroke="#fff" stroke-width="3"/>`;
const sol = (x: number, charge: number, rupture: number): number => deplacer(C, [x, C.relief(x)], x < C.xf ? -1 : 1, GLISSEMENT, charge, rupture)[1];

const DESSIN = `<svg viewBox="0 0 1000 560" role="img" aria-label="Déroulement d'un séisme en coupe">${trames("d-")}
<clipPath id="d-dessous"><path/></clipPath><rect width="1000" height="560" fill="url(#d-sei-ciel)"/>
${[0, 1].map((b) => `<g data-bloc="${b}">${TERRAINS.map((t) => `<path fill="url(#d-${t.trame})" stroke="#4a3b38" stroke-width="1.5"/>`).join("")}</g>`).join("")}
<g data-r="plaques">${fleche(110, 180)}${fleche(890, 0)}</g>
<g clip-path="url(#d-dessous)"><circle data-r="feu" cx="${FOYER.x}" cy="${FOYER.y}" fill="url(#d-sei-feu)"/>
${["s", "p"].map((o) => [0, 1, 2].map(() => `<circle data-r="${o}" cx="${FOYER.x}" cy="${FOYER.y}" class="sei-${o}" fill="none" stroke-width="5"/>`).join("")).join("")}</g>
<path data-r="faille" class="sei-faille"/><path data-r="rupture" class="sei-rupture"/>
<path data-r="vague" fill="none" stroke="#7b3fb5" stroke-width="5" stroke-linecap="round"/>
${MAISONS.map((_, i) => `<g data-r="maison"><rect x="-18" y="-27" width="36" height="28" fill="#fff6e6" stroke="#4a3b38" stroke-width="2"/><path d="M-24 -26L0 -48L24 -26Z" fill="${["#b0503a", "#7f8f4a", "#c98a9c", "#5a7f9c"][i]}" stroke="#4a3b38" stroke-width="2"/></g>`).join("")}
<g data-r="etoile" transform="translate(${FOYER.x} ${FOYER.y})"><path class="sei-etoile" d="M0-26L7-9 25-8 11 4 16 22 0 12-16 22-11 4-25-8-7-9Z"/><text class="sei-t2 sei-blanc" x="34" y="8">Foyer</text></g>
<g data-r="epicentre"><path d="M0 0l-13-27a15 15 0 1 1 26 0z" fill="#ff8a1f" stroke="#4a2208" stroke-width="2.5"/><text class="sei-t2 sei-blanc" text-anchor="middle" y="-56">Épicentre</text></g>
<g data-r="bas"><rect x="14" y="396" width="196" height="38" rx="8"/><text class="sei-t2" x="112" y="421" text-anchor="middle">En profondeur</text></g>
<g data-r="haut"><rect x="14" y="16" width="196" height="38" rx="8"/><text class="sei-t2" x="112" y="41" text-anchor="middle">En surface</text></g>
<g data-r="noms-ondes"><text class="sei-t2 sei-blanc" data-r="nom-p" fill="#1f6fd1">Ondes P</text><text class="sei-t2 sei-blanc" data-r="nom-s">Ondes S</text></g></svg>`;

export function creerDeroulement(etapes: () => { l: string; t: string }[], essentiel: () => void): HTMLElement {
  const bloc = el("div", "sei-duo");
  const gauche = el("div", "");
  const cadre = el("div", "sei-cadre");
  cadre.innerHTML = `<div class="sei-dessin">${DESSIN}</div><div class="sei-progres"><i></i></div>`;
  const r = (nom: string): SVGElement => cadre.querySelector<SVGElement>(`[data-r="${nom}"]`)!;
  const tous = (nom: string): SVGElement[] => [...cadre.querySelectorAll<SVGElement>(`[data-r="${nom}"]`)];
  const pose = (e: Element, a: Record<string, string | number>): void => {
    for (const [k, v] of Object.entries(a)) e.setAttribute(k, String(v));
  };
  const strates = [...cadre.querySelectorAll<SVGGElement>("[data-bloc]")].map((g) => [...g.children]);
  const dessous = cadre.querySelector("clipPath path")!;
  const progres = cadre.querySelector<HTMLElement>(".sei-progres i")!;
  const recit = el("div", "sei-recit");
  recit.setAttribute("aria-live", "polite");
  const liste = el("ol", "sei-etapes");
  let T = 0;
  let affichee = -1;

  const dessiner = (): void => {
    const { charge, rupture } = etat(T);
    const chemins = ([-1, 1] as const).map((c) => couches(C, c, GLISSEMENT, charge, rupture));
    chemins.forEach((ds, i) => ds.forEach((d, k) => strates[i][k].setAttribute("d", d)));
    dessous.setAttribute("d", chemins.flat().join(""));
    pose(r("faille"), { d: `M${xFaille(C, 172)} 172L${xFaille(C, 560)} 560`, opacity: 0.75 });
    // La rupture part du foyer et s'étend dans les deux sens le long de la faille.
    const etendue = Math.min(1, Math.max(0, (T - 2.05) / 0.7));
    const [h, b] = [FOYER.y - 270 * etendue, Math.min(556, FOYER.y + 110 * etendue)];
    pose(r("rupture"), { d: `M${xFaille(C, h)} ${h}L${xFaille(C, b)} ${b}`, style: `opacity:${etendue ? 0.95 : 0}` });
    pose(r("plaques"), { opacity: T < 2.3 ? 1 : 0.35 });
    pose(r("etoile"), { opacity: T > 1.98 ? 1 : 0 });
    const eclat = T < 2.6 ? 0 : T < 3.6 ? T - 2.6 : Math.max(0, 1 - (T - 3.6) / 1.6);
    pose(r("feu"), { r: 40 + 150 * Math.min(1, Math.max(0, T - 2.6)), opacity: eclat });
    const fronts = rayons(T);
    for (const o of ["p", "s"] as const) {
      tous(o).forEach((c, i) => {
        const rayon = Math.max(0, fronts[o] - i * 26);
        pose(c, { r: rayon, opacity: rayon ? (1 - i * 0.28) * Math.max(0.25, 1 - rayon / 900) : 0 });
      });
      pose(r(`nom-${o}`), { x: FOYER.x + fronts[o] * 0.86 + 12, y: FOYER.y + fronts[o] * (o === "p" ? -0.3 : 0.35), opacity: T > 3.9 && FOYER.x + fronts[o] * 0.86 < 900 && FOYER.y + fronts[o] * 0.35 < 540 ? 1 : 0, fill: o === "p" ? "#1f6fd1" : "#d9480f" });
    }
    const yEpi = sol(FOYER.x, charge, rupture);
    pose(r("epicentre"), { transform: `translate(${FOYER.x} ${yEpi - 2})`, opacity: T >= 4.9 ? 1 : 0 });
    // Ondes de surface : elles naissent près de l'épicentre et courent le long du sol.
    const front = Math.max(0, T - 6.1) * 230;
    const points: string[] = [];
    if (front > 4)
      for (let x = Math.max(4, FOYER.x - front); x <= Math.min(996, FOYER.x + front); x += 5) {
        const d = Math.abs(x - FOYER.x);
        if (Math.abs(x - C.xf) < 9) continue;
        points.push(`${x.toFixed(0)} ${(sol(x, charge, rupture) - 4 + 7 * Math.min(1, (front - d) / 50) * Math.sin((d - front) / 9)).toFixed(1)}`);
      }
    pose(r("vague"), { d: points.length ? "M" + points.join("L") : "" });
    tous("maison").forEach((m, i) => {
      const x = MAISONS[i];
      const y = sol(x, charge, rupture);
      const loin = Math.hypot(x - FOYER.x, y - FOYER.y);
      // Petit tremblement à l'arrivée de P, plus fort avec S, puis balancement avec les ondes de surface.
      const force = (fronts.p > loin ? 1.2 : 0) + (fronts.s > loin ? 3 : 0) + (front > Math.abs(x - FOYER.x) ? 3 : 0);
      const calme = T > 7.6 ? Math.max(0, (FIN - T) / 0.6) : 1;
      pose(m, { transform: `translate(${x + force * calme * Math.sin(T * 60 + i)} ${y}) rotate(${0.6 * force * calme * Math.sin(T * 47 + i)})` });
    });
    const etape = Math.min(6, Math.floor(T));
    for (const [nom, allume] of [["bas", etape < 5], ["haut", etape >= 5]] as const) pose(r(nom), { fill: allume ? "#ffd45c" : "#fff", opacity: allume ? 1 : 0.6 });
    r("bas").querySelector("text")!.setAttribute("fill", "#10243d");
    progres.style.width = `${(T / FIN) * 100}%`;
    if (etape !== affichee) {
      affichee = etape;
      raconter();
    }
  };
  const raconter = (): void => {
    const textes = etapes();
    recit.replaceChildren(el("b", "", `${affichee + 1}. ${textes[affichee]?.l ?? ""}`), el("span", "", textes[affichee]?.t ?? ""));
    [...liste.children].forEach((li, i) => {
      if (i === affichee) li.firstElementChild!.setAttribute("aria-current", "step");
      else li.firstElementChild!.removeAttribute("aria-current");
    });
  };
  const aller = (vers: number): void => {
    T = vers;
    dessiner();
  };
  const marche = bouton("", "btn-primary", () => {
    if (horloge.enPause() && T >= FIN) aller(0);
    horloge.regler(!horloge.enPause());
  });
  const horloge = boucle(
    cadre,
    (dt) => {
      aller(Math.min(FIN, T + dt / SECONDES));
      if (T >= FIN) horloge.regler(true);
    },
    (pause) => (marche.textContent = pause ? (T ? "Reprendre l'animation" : "Lancer l'animation") : "Mettre en pause"),
  );
  etapes().forEach((e, i) => {
    const li = el("li", "");
    li.append(bouton(e.l, "", () => (horloge.regler(true), aller(i === 6 ? 7 : i + 0.55), horloge.regler(true))));
    liste.append(li);
  });
  const commandes = el("div", "sei-commandes");
  commandes.append(marche, bouton("Recommencer", "btn-small", () => (aller(0), horloge.regler(false))), bouton("L'essentiel sur les séismes", "btn-small", essentiel));
  gauche.append(cadre, commandes, recit);
  bloc.append(gauche, liste);
  horloge.regler(true);
  aller(0);
  return bloc;
}
