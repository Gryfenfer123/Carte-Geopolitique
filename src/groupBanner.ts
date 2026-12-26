// ---------------------------------------------------------------------------
// Bandeau des organisations affichées, en haut de la carte (option choisie par Martin le 2026-12-26).
//
// Avant : le nom était posé sur un pays membre de l'organisation (ex. « OTAN » sur le Canada) ; Martin ne le
// voulait pas. Maintenant : un bandeau fixe, centré dans la zone de carte visible (entre le menu de gauche et
// l'éventuel panneau ouvert à droite), sous la barre du haut. Une pastille de la couleur de l'organisation + son nom.
// La position est calculée par une fonction pure, testée sans navigateur.
// ---------------------------------------------------------------------------

export type Area = { left: number; right: number };
export type BannerItem = { id: string; name: string; color: string };

/** Position du bandeau : centré dans la zone visible, sans jamais être plus large qu'elle. Pure. */
export function bannerLayout(area: Area, minGap = 12): { left: number; width: number } {
  const width = Math.max(120, area.right - area.left - 2 * minGap);
  return { left: area.left + minGap, width };
}

const ID = "group-banner";

export function renderBanner(items: BannerItem[], area: Area): void {
  let el = document.getElementById(ID);
  if (!items.length) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement("div");
    el.id = ID;
    el.className = "group-banner";
    el.setAttribute("aria-label", "Organisations affichées sur la carte");
    document.body.appendChild(el);
  }
  const pos = bannerLayout(area);
  el.style.left = pos.left + "px";
  el.style.width = pos.width + "px";
  el.replaceChildren();
  items.forEach((it) => {
    const chip = document.createElement("span");
    chip.className = "group-banner-chip";
    const dot = document.createElement("i");
    dot.style.background = it.color;
    chip.append(dot, document.createTextNode(it.name));
    el!.appendChild(chip);
  });
}
