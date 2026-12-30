#!/usr/bin/env python3
"""Génère src/ressourcesIcones.ts à partir des pictogrammes game-icons.net (licence CC BY 3.0).

Usage : npm i --prefix /tmp/ic @iconify-json/game-icons && python3 scripts/ressources/gen_icones.py /tmp/ic/node_modules/@iconify-json/game-icons/icons.json
Auteurs (dépôt game-icons/icons) : Delapouite (coal-pile, gold-nuggets, gold-stack, stone-pile, stone-stack, metal-plate),
Lorc (stone-block, cut-diamond, crystal-cluster, crystal-growth, crystal-bars), Faithtoken (ore, minerals), Skoll (oil-drum),
Carl Olsen (flame), Willdabeast (gold-bar), Sbed (nuclear).
"""
import json, sys, pathlib

G = json.load(open(sys.argv[1], encoding="utf-8"))["icons"]
# ressource -> (pictogramme, couleur)
M = {
    "charbon": ("coal-pile", "#3a3a42"), "gaz": ("flame", "#3a9bff"), "petrole": ("oil-drum", "#4a3322"), "uranium": ("nuclear", "#f2d21b"),
    "bauxite": ("stone-block", "#5b8fc7"), "cuivre": ("ore", "#c8742e"), "or": ("gold-nuggets", "#f2c230"), "fer": ("gold-stack", "#8a949e"),
    "argent": ("gold-bar", "#c3c8cf"), "manganese": ("stone-pile", "#b79a73"), "diamant": ("cut-diamond", "#7fe3f0"), "chrome": ("minerals", "#f08a7a"),
    "cobalt": ("stone-stack", "#7a4a2a"), "nickel": ("crystal-cluster", "#ee86b8"), "lithium": ("crystal-growth", "#8e5bd0"),
    "graphite": ("metal-plate", "#8c1c2e"), "zinc": ("crystal-bars", "#5bc0f0"),
}
ordre = ["charbon", "gaz", "petrole", "uranium", "bauxite", "cuivre", "or", "fer", "argent", "manganese", "diamant", "chrome", "cobalt", "nickel", "lithium", "graphite", "zinc"]
dessins = ",\n".join(f'  {r}: "{G[M[r][0]]["body"].replace(chr(34), chr(39))}"' for r in ordre)
couleurs = ", ".join(f'{r}: "{M[r][1]}"' for r in ordre)
ts = f'''// Les 17 pictogrammes des ressources.
// Dessins : game-icons.net (licence CC BY 3.0) — Delapouite, Lorc, Faithtoken, Skoll, Carl Olsen, Willdabeast, Sbed. Voir docs/sources/carte.md.
// Fichier généré par scripts/ressources/gen_icones.py : ne pas modifier à la main.
// Chaque pictogramme est une silhouette colorée, cerclée de blanc puis d'un fin liseré sombre pour rester lisible sur tous les fonds.
import type {{ RessourceId }} from "./ressourcesModel";

export const COULEUR_RESSOURCE: Record<RessourceId, string> = {{
  {couleurs},
}};

const CORPS: Record<RessourceId, string> = {{
{dessins},
}};

/** Le pictogramme en SVG (balise complète), à insérer dans la carte, le panneau ou la légende. */
export const svgRessource = (id: RessourceId, taille = 22): string => {{
  const c = (couleur: string): string => CORPS[id].replaceAll("currentColor", couleur);
  return (
    `<svg viewBox="0 0 512 512" width="${{taille}}" height="${{taille}}" aria-hidden="true" focusable="false">` +
    `<g stroke="#101418" stroke-opacity=".6" stroke-width="58" stroke-linejoin="round">${{c("#101418")}}</g>` +
    `<g stroke="#fff" stroke-width="36" stroke-linejoin="round">${{c("#fff")}}</g>${{c(COULEUR_RESSOURCE[id])}}</svg>`
  );
}};
'''
pathlib.Path(__file__).resolve().parents[2].joinpath("src/ressourcesIcones.ts").write_text(ts, encoding="utf-8")
print("ok", len(ts), "octets")
