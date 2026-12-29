// Décourager la copie des textes par les lecteurs (demande de Martin, 2026-12-29). Ce n'est PAS une sécurité : une capture
// d'écran ou les outils du navigateur permettent toujours de récupérer un texte.
// Active seulement en mode lecture (body.read-only-mode : visiteurs, et rédacteurs tant qu'ils n'ont pas choisi d'écrire).
// Les zones de saisie (éditeur, recherche, connexion, zones de texte du tableau) gardent sélection, copie et collage.

import "./protectionTexte.css";

const SAISIE = 'input, textarea, select, [contenteditable="true"]';
const TEXTE = "p, li, h1, h2, h3, h4, h5, h6, td, th, blockquote, pre, dt, dd, figcaption";

export function initProtectionTexte(): void {
  const element = (n: EventTarget | null) => (n instanceof Element ? n : n instanceof Node ? n.parentElement : null);
  const protege = (e: Event) => document.body.classList.contains("read-only-mode") && !element(e.target)?.closest(SAISIE);

  // Ctrl+C / Cmd+C, Ctrl+X et le menu « Copier » du navigateur.
  for (const type of ["copy", "cut"]) document.addEventListener(type, (e) => protege(e) && e.preventDefault(), true);

  // Clic droit (ou appui long) sur un texte. Les liens et les images gardent leur menu.
  document.addEventListener(
    "contextmenu",
    (e) => {
      const cible = element(e.target);
      if (!cible || !protege(e) || cible.closest("a[href], img")) return;
      const porteDuTexte = !!cible.closest(TEXTE) || Array.from(cible.childNodes).some((n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim());
      if (porteDuTexte) e.preventDefault();
    },
    true,
  );
}
