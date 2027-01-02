// L'envol : le globe de l'accueil grandit, se place face à nous, puis se déroule jusqu'à devenir la carte du site, au même
// endroit et à la même taille qu'elle, et s'efface pour la laisser paraître (demande de Martin, 2027-01-02).
// Dessiné sur un calque à part, au-dessus de tout, qui disparaît à la fin.
import { range } from "d3";
import { decouper, placer, LON_CENTRE, type Anneau, type Etat } from "./envolModel";
import { TEINTES } from "./globeDessin";
import { morceaux } from "./globeModel";
import type { PaysDuGlobe } from "./globe";

const DUREE = 2100, FONDU = 550;
const RAD = Math.PI / 180;

/** Où se trouve la carte : point 0° N, LON_CENTRE à l'écran, et niveau de zoom. */
export type VueCarte = { x: number; y: number; zoom: number };

export function creerEnvol() {
  const sources = { terres: [] as PaysDuGlobe[], lacs: [] as GeoJSON.Geometry[], banquise: null as GeoJSON.Geometry | null, glaces: null as GeoJSON.Geometry | null };
  let pret: { terres: Map<string, Anneau[]>; lacs: Anneau[]; banquise: Anneau[]; glaces: Anneau[] } | null = null;
  const anneauxDe = (g: GeoJSON.Geometry, tolerance?: number) => morceaux(g, tolerance).flatMap((m) => decouper(m.forme));
  const parTeinte = (pays: PaysDuGlobe[]) => {
    const groupes = new Map<string, Anneau[]>();
    for (const p of pays) {
      const teinte = TEINTES[p.continent] ?? "--d-sil-land";
      let liste = groupes.get(teinte);
      if (!liste) groupes.set(teinte, (liste = []));
      liste.push(...anneauxDe(p.geometrie, 0.08)); // un demi-pixel sur la carte d'arrivée : invisible, et plus léger
    }
    return groupes;
  };
  const preparer = () => pret ??= {
    terres: parTeinte(sources.terres),
    lacs: sources.lacs.flatMap((l) => anneauxDe(l)),
    banquise: sources.banquise ? anneauxDe(sources.banquise, 0) : [],
    glaces: sources.glaces ? anneauxDe(sources.glaces, 0) : [],
  };
  const grille: Anneau[] = [
    ...range(-180, 180, 20).map((lon) => Float32Array.from(range(-85, 85.1, 2.5).flatMap((lat) => [lon * RAD, lat * RAD]))),
    ...range(-80, 81, 20).map((lat) => Float32Array.from(range(-180, 180.1, 2.5).flatMap((lon) => [lon * RAD, lat * RAD]))),
  ];
  // Contour du monde : un disque sur le globe, le rectangle de la carte une fois déroulé.
  const monde = Float32Array.from([
    ...range(-180, 181, 3).flatMap((lon) => [lon * RAD, 85 * RAD]),
    ...range(85, -86, -2).flatMap((lat) => [180 * RAD, lat * RAD]),
    ...range(180, -181, -3).flatMap((lon) => [lon * RAD, -85 * RAD]),
    ...range(-85, 86, 2).flatMap((lat) => [-180 * RAD, lat * RAD]),
  ]);

  return {
    terres(p: PaysDuGlobe[]) { sources.terres.push(...p); pret = null; },
    lacs(l: GeoJSON.Geometry[]) { sources.lacs = l; pret = null; },
    glaces(banquise: GeoJSON.Geometry, glaces: GeoJSON.Geometry) { sources.banquise = banquise; sources.glaces = glaces; pret = null; },
    /** À appeler pendant un temps mort : le clic n'attend pas le découpage des tracés. */
    preparer: () => void preparer(),
    pret: () => sources.terres.length > 1,

    /** Joue l'envol. `disque` : le globe à l'écran au départ ; `rotation` : son orientation (degrés, comme d3). */
    jouer(depart: { disque: DOMRect; rotation: number[]; style: CSSStyleDeclaration }, arrivee: VueCarte, aLArrivee: () => void): () => void {
      const donnees = preparer();
      const v = (n: string) => depart.style.getPropertyValue(n).trim();
      const mer = v("--d-sky"), papier = v("--d-sil-land"), encre = v("--d-trait"), glace = v("--d-glace");
      const L = innerWidth, H = innerHeight, densite = Math.min(1.5, devicePixelRatio || 1);
      const toile = document.createElement("canvas");
      toile.className = "ac-envol";
      toile.width = Math.round(L * densite); toile.height = Math.round(H * densite);
      document.body.appendChild(toile);
      const ctx = toile.getContext("2d")!;

      const echelle = (256 * 2 ** arrivee.zoom) / (2 * Math.PI);
      const x0 = depart.disque.left + depart.disque.width / 2, y0 = depart.disque.top + depart.disque.height / 2;
      const r0 = depart.disque.width / 2, r1 = Math.max(r0 * 1.12, Math.min(L, H) * 0.46, echelle * 1.1);
      const ecart0 = ((((LON_CENTRE + depart.rotation[0]) % 360) + 540) % 360 - 180) * RAD, bascule0 = -depart.rotation[1] * RAD;
      const doux = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
      const entre = (a: number, b: number, k: number) => a + (b - a) * k;
      const part = (t: number, de: number, a: number) => doux(Math.max(0, Math.min(1, (t - de) / (a - de))));
      const p: [number, number] = [0, 0];

      /** Place une ligne une seule fois par image : remplissage et, s'il est demandé, côtes sans les coupures du bord de la carte. */
      function tracer(a: Anneau, e: Etat, plein: Path2D | null, cotes: Path2D | null, ferme = true): void {
        let leve = true;
        for (let i = 0; i < a.length; i += 2) {
          placer(a[i], a[i + 1], e, p);
          if (plein) { if (i) plein.lineTo(p[0], p[1]); else plein.moveTo(p[0], p[1]); }
          if (!cotes) continue;
          if (Math.abs(a[i]) > 3.138 && (leve || Math.abs(a[i - 2]) > 3.138)) { leve = true; continue; }
          if (leve) cotes.moveTo(p[0], p[1]); else cotes.lineTo(p[0], p[1]);
          leve = false;
        }
        if (ferme) plein?.closePath();
      }
      /** 1 : entièrement devant. Les formes entièrement sur la face cachée n'apparaissent qu'en se dépliant. */
      function visibilite(a: Anneau, e: Etat): number {
        const pas = 2 * Math.max(1, Math.floor(a.length / 24));
        for (let i = 0; i < a.length; i += pas) if (!placer(a[i], a[i + 1], e, p)) return 1;
        return Math.min(1, e.u * 2.5);
      }

      function dessiner(t: number): void {
        const a = part(t, 0, 0.46), u = part(t, 0.36, 1);
        const milieu = { x: L / 2, y: H / 2 };
        const e: Etat = {
          u, ecart: ecart0 * (1 - a), bascule: bascule0 * (1 - a),
          x: u ? entre(milieu.x, arrivee.x, u) : entre(x0, milieu.x, a),
          y: u ? entre(milieu.y, arrivee.y, u) : entre(y0, milieu.y, a),
          rayon: entre(r0, r1, a), echelle,
        };
        ctx.setTransform(densite, 0, 0, densite, 0, 0);
        ctx.clearRect(0, 0, L, H);
        ctx.globalAlpha = a; ctx.fillStyle = encre; ctx.fillRect(0, 0, L, H); ctx.globalAlpha = 1; // la page s'éteint : on ne voit plus que le monde
        // Les tracés sont calculés une fois par image, puis posés autant de fois que la carte se répète.
        const ocean = new Path2D(), lignes = new Path2D(), cotes = new Path2D();
        tracer(monde, { ...e, ecart: 0, bascule: 0 }, ocean, null);
        for (const g of grille) if (visibilite(g, e) === 1) tracer(g, e, null, lignes, false);
        const remplissages: [string, Path2D, Path2D][] = [];
        const remplir = (anneaux: Anneau[], couleur: string, trait: Path2D | null = null) => {
          const plein = new Path2D(), pale = new Path2D();
          for (const an of anneaux) {
            const o = visibilite(an, e);
            if (o > 0) tracer(an, e, o === 1 ? plein : pale, trait);
          }
          remplissages.push([couleur, plein, pale]);
        };
        remplir(donnees.banquise, glace);
        for (const [teinte, anneaux] of donnees.terres) remplir(anneaux, v(teinte), cotes);
        remplir(donnees.glaces, glace);
        const terres = remplissages.length;
        remplir(donnees.lacs, mer);
        const peindre = ([couleur, plein, pale]: [string, Path2D, Path2D]) => {
          ctx.fillStyle = couleur; ctx.fill(plein, "evenodd");
          if (u) { ctx.globalAlpha = Math.min(1, u * 2.5); ctx.fill(pale, "evenodd"); ctx.globalAlpha = 1; }
        };

        // Sur un grand écran, la carte se répète à gauche et à droite : on la complète en fin de déroulé.
        const largeur = 2 * Math.PI * echelle;
        const tours = u > 0.6 && largeur < Math.max(arrivee.x, L - arrivee.x) * 2 ? [-1, 0, 1] : [0];
        for (const n of tours) {
          ctx.save();
          ctx.translate(n * largeur * u, 0);
          ctx.fillStyle = mer;
          if (u === 0) { const disque = new Path2D(); disque.arc(e.x, e.y, e.rayon, 0, 7); ctx.fill(disque); ctx.clip(disque); }
          else { ctx.fill(ocean); ctx.clip(ocean); }
          ctx.lineJoin = "round";
          ctx.strokeStyle = papier; ctx.globalAlpha = 0.5; ctx.lineWidth = 0.8; ctx.stroke(lignes); ctx.globalAlpha = 1;
          remplissages.slice(0, terres).forEach(peindre);
          ctx.strokeStyle = encre; ctx.lineWidth = 0.6; ctx.stroke(cotes);
          peindre(remplissages[terres]); // les lacs par-dessus les côtes
          ctx.restore();
        }
        if (u < 1) { // le volume du globe s'aplatit avec lui
          const R = e.rayon * (1 + 2 * u);
          const ombre = ctx.createRadialGradient(e.x - R * 0.24, e.y - R * 0.36, R * 0.4, e.x - R * 0.1, e.y - R * 0.16, R * 1.24);
          ombre.addColorStop(0.5, "transparent"); ombre.addColorStop(1, encre);
          ctx.save();
          const forme = new Path2D();
          if (u === 0) forme.arc(e.x, e.y, e.rayon, 0, 7); else forme.addPath(ocean);
          ctx.clip(forme);
          ctx.globalAlpha = 0.3 * (1 - u); ctx.fillStyle = ombre; ctx.fillRect(0, 0, L, H);
          ctx.restore();
        }
      }

      let image = 0, attente = 0, debut = 0;
      const annuler = () => { cancelAnimationFrame(image); window.clearTimeout(attente); toile.remove(); };
      const avancer = (maintenant: number) => {
        debut ||= maintenant;
        const t = Math.min(1, (maintenant - debut) / DUREE);
        dessiner(t);
        if (t < 1) { image = requestAnimationFrame(avancer); return; }
        aLArrivee(); // la carte est prête dessous : le dessin s'efface par-dessus elle
        toile.style.transition = `opacity ${FONDU}ms ease-in-out`;
        toile.style.opacity = "0";
        attente = window.setTimeout(annuler, FONDU + 40);
      };
      dessiner(0);
      image = requestAnimationFrame(avancer);
      return annuler;
    },
  };
}
export type Envol = ReturnType<typeof creerEnvol>;
