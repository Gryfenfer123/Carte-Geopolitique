"""Sites énergétiques ponctuels (GEM) -> public/data/raw/energie/<couche>.json  (demande de Martin, 2026-12-30).

Couches : gnl (terminaux), nucleaire, centrales-charbon, centrales-gaz, acieries, terminaux-charbon.
Fichiers lus (téléchargés par Martin sur le site de Global Energy Monitor, CC BY 4.0) : variables d'environnement
GEM_GNL, GEM_NUCLEAIRE, GEM_CHARBON_CENTRALES, GEM_GAZ_CENTRALES, GEM_ACIERIES, GEM_TERMINAUX_CHARBON.
Un enregistrement = un site : k, n, ll [lat, lon], pays, st (statut), cap (nombre), capu (unité), t (type), an, ex, wiki.
On regroupe les unités d'une même centrale. Rien n'est inventé : site sans coordonnées valides = écarté.
Lancer avec : python3 -I scripts/energie/sites.py
"""
import json, os, collections, openpyxl

SORTIE = "public/data/raw/energie"
ORDRE = {"en service": 0, "en construction": 1, "projet": 2, "à l'arrêt": 3}

def statut(s):
    s = (s or "").strip().lower()
    if s == "operating": return "en service"
    if s == "construction": return "en construction"
    if s in ("proposed", "announced", "pre-construction", "pre-permit", "permitted"): return "projet"
    if s in ("idle", "idled", "mothballed"): return "à l'arrêt"
    return None  # annulé, suspendu, retiré : écartés

def lignes(chemin, feuille):
    wb = openpyxl.load_workbook(chemin, read_only=True, data_only=True)
    it = wb[feuille].iter_rows(values_only=True)
    h = [str(x) if x is not None else "" for x in next(it)]
    for r in it:
        yield {h[i]: r[i] for i in range(len(h)) if h[i]}

def nombre(x):
    try:
        v = float(x); return v if v == v else None
    except (TypeError, ValueError):
        return None

def coord(lat, lon):
    la, lo = nombre(lat), nombre(lon)
    if la is None or lo is None or not (-90 <= la <= 90 and -180 <= lo <= 180) or (la == 0 and lo == 0):
        return None
    return [round(la, 4), round(lo, 4)]

def texte(x, n=120):
    x = (x or "").strip() if isinstance(x, str) else ""
    return x[:n - 1] + "…" if len(x) > n else x

def annee(x):
    v = nombre(x)
    return str(int(v)) if v and 1800 < v < 2100 else ""

def regrouper(unites, cle):
    """unités -> sites : statut = le plus avancé, capacité = somme des unités gardées."""
    d = collections.OrderedDict()
    for u in unites: d.setdefault(cle(u), []).append(u)
    return d

def ecrire(nom, sites):
    sites.sort(key=lambda s: (-(s["cap"] or 0), s["n"]))
    with open(f"{SORTIE}/{nom}.json", "w", encoding="utf-8") as f:
        json.dump(sites, f, ensure_ascii=False, separators=(",", ":"))
    c = collections.Counter(s["st"] for s in sites)
    print(nom, len(sites), dict(c))

def generique(chemin, feuille, f_nom, f_pays, f_statut, f_cap, f_lat, f_lon, f_cle, f_an, f_ex, f_wiki, capu, f_type=lambda u: "", pre=lambda u: True):
    unites = []
    for r in lignes(chemin, feuille):
        st = statut(f_statut(r))
        ll = coord(f_lat(r), f_lon(r))
        if st and ll and pre(r): unites.append((r, st, ll))
    sites = []
    for cle, us in regrouper(unites, lambda u: f_cle(u[0])).items():
        st = min((u[1] for u in us), key=lambda s: ORDRE[s])
        gardees = [u for u in us if u[1] == st]
        cap = sum(nombre(f_cap(u[0])) or 0 for u in gardees) or None
        r0 = gardees[0][0]
        types = sorted({f_type(u[0]) for u in gardees if f_type(u[0])})
        sites.append({"k": str(cle), "n": texte(f_nom(r0), 80), "ll": gardees[0][2], "pays": texte(f_pays(r0), 60), "st": st,
                      "cap": round(cap, 2) if cap else None, "capu": capu, "t": ", ".join(types)[:80],
                      "an": min([annee(f_an(u[0])) for u in gardees if annee(f_an(u[0]))] or [""]),
                      "ex": texte(f_ex(r0), 110), "wiki": texte(f_wiki(r0), 200)})
    return sites

