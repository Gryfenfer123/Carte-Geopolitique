// Globe de l'accueil, côté page : il tourne et bascule doucement (les deux pôles se montrent),
// se fait pivoter à la souris et annonce le pays survolé (demandes de Martin, 2026-12-31).
// Fluidité : le dessin se fait dans un fil à part (globe.worker.ts) ; la page ne fait que lui transmettre la souris.
import { onThemeChange } from "../design/theme";
import { moteurGlobe, type Ordre, type PaysDuGlobe } from "./globeDessin";

export type { PaysDuGlobe };
export type Globe = {
  ajouterTerres(pays: PaysDuGlobe[]): void;
  ajouterLacs(lacs: GeoJSON.Geometry[]): void;
  /** Vrai si le dernier appui a fait pivoter le globe (ce n'était donc pas un clic). */
  aPivote(): boolean;
  demarrer(): void;
  arreter(): void;
};

export function creerGlobe(toile: HTMLCanvasElement, options: { survol: (nom: string) => void; nomsDesPoles: () => [nord: string, sud: string] }): Globe {
  const envoyer = brancher(toile, options.survol);
  const calme = matchMedia("(prefers-reduced-motion: reduce)");
  let appui: { x: number; y: number } | null = null;
  let pivote = false;
  let cote = 0; // largeur du canevas, en pixels réels
  let couleurs: Record<string, string> = {};

  function lireApparence(): void {
    const s = getComputedStyle(toile);
    couleurs = {};
    for (const v of ["--d-lilac", "--d-butter", "--d-coral", "--d-sage", "--d-pink", "--d-sil-land", "--d-sky", "--d-trait"]) couleurs[v] = s.getPropertyValue(v).trim();
    couleurs.police = s.getPropertyValue("--font-ui");
    envoyer({ type: "apparence", couleurs, calme: calme.matches });
    if (cote) void envoyerTaille();
  }

  /** Les noms des pôles sont écrits ici : le fil de dessin n'a pas les polices du site. */
  async function envoyerTaille(): Promise<void> {
    const k = cote / 620, police = `600 ${15 * k}px ${couleurs.police}`;
    await document.fonts.load(police).catch(() => undefined);
    const etiquettes = await Promise.all(options.nomsDesPoles().map((nom) => {
      const c = document.createElement("canvas"), x = c.getContext("2d")!;
      x.font = police;
      c.width = Math.ceil(x.measureText(nom).width + 8 * k) || 1;
      c.height = Math.ceil(24 * k) || 1;
      x.font = police; x.textBaseline = "middle"; x.lineJoin = "round";
      x.lineWidth = 4 * k; x.strokeStyle = couleurs["--d-sil-land"]; x.fillStyle = couleurs["--d-trait"];
      x.strokeText(nom, 4 * k, c.height / 2); x.fillText(nom, 4 * k, c.height / 2);
      return createImageBitmap(c);
    }));
    envoyer({ type: "taille", cote, etiquettes });
  }

  new ResizeObserver(() => {
    const n = Math.round(toile.clientWidth * Math.min(2, Math.max(1, devicePixelRatio || 1)));
    if (n && n !== cote) { cote = n; void envoyerTaille(); }
  }).observe(toile);

  toile.addEventListener("pointerdown", (e) => {
    appui = { x: e.clientX, y: e.clientY };
    pivote = false;
    envoyer({ type: "saisir" });
    toile.setPointerCapture(e.pointerId);
  });
  toile.addEventListener("pointermove", (e) => {
    const b = toile.getBoundingClientRect();
    if (appui) {
      const dx = e.clientX - appui.x, dy = e.clientY - appui.y;
      if (Math.hypot(dx, dy) > 5) pivote = true;
      if (pivote) { envoyer({ type: "tourner", dx, dy, largeur: b.width }); return; }
    }
    envoyer({ type: "souris", position: [((e.clientX - b.left) / b.width) * cote, ((e.clientY - b.top) / b.height) * cote] });
  });
  const lacher = () => { appui = null; envoyer({ type: "lacher" }); };
  toile.addEventListener("pointerup", lacher);
  toile.addEventListener("pointercancel", lacher);
  toile.addEventListener("pointerleave", () => envoyer({ type: "souris", position: null }));
  onThemeChange(lireApparence);

  return {
    ajouterTerres: (pays) => envoyer({ type: "terres", pays }),
    ajouterLacs: (lacs) => envoyer({ type: "lacs", lacs }),
    aPivote: () => pivote,
    demarrer() { lireApparence(); envoyer({ type: "demarrer" }); },
    arreter: () => envoyer({ type: "arreter" }),
  };
}

/** Confie le dessin à un fil à part ; sur un navigateur trop ancien, il reste dans la page. */
function brancher(toile: HTMLCanvasElement, survol: (nom: string) => void): (o: Ordre) => void {
  if (!toile.transferControlToOffscreen) return moteurGlobe(toile, survol);
  const fil = new Worker(new URL("./globe.worker.ts", import.meta.url), { type: "module" });
  fil.onmessage = (e: MessageEvent<string>) => survol(e.data);
  const hors = toile.transferControlToOffscreen();
  fil.postMessage({ type: "toile", toile: hors }, [hors]);
  return (o) => fil.postMessage(o);
}
