// L'envol : en un seul mouvement, le globe de l'accueil grandit, tourne et s'ouvre jusqu'à devenir la carte du site, au
// même endroit et à la même taille qu'elle, puis s'efface pour la laisser paraître (demande de Martin, 2027-01-02).
// Dessiné par la carte graphique (WebGL) sur un calque à part : le monde est peint une fois pendant un temps mort
// (envolTexture.ts), chaque image ne fait plus que le déformer.
import { placer, rythme, LON_CENTRE, type Etat } from "./envolModel";
import { COULEURS, dessinerMonde, type Sources } from "./envolTexture";
import type { PaysDuGlobe } from "./globe";

const DUREE = 850, FONDU = 220, DEBUT_FONDU = 0.8;
const RAD = Math.PI / 180;
const COLONNES = 128, LIGNES = 96;

/** Où se trouve la carte : point 0° N, LON_CENTRE à l'écran, et niveau de zoom. */
export type VueCarte = { x: number; y: number; zoom: number };

const SOMMETS = `attribute vec3 point; attribute vec2 repere; uniform vec3 taille; uniform vec2 copie; uniform float ecart;
varying vec2 uv; varying float relief;
void main() {
  uv = vec2(repere.x - ecart, repere.y);
  relief = point.z;
  gl_Position = vec4((point.x + copie.x) / taille.x * 2.0 - 1.0, 1.0 - point.y / taille.y * 2.0, copie.y - point.z * 0.4, 1.0);
}`;
const PIXELS = `precision mediump float; uniform sampler2D monde; uniform float aplat; varying vec2 uv; varying float relief;
void main() {
  float ombre = 1.0 - (1.0 - aplat) * 0.32 * (1.0 - clamp(relief, 0.0, 1.0));
  gl_FragColor = vec4(texture2D(monde, uv).rgb * ombre, 1.0);
}`;

/** Prépare le calque et y charge la toile du monde. `null` si la machine n'a pas WebGL. */
function monterCalque(monde: () => HTMLCanvasElement) {
  const toile = document.createElement("canvas");
  toile.className = "ac-envol";
  const gl = toile.getContext("webgl", { alpha: true, antialias: true });
  if (!gl) return null;
  const programme = gl.createProgram()!;
  for (const [type, code] of [[gl.VERTEX_SHADER, SOMMETS], [gl.FRAGMENT_SHADER, PIXELS]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, code); gl.compileShader(s); gl.attachShader(programme, s);
  }
  gl.linkProgram(programme);
  if (!gl.getProgramParameter(programme, gl.LINK_STATUS)) return null;
  gl.useProgram(programme);

  const repere = new Float32Array((COLONNES + 1) * (LIGNES + 1) * 2), points = new Float32Array((COLONNES + 1) * (LIGNES + 1) * 3);
  const triangles = new Uint16Array(COLONNES * LIGNES * 6);
  for (let j = 0, n = 0; j <= LIGNES; j++) for (let i = 0; i <= COLONNES; i++, n++) {
    repere[2 * n] = i / COLONNES; repere[2 * n + 1] = j / LIGNES;
    if (i < COLONNES && j < LIGNES) triangles.set([n, n + 1, n + COLONNES + 1, n + 1, n + COLONNES + 2, n + COLONNES + 1], 6 * (j * COLONNES + i));
  }
  const attribut = (nom: string, donnees: Float32Array, taille: number) => {
    const tampon = gl.createBuffer()!, place = gl.getAttribLocation(programme, nom);
    gl.bindBuffer(gl.ARRAY_BUFFER, tampon); gl.bufferData(gl.ARRAY_BUFFER, donnees, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(place); gl.vertexAttribPointer(place, taille, gl.FLOAT, false, 0, 0);
    return tampon;
  };
  attribut("repere", repere, 2);
  const tamponPoints = attribut("point", points, 3);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, triangles, gl.STATIC_DRAW);

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, monde());
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);

  const u = (nom: string) => gl.getUniformLocation(programme, nom);
  const uTaille = u("taille"), uAplat = u("aplat"), uCopie = u("copie"), uEcart = u("ecart");
  const p: [number, number, number] = [0, 0, 0];
  return {
    toile, gl,
    /** Dessine une image : `k` est l'avancement (0 à 1), `ecart` la rotation restant à faire, en tours. */
    dessiner(e: Etat, k: number, ecart: number, encre: number[], L: number, H: number): void {
      for (let j = 0, n = 0; j <= LIGNES; j++) {
        const phi = (0.5 - j / LIGNES) * Math.PI;
        for (let i = 0; i <= COLONNES; i++, n += 3) { placer((i / COLONNES - 0.5) * 2 * Math.PI, phi, e, p); points.set(p, n); }
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, tamponPoints); gl.bufferSubData(gl.ARRAY_BUFFER, 0, points);
      gl.viewport(0, 0, toile.width, toile.height);
      gl.clearColor(encre[0] * k, encre[1] * k, encre[2] * k, k); // la page s'éteint : on ne voit plus que le monde
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(uTaille, L, H, 0);
      gl.uniform1f(uAplat, k);
      gl.uniform1f(uEcart, ecart);
      // Sur un grand écran, la carte se répète à gauche et à droite : ces copies passent derrière le monde central.
      const largeur = 2 * Math.PI * e.echelle;
      const copies = e.u > 0.5 && largeur < Math.max(e.x, L - e.x) * 2 ? [0, -1, 1] : [0];
      for (const c of copies) {
        gl.uniform2f(uCopie, c * largeur * e.u, c ? 0.5 : 0);
        gl.drawElements(gl.TRIANGLES, triangles.length, gl.UNSIGNED_SHORT, 0);
      }
    },
  };
}

