// Taille du texte réglable par chaque personne : à la construction, toute taille en px des feuilles de style est
// multipliée par --echelle-texte (1 par défaut : rien ne change). Les tailles en em, rem ou % suivent déjà leur parent
// ou la page : les multiplier aussi les agrandirait deux fois.
type Declaration = { prop: string; value: string };
const E = "var(--echelle-texte, 1)";
const ABSOLU = /\dpx\b/;
const TAILLE = /(^|\s)((?:clamp|calc|min|max)\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)|\d*\.?\d+px)(?=\s|\/)/;

export function echellerValeur(prop: string, valeur: string): string {
  if (valeur.includes("--echelle-texte")) return valeur;
  if (prop === "font-size") return ABSOLU.test(valeur) ? `calc((${valeur}) * ${E})` : valeur;
  if (prop === "font") return valeur.replace(TAILLE, (tout, avant, taille) => (ABSOLU.test(taille) ? `${avant}calc((${taille}) * ${E})` : tout));
  return valeur;
}

export const echelleTexte = {
  postcssPlugin: "echelle-texte",
  Declaration(d: Declaration) {
    if (d.prop !== "font-size" && d.prop !== "font") return;
    const v = echellerValeur(d.prop, d.value);
    if (v !== d.value) d.value = v;
  },
};
