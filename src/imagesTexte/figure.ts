// Construction et lecture d'une figure (image + titre, légende, crédit, texte alternatif).
import { classeFigure, largeurBornee, type Position } from "./regles";

export type Infos = { src: string; alt: string; titre: string; legende: string; credit: string; l?: number; h?: number };

const PARTIES = ["titre", "legende", "credit"] as const;

export function poserLegende(fig: Element, infos: Infos): void {
  fig.querySelector("figcaption")?.remove();
  const img = fig.querySelector("img")!;
  img.setAttribute("alt", infos.alt.trim() || infos.legende.trim() || infos.titre.trim());
  const cap = document.createElement("figcaption");
  for (const p of PARTIES) {
    if (!infos[p].trim()) continue;
    const s = document.createElement("span");
    s.className = "img-" + p;
    s.textContent = infos[p].trim();
    cap.appendChild(s);
  }
  if (cap.childElementCount) fig.appendChild(cap);
}

export function creerFigure(infos: Infos, position: Position = "centre", largeur = 80): HTMLElement {
  const fig = document.createElement("figure");
  fig.className = classeFigure(position);
  fig.style.width = largeurBornee(largeur) + "%";
  const img = document.createElement("img");
  img.setAttribute("src", infos.src);
  // Dimensions connues : la place est réservée avant le chargement, sans déformation.
  if (infos.l && infos.h) {
    img.setAttribute("width", String(infos.l));
    img.setAttribute("height", String(infos.h));
  }
  img.setAttribute("loading", "lazy");
  img.setAttribute("decoding", "async");
  fig.appendChild(img);
  poserLegende(fig, infos);
  return fig;
}

export function lireFigure(fig: Element): Infos {
  const img = fig.querySelector("img")!;
  const t = (p: string) => fig.querySelector(".img-" + p)?.textContent ?? "";
  return {
    src: img.getAttribute("src") ?? "",
    alt: img.getAttribute("alt") ?? "",
    titre: t("titre"),
    legende: t("legende"),
    credit: t("credit"),
    l: Number(img.getAttribute("width")) || undefined,
    h: Number(img.getAttribute("height")) || undefined,
  };
}

/** Dans la page de lecture : un clic (ou Entrée) sur une image d'un texte l'ouvre en grand. */
/** Les images d'un texte lu sont atteignables au clavier. */
export function rendreAgrandissables(corps: HTMLElement): void {
  corps.querySelectorAll<HTMLImageElement>("figure.img-bloc img").forEach((img) => {
    img.tabIndex = 0;
    img.setAttribute("role", "button");
    img.title = "Agrandir l’image";
  });
}

export function brancherAgrandissement(corps: HTMLElement, ouvrir: (src: string, legende: string) => void): void {
  const agir = (e: Event) => {
    const img = (e.target as Element).closest?.("figure.img-bloc img") as HTMLImageElement | null;
    if (!img || (e.type === "keydown" && (e as KeyboardEvent).key !== "Enter")) return;
    e.preventDefault();
    const i = lireFigure(img.closest("figure")!);
    ouvrir(i.src, [i.titre, i.legende, i.credit].filter(Boolean).join(" — "));
  };
  corps.addEventListener("click", agir);
  corps.addEventListener("keydown", agir);
}
