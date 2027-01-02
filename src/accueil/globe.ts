// Globe de l'accueil, côté page : il tourne et bascule doucement (les deux pôles se montrent),
// se fait pivoter à la souris et annonce le pays survolé (demandes de Martin, 2026-12-31).
// Fluidité : le dessin se fait dans un fil à part (globe.worker.ts) ; la page ne fait que lui transmettre la souris.
import { onThemeChange } from "../design/theme";
import { moteurGlobe, type Message, type Ordre, type PaysDuGlobe } from "./globeDessin";

export type { PaysDuGlobe };
export type Globe = {
  ajouterTerres(pays: PaysDuGlobe[]): void;
  ajouterLacs(lacs: GeoJSON.Geometry[]): void;
  ajouterGlaces(banquise: GeoJSON.Geometry, glaces: GeoJSON.Geometry): void;
  /** Vrai si le dernier appui a fait pivoter le globe (ce n'était donc pas un clic). */
  aPivote(): boolean;
  demarrer(): void;
  /** Arrête le globe et renvoie son orientation, en degrés. */
  arreter(): Promise<number[]>;
};

export function creerGlobe(toile: HTMLCanvasElement, options: { survol: (nom: string) => void }): Globe {
  let arrete: ((rotation: number[]) => void) | null = null;
  const envoyer = brancher(toile, (m) => { if (typeof m === "string") options.survol(m); else { arrete?.(m); arrete = null; } });
  const calme = matchMedia("(prefers-reduced-motion: reduce)");
  let appui: { x: number; y: number } | null = null;
  let pivote = false;
  let cote = 0; // largeur du canevas, en pixels réels

  function lireApparence(): void {
    const s = getComputedStyle(toile);
    const couleurs: Record<string, string> = {};
    for (const v of ["--d-lilac", "--d-butter", "--d-coral", "--d-sage", "--d-pink", "--d-sil-land", "--d-glace", "--d-sky", "--d-trait"]) couleurs[v] = s.getPropertyValue(v).trim();
    envoyer({ type: "apparence", couleurs, calme: calme.matches });
    if (cote) envoyer({ type: "taille", cote });
  }

  new ResizeObserver(() => {
    const n = Math.round(toile.clientWidth * Math.min(2, Math.max(1, devicePixelRatio || 1)));
    if (n && n !== cote) { cote = n; envoyer({ type: "taille", cote }); }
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
    ajouterGlaces: (banquise, glaces) => envoyer({ type: "glaces", banquise, glaces }),
    aPivote: () => pivote,
    demarrer() { lireApparence(); envoyer({ type: "demarrer" }); },
    arreter: () => new Promise<number[]>((ok) => { arrete = ok; envoyer({ type: "arreter" }); }),
  };
}

/** Confie le dessin à un fil à part ; sur un navigateur trop ancien, il reste dans la page. */
function brancher(toile: HTMLCanvasElement, dire: (m: Message) => void): (o: Ordre) => void {
  if (!toile.transferControlToOffscreen) return moteurGlobe(toile, dire);
  const fil = new Worker(new URL("./globe.worker.ts", import.meta.url), { type: "module" });
  fil.onmessage = (e: MessageEvent<Message>) => dire(e.data);
  const hors = toile.transferControlToOffscreen();
  fil.postMessage({ type: "toile", toile: hors }, [hors]);
  return (o) => fil.postMessage(o);
}