E=os.environ
def main():
    os.makedirs(SORTIE, exist_ok=True)
    if E.get("GEM_GNL"):
        # un terminal = un ProjectID ; import / export / les deux
        sites = generique(E["GEM_GNL"], "LNG Terminals", lambda r: r["TerminalName"], lambda r: r["Country/Area"], lambda r: r["Status"],
            lambda r: r["CapacityinMtpa"], lambda r: r["Latitude"], lambda r: r["Longitude"], lambda r: r["ProjectID"],
            lambda r: r["ActualStartYear"], lambda r: r["Owner"], lambda r: r["Wiki"], "Mt de GNL par an",
            f_type=lambda r: {"import": "importation", "export": "exportation"}.get(r["FacilityType"], ""))
        ecrire("gnl", sites)
    if E.get("GEM_NUCLEAIRE"):
        sites = generique(E["GEM_NUCLEAIRE"], "Data", lambda r: r["Project Name"], lambda r: r["Country/Area"], lambda r: r["Status"],
            lambda r: r["Capacity (MW)"], lambda r: r["Latitude"], lambda r: r["Longitude"], lambda r: r["GEM location ID"] or r["Project Name"],
            lambda r: r["Start Year"], lambda r: r["Operator"] or r["Owner"], lambda r: r["Wiki URL"], "MW", f_type=lambda r: texte(r["Reactor Type"], 40))
        ecrire("nucleaire", sites)
    if E.get("GEM_CHARBON_CENTRALES"):
        sites = generique(E["GEM_CHARBON_CENTRALES"], "Units", lambda r: r["Plant name"], lambda r: r["Country/Area"], lambda r: r["Status"],
            lambda r: r["Capacity (MW)"], lambda r: r["Latitude"], lambda r: r["Longitude"], lambda r: r["GEM location ID"],
            lambda r: r["Start year"], lambda r: r["Owner"], lambda r: r["Wiki URL"], "MW")
        ecrire("centrales-charbon", sites)
    if E.get("GEM_GAZ_CENTRALES"):
        sites = generique(E["GEM_GAZ_CENTRALES"], "Gas & Oil Units", lambda r: r["Plant name"], lambda r: r["Country/Area"], lambda r: r["Status"],
            lambda r: r["Capacity (MW)"], lambda r: r["Latitude"], lambda r: r["Longitude"], lambda r: r["GEM location ID"] or (r["Plant name"], r["Country/Area"]),
            lambda r: r["Start year"], lambda r: r["Owner(s)"], lambda r: r["Wiki URL"], "MW",
            pre=lambda r: r["Fuel classification"] in ("Gas", "Multi Fuel", "LNG only"))
        ecrire("centrales-gaz", sites)
    if E.get("GEM_ACIERIES"):
        # statut et capacité d'acier brut (kt/an) : feuille « Plant capacities and status » ; coordonnées : feuille « Plant data »
        cap = {r["GEM plant ID"]: r for r in lignes(E["GEM_ACIERIES"], "Plant capacities and status")}
        unites = []
        for r in lignes(E["GEM_ACIERIES"], "Plant data"):
            c = cap.get(r["GEM plant ID"])
            if not c: continue
            st = statut(c["Status"]); parts = str(r["Coordinates"] or "").split(",")
            ll = coord(parts[0], parts[1]) if len(parts) == 2 else None
            if st and ll:
                unites.append({"k": r["GEM plant ID"], "n": texte(r["Plant name (English)"], 80), "ll": ll, "pays": texte(r["Country/area"], 60), "st": st,
                               "cap": nombre(c["Nominal crude steel capacity (ttpa)"]), "capu": "milliers de tonnes d'acier par an",
                               "t": texte(c["Main production equipment"], 60), "an": annee(c["Start date"]), "ex": texte(r["Owner"], 110), "wiki": texte(r["GEM wiki page"], 200)})
        ecrire("acieries", unites)
    if E.get("GEM_TERMINAUX_CHARBON"):
        sites = generique(E["GEM_TERMINAUX_CHARBON"], "Terminals", lambda r: r["Coal Terminal Name"], lambda r: r["Country/Area"], lambda r: r["Status"],
            lambda r: r["Capacity (Mt)"], lambda r: r["Latitude"], lambda r: r["Longitude"], lambda r: r["GEM Terminal ID"],
            lambda r: r["Start Year"], lambda r: r["Owner"], lambda r: r["Wiki URL"], "Mt de charbon par an",
            f_type=lambda r: {"Imports": "importation", "Exports": "exportation"}.get(r["Terminal Type"], texte(r["Terminal Type"], 30)))
        ecrire("terminaux-charbon", sites)

main()
