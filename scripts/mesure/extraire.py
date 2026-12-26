#!/usr/bin/env python3
"""Transforme les résultats de requêtes enregistrés par le connecteur Supabase en un fichier JSON
par table, pour banc.py.  python3 scripts/mesure/extraire.py DOSSIER_SORTIE resultat1 resultat2…
La requête à lancer est dans docs/OPTIMISATION.md."""
import json, pathlib, re, sys

sortie = pathlib.Path(sys.argv[1]); sortie.mkdir(parents=True, exist_ok=True)
for fichier in sys.argv[2:]:
    brut = json.loads(pathlib.Path(fichier).read_text())["result"]
    m = re.search(r'<untrusted-data-([0-9a-f-]+)>\s*\n(\[\{"d".*\}\])\s*\n</untrusted-data-\1>', brut, re.S)
    for table, lignes in json.loads(m.group(2))[0]["d"].items():
        (sortie / f"{table}.json").write_text(json.dumps(lignes or [], ensure_ascii=False))
        print(table, len(lignes or []))
