#!/usr/bin/env python3
"""Mesure l'ouverture de la carte historique dans un vrai navigateur (Chrome + Playwright), sur le site CONSTRUIT (dist/).

POURQUOI : « optimiser » sans mesurer ne prouve rien (Martin, 2026-12-26). Ce script rejoue toujours le même geste
(ouvrir la carte à l'année de départ, puis avancer d'un an) avec un réseau et un processeur simulés, N fois, et donne la MÉDIANE.
Il sert un dossier avec compression gzip, comme GitHub Pages (sans elle, les fichiers de tracés pèseraient 3,5 fois plus).

Usage (après `npm run build`) :
    python3 scripts/historique/mesurer_ouverture.py dist [--reseau cable|4g|libre] [--cpu 4] [--survol 3] [--fois 5]
      --reseau : cable = 30 Mbit/s + 20 ms ; 4g = 9 Mbit/s + 60 ms ; libre = sans limite
      --cpu    : ralentissement du processeur (4 = petit ordinateur)
      --survol : secondes passées sur le bouton AVANT de cliquer (mesure l'effet du chargement anticipé)
Dépendances (hors dépôt) : pip install playwright ; un Chrome installé (CHROME=/chemin/vers/chrome si ce n'est pas /usr/bin/google-chrome).
Résultat de référence (2026-12-26) : docs/chantiers/historique.md.
"""
import argparse, functools, gzip, http.server, os, statistics, threading
from playwright.sync_api import sync_playwright

BASE = "/Carte-Geopolitique/"
RESEAUX = {"cable": (30e6 / 8, 20), "4g": (9e6 / 8, 60), "libre": (None, 0)}
# Repère la fin de chaque chargement : le compteur de l'année perd sa classe « loading ».
SONDE = """
window.__fins = [];
new MutationObserver((ms) => { for (const m of ms) { const t = m.target;
  if (t.id === 'historical-slider-year' && (m.oldValue || '').includes('loading') && !t.classList.contains('loading')) window.__fins.push(performance.now()); } })
  .observe(document, {subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true});
"""


def serveur(dossier):
    cache = {}

    class H(http.server.SimpleHTTPRequestHandler):
        def translate_path(self, path):
            p = path.split("?")[0]
            return os.path.join(dossier, p[len(BASE):]) if p.startswith(BASE) else os.path.join(dossier, "_absent")

        def do_GET(self):
            chemin = self.translate_path(self.path)
            if self.path.endswith("/"):
                chemin = os.path.join(chemin, "index.html")
            if not os.path.isfile(chemin):
                self.send_error(404)
                return
            corps = open(chemin, "rb").read()
            entetes = {"Cache-Control": "max-age=600"}
            if chemin.endswith((".json", ".js", ".css", ".html")):
                if chemin not in cache:
                    cache[chemin] = gzip.compress(corps, 6)
                corps = cache[chemin]
                entetes["Content-Encoding"] = "gzip"
            self.send_response(200)
            self.send_header("Content-Type", self.guess_type(chemin))
            self.send_header("Content-Length", str(len(corps)))
            for k, v in entetes.items():
                self.send_header(k, v)
            self.end_headers()
            self.wfile.write(corps)

        def log_message(self, *a):
            pass

    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), H)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


def main():
    a = argparse.ArgumentParser()
    a.add_argument("dossier")
    a.add_argument("--reseau", default="4g", choices=RESEAUX)
    a.add_argument("--cpu", type=float, default=1)
    a.add_argument("--survol", type=float, default=0)
    a.add_argument("--fois", type=int, default=5)
    o = a.parse_args()
    s = serveur(os.path.abspath(o.dossier))
    url = f"http://127.0.0.1:{s.server_port}{BASE}"
    debit, latence = RESEAUX[o.reseau]
    ouvertures, premiers, pas = [], [], []
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"), args=["--no-sandbox"])
        for _ in range(o.fois):
            ctx = b.new_context(viewport={"width": 1280, "height": 800})
            page = ctx.new_page()
            page.add_init_script(SONDE)
            page.goto(url)
            page.wait_for_timeout(4500)  # le chargement « au calme » (code, petits fichiers) a eu lieu
            cdp = ctx.new_cdp_session(page)
            if debit:
                cdp.send("Network.emulateNetworkConditions", {"offline": False, "latency": latence, "downloadThroughput": debit, "uploadThroughput": debit})
            if o.cpu > 1:
                cdp.send("Emulation.setCPUThrottlingRate", {"rate": o.cpu})
            page.evaluate("performance.clearResourceTimings()")
            if o.survol:
                page.hover("#historical-toggle-btn")
                page.wait_for_timeout(int(o.survol * 1000))
            n = page.evaluate("window.__fins.length")
            t0 = page.evaluate("performance.now()")
            page.click("#historical-toggle-btn")
            page.wait_for_function("n => window.__fins.length > n", arg=n, timeout=120000, polling=10)
            ouvertures.append(round(page.evaluate("t0 => window.__fins[window.__fins.length - 1] - t0", t0)))
            r = page.evaluate("() => performance.getEntriesByType('resource').filter(e => /geo_/.test(e.name)).map(e => e.responseEnd)")
            premiers.append(round(min(r) - t0) if r else 0)
            page.wait_for_timeout(1500)
            for an in (1501, 1502, 1503):  # trois pas d'un an (fichiers de tracés déjà là)
                n = page.evaluate("window.__fins.length")
                t0 = page.evaluate("performance.now()")
                page.fill("#historical-year-input", str(an))
                page.dispatch_event("#historical-year-input", "change")
                page.wait_for_function("n => window.__fins.length > n", arg=n, timeout=60000, polling=10)
                pas.append(round(page.evaluate("t0 => window.__fins[window.__fins.length - 1] - t0", t0)))
            ctx.close()
        b.close()
    s.shutdown()
    med = lambda v: int(statistics.median(v))
    print(f"réseau {o.reseau}, processeur ÷{o.cpu:g}, survol {o.survol:g} s, {o.fois} essais")
    print(f"  ouverture complète : médiane {med(ouvertures)} ms {sorted(ouvertures)}")
    print(f"  1er fichier de tracés reçu (ms après le clic ; négatif = déjà là avant) : médiane {med(premiers)} ms")
    print(f"  pas d'un an : médiane {med(pas)} ms {sorted(pas)}")


if __name__ == "__main__":
    main()
