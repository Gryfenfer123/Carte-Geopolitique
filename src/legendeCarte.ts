// Légende de l'indicateur reprise sur la carte, dans « Affiché sur la carte » : la carte reste lisible panneau fermé.
// C'est une copie de la légende du panneau (mêmes couleurs, même échelle), sans ses réglages.
import "./legendeCarte.css";

export function copieLegende(): HTMLElement | null {
  const source = document.getElementById("indicator-legend");
  if (!source || source.style.display === "none") return null;
  const copie = source.cloneNode(true) as HTMLElement;
  copie.querySelectorAll("select, #indicator-legend-title").forEach((n) => n.remove());
  copie.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
  copie.removeAttribute("id");
  copie.className = "legende-carte";
  return copie;
}
