"""Accès prudent à Wikidata / Wikimedia Commons (limite de débit : une requête toutes les ~4 s, reprise après un 429)."""
import hashlib, json, os, subprocess, time, urllib.parse
CACHE = "/tmp/wiki_cache"; os.makedirs(CACHE, exist_ok=True)  # reprise : une requête déjà réussie n'est pas refaite
UA = "CarteGeopolitique/1.0 (https://github.com/Gryfenfer123/Carte-Geopolitique; atlas personnel d'etudes)"
def get(url, binaire=False, essais=40):
    f = CACHE + "/" + hashlib.sha1(url.encode()).hexdigest()
    if os.path.exists(f):
        d = open(f, "rb").read()
        return d if binaire else d.decode()
    for n in range(essais):
        time.sleep(4)
        r = subprocess.run(["curl", "-s", "-m", "60", "-A", UA, "-w", "\n%{http_code}", url], capture_output=True)
        corps, _, code = r.stdout.rpartition(b"\n")
        if code == b"200":
            open(f, "wb").write(corps)
            return corps if binaire else corps.decode()
        if code == b"404": return None
        time.sleep(min(15 * (n + 1), 90))
    raise RuntimeError("abandon : " + url)
def api(base, **p):
    return json.loads(get(base + "/w/api.php?" + urllib.parse.urlencode({**p, "format": "json"})))
