#!/usr/bin/env python3
"""Banc d'essai des performances : le site construit, servi en local, avec une fausse base remplie
des vraies données (exportées en JSON, une table par fichier — voir docs/OPTIMISATION.md).

    npm run build && npx vite preview --port 4173 &
    python3 scripts/mesure/banc.py DOSSIER_DES_DONNEES [--lent 4] [--profil "nom du scénario"]

Pour chaque geste : durée jusqu'à ce que l'écran ne bouge plus, et blocages (le site ne répond plus).
"""
import argparse, base64, json, pathlib, sys
from urllib.parse import urlsplit, parse_qsl
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument("donnees")
ap.add_argument("--lent", type=float, default=1, help="ralentit le processeur (4 = petit ordinateur)")
ap.add_argument("--profil", help="affiche les fonctions les plus coûteuses de ce scénario")
ap.add_argument("--url", default="http://localhost:4173/Carte-Geopolitique/")
args = ap.parse_args()

TABLES = {f.stem: json.loads(f.read_text()) for f in pathlib.Path(args.donnees).glob("*.json")}
PIXEL = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mN88+ZNPQAIXwOBUhs1OwAAAABJRU5ErkJggg==")
demandes = []

def texte(v):
    return "true" if v is True else "false" if v is False else None if v is None else str(v)

def decoupe(s):
    out, cur, p, g = [], "", 0, False
    for c in s:
        if c == '"': g = not g
        elif not g and c == "(": p += 1
        elif not g and c == ")": p -= 1
        if c == "," and not g and p == 0: out.append(cur); cur = ""
        else: cur += c
    return out + [cur]

def test(col, expr):
    op, _, val = expr.partition(".")
    if op == "eq": return lambda l: texte(l.get(col)) == val
    if op == "neq": return lambda l: l.get(col) is not None and texte(l.get(col)) != val
    if op == "is": return lambda l: l.get(col) is {"null": None, "true": True, "false": False}[val]
    if op == "in":
        s = {v.strip('"') for v in decoupe(val[1:-1])}
        return lambda l: texte(l.get(col)) in s
    if op == "not":
        t = test(col, val); return lambda l: not t(l)
    return lambda l: True

def base_de_donnees(route):
    u = urlsplit(route.request.url)
    table = u.path.split("/rest/v1/")[-1]
    demandes.append(table)
    if route.request.method != "GET":
        return route.fulfill(status=204, body="")
    lignes = TABLES.get(table, [])
    select, ordre, debut, limite = None, None, 0, 1000
    for nom, val in parse_qsl(u.query):
        if nom == "select": select = None if val == "*" else [c.strip() for c in val.split(",")]
        elif nom == "order": ordre = val
        elif nom == "offset": debut = int(val)
        elif nom == "limit": limite = int(val)
        elif nom == "or":
            ts = [test(*p.split(".", 1)) for p in decoupe(val[1:-1])]
            lignes = [l for l in lignes if any(t(l) for t in ts)]
        else:
            t = test(nom, val); lignes = [l for l in lignes if t(l)]
    if ordre and ordre != "ctid":
        for cle in reversed(ordre.split(",")):
            col, *opt = cle.split(".")
            lignes = sorted(lignes, key=lambda l: (l.get(col) is None, l.get(col) if l.get(col) is not None else 0), reverse="desc" in opt)
    lignes = lignes[debut:debut + min(limite, 1000)]
    if select: lignes = [{c: l.get(c) for c in select if "(" not in c} for l in lignes]
    une = "vnd.pgrst.object" in route.request.headers.get("accept", "")
    route.fulfill(status=200, content_type="application/json", headers={"access-control-allow-origin": "*"},
                  body=json.dumps((lignes[0] if lignes else None) if une else lignes))

def reseau(route):
    url = route.request.url
    if url.startswith("http://localhost"): return route.continue_()
    if route.request.method == "OPTIONS":
        return route.fulfill(status=204, headers={"access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*"})
    if "/rest/v1/" in url:
        return base_de_donnees(route)
    if "/storage/" in url or "arcgisonline" in url or "wikimedia" in url:
        return route.fulfill(status=200, content_type="image/png", body=PIXEL, headers={"access-control-allow-origin": "*"})
    return route.abort()

