# Construit public/data/raw/MOTS_COMMUNS_FR.txt à partir du paquet npm « an-array-of-french-words » 2.0.0 (licence MIT).
# Usage : npm pack an-array-of-french-words@2.0.0 && tar xzf *.tgz && python3 -I construire-mots.py package/index.json <dépôt>
# Format compact : un mot par ligne, précédé d'un caractère donnant le nombre de lettres communes avec le mot précédent.
import json, os, sys, unicodedata

def normaliser(s):
    s = s.lower().replace("œ", "oe").replace("æ", "ae")
    return "".join(c for c in unicodedata.normalize("NFD", s) if not unicodedata.combining(c))

FINS = ("assions", "assiez", "assent", "issions", "issiez", "issent", "erions", "eriez", "eraient", "assaient")
mots = sorted({normaliser(x) for x in json.load(open(sys.argv[1])) if len(x) > 2 and "-" not in x and " " not in x and not x.endswith(FINS)})
prec, sortie = "", []
for m in mots:
    k = 0
    while k < min(len(m), len(prec), 35) and m[k] == prec[k]:
        k += 1
    sortie.append(chr(48 + k) + m[k:])
    prec = m
open(os.path.join(sys.argv[2], "public/data/raw/MOTS_COMMUNS_FR.txt"), "w").write("\n".join(sortie))
print(len(mots), "mots")
