// Fil à part du globe de l'accueil : reçoit le canevas, puis les ordres de la page.
import { moteurGlobe, type Ordre } from "./globeDessin";

let ordonner: ((o: Ordre) => void) | null = null;
self.onmessage = (e: MessageEvent<Ordre | { type: "toile"; toile: OffscreenCanvas }>) => {
  if (e.data.type === "toile") ordonner = moteurGlobe(e.data.toile, (m) => self.postMessage(m));
  else ordonner?.(e.data);
};