OUTILS = """
window.__lt=[]; new PerformanceObserver(l=>__lt.push(...l.getEntries())).observe({type:'longtask',buffered:true});
window.__m=async(corps)=>{const w=ms=>new Promise(r=>setTimeout(r,ms)); const t0=performance.now(); let last=t0;
 const o=new MutationObserver(()=>{last=performance.now()}); o.observe(document.body,{subtree:true,childList:true,attributes:true});
 const trouve=await eval('(async()=>{'+corps+'})()'); const ts=performance.now();
 while(performance.now()-t0<20000){await w(50); if(performance.now()-Math.max(last,ts)>500)break}
 o.disconnect(); const lt=__lt.filter(e=>e.startTime>=t0-5);
 return {trouve:trouve!==false, fini:Math.round(last-t0), bloque_max:Math.round(Math.max(0,...lt.map(e=>e.duration))), bloque_total:Math.round(lt.reduce((a,e)=>a+e.duration,0)), noeuds:document.getElementsByTagName('*').length}};
window.__b=(t)=>{const b=[...document.querySelectorAll('button,[role=button],a,.dossier-summary-card,.dsc-banner,.dossier-section-card')].find(x=>x.offsetParent&&x.textContent.trim().startsWith(t)); if(b)b.click(); return !!b};
window.__id=(i)=>{const e=document.getElementById(i); if(e)e.click(); return !!e};
window.__cherche=(t)=>{const s=document.getElementById('search-input'); s.focus(); s.value=t; s.dispatchEvent(new Event('input',{bubbles:true}))};
"""

def resume_profil(cdp):
    """Affiche les fonctions les plus coûteuses du profil en cours."""
    prof = cdp.send("Profiler.stop")["profile"]
    par = {n["id"]: n for n in prof["nodes"]}
    total = {}
    for s, dt in zip(prof["samples"], prof["timeDeltas"]):
        f = par[s]["callFrame"]
        k = (f["functionName"] or "(anonyme)", f["url"].split("/")[-1], f["lineNumber"], f["columnNumber"])
        total[k] = total.get(k, 0) + dt
    for k, v in sorted(total.items(), key=lambda x: -x[1])[:18]:
        print(f"      {v/1000:7.0f} ms  {k}")

def demarrer_profil(cdp):
    cdp.send("Profiler.enable"); cdp.send("Profiler.setSamplingInterval", {"interval": 200}); cdp.send("Profiler.start")

