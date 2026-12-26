// ---------------------------------------------------------------------------
// Aspects du surlignage des organisations sur la carte (choix de Martin en cours de test).
// Logique pure + mémorisation du choix. Les styles eux-mêmes sont dans src/design/groups.css
// (sélecteur body[data-group-style="…"]).
// ---------------------------------------------------------------------------

export type GroupStyleId = "aplat" | "relief" | "papier" | "drapeaux";

export const GROUP_STYLES: { id: GroupStyleId; label: string; hint: string }[] = [
  { id: "aplat", label: "Aplat", hint: "Référence : pays pleins de couleur, le reste de la carte en gris" },
  { id: "relief", label: "Aplat relief", hint: "Pays pleins, avec un contour plus foncé de la même couleur" },
  { id: "papier", label: "Papier", hint: "Fond de carte façon atlas imprimé, pays en aplat de couleur" },
  { id: "drapeaux", label: "Drapeaux", hint: "Chaque pays est rempli par son propre drapeau" },
];

// Fond de carte au choix, pour les aspects qui grisent la carte (Aplat, Drapeaux) : utile pour les captures d'écran.
export type BackdropId = "sombre" | "moyen" | "classique";
export const BACKDROPS: { id: BackdropId; label: string }[] = [
  { id: "sombre", label: "Sombre" },
  { id: "moyen", label: "Intermédiaire" },
  { id: "classique", label: "Classique" },
];
const BACKDROP_STYLES: GroupStyleId[] = ["aplat", "drapeaux"];
const BACKDROP_KEY = "atlas-group-backdrop";

/** Les aspects qui proposent un choix de fond (les autres ont un fond imposé). */
export function hasBackdropChoice(style: GroupStyleId): boolean {
  return BACKDROP_STYLES.includes(style);
}

export function readBackdrop(): BackdropId {
  try {
    const v = localStorage.getItem(BACKDROP_KEY) as BackdropId | null;
    if (v && BACKDROPS.some((b) => b.id === v)) return v;
  } catch {
    /* stockage indisponible */
  }
  return "sombre";
}

export function applyBackdrop(id: BackdropId) {
  document.body.dataset.groupBackdrop = id;
  try {
    localStorage.setItem(BACKDROP_KEY, id);
  } catch {
    /* ignore */
  }
}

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
