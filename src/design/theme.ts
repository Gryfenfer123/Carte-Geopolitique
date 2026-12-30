// Thème Jour / Nuit — logique pure, sans dépendance au reste du site.
// POURQUOI : le choix de l'utilisateur doit survivre au rechargement et s'appliquer avant le premier
// affichage (sinon un éclair de Jour avant la Nuit). Le même nom de clé est lu par le petit script de
// index.html ; si on le change ici, le changer là-bas aussi.

export type ThemeName = "jour" | "nuit";

const CLE = "atlas-theme";
const ECOUTEURS = new Set<(t: ThemeName) => void>();

function lire(): ThemeName {
  try {
    return localStorage.getItem(CLE) === "nuit" ? "nuit" : "jour";
  } catch {
    return "jour"; // navigation privée / stockage bloqué : on reste sur le défaut
  }
}

export function currentTheme(): ThemeName {
  return document.documentElement.dataset.theme === "nuit" ? "nuit" : "jour";
}

export function setTheme(t: ThemeName, memoriser = true): void {
  document.documentElement.dataset.theme = t;
  // Barre d'adresse du navigateur mobile : même teinte que le papier du thème.
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) meta.content = t === "nuit" ? "#23282a" : "#fffbf2";
  if (memoriser) {
    try {
      localStorage.setItem(CLE, t);
    } catch {
      /* ignoré : le thème vaut pour cette visite seulement */
    }
  }
  ECOUTEURS.forEach((cb) => cb(t));
}

export function toggleTheme(): ThemeName {
  const suivant: ThemeName = currentTheme() === "nuit" ? "jour" : "nuit";
  setTheme(suivant);
  return suivant;
}

/** Appelle `cb` à chaque changement de thème (ex. pour relire les couleurs de la carte). */
export function onThemeChange(cb: (t: ThemeName) => void): () => void {
  ECOUTEURS.add(cb);
  return () => ECOUTEURS.delete(cb);
}

/** À appeler une fois au démarrage : applique le thème enregistré. */
export function initTheme(): void {
  setTheme(lire(), false);
}
