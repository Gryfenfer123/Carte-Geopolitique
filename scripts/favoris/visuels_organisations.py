"""(Secours, à relancer quand Wikimedia ne limite plus ce poste : complète visuels.json sans écraser l'existant.)
Logo officiel (Wikidata P154) sinon drapeau officiel (P41) de chaque organisation du site, UNIQUEMENT si l'image est libre
(domaine public / CC0 / CC BY / CC BY-SA, lu sur Wikimedia Commons). Copie le fichier dans public/data/organisations/ et écrit
public/data/organisations/visuels.json (+ /tmp/visuels_rapport.json : ce qui a été écarté et pourquoi).
Lancer : python3 -I scripts/favoris/visuels_organisations.py   (lent : Wikimedia limite le débit)"""
import json, os, re, sys, unicodedata
sys.path.insert(0, "scripts/favoris")
from wiki import api, get
# nom exact du groupe sur le site → titre de sa page Wikipédia anglaise (l'élément Wikidata en est tiré ; relu dans le rapport)
GROUPES = {
 "ACEUM (ex-ALENA)": "United States–Mexico–Canada Agreement", "ASEAN": "ASEAN", "Banque mondiale": "World Bank", "BRICS": "BRICS",
 "CEI (Communauté des États indépendants)": "Commonwealth of Independent States", "Commonwealth": "Commonwealth of Nations",
 "Conseil de l'Europe": "Council of Europe", "Conseil de sécurité de l'ONU": "United Nations Security Council",
 "EEE (Espace économique européen)": "European Economic Area", "Espace Schengen": "Schengen Area",
 "FAO (Organisation des Nations unies pour l’alimentation et l’agriculture)": "Food and Agriculture Organization",
 "FMI (Fonds monétaire international)": "International Monetary Fund", "G20": "G20", "G7": "G7", "Ligue arabe": "Arab League",
 "Mercosur": "Mercosur", "OCDE (Organisation de coopération et de développement économiques)": "OECD",
 "OCI (Organisation de la coopération islamique)": "Organisation of Islamic Cooperation",
 "OCS (Organisation de coopération de Shanghai)": "Shanghai Cooperation Organisation",
 "OIF (Organisation internationale de la Francophonie)": "Organisation internationale de la Francophonie",
 "OIM (Organisation internationale pour les migrations)": "International Organization for Migration",
 "OIT (Organisation internationale du travail)": "International Labour Organization",
 "OMC (Organisation mondiale du commerce)": "World Trade Organization", "OMS (Organisation mondiale de la santé)": "World Health Organization",
 "ONU (Organisation des Nations unies)": "United Nations", "OPEP (Organisation des pays exportateurs de pétrole)": "OPEC", "OTAN": "NATO",
 "UNESCO (Organisation des Nations unies pour l’éducation, la science et la culture)": "UNESCO",
 "UNICEF (Fonds des Nations unies pour l’enfance)": "UNICEF", "Union africaine": "African Union", "Union européenne": "European Union",
 "Zone euro": "Eurozone",
}
OUT = "public/data/organisations"; os.makedirs(OUT, exist_ok=True)
LIBRE = re.compile(r"^(public domain|pd\b|pd-|cc0|cc[ -]by|attribution)", re.I)
INTERDIT = re.compile(r"\b(nc|nd|non-free|fair use|noncommercial)\b", re.I)
slug = lambda s: re.sub(r"[^a-z0-9]+", "-", unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()).strip("-")[:30]

# 1) une requête : l'élément Wikidata de chaque page (titres → éléments)
titres = list(dict.fromkeys(GROUPES.values()))
ent_de_titre, entites = {}, {}
for i in range(0, len(titres), 10):
    lot = titres[i:i + 10]
    r = api("https://www.wikidata.org", action="wbgetentities", sites="enwiki", titles="|".join(lot), props="claims|labels|sitelinks", languages="en|fr")
    for qid, e in r["entities"].items():
        if qid.startswith("-"): continue
        entites[qid] = e
        ent_de_titre[e.get("sitelinks", {}).get("enwiki", {}).get("title", "")] = qid
