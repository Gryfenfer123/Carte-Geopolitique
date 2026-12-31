// Globe de l'accueil, dessiné sur un canevas : il tourne et bascule doucement (les deux pôles se montrent),
// se fait pivoter à la souris et annonce le pays survolé (demandes de Martin, 2026-12-31).
// Fluidité : les pays entièrement visibles sont projetés à la main ; d3 ne sert qu'à ceux que coupe l'horizon.
import { geoContains, geoGraticule10, geoOrthographic, geoPath, range, type GeoContext, type GeoPermissibleObjects } from "d3";
import { morceaux, type Morceau } from "./globeModel";
import { onThemeChange } from "../design/theme";

export type PaysDuGlobe = { nom: string; continent: string; geometrie: GeoJSON.Geometry };
export type Globe = {
  ajouterTerres(pays: PaysDuGlobe[]): void;
  ajouterLacs(lacs: GeoJSON.Geometry[]): void;
  /** Vrai si le dernier appui a fait pivoter le globe (ce n'était donc pas un clic). */
  aPivote(): boolean;
  demarrer(): void;
  arreter(): void;
};

const RAD = Math.PI / 180;
const TEINTES: Record<string, string> = {
  Europe: "--d-lilac", Asia: "--d-butter", Africa: "--d-coral", "North America": "--d-sage",
  "South America": "--d-pink", Oceania: "--d-sil-land", Antarctica: "--d-sil-land",
};
type Terre = { nom: string; teinte: string; morceaux: Morceau[] };

const cercle = (lat: number): GeoJSON.LineString => ({ type: "LineString", coordinates: range(0, 361, 3).map((lon) => [lon, lat]) });
const CERCLES_POLAIRES: GeoJSON.GeometryCollection = { type: "GeometryCollection", geometries: [cercle(66.56), cercle(-66.56)] };
const GRILLE = geoGraticule10();

