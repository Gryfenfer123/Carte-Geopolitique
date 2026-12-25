// ---------------------------------------------------------------------------
// Aspects du surlignage des organisations sur la carte (choix de Martin en cours de test).
// Logique pure + mémorisation du choix. Les styles eux-mêmes sont dans src/design/groups.css
// (sélecteur body[data-group-style="…"]).
// ---------------------------------------------------------------------------

export type GroupStyleId = "aplat" | "couleurs" | "relief" | "lavis" | "papier" | "aplat-pastilles" | "noms" | "pastilles";

export const GROUP_STYLES: { id: GroupStyleId; label: string; hint: string }[] = [
  { id: "aplat", label: "Aplat", hint: "Référence : pays pleins de couleur, le reste de la carte en gris" },
  { id: "couleurs", label: "Aplat en couleurs", hint: "Pays pleins de couleur, le fond satellite garde ses couleurs" },
  { id: "relief", label: "Aplat relief", hint: "Pays pleins, avec un contour plus foncé de la même couleur" },
  { id: "lavis", label: "Lavis", hint: "Couleur translucide : on devine le relief du terrain à travers" },
  { id: "papier", label: "Papier", hint: "Fond de carte façon atlas imprimé, pays en aplat de couleur" },
  { id: "aplat-pastilles", label: "Aplat + pastilles", hint: "Aplat, avec une pastille sur les petits pays (Malte, Luxembourg…) pour ne pas les perdre" },
  { id: "noms", label: "Aplat + noms", hint: "Aplat, avec le nom des pays écrit dessus quand la place le permet" },
  { id: "pastilles", label: "Pastilles seules", hint: "Pas de remplissage : une pastille de couleur au centre de chaque pays" },
];

const KEY = "atlas-group-style";
const DEFAULT: GroupStyleId = "aplat";

export function readGroupStyle(): GroupStyleId {
  try {
    const v = localStorage.getItem(KEY) as GroupStyleId | null;
    if (v && GROUP_STYLES.some((s) => s.id === v)) return v;
  } catch {
    /* stockage indisponible : on prend le style par défaut */
  }
  return DEFAULT;
}

export function applyGroupStyle(id: GroupStyleId) {
  document.body.dataset.groupStyle = id;
  try {
    localStorage.setItem(KEY, id);
  } catch {
    /* ignore */
  }
}

/** Vrai quand au moins une organisation est surlignée : certains aspects éteignent alors le fond de carte. */
export function setGroupsActive(active: boolean) {
  document.body.classList.toggle("groups-active", active);
}
