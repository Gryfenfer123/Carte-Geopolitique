#!/usr/bin/env python3
"""Rattache les dirigeants du site à leur fiche Wikidata (photo, date de prise de poste) — et repère les changements.

POURQUOI : Martin ne veut pas corriger à la main photos et dates à chaque changement de dirigeant.
RÈGLE D'OR : on n'associe JAMAIS une personne à une photo « parce que le nom ressemble ».
  Pour un pays donné, Wikidata dit qui est chef de l'État (P35) et chef du gouvernement (P6) EN CE MOMENT.
  On ne compare un dirigeant du site qu'à CES personnes-là, du MÊME pays, et seulement si le nom est identique
  (accents, majuscules et ordre des mots mis à part). Pas de correspondance exacte = on n'écrit rien et on le signale.

Utilisation (aucun accès à la base ni clé secrète : on lit un export JSON, on écrit des fichiers) :
  python3 scripts/dirigeants/synchro_wikidata.py --db leaders_db.json --out sortie/
Fichiers produits dans --out :
  liens.sql        mises à jour sûres (lien Wikidata + date + photo) des dirigeants qui correspondent exactement
  ecarts.md        ce qu'il faut regarder : dirigeants du site absents de Wikidata, dirigeants de Wikidata absents du site
  holders.json     la photographie brute de Wikidata (pour contrôle)
"""
import urllib.error, argparse, json, re, sys, time, unicodedata, urllib.parse, urllib.request, datetime, html

UA = "CarteGeopolitique/1.0 (https://github.com/Gryfenfer123/Carte-Geopolitique; atlas pedagogique)"
ALIAS_PAYS = {"-99": "FRA"}  # Natural Earth numérote la France « -99 » : seule exception, vérifiée (countries.name_fr = « France »)


def http(url, data=None, essais=8):
    req = urllib.request.Request(url, data=data, headers={"User-Agent": UA, "Accept": "application/json"})
    for essai in range(essais):
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:  # limite de débit : on attend le délai demandé par Wikimedia
            err = e
            time.sleep(min(180, int(e.headers.get("Retry-After") or 0) + 5 + 10 * essai))
        except Exception as e:  # coupure réseau : on réessaie
            time.sleep(5 * (essai + 1))
            err = e
    raise RuntimeError(f"échec réseau : {err}")


def sparql(q):
    return http("https://query.wikidata.org/sparql?" + urllib.parse.urlencode({"format": "json", "query": q}))["results"]["bindings"]


def requete(prop):
    return f"""
SELECT ?iso ?p ?label ?start ?prec ?img ?ir (GROUP_CONCAT(DISTINCT ?alt; separator="|") AS ?alts) (MAX(?refOk) AS ?sourced) WHERE {{
  ?c wdt:P298 ?iso . FILTER NOT EXISTS {{ ?c wdt:P576 ?dissous }}
  ?c p:{prop} ?s . ?s ps:{prop} ?p . ?s wikibase:rank ?rk . FILTER(?rk != wikibase:DeprecatedRank)
  FILTER NOT EXISTS {{ ?s pq:P582 ?fin }}
  OPTIONAL {{ ?s pqv:P580 ?sv . ?sv wikibase:timeValue ?start ; wikibase:timePrecision ?prec . }}
  OPTIONAL {{ ?p p:P18 ?is . ?is ps:P18 ?img ; wikibase:rank ?ir . FILTER(?ir != wikibase:DeprecatedRank) }}
  OPTIONAL {{ ?s prov:wasDerivedFrom ?ref . ?ref ?rp ?rv . FILTER(?rp NOT IN (pr:P143, pr:P4656, pr:P813)) BIND(1 AS ?refOk) }}
  OPTIONAL {{ ?p skos:altLabel ?alt . FILTER(LANG(?alt) IN ("fr","en")) }}
  ?p rdfs:label ?label . FILTER(LANG(?label) IN ("fr","en"))
}} GROUP BY ?iso ?p ?label ?start ?prec ?img ?ir"""


