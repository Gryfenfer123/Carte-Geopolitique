// Dessin du globe de l'accueil et animation. Aucun accès à la page : il tourne dans un fil à part
// (globe.worker.ts), pour que le globe ne fige jamais les clics ni la saisie, même sur un petit ordinateur.
import { geoContains, geoGraticule10, geoOrthographic, geoPath, range, type GeoContext, type GeoPermissibleObjects } from "d3";
import { morceaux, type Morceau } from "./globeModel";

export type PaysDuGlobe = { nom: string; continent: string; geometrie: GeoJSON.Geometry };
export type Ordre =
  | { type: "terres"; pays: PaysDuGlobe[] }
  | { type: "lacs"; lacs: GeoJSON.Geometry[] }
  | { type: "glaces"; banquise: GeoJSON.Geometry; glaces: GeoJSON.Geometry }
  | { type: "apparence"; couleurs: Record<string, string>; calme: boolean }
  | { type: "taille"; cote: number }
  | { type: "souris"; position: [number, number] | null }
  | { type: "saisir" }
  | { type: "tourner"; dx: number; dy: number; largeur: number }
  | { type: "lacher" }
  | { type: "demarrer" }
  | { type: "arreter" };

const RAD = Math.PI / 180;
export const TEINTES: Record<string, string> = {
  Europe: "--d-lilac", Asia: "--d-butter", Africa: "--d-coral", "North America": "--d-sage",
  "South America": "--d-pink", Oceania: "--d-sage", Antarctica: "--d-glace",
};
type Terre = { nom: string; teinte: string; morceaux: Morceau[] };

const cercle = (lat: number): GeoJSON.LineString => ({ type: "LineString", coordinates: range(0, 361, 3).map((lon) => [lon, lat]) });
const CERCLES_POLAIRES: GeoJSON.GeometryCollection = { type: "GeometryCollection", geometries: [cercle(66.56), cercle(-66.56)] };
const GRILLE = geoGraticule10();

/** Ce que le globe dit à la page : le pays survolé, ou son orientation quand on l'arrête (départ de l'envol). */
export type Message = string | number[];

export function moteurGlobe(toile: HTMLCanvasElement | OffscreenCanvas, dire: (m: Message) => void): (ordre: Ordre) => void {
  const ctx = toile.getContext("2d") as CanvasRenderingContext2D;
  const projection = geoOrthographic().clipAngle(90).precision(0.4);
  let terres: Terre[] = [];
  let lacs: Morceau[] = [];
  let banquise: Morceau[] = [];
  let glaces: Morceau[] = [];
  let couleurs: Record<string, string> = {};
  let calme = false; // « réduire les animations » : le globe ne tourne pas tout seul
  let rotation: [number, number, number] = [-14, -26, 0];
  let cote = 0; // largeur du canevas, en pixels réels
  let appui: [number, number, number] | null = null; // orientation au moment où le globe est saisi
  let elan = 0;
  let phase = Math.PI / 2; // position dans le balancement nord-sud
  let souris: [number, number] | null = null;
  let survole: Terre | null = null;
  let aRedessiner = true;
  let coutMoyen = 0; // durée moyenne d'un dessin (ms) : sur un ordinateur lent, on dessine moins souvent
  let dernier = 0;
  let boucle = 0;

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
    const fonds = new Map<string, Path2D>(), traits: Path2D[] = [];
    for (const t of terres) {
      let fond = fonds.get(t.teinte);
      if (!fond) fonds.set(t.teinte, (fond = new Path2D()));
      for (const m of t.morceaux) {
        const p = new Path2D();
        ajouter(p, m);
        fond.addPath(p);
        if (!m.trait) { traits.push(p); continue; }
        const cousu = new Path2D();
        suivre(m.trait, cousu);
        traits.push(cousu);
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
    // Raccords en biseau : à ces épaisseurs ils se voient comme des raccords ronds, et coûtent bien moins cher.
    ctx.lineJoin = "bevel";
    // Les côtes se tracent morceau par morceau : un seul tracé géant coûtait trois à quatre fois plus cher.
    // Le liseré est donc peint d'une couleur pleine (déjà mélangée à la mer), sinon les morceaux voisins s'additionneraient.
    const cotes = (couleur: string, largeur: number) => {
      ctx.strokeStyle = couleur; ctx.lineWidth = largeur * k;
      for (const p of traits) ctx.stroke(p);
    };
    ligne(GRILLE, papier, 0.7, 0.55);
    const remplir = (liste: Morceau[]) => {
      const p = new Path2D();
      for (const m of liste) ajouter(p, m);
      ctx.fillStyle = couleurs["--d-glace"]; ctx.fill(p, "evenodd");
    };
    cotes(`color-mix(in srgb, ${papier} 30%, ${mer})`, 9); // liseré clair autour des côtes, comme sur les cartes de papier découpé
    cotes(`color-mix(in srgb, ${papier} 68.5%, ${mer})`, 4.6);
    remplir(banquise); // sur la mer, sous les terres
    for (const [teinte, chemin] of fonds) { ctx.fillStyle = couleurs[teinte]; ctx.fill(chemin, "evenodd"); }
    remplir(glaces); // glaciers, calottes et plateformes, sur les terres
    cotes(encre, 0.55);
    const eaux = new Path2D();
    for (const m of lacs) ajouter(eaux, m);
    ctx.fillStyle = mer; ctx.fill(eaux); tracer(eaux, encre, 0.4);
    if (survole) {
      const p = new Path2D();
      for (const m of survole.morceaux) ajouter(p, m);
      ctx.fillStyle = encre; ctx.fill(p, "evenodd"); tracer(p, papier, 1.4);
    }
    ligne(CERCLES_POLAIRES, encre, 1.1, 0.6, [5, 5]);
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
    dire(trouve?.nom ?? "");
  }

  function image(t: number): void {
    boucle = requestAnimationFrame(image);
    if (t - dernier < (coutMoyen > 22 ? 45 : 28) || !cote) return;
    const duree = Math.min(80, t - dernier);
    dernier = t;
    if (!appui) {
      if (Math.abs(elan) > 0.02) {
        rotation[0] += elan; elan *= 0.94; aRedessiner = true;
      } else if (!calme && !souris) {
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

  return (o) => {
    switch (o.type) {
      case "terres":
        terres = terres.concat(o.pays.map((p) => ({ nom: p.nom, teinte: TEINTES[p.continent] ?? "--d-sil-land", morceaux: morceaux(p.geometrie) })));
        break;
      case "lacs": lacs = o.lacs.flatMap(morceaux); break;
      case "glaces": banquise = morceaux(o.banquise, 0); glaces = morceaux(o.glaces, 0); break;
      case "apparence": couleurs = o.couleurs; calme = o.calme; break;
      case "taille":
        if (o.cote !== cote) cote = toile.width = toile.height = o.cote;
        break;
      case "souris": souris = o.position; return;
      case "saisir": appui = [...rotation]; elan = 0; return;
      case "tourner": {
        if (!appui) return;
        const pas = 360 / Math.PI / o.largeur; // le point saisi suit la souris
        const lon = appui[0] + o.dx * pas;
        elan = Math.max(-5, Math.min(5, lon - rotation[0]));
        rotation = [lon, Math.max(-90, Math.min(90, appui[1] - o.dy * pas)), 0];
        souris = null;
        break;
      }
      case "lacher": appui = null; return;
      case "demarrer":
        souris = null;
        if (!boucle) boucle = requestAnimationFrame(image);
        break;
      case "arreter": cancelAnimationFrame(boucle); boucle = 0; dire([...rotation]); return;
    }
    aRedessiner = true;
  };
}