export function creerGlobe(toile: HTMLCanvasElement, options: { survol: (nom: string) => void; nomsDesPoles: () => [nord: string, sud: string] }): Globe {
  const ctx = toile.getContext("2d")!;
  const calme = matchMedia("(prefers-reduced-motion: reduce)");
  const projection = geoOrthographic().clipAngle(90).precision(0.4);
  let terres: Terre[] = [];
  let lacs: Morceau[] = [];
  let couleurs: Record<string, string> = {};
  let rotation: [number, number, number] = [-14, -26, 0];
  let cote = 0; // largeur du canevas, en pixels réels
  let appui: { x: number; y: number; depart: [number, number, number] } | null = null;
  let pivote = false;
  let elan = 0;
  let phase = Math.PI / 2; // position dans le balancement nord-sud
  let souris: [number, number] | null = null;
  let survole: Terre | null = null;
  let aRedessiner = true;
  let coutMoyen = 0; // durée moyenne d'un dessin (ms) : sur un ordinateur lent, on dessine moins souvent
  let dernier = 0;
  let boucle = 0;

  function lireCouleurs(): void {
    const s = getComputedStyle(toile);
    couleurs = {};
    for (const v of [...Object.values(TEINTES), "--d-sky", "--d-trait", "--d-sil-land"]) couleurs[v] = s.getPropertyValue(v).trim();
    couleurs.police = s.getPropertyValue("--font-ui");
    aRedessiner = true;
  }

  function ajusterTaille(): boolean {
    const l = toile.clientWidth;
    if (!l) return false;
    const n = Math.round(l * Math.min(2, Math.max(1, devicePixelRatio || 1)));
    if (n !== cote) {
      cote = toile.width = toile.height = n;
      aRedessiner = true;
    }
    return true;
  }

  function dessiner(): void {
    const H = cote / 2, R = H - 1, k = cote / 620;
    projection.translate([H, H]).scale(R).rotate(rotation);
    const lon = -rotation[0] * RAD, lat = -rotation[1] * RAD;
    const cl = Math.cos(lon), sl = Math.sin(lon), cf = Math.cos(lat), sf = Math.sin(lat);
    const suivre = (g: GeoPermissibleObjects, chemin: Path2D) => geoPath(projection, chemin as unknown as GeoContext)(g); // d3 n'utilise que moveTo, lineTo, arc et closePath
    const ajouter = (chemin: Path2D, m: Morceau) => {
      const ecart = Math.acos(Math.max(-1, Math.min(1, m.x * cf * cl + m.y * cf * sl + m.z * sf)));
      if (ecart - m.rayon > Math.PI / 2) return; // de l'autre côté du globe
      if (ecart + m.rayon > 1.565) { suivre(m.forme, chemin); return; }
      for (const v of m.sphere) {
        for (let i = 0; i < v.length; i += 3) {
          const a = v[i] * cl + v[i + 1] * sl;
          const x = H + R * (v[i + 1] * cl - v[i] * sl), y = H - R * (cf * v[i + 2] - sf * a);
          if (i) chemin.lineTo(x, y); else chemin.moveTo(x, y);
        }
        chemin.closePath();
      }
    };
    const fonds = new Map<string, Path2D>(), traits = new Path2D();
    for (const t of terres) {
      let fond = fonds.get(t.teinte);
      if (!fond) fonds.set(t.teinte, (fond = new Path2D()));
      for (const m of t.morceaux) {
        const p = new Path2D();
        ajouter(p, m);
        fond.addPath(p);
        if (m.trait) suivre(m.trait, traits); else traits.addPath(p);
      }
    }
    const papier = couleurs["--d-sil-land"], encre = couleurs["--d-trait"], mer = couleurs["--d-sky"];
    const tracer = (chemin: Path2D, couleur: string, largeur: number, opacite = 1) => {
      ctx.globalAlpha = opacite; ctx.strokeStyle = couleur; ctx.lineWidth = largeur * k; ctx.stroke(chemin); ctx.globalAlpha = 1;
    };
    const ligne = (g: GeoPermissibleObjects, couleur: string, largeur: number, opacite: number, tirets: number[] = []) => {
      const p = new Path2D();
      suivre(g, p);
      ctx.setLineDash(tirets.map((x) => x * k)); tracer(p, couleur, largeur, opacite); ctx.setLineDash([]);
    };

    ctx.clearRect(0, 0, cote, cote);
    ctx.save();
    ctx.beginPath(); ctx.arc(H, H, R, 0, 7); ctx.fillStyle = mer; ctx.fill(); ctx.clip();
    ctx.lineJoin = "round";
    ligne(GRILLE, papier, 0.7, 0.55);
    tracer(traits, papier, 9, 0.3); // liseré clair autour des côtes, comme sur les cartes de papier découpé
    tracer(traits, papier, 4.6, 0.55);
    for (const [teinte, chemin] of fonds) { ctx.fillStyle = couleurs[teinte]; ctx.fill(chemin, "evenodd"); }
    tracer(traits, encre, 0.55);
    const eaux = new Path2D();
    for (const m of lacs) ajouter(eaux, m);
    ctx.fillStyle = mer; ctx.fill(eaux); tracer(eaux, encre, 0.4);
    if (survole) {
      const p = new Path2D();
      for (const m of survole.morceaux) ajouter(p, m);
      ctx.fillStyle = encre; ctx.fill(p, "evenodd"); tracer(p, papier, 1.4);
    }
    ligne(CERCLES_POLAIRES, encre, 1.1, 0.6, [5, 5]);
    options.nomsDesPoles().forEach((nom, i) => { // point et nom de chaque pôle, quand il est du côté visible
      const signe = i ? -1 : 1, hauteur = signe * sf;
      if (hauteur <= 0.06) return;
      const y = H - R * cf * signe;
      const yNom = y + (hauteur < 0.3 ? signe * 20 * k : 0); // près du bord, le nom rentre vers le centre
      ctx.beginPath(); ctx.arc(H, y, 4 * k, 0, 7);
      ctx.fillStyle = encre; ctx.fill(); ctx.lineWidth = 1.6 * k; ctx.strokeStyle = papier; ctx.stroke();
      ctx.font = `600 ${15 * k}px ${couleurs.police}`; ctx.textBaseline = "middle"; ctx.lineWidth = 4 * k;
      ctx.strokeText(nom, H + 10 * k, yNom); ctx.fillText(nom, H + 10 * k, yNom);
    });
    const ombre = ctx.createRadialGradient(cote * 0.38, cote * 0.32, cote * 0.2, cote * 0.45, cote * 0.42, cote * 0.62);
    ombre.addColorStop(0.5, "transparent"); ombre.addColorStop(1, encre);
    ctx.globalAlpha = 0.3; ctx.fillStyle = ombre; ctx.fillRect(0, 0, cote, cote);
    ctx.restore();
  }

  function chercherPays(): void {
    let trouve: Terre | null = null;
    if (souris && Math.hypot(souris[0] - cote / 2, souris[1] - cote / 2) < cote / 2 - 2) {
      const p = projection.invert!(souris);
      if (p) {
        const c = Math.cos(p[1] * RAD), x = c * Math.cos(p[0] * RAD), y = c * Math.sin(p[0] * RAD), z = Math.sin(p[1] * RAD);
        trouve = terres.find((t) => t.morceaux.some((m) => Math.acos(Math.min(1, m.x * x + m.y * y + m.z * z)) <= m.rayon + 0.001 && geoContains(m.forme, p))) ?? null;
      }
    }
    if (trouve === survole) return;
    survole = trouve;
    aRedessiner = true;
    options.survol(trouve?.nom ?? "");
  }

  function image(t: number): void {
    boucle = requestAnimationFrame(image);
    if (t - dernier < (coutMoyen > 22 ? 45 : 28) || document.hidden || !ajusterTaille()) return;
    const duree = Math.min(80, t - dernier);
    dernier = t;
    if (!appui) {
      if (Math.abs(elan) > 0.02) {
        rotation[0] += elan; elan *= 0.94; aRedessiner = true;
      } else if (!calme.matches && !souris) {
        rotation[0] += duree * 0.0065;
        phase += duree * 0.00012;
        rotation[1] += (-32 * Math.sin(phase) - rotation[1]) * Math.min(1, duree * 0.0011);
        aRedessiner = true;
      }
    }
    const bouge = aRedessiner;
    if (aRedessiner) {
      const debut = performance.now();
      dessiner();
      coutMoyen = coutMoyen * 0.9 + (performance.now() - debut) * 0.1;
      aRedessiner = false;
    }
    if (souris || survole || bouge) chercherPays();
  }

  toile.addEventListener("pointerdown", (e) => {
    appui = { x: e.clientX, y: e.clientY, depart: [...rotation] };
    pivote = false; elan = 0;
    toile.setPointerCapture(e.pointerId);
  });
  toile.addEventListener("pointermove", (e) => {
    const b = toile.getBoundingClientRect();
    souris = [((e.clientX - b.left) / b.width) * cote, ((e.clientY - b.top) / b.height) * cote];
    if (!appui) return;
    const dx = e.clientX - appui.x, dy = e.clientY - appui.y;
    if (Math.hypot(dx, dy) > 5) pivote = true;
    if (!pivote) return;
    const pas = 360 / Math.PI / b.width; // le point saisi suit la souris
    const lon = appui.depart[0] + dx * pas;
    elan = Math.max(-5, Math.min(5, lon - rotation[0]));
    rotation = [lon, Math.max(-90, Math.min(90, appui.depart[1] - dy * pas)), 0];
    souris = null; aRedessiner = true;
  });
  const lacher = () => { appui = null; };
  toile.addEventListener("pointerup", lacher);
  toile.addEventListener("pointercancel", lacher);
  toile.addEventListener("pointerleave", () => { souris = null; });
  onThemeChange(lireCouleurs);

  return {
    ajouterTerres(pays) {
      terres = terres.concat(pays.map((p) => ({ nom: p.nom, teinte: TEINTES[p.continent] ?? "--d-sil-land", morceaux: morceaux(p.geometrie) })));
      aRedessiner = true;
    },
    ajouterLacs(l) { lacs = l.flatMap(morceaux); aRedessiner = true; },
    aPivote: () => pivote,
    demarrer() {
      if (boucle) return;
      lireCouleurs();
      souris = null;
      boucle = requestAnimationFrame(image);
    },
    arreter() { cancelAnimationFrame(boucle); boucle = 0; },
  };
}
