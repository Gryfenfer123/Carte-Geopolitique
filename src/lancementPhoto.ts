// Photo d'une base. Elle n'apparaît que si Commons donne sa licence ; le crédit s'affiche dans la page « Sources ».
import { urlPhoto } from "./design/dirigeants";
import { lireCredit } from "./lancementModel";
import type { BaseLancement, Credit } from "./lancementModel";

const connus = new Map<string, Promise<Credit | null>>();

function credit(fichier: string): Promise<Credit | null> {
  let p = connus.get(fichier);
  if (!p) {
    const url = `https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&prop=imageinfo&iiprop=extmetadata&titles=${encodeURIComponent("File:" + fichier)}`;
    p = fetch(url).then((r) => {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json().then(lireCredit);
    });
    p.catch(() => connus.delete(fichier)); // une panne passagère ne doit pas cacher la photo pour toujours
    connus.set(fichier, p);
  }
  return p;
}

export function figureBase(b: BaseLancement, largeur: number, prete: () => void = () => {}): HTMLElement | null {
  if (!b.photo) return null;
  const f = document.createElement("figure");
  f.className = "lc-photo";
  f.hidden = true;
  const fichier = b.photo.f;
  credit(fichier).then(
    (c) => {
      if (!c) return;
      const img = document.createElement("img");
      img.alt = `Photographie : ${b.n}`;
      img.referrerPolicy = "no-referrer";
      img.src = urlPhoto(fichier, largeur)!;
      img.addEventListener("error", () => (f.hidden = true), { once: true });
      img.addEventListener("load", prete, { once: true });
      f.replaceChildren(img);
      f.hidden = false;
      prete();
    },
    (err) => console.warn("Crédit de la photo introuvable :", err),
  );
  return f;
}
