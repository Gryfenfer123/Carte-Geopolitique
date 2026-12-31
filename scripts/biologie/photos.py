#!/usr/bin/env python3
"""Photo principale de l'article Wikipédia (image d'aperçu de la page), puis auteur et licence lus sur la page du fichier sur Commons.
Sortie : scripts/biologie/photos.json (seules les licences libres sont gardées). Lent exprès : le site limite les demandes."""
import html, json, pathlib, re, time, urllib.parse, urllib.request
UA = {"User-Agent": "CarteGeopolitique/1.0 (https://github.com/Gryfenfer123/Carte-Geopolitique)"}
def get(u):
    for i in range(4):
        try:
            return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=30).read().decode("utf-8")
        except Exception as e:
            print("attente", getattr(e, "code", e), flush=True); time.sleep(30 * (i + 1))
    return None
texte = lambda h: " ".join(html.unescape(re.sub(r"<[^>]+>", " ", re.sub(r"<(style|script)\b.*?</\1>", " ", h, flags=re.S))).split())
# id -> (article, nature) ; nature : "vivant" (photo d'une espèce actuelle), "fossile", "reconstitution"
A = {"bacteries":"Escherichia coli","archees":"Halobacterium","eucaryotes":"Amoeba proteus","champignons":"Amanita muscaria","animaux":"Animal",
"eponges":"Aplysina archeri","ctenaires":"Ctenophora","cnidaires":"Sea anemone","arthropodes":"Monarch butterfly","nematodes":"Caenorhabditis elegans",
"mollusques":"Octopus vulgaris","annelides":"Lumbricus terrestris","echinodermes":"Asterias rubens","chordes":"Lancelet","myxines":"Hagfish","lamproies":"European river lamprey",
"chondrichthyens":"Great white shark","actinopterygiens":"Perch","coelacanthes":"West Indian Ocean coelacanth","dipneustes":"Queensland lungfish","amphibiens":"Common frog",
"lepidosaures":"Tuatara","tortues":"Green sea turtle","crocodiles":"Nile crocodile","oiseaux":"European robin","monotremes":"Platypus","marsupiaux":"Red kangaroo",
"autres_plac":"African bush elephant","rongeurs":"Red squirrel","lagomorphes":"European rabbit","cetaces":"Humpback whale","hippopotames":"Hippopotamus","chevaux":"Horse",
"carnivores":"Lion","chiropteres":"Common pipistrelle","orangs":"Bornean orangutan","gorilles":"Western gorilla","chimpanze":"Chimpanzee",
"algues_rouges":"Chondrus crispus","plantes_terrestres":"Moss","vasculaires":"Fern","fleurs":"Magnolia","primates":"Ring-tailed lemur"}
sortie = pathlib.Path(__file__).with_name("photos.json")
out = json.loads(sortie.read_text(encoding="utf-8")) if sortie.exists() else {}
for k, art in A.items():
    if k in out: continue
    time.sleep(2)
    r = get("https://en.wikipedia.org/wiki/" + urllib.parse.quote(art.replace(" ", "_")))
    og = re.search(r'<meta property="og:image" content="([^"]+)"', r or "")
    src = html.unescape(og.group(1)) if og else ""
    m = re.search(r"/wikipedia/commons/(?:thumb/)?\w/\w\w/([^/?]+)", src)
    if not m: print("-", k, "pas de photo sur Commons", flush=True); continue
    f = urllib.parse.unquote(m.group(1)).replace("_", " ")
    time.sleep(2)
    page = get("https://commons.wikimedia.org/wiki/File:" + urllib.parse.quote(f.replace(" ", "_")))
    if not page: print("-", k, "page illisible", f, flush=True); continue
    corps = page[page.find('id="mw-content-text"'):]
    i = corps.find("licensetpl")
    bloc = corps[i:i + 6000] if i >= 0 else ""
    cc = re.search(r"creativecommons\.org/(licenses|publicdomain)/([a-z-]+)/([0-9.]+)", bloc)
    if cc: lic = ("CC0" if cc.group(2) == "zero" else "Domaine public") if cc.group(1) == "publicdomain" else f"CC {cc.group(2).upper()} {cc.group(3)}"
    elif re.search(r"public domain", texte(bloc), re.I): lic = "Domaine public"
    elif "GNU Free Documentation" in bloc: lic = "GFDL"
    else: print("-", k, "licence illisible", f, flush=True); continue
    a = re.search(r'id="fileinfotpl(?:&#95;|_)aut"[^>]*>.*?</td>\s*<td[^>]*>(.*?)</td>\s*</tr>', corps, re.S)
    auteur = texte(a.group(1))[:90] if a else ""
    if not auteur: print("-", k, "auteur illisible", f, lic, flush=True); continue
    out[k] = {"f": f, "a": auteur, "l": lic}
    print(k, "|", f, "|", lic, "|", auteur[:40], flush=True)
    sortie.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
print(len(out))
