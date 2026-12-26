#!/usr/bin/env python3
"""Regénère docs/chantiers/arbres-photos-suivi.md (fiche de suivi des photos de fiches).

Usage : python3 scripts/photos/suivi.py <export_base.json>
  export_base.json = résultat de la requête (id 8 car., name, dynasty, title, b, d, np, wiki)
Les cases cochées ([x]) de la fiche actuelle sont conservées (clé = id 8 caractères).
Sources lues : scripts/photos/portraits-v*.txt (photos posées), scripts/photos/etat-recherche.txt
(ids cherchés sans résultat : « id|raison »).
"""
import glob, json, re, sys, urllib.parse as up

OUT = "docs/chantiers/arbres-photos-suivi.md"
raw = json.load(open(sys.argv[1]))["result"]
rows = json.loads(re.search(r"<untrusted-data-[^>]*>\s*(\[.*\])\s*</untrusted-data", raw, re.S).group(1))

old = open(OUT, encoding="utf8").read() if __import__("os").path.exists(OUT) else ""
ticked = set(re.findall(r"- \[x\] .*?`([0-9a-f]{8})`", old))

posees = {}
for f in sorted(glob.glob("scripts/photos/portraits-v*.txt")):
    v = re.search(r"v(\d+)", f).group(1)
    for l in open(f, encoding="utf8").read().splitlines():
        a = l.split("|")
        if len(a) >= 5:
            posees[a[0][:8]] = dict(v=v, p=a[1], lic=a[2], aut=a[3], q=a[4])

etat = {}
try:
    for l in open("scripts/photos/etat-recherche.txt", encoding="utf8").read().splitlines():
        if l.strip() and not l.startswith("#"):
            i, _, r = l.partition("|"); etat[i] = r
except FileNotFoundError:
    pass

OBJ = re.compile(r"coin|dinar|dirham|tanka|penny|denar|denier|sigill|seal|medal|follaro|stavraton|solidus|obverse|reverse|stater|drachm", re.I)
SCULPT = re.compile(r"statue|statua|bust|busto|head|relief|effigy|sculpt|tomb|grab|sarcof", re.I)

def kind(p):
    f = up.unquote(p.split("/")[-1])
    return "pièce/sceau" if OBJ.search(f) else "sculpture" if SCULPT.search(f) else "image (peinture, miniature ou photo)"

def line(r, extra=""):
    yrs = "–".join(str(x) if x is not None else "?" for x in (r["b"], r["d"])) if (r["b"] is not None or r["d"] is not None) else "sans année"
    t = " · ".join(x for x in (r["dynasty"], r["title"]) if x)
    box = "x" if r["i"] in ticked else " "
    return f"- [{box}] **{r['name']}** ({yrs}{' ; ' + t if t else ''}) `{r['i']}`{extra}\n"

A, B1, B2, B3, C = [], [], [], [], 0
for r in rows:
    i = r["i"]
    if i in posees:
        p = posees[i]
        fn = up.unquote(p["p"].split("/")[-1])
        A.append(line(r, f" — {kind(p['p'])} · {p['lic']} · [{fn}](https://commons.wikimedia.org/wiki/File:{p['p'].split('/')[-1]}) · {p['q']} · v{p['v']}"))
    elif r["np"]:
        if r["b"] is None and r["d"] is None: B1.append(line(r, f" — {etat[i]}" if i in etat else ""))
        elif i in etat: B3.append(line(r, f" — {etat[i]}"))
        else: B2.append(line(r))
    else:
        C += 1

nA = len(A); done = sum(1 for l in A if l.startswith("- [x]"))
head = f"""# Photos des fiches — suivi (généré par `scripts/photos/suivi.py`)

Cocher `[x]` = **vérifié par Martin** (identité et qualité de l'image). Les cases cochées sont conservées à chaque régénération.
Tout est sourcé dans `docs/sources/arbres-photos.md`. Cadrage : `#cadre=…` à la fin de l'adresse de l'image (voir `src/photoFraming.ts`) ; « Recadrer » dans la fiche reste possible.

| Catégorie | Fiches |
|---|---|
| A. Photos posées par Claude — à vérifier | {nA} (dont {done} vérifiées) |
| B1. Sans photo, sans aucune année (cherchée par nom, aucune correspondance sûre ; à reprendre à la main ou avec d'autres sources) | {len(B1)} |
| B2. Sans photo, pas encore cherchée en profondeur | {len(B2)} |
| B3. Sans photo, cherchée sans résultat libre | {len(B3)} |
| C. Photo déjà là avant mon travail (non revue ici) | {C} |

Dernière régénération : voir `git log` de ce fichier.

## A. Photos posées — à vérifier

"""
body = head + "".join(A) + "\n## B1. Sans photo — aucune année connue\n\n" + "".join(B1) + "\n## B2. Sans photo — pas encore cherchée en profondeur\n\n" + "".join(B2) + "\n## B3. Sans photo — cherchée, rien de libre trouvé\n\n" + "".join(B3)
open(OUT, "w", encoding="utf8").write(body)
print(nA, len(B1), len(B2), len(B3), C)
