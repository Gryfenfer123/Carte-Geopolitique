// Les quatre ondes : un bloc de terrain quadrillé se déforme au passage de l'onde, avec une particule suivie des yeux.
// Le mouvement vient de modele.ts (particule) ; les amplitudes sont très exagérées.
import { particule, type TypeOnde } from "./modele";
import { boucle, type Boucle } from "./boucle";

const X0 = 40;
const Y0 = 150;
const LONG = 620;
type P3 = [number, number, number];
/** Vue oblique : x vers la droite, y vers le fond, profondeur vers le bas. */
function projeter(type: TypeOnde, [x, y, prof]: P3, t: number): string {
  const d = particule(type, x, prof, t);
  const yy = y + d.y * 0.17;
  return `${(X0 + x * LONG + d.x * 15 + yy * 130).toFixed(1)} ${(Y0 - yy * 82 + prof * 170 - d.h * 15).toFixed(1)}`;
}
const PAS = 62;
const suite = (n: number, f: (v: number) => P3): P3[] => Array.from({ length: n + 1 }, (_, i) => f(i / n));
const LONGUES: P3[][] = [];
const FACES: P3[][] = [];
for (let i = 0; i <= 5; i++) LONGUES.push(suite(PAS, (v) => [v, i / 5, 0]), suite(PAS, (v) => [v, 0, i / 5]));
for (let i = 0; i <= 31; i++) LONGUES.push(suite(5, (v) => [i / 31, v, 0]), suite(6, (v) => [i / 31, 0, v]));
for (let i = 0; i <= 5; i++) LONGUES.push(suite(4, (v) => [1, v, i / 5]), suite(4, (v) => [1, i / 5, v]));
FACES.push([...suite(PAS, (v) => [v, 0, 0]), ...suite(PAS, (v) => [1 - v, 1, 0])]);
FACES.push([...suite(PAS, (v) => [v, 0, 0]), ...suite(6, (v) => [1, 0, v]), ...suite(PAS, (v) => [1 - v, 0, 1]), ...suite(6, (v) => [0, 0, 1 - v])]);
FACES.push([...suite(5, (v) => [1, v, 0]), ...suite(6, (v) => [1, 1, v]), ...suite(5, (v) => [1, 1 - v, 1])]);
const COULEURS = { p: "#1f6fd1", s: "#d9480f", love: "#7b3fb5", rayleigh: "#7b3fb5" } as const;
const REPERES: P3[] = [[0.42, 0, 0], [0.42, 0, 0.8]];

export function creerOnde(depart: TypeOnde): { noeud: HTMLElement; horloge: Boucle; choisir: (t: TypeOnde) => void } {
  const noeud = document.createElement("div");
  noeud.innerHTML = `<svg viewBox="0 0 830 372" role="img" aria-label="Mouvement du sol au passage de l'onde">
<path class="sei-faces" fill="#bcd99c" stroke="none"/><path class="sei-faces" fill="#dcc08a" stroke="none"/><path class="sei-faces" fill="#c7a76d" stroke="none"/>
<path class="sei-grille" fill="none" stroke="#5a4a35" stroke-width="1" opacity="0.75"/>
${REPERES.map(() => `<path class="sei-trajet" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path class="sei-trajet" fill="none" stroke="#10243d" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><circle class="sei-point" r="8" fill="#ff3b2f" stroke="#fff" stroke-width="2.5"/>`).join("")}
<path d="M250 350H430V340L462 356L430 372V362H250Z" class="sei-sens"/><text class="sei-t" x="238" y="361" text-anchor="end">Sens de l'onde</text></svg>`;
  const faces = noeud.querySelectorAll<SVGPathElement>(".sei-faces");
  const grille = noeud.querySelector(".sei-grille")!;
  const trajets = noeud.querySelectorAll(".sei-trajet");
  const points = noeud.querySelectorAll(".sei-point");
  let type = depart;
  let t = 0;
  const ligne = (p: P3[]): string => "M" + p.map((q) => projeter(type, q, t)).join("L");
  const dessiner = (): void => {
    faces.forEach((f, i) => f.setAttribute("d", ligne(FACES[i]) + "Z"));
    grille.setAttribute("d", LONGUES.map(ligne).join(""));
    REPERES.forEach((r, i) => {
      const [x, y] = projeter(type, r, t).split(" ");
      points[i].setAttribute("cx", x);
      points[i].setAttribute("cy", y);
    });
  };
  const choisir = (neuf: TypeOnde): void => {
    type = neuf;
    // Trajet d'une particule pendant une période entière : droit, ou en ellipse pour l'onde de Rayleigh.
    REPERES.forEach((r, i) => {
      const d = "M" + Array.from({ length: 81 }, (_, k) => projeter(type, r, (k / 80) * 3.2)).join("L");
      trajets[2 * i].setAttribute("d", d);
      trajets[2 * i + 1].setAttribute("d", d);
    });
    noeud.querySelector(".sei-sens")!.setAttribute("fill", COULEURS[type]);
    dessiner();
  };
  choisir(depart);
  const horloge = boucle(noeud, (dt) => {
    t += dt;
    dessiner();
  });
  return { noeud, horloge, choisir };
}