def scenarios(pg):
    """(nom, code JavaScript). Le code renvoie false s'il n'a pas trouvé son bouton."""
    carte = "const e=[...document.querySelectorAll('.rail-item')].find(x=>x.textContent.trim().startsWith('Carte')); if(e)e.click(); return !!e"
    yield "recherche", "__cherche('France'); await new Promise(r=>setTimeout(r,400))"
    yield "choisir la France", "return __b('FrancePays')"
    yield "ouvrir le dossier", "return __b('Ouvrir le dossier')"
    yield "catégorie Histoire", "return __b('Histoire')"
    yield "fermer le dossier", "return __id('dossier-back')"
    yield "groupes", "return __id('groups-btn')"
    yield "indicateurs", "return __id('indicators-btn')"
    yield "comparer", "return __id('compare-btn')"
    yield "historique", "return __id('historical-toggle-btn')"
    yield "quitter l'historique", "return __id('historical-toggle-btn')"
    yield "encyclopédie", "return __id('notions-btn')"
    yield "favoris", "return __id('favorites-toggle-btn')"
    # Outils chargés à la première utilisation
    yield "classement", "document.dispatchEvent(new CustomEvent('classement:ouvrir',{detail:{}}))"
    yield "fermer classement", "const e=document.querySelector('.clt-fermer'); if(e)e.click(); return !!e"
    yield "éditeur d'export", "return __id('export-png-btn')"
    yield "fermer l'export", "return __b('Fermer')"
    yield "retour carte", carte
    yield "zoom avant x4", "for(let i=0;i<4;i++){__id('zoom-in'); await new Promise(r=>setTimeout(r,350))}"
    yield "thème", "return __id('theme-toggle')"
    yield "zoom arrière", "return __id('zoom-reset')"
    # Les plus gros écrans : le plus grand arbre et la plus grande frise
    yield "chercher l'Allemagne", "__cherche('Allemagne'); await new Promise(r=>setTimeout(r,400))"
    yield "choisir l'Allemagne", "return __b('AllemagnePays')"
    yield "dossier Allemagne", "return __b('Ouvrir le dossier')"
    yield "Histoire", "return __b('Histoire')"
    yield "Dynastie", "return __b('Dynastie')"
    yield "Wittelsbach", "return __b('Wittelsbach')"
    yield "arbre Wittelsbach", "const e=document.querySelector('.gen-tree-open-btn'); if(e)e.click(); return !!e"
    yield "zoom dans l'arbre", "const c=document.elementFromPoint(700,450); for(let i=0;i<6;i++){c.dispatchEvent(new WheelEvent('wheel',{deltaY:i<3?-240:240,clientX:700,clientY:450,bubbles:true,cancelable:true})); await new Promise(r=>setTimeout(r,120))}"
    yield "glisser dans l'arbre", "const c=document.elementFromPoint(700,450); const ev=(t,x,y)=>c.dispatchEvent(new PointerEvent(t,{clientX:x,clientY:y,bubbles:true,pointerId:1,buttons:1,button:0,view:window})); ev('pointerdown',700,450); c.dispatchEvent(new MouseEvent('mousedown',{clientX:700,clientY:450,bubbles:true,view:window})); for(let i=1;i<=30;i++){ev('pointermove',700+i*8,450+i*3); document.dispatchEvent(new MouseEvent('mousemove',{clientX:700+i*8,clientY:450+i*3,bubbles:true,view:window})); await new Promise(r=>requestAnimationFrame(r))} ev('pointerup',940,540); document.dispatchEvent(new MouseEvent('mouseup',{bubbles:true,view:window}))"
    yield "recharger", None
    yield "chercher (2)", "__cherche('Royaume-Uni'); await new Promise(r=>setTimeout(r,400))"
    yield "choisir (2)", "return __b('Royaume-UniPays')"
    yield "dossier Royaume-Uni", "return __b('Ouvrir le dossier')"
    yield "Histoire (2)", "return __b('Histoire')"
    yield "Chronologie", "return __b('Chronologie')"
    yield "frise", "const e=document.querySelector('.frise-open-btn'); if(e)e.click(); return !!e"

with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome")
    pg = b.new_context(viewport={"width": 1440, "height": 900}).new_page()
    erreurs = []
    pg.on("pageerror", lambda e: erreurs.append(str(e)[:200]))
    pg.route("**/*", reseau)
    cdp = pg.context.new_cdp_session(pg)
    if args.lent > 1: cdp.send("Emulation.setCPUThrottlingRate", {"rate": args.lent})
    pg.add_init_script(OUTILS)
    pg.add_init_script("localStorage.setItem('atlas-accueil-vu','1')")  # les gestes se mesurent sur la carte, pas sur l'accueil
    if args.profil == "démarrage": demarrer_profil(cdp)
    pg.goto(args.url, wait_until="load")
    pg.wait_for_selector("#land-layer path", state="attached", timeout=60000)
    pg.wait_for_timeout(12000)
    demarrage = pg.evaluate("({load:Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd), bloque:__lt.map(e=>Math.round(e.duration)), noeuds:document.getElementsByTagName('*').length, memoireMo:Math.round(performance.memory.usedJSHeapSize/1e6)})")
    print("démarrage", demarrage, "| demandes à la base :", len(demandes))
    if args.profil == "démarrage": resume_profil(cdp)
    for nom, code in scenarios(pg):
        avant = len(demandes)
        profiler = args.profil == nom
        if profiler:
            demarrer_profil(cdp)
        if code is None:
            pg.reload(wait_until="load"); pg.wait_for_selector("#land-layer path", state="attached"); pg.wait_for_timeout(8000); continue
        r = pg.evaluate("c => __m(c)", code)
        r["base"] = len(demandes) - avant
        print(f"{nom:24} {r}")
        if profiler:
            resume_profil(cdp)
    print("erreurs :", erreurs[:5])
    b.close()
