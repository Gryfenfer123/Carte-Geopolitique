#!/usr/bin/env python3
"""Génère src/ressourcesIcones.ts à partir des pictogrammes game-icons.net (licence CC BY 3.0).

Usage : npm i --prefix /tmp/ic @iconify-json/game-icons && python3 scripts/ressources/gen_icones.py /tmp/ic/node_modules/@iconify-json/game-icons/icons.json
Auteurs (dépôt game-icons/icons) : Delapouite (coal-pile, gold-nuggets, gold-stack, stone-pile, stone-stack, metal-plate),
Lorc (cut-diamond), Delapouite (coal-pile), Carl Olsen (flame), Skoll (oil-drum), Sbed (nuclear).

"""
import json, sys, pathlib

G = json.load(open(sys.argv[1], encoding="utf-8"))["icons"]
# ressource -> (couleur du disque, symbole chimique OU pictogramme, couleur du symbole)
M = {
    "charbon": ("#2b2b30", "@coal-pile", "#fff"), "gaz": ("#2f86e8", "@flame", "#fff"), "petrole": ("#5a3a24", "@oil-drum", "#fff"),
    "uranium": ("#d9c000", "@nuclear", "#1b1b1b"), "bauxite": ("#5ab0e8", "Al", "#fff"), "cuivre": ("#d9822b", "Cu", "#fff"),
    "or": ("#f0b400", "Au", "#3a2a00"), "fer": ("#b5472b", "Fe", "#fff"), "argent": ("#cfd4da", "Ag", "#2a2e33"),
    "manganese": ("#7d4e7a", "Mn", "#fff"), "diamant": ("#9fe8f2", "@cut-diamond", "#16505a"), "chrome": ("#2f8f5b", "Cr", "#fff"),
    "cobalt": ("#2d4fa3", "Co", "#fff"), "nickel": ("#2a9d9d", "Ni", "#fff"), "lithium": ("#8e5bd0", "Li", "#fff"),
    "graphite": ("#4a4a4a", "C", "#fff"), "zinc": ("#5b7c99", "Zn", "#fff"),
}
ordre = list(M)
def glyphe(r):
    d, g, c = M[r]
    if g.startswith("@"):
        corps = G[g[1:]]["body"].replace(chr(34), chr(39)).replace("currentColor", c)
        return f"<g transform='translate(14 14) scale(.071)'>{corps}</g>"
    return f"<text x='32' y='41' text-anchor='middle' font-size='{27 if len(g)==2 else 32}' font-weight='800' font-family='Arial,Helvetica,sans-serif' fill='{c}'>{g}</text>"
dessins = ",\n".join(f'  {r}: "{glyphe(r)}"' for r in ordre)
couleurs = ", ".join(f'{r}: "{M[r][0]}"' for r in ordre)
ts = f'''// Les 17 symboles des ressources : un disque de couleur + un symbole simple.
// Métaux = symbole chimique (Fe, Cu, Au, Ag…) ; énergies, uranium et diamant = pictogramme blanc/sombre.
// Pictogrammes : game-icons.net (licence CC BY 3.0) — Delapouite (coal-pile), Carl Olsen (flame), Skoll (oil-drum), Sbed (nuclear), Lorc (cut-diamond). Voir docs/sources/carte.md.
// Fichier généré par scripts/ressources/gen_icones.py : ne pas modifier à la main.
import type {{ RessourceId }} from "./ressourcesModel";

export const COULEUR_RESSOURCE: Record<RessourceId, string> = {{
  {couleurs},
}};

const GLYPHE: Record<RessourceId, string> = {{
{dessins},
}};

/** Le symbole en SVG (balise complète), à insérer dans la carte, le panneau ou la légende. */
export const svgRessource = (id: RessourceId, taille = 24): string =>
  `<svg viewBox="0 0 64 64" width="${{taille}}" height="${{taille}}" aria-hidden="true" focusable="false">` +
  `<circle cx="32" cy="32" r="29" fill="${{COULEUR_RESSOURCE[id]}}" stroke="#fff" stroke-width="5"/>` +
  `<circle cx="32" cy="32" r="31.5" fill="none" stroke="#101418" stroke-opacity=".45" stroke-width="1.5"/>${{GLYPHE[id]}}</svg>`;
'''
pathlib.Path(__file__).resolve().parents[2].joinpath("src/ressourcesIcones.ts").write_text(ts, encoding="utf-8")
print("ok", len(ts), "octets")