def fichiers(e, prop):
    cl = sorted(e.get("claims", {}).get(prop, []), key=lambda c: {"preferred": 0, "normal": 1}.get(c.get("rank"), 2))
    return [c["mainsnak"]["datavalue"]["value"] for c in cl if c.get("rank") != "deprecated" and "datavalue" in c.get("mainsnak", {})]

# 2) pour chaque groupe : fichiers candidats (logo d'abord, puis drapeau) ; licence lue sur Commons en une requête par lot
cand = {}
for g, t in GROUPES.items():
    qid = ent_de_titre.get(t) or ent_de_titre.get(t.replace("–", "-")) or next((q for k, q in ent_de_titre.items() if k.lower() == t.lower()), None)
    if not qid: print("PAS D'ÉLÉMENT :", g, t, flush=True); continue
    e = entites[qid]
    cand[g] = {"qid": qid, "label": e.get("labels", {}).get("en", {}).get("value"), "logo": fichiers(e, "P154")[:3], "drapeau": fichiers(e, "P41")[:3]}
tous = sorted({f for c in cand.values() for k in ("logo", "drapeau") for f in c[k]})
info = {}
for i in range(0, len(tous), 10):
    lot = tous[i:i + 10]
    r = api("https://commons.wikimedia.org", action="query", titles="|".join("File:" + f for f in lot), prop="imageinfo", iiprop="url|size|mime|extmetadata", iiurlwidth=400, redirects=1)
    corr = {}
    for k in ("normalized", "redirects"):
        for x in r["query"].get(k, []): corr[x["from"]] = x["to"]
    for p in r["query"]["pages"].values():
        ii = (p.get("imageinfo") or [None])[0]
        if not ii: continue
        m = ii.get("extmetadata", {})
        lic = ((m.get("LicenseShortName", {}).get("value") or "") + " " + (m.get("UsageTerms", {}).get("value") or "")).strip()
        info[p["title"][5:]] = {"ii": ii, "licence": lic, "ok": bool(LIBRE.search(lic)) and not INTERDIT.search(lic), "auteur": re.sub("<[^>]+>", "", m.get("Artist", {}).get("value", "")).strip()[:120]}
    for a, b in corr.items():
        if b.startswith("File:") and b[5:] in info: info[a[5:] if a.startswith("File:") else a] = info[b[5:]]
def trouve(f): return info.get(f) or info.get(f.replace("_", " "))

resultat, rapport = {}, {}
EXIST = json.load(open(f"{OUT}/visuels.json")) if os.path.exists(f"{OUT}/visuels.json") else {}
for g, c in cand.items():
    if g in EXIST: continue  # déjà pourvu (drapeaux flag-icons) : on ne touche pas
    rapport[g] = {k: c[k] for k in ("qid", "label", "logo", "drapeau")}
    choix = None
    for genre in ("logo", "drapeau"):
        for f in c[genre]:
            x = trouve(f)
            rapport[g].setdefault("examines", []).append([genre, f, x and x["licence"], x and x["ok"]])
            if x and x["ok"]: choix = (genre, f, x); break
        if choix: break
    if not choix: print("AUCUN VISUEL LIBRE :", g, c["label"], flush=True); continue
    genre, f, x = choix; ii = x["ii"]
    svg = ii["mime"] == "image/svg+xml" and ii["size"] <= 60000
    donnees = get(ii["url"] if svg else ii["thumburl"], binaire=True)
    fichier = f"{slug(g.split(' (')[0])}-{genre}.{'svg' if svg else 'png'}"
    open(f"{OUT}/{fichier}", "wb").write(donnees)
    resultat[g] = {"genre": genre, "fichier": fichier, "qid": c["qid"], "commons": f, "licence": x["licence"], "auteur": x["auteur"]}
    print("OK", g[:30], "|", c["label"], "|", genre, f, "|", x["licence"], flush=True)
resultat = {**EXIST, **resultat}
json.dump(resultat, open(f"{OUT}/visuels.json", "w"), ensure_ascii=False, indent=1, sort_keys=True)
json.dump(rapport, open("/tmp/visuels_rapport.json", "w"), ensure_ascii=False, indent=1)