def norm(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    return sorted(re.findall(r"[a-z0-9]+", s))  # l'ordre des mots ne compte pas (« Xi Jinping » = « Jinping Xi »)


def lire_holders():
    holders = {}  # (iso, qid) -> {labels, alts, offices:{prop:(start,prec)}, imgs:[(rank,fichier)]}
    for prop in ("P35", "P6"):
        for b in sparql(requete(prop)):
            iso, qid = b["iso"]["value"], b["p"]["value"].rsplit("/", 1)[1]
            h = holders.setdefault((iso, qid), {"labels": set(), "alts": set(), "offices": {}, "imgs": set()})
            h["labels"].add(b["label"]["value"])
            h["alts"].update(a for a in b.get("alts", {}).get("value", "").split("|") if a)
            if "start" in b and "prec" in b:
                # Une date « confirmée » = Wikidata la rattache à une source AUTRE que Wikipédia. Sinon elle est gardée mais NON confirmée
                # (règle du projet : Wikidata seul = piste ; le site n'affiche que les dates confirmées).
                sourced = b.get("sourced", {}).get("value") == "1"
                h["offices"].setdefault(prop, set()).add((b["start"]["value"][:10], int(b["prec"]["value"]), sourced))
            else:
                h["offices"].setdefault(prop, set())
            if "img" in b:
                f = urllib.parse.unquote(b["img"]["value"].rsplit("/", 1)[1])
                h["imgs"].add((0 if b["ir"]["value"].endswith("PreferredRank") else 1, f))
    return holders


def meta_commons(fichiers, cache_path):
    import os
    out = json.load(open(cache_path)) if os.path.exists(cache_path) else {}
    out = {k: tuple(v) for k, v in out.items()}
    fichiers = sorted(f for f in fichiers if f not in out)
    for i in range(0, len(fichiers), 40):
        lot = fichiers[i : i + 40]
        url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({
            "action": "query", "format": "json", "prop": "imageinfo", "iiprop": "extmetadata",
            "iiextmetadatafilter": "Artist|LicenseShortName|Credit", "titles": "|".join("File:" + f for f in lot)})
        try:
            d = http(url, essais=3)
        except RuntimeError as e:  # Commons nous limite : on garde ce qu'on a (cache) ; les crédits manquants seront complétés au prochain passage
            print("Commons indisponible, crédits restants à compléter :", e)
            break
        for p in d.get("query", {}).get("pages", {}).values():
            t = p.get("title", "")[5:]
            m = (p.get("imageinfo") or [{}])[0].get("extmetadata", {})
            art = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", m.get("Artist", {}).get("value", "")))).strip()
            out[t.replace(" ", "_")] = (art[:120], m.get("LicenseShortName", {}).get("value", "")[:40])
        json.dump(out, open(cache_path, "w"), ensure_ascii=False)
        time.sleep(2)
    json.dump(out, open(cache_path, "w"), ensure_ascii=False)
    return out


def sql(v):
    return "null" if v is None else "'" + str(v).replace("'", "''") + "'"


import os
_MAN = os.path.join(os.path.dirname(os.path.abspath(__file__)), "liens_manuels.json")
MANUELS = json.load(open(_MAN)) if os.path.exists(_MAN) else []


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--db", required=True)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    import os
    os.makedirs(a.out, exist_ok=True)
    base = json.load(open(a.db))
    holders = lire_holders()
    json.dump({f"{k[0]}|{k[1]}": {**v, "labels": sorted(v["labels"]), "alts": sorted(v["alts"]), "offices": {p: sorted(s) for p, s in v["offices"].items()}, "imgs": sorted(v["imgs"])} for k, v in holders.items()},
              open(f"{a.out}/holders.json", "w"), ensure_ascii=False, indent=1)

    par_pays = {}
    for (iso, qid), h in holders.items():
        par_pays.setdefault(iso, []).append((qid, h))

    liens, ecarts_site, vus = [], [], set()
    for r in base:
        iso = ALIAS_PAYS.get(r["country_id"], r["country_id"])
        cles = norm(r["name"])
        trouve = [(q, h) for q, h in par_pays.get(iso, []) if cles in [norm(x) for x in h["labels"] | h["alts"]]]
        if not trouve:  # variante d'orthographe vérifiée à la main (liens_manuels.json) : doit QUAND MÊME être un dirigeant actuel de CE pays dans Wikidata
            for m in MANUELS:
                if m["iso"] == iso and m["nom_site"] == r["name"] and (iso, m["qid"]) in holders:
                    trouve = [(m["qid"], holders[(iso, m["qid"])])]
        if len(trouve) == 1:
            liens.append((r, *trouve[0]))
            vus.add((iso, trouve[0][0]))
        else:
            ecarts_site.append((r, "ambigu (plusieurs correspondances)" if trouve else "absent des dirigeants actuels de Wikidata pour ce pays"))
    ecarts_wd = [(iso, q, h) for (iso, q), h in holders.items() if (iso, q) not in vus and iso in {ALIAS_PAYS.get(r["country_id"], r["country_id"]) for r in base}]

    fichiers = {f for _, _, h in liens for _, f in h["imgs"]}
    commons = meta_commons({f.replace(" ", "_") for f in fichiers}, f"{a.out}/commons_cache.json")
    auj = datetime.date.today().isoformat()
    lignes = ["-- Généré par scripts/dirigeants/synchro_wikidata.py — rattachements SÛRS (nom identique, même pays, dirigeant actuel dans Wikidata)", "begin;"]
    stats = {"liens": 0, "avec_photo": 0, "avec_date": 0}
    for r, q, h in liens:
        starts = sorted({s for p in h["offices"].values() for s in p if s[1] >= 9 and s[0] <= auj})
        distinctes = {s[0] for s in starts}
        debut = starts[-1] if starts and len(distinctes) == 1 else None  # deux dates différentes pour la même personne : on n'en choisit pas
        confirmee = bool(debut) and any(s[2] for s in starts)
        img = sorted(h["imgs"])[0][1] if h["imgs"] else None
        auteur, licence = commons.get(img.replace(" ", "_"), (None, None)) if img else (None, None)
        lignes.append(
            "update public.country_leaders set wikidata_id=%s, start_date=%s, start_precision=%s, start_verified=%s, photo_file=%s, photo_author=%s, photo_license=%s, identity_source=%s, synced_at=now() "
            "where id=%s and name=%s and end_date is null;" % (
                sql(q), sql(debut[0] if debut else None), debut[1] if debut else "null", "true" if confirmee else "false", sql(img.replace(" ", "_") if img else None),
                sql(auteur or None), sql(licence or None), sql("wikidata:" + "+".join(sorted(h["offices"]))), sql(r["id"]), sql(r["name"])))
        stats["liens"] += 1
        stats["avec_photo"] += bool(img)
        stats["avec_date"] += bool(debut)
        stats["date_confirmee"] = stats.get("date_confirmee", 0) + confirmee
    lignes.append("commit;")
    open(f"{a.out}/liens.sql", "w").write("\n".join(lignes) + "\n")

    with open(f"{a.out}/ecarts.md", "w") as f:
        f.write(f"# Écarts site / Wikidata ({auj})\n\n{stats}\n\n## Dirigeants du site sans correspondance exacte ({len(ecarts_site)})\n")
        for r, why in sorted(ecarts_site, key=lambda x: x[0]["country_id"]):
            f.write(f"- {r['country_id']} · {r['status']} · {r['name']} — {why}\n")
        f.write(f"\n## Dirigeants actuels de Wikidata absents du site ({len(ecarts_wd)}) — changements possibles à vérifier\n")
        for iso, q, h in sorted(ecarts_wd):
            f.write(f"- {iso} · {sorted(h['labels'])[0]} ({q}) · {'+'.join(sorted(h['offices']))}\n")
    print(stats, "| site sans correspondance:", len(ecarts_site), "| Wikidata hors site:", len(ecarts_wd))


main()