export function creerEnvol() {
  const sources: Sources = { terres: [], lacs: [], banquise: null, glaces: null };
  let calque: ReturnType<typeof monterCalque> = null, signature = "";

  /** Peint le monde et le charge, sauf si c'est déjà fait avec ces couleurs. */
  function preparer(style: CSSStyleDeclaration) {
    const couleurs = COULEURS.map((c) => style.getPropertyValue(c)).join();
    if (!calque || couleurs !== signature || calque.gl.isContextLost()) {
      calque?.gl.getExtension("WEBGL_lose_context")?.loseContext();
      signature = couleurs;
      calque = monterCalque(() => dessinerMonde(sources, style, Math.max(innerWidth, innerHeight) > 1100 ? 4096 : 2048));
    }
    return calque;
  }
  const oublier = () => { signature = ""; };

  return {
    terres(p: PaysDuGlobe[]) { sources.terres.push(...p); oublier(); },
    lacs(l: GeoJSON.Geometry[]) { sources.lacs = l; oublier(); },
    glaces(banquise: GeoJSON.Geometry, glaces: GeoJSON.Geometry) { sources.banquise = banquise; sources.glaces = glaces; oublier(); },
    /** À appeler pendant un temps mort : le clic n'attend pas la peinture du monde. */
    preparer: (style: CSSStyleDeclaration) => void preparer(style),
    pret: () => sources.terres.length > 1,

    /** Joue l'envol. `disque` : le globe à l'écran au départ ; `rotation` : son orientation (degrés, comme d3).
     *  Renvoie de quoi l'annuler, ou `null` si la machine ne peut pas le jouer. */
    jouer(depart: { disque: DOMRect; rotation: number[]; style: CSSStyleDeclaration }, arrivee: VueCarte, aLArrivee: () => void): (() => void) | null {
      const c = preparer(depart.style);
      if (!c) return null;
      const { toile } = c;
      const L = innerWidth, H = innerHeight, densite = Math.min(1.5, devicePixelRatio || 1);
      toile.width = Math.round(L * densite); toile.height = Math.round(H * densite);
      toile.style.transition = ""; toile.style.opacity = "1";
      const hexa = depart.style.getPropertyValue("--d-trait").trim();
      const encre = [1, 3, 5].map((i) => parseInt(hexa.slice(i, i + 2), 16) / 255 || 0);

      const echelle = (256 * 2 ** arrivee.zoom) / (2 * Math.PI);
      const x0 = depart.disque.left + depart.disque.width / 2, y0 = depart.disque.top + depart.disque.height / 2;
      const r0 = depart.disque.width / 2;
      const ecart0 = ((((LON_CENTRE + depart.rotation[0]) % 360) + 540) % 360) - 180, bascule0 = -depart.rotation[1] * RAD;
      const entre = (a: number, b: number, k: number) => a + (b - a) * k;
      const dessiner = (t: number) => {
        const k = rythme(t);
        const e: Etat = {
          u: k ** 1.4, bascule: bascule0 * (1 - k), echelle,
          x: entre(x0, arrivee.x, k), y: entre(y0, arrivee.y, k), rayon: entre(r0, echelle, k),
        };
        c.dessiner(e, k, (ecart0 * (1 - k)) / 360, encre, L, H);
      };

      let image = 0, attente = 0, debut = 0, arrive = false;
      const annuler = () => { cancelAnimationFrame(image); window.clearTimeout(attente); toile.remove(); };
      const avancer = (maintenant: number) => {
        debut ||= maintenant;
        const t = Math.min(1, (maintenant - debut) / DUREE);
        dessiner(t);
        if (!arrive && t >= DEBUT_FONDU) { // la carte est prête dessous : le dessin s'efface pendant qu'il se pose
          arrive = true;
          aLArrivee();
          toile.style.transition = `opacity ${FONDU}ms ease-in-out`;
          toile.style.opacity = "0";
          attente = window.setTimeout(annuler, FONDU + 40);
        }
        if (t < 1) image = requestAnimationFrame(avancer);
      };
      document.body.appendChild(toile);
      dessiner(0);
      image = requestAnimationFrame(avancer);
      return annuler;
    },
  };
}
export type Envol = ReturnType<typeof creerEnvol>;
