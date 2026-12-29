// Écran « Comparer des monnaies » (demande de Martin, 2026-12-28) : graphique du taux de change + convertisseur.
// Les taux viennent de notre base, remplie chaque jour par la base elle-même (supabase/devises/devises_v1.sql).
// Une seule paire A → B pour tout l'écran : les menus du haut et ceux du convertisseur restent toujours d'accord.
import type { SupabaseClient } from "@supabase/supabase-js";
import * as M from "./devisesModel";

type Devise = { code: string; nom_en: string; debut: string | null; fin: string | null; ecart_sources: number | null };
type Etat = { derniere_reussite: string | null; derniere_tentative: string | null; erreur: string | null };

const JOUR = 86_400_000;
const dateFr = (jour: string) =>
  globalThis.atlasFormats?.date(Number(jour.slice(0, 4)), Number(jour.slice(5, 7)), Number(jour.slice(8, 10))) ??
  new Date(jour + "T12:00:00Z").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }).replace(/^1 /, "1er ");
const nomsFr = new Intl.DisplayNames(["fr"], { type: "currency" });

export function initDevises(supabase: SupabaseClient) {
  const racine = document.createElement("div");
  racine.id = "devises-view";
  racine.className = "dv";
  racine.innerHTML = `
  <div class="dv-boite" role="dialog" aria-modal="true" aria-labelledby="dv-titre" tabindex="-1">
    <div class="dv-haut"><h2 id="dv-titre">Comparer des monnaies</h2><button type="button" class="close-x" id="devises-close" aria-label="Fermer">✕</button></div>
    <div class="dv-corps">
      <p class="dv-message" role="status"></p>
      <div class="dv-contenu" hidden>
        <div class="dv-paire">
          <label class="dv-choix dv-a"><span>Première monnaie</span><select data-cote="a"></select></label>
          <button type="button" class="dv-inverser" aria-label="Inverser les deux monnaies" title="Inverser">⇄</button>
          <label class="dv-choix dv-b"><span>Deuxième monnaie</span><select data-cote="b"></select></label>
        </div>
        <div class="dv-resume"><p class="dv-taux"></p><p class="dv-inverse"></p><p class="dv-variation"></p></div>
        <div class="dv-periodes" role="group" aria-label="Période du graphique"></div>
        <p class="dv-lecture"></p>
        <div class="dv-graphe"><div class="dv-dessin"></div><div class="dv-bulle" hidden></div></div>
        <ul class="dv-limites"></ul>
        <section class="dv-convertir">
          <h3>Convertir un montant</h3>
          <div class="dv-form">
            <label class="dv-champ"><span>Montant</span><input type="text" inputmode="decimal" autocomplete="off" value="100"></label>
            <label class="dv-champ dv-a"><span>De</span><select data-cote="a"></select></label>
            <button type="button" class="dv-inverser" aria-label="Inverser les deux monnaies" title="Inverser">⇄</button>
            <label class="dv-champ dv-b"><span>Vers</span><select data-cote="b"></select></label>
          </div>
          <output class="dv-resultat" aria-live="polite"></output>
          <p class="dv-applique"></p>
        </section>
        <p class="dv-maj"></p>
        <p class="dv-source">Ce sont des taux de référence : une banque ou un bureau de change applique un taux un peu différent, et dans les pays qui contrôlent leur monnaie, le taux pratiqué dans la rue peut être très éloigné.</p>
      </div>
    </div>
  </div>`;
  document.body.appendChild(racine);

  const q = <T extends Element>(s: string) => racine.querySelector(s) as unknown as T;
  const boite = q<HTMLElement>(".dv-boite");
  const message = q<HTMLElement>(".dv-message");
  const contenu = q<HTMLElement>(".dv-contenu");
  const montant = q<HTMLInputElement>(".dv-champ input");
  const dessin = q<HTMLElement>(".dv-dessin");
  const bulle = q<HTMLElement>(".dv-bulle");
  const selects = [...racine.querySelectorAll<HTMLSelectElement>("select[data-cote]")];
  const periodes = q<HTMLElement>(".dv-periodes");

  let devises = new Map<string, Devise>();
  let etat: Etat | null = null;
  let a = "EUR";
  let b = "USD";
  let periode: M.Periode = "1a";
  let points: M.Point[] = []; // toute la paire sur les années chargées
  let visibles: M.Point[] = [];
  let tour = 0;
  let retourFocus: HTMLElement | null = null;
  // Années déjà reçues, par devise ; « depuis » = première année demandée.
  const cache = new Map<string, { depuis: number; annees: M.Annees }>();

  const nom = (code: string) => {
    const fr = nomsFr.of(code);
    const n = fr && fr !== code ? fr : (devises.get(code)?.nom_en ?? code);
    return n.charAt(0).toUpperCase() + n.slice(1);
  };
  const perimee = (d: Devise) => !d.fin || Date.now() - Date.parse(d.fin) > 14 * JOUR;

  async function chargerListe() {
    const [d, e] = await Promise.all([
      supabase.from("devises").select("code, nom_en, debut, fin, ecart_sources").not("fin", "is", null),
      supabase.from("devises_etat").select("derniere_reussite, derniere_tentative, erreur").maybeSingle(),
    ]);
    if (d.error || !d.data?.length) throw new Error("liste des monnaies indisponible");
    devises = new Map((d.data as Devise[]).map((x) => [x.code, x]));
    etat = (e.data as Etat | null) ?? null;
    const tri = [...devises.keys()].sort((x, y) => nom(x).localeCompare(nom(y), "fr"));
    for (const s of selects) {
      s.replaceChildren(...tri.map((code) => new Option(`${nom(code)} (${code})${perimee(devises.get(code)!) ? " — plus publiée" : ""}`, code)));
    }
  }

  async function annees(code: string, depuis: number): Promise<M.Annees> {
    if (code === M.PIVOT) return new Map();
    const deja = cache.get(code);
    if (deja && deja.depuis <= depuis) return deja.annees;
    const { data, error } = await supabase.from("taux_devises").select("annee, valeurs").eq("devise", code).gte("annee", depuis).order("annee");
    if (error) throw new Error("taux indisponibles");
    const m: M.Annees = new Map((data as { annee: number; valeurs: Record<string, number> }[]).map((l) => [l.annee, l.valeurs]));
    cache.set(code, { depuis, annees: m });
    return m;
  }

  async function actualiser() {
    const numero = ++tour;
    for (const s of selects) s.value = s.dataset.cote === "a" ? a : b;
    periodes.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.p === periode)));
    const fins = [a, b].map((c) => devises.get(c)!.fin!).sort();
    const debut = M.debutPeriode(fins[0], periode);
    try {
      const depuis = debut ? Number(debut.slice(0, 4)) : 1900;
      const [va, vb] = await Promise.all([annees(a, depuis), annees(b, depuis)]);
      if (numero !== tour) return;
      // USD contre USD : aucune donnée stockée, rien à tracer.
      points = M.serie(a, va, b, vb);
      visibles = debut ? points.filter((p) => p.jour >= debut) : points;
      message.textContent = "";
      afficher(debut);
    } catch {
      if (numero !== tour) return;
      points = visibles = [];
      message.textContent = "Impossible de lire les taux pour le moment (connexion ?). Changez de période ou réessayez dans un instant.";
      afficher(debut);
    }
  }

  function afficher(debut: string) {
    const dernier = points[points.length - 1];
    const meme = a === b;
    q<HTMLElement>(".dv-taux").textContent = meme ? "Choisissez deux monnaies différentes." : dernier ? `1 ${a} = ${M.formatTaux(dernier.taux)} ${b}` : "Aucune valeur commune à ces deux monnaies.";
    q<HTMLElement>(".dv-inverse").textContent = !meme && dernier ? `soit 1 ${b} = ${M.formatTaux(1 / dernier.taux)} ${a} · au ${dateFr(dernier.jour)}` : "";

    const v = meme ? null : M.variation(visibles);
    const elVar = q<HTMLElement>(".dv-variation");
    elVar.textContent = "";
    if (v !== null) {
      const pct = (globalThis.atlasFormats?.nombre(Math.abs(v) * 100, { maximumFractionDigits: 1 }) ?? new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 }).format(Math.abs(v) * 100));
      const long = M.PERIODES.find((p) => p.id === periode)!.long;
      // Au-delà de +900 %, « multiplié par » se lit mieux qu'un pourcentage à cinq chiffres.
      const ecart = v > 9 ? `valeur multipliée par ${M.formatMontant(Math.round(v + 1))}` : `${v > 0 ? "+" : "−"}${pct} %`;
      elVar.textContent = Math.abs(v) < 0.0005 ? `Stable ${long}.` : `${v > 0 ? "▲" : "▼"} ${a} : ${ecart} face au ${b} ${long}`;
    }

    const limites: string[] = [];
    for (const code of meme ? [a] : [a, b]) {
      const d = devises.get(code)!;
      if (perimee(d)) limites.push(`${nom(code)} : dernière valeur publiée le ${dateFr(d.fin!)}.`);
      if ((d.ecart_sources ?? 0) > 0.05) {
        const ampleur = d.ecart_sources! > 1 ? "du simple à plus du double" : `jusqu'à ${Math.round(d.ecart_sources! * 100)} % d'écart`;
        limites.push(`${nom(code)} : les banques centrales ne publient pas le même taux (${ampleur}). Plusieurs taux coexistent, à lire avec prudence.`);
      }
      // Données plus courtes que la période demandée.
      if (code !== M.PIVOT && d.debut && (debut === "" || d.debut > debut)) limites.push(`${nom(code)} : données disponibles depuis le ${dateFr(d.debut)} seulement.`);
    }
    if (!meme && M.sautsBrusques(visibles)) {
      limites.push("La courbe fait des sauts brusques (plus de 20 % d'un jour au suivant) : nouveau taux officiel, crise ou changement de source. Ces passages sont à vérifier avant d'être cités.");
    }
    q<HTMLElement>(".dv-limites").replaceChildren(...limites.map((t) => Object.assign(document.createElement("li"), { textContent: t })));

    const log = M.echelleLog(visibles);
    q<HTMLElement>(".dv-lecture").textContent = meme
      ? ""
      : `La courbe indique combien de ${b} vaut 1 ${a}. Elle monte quand ${a} prend de la valeur.${log ? " Variations très fortes : échelle logarithmique (un même écart vertical = une même multiplication)." : ""}`;
    dessiner(meme ? [] : visibles, log);
    convertir();
    afficherMaj();
  }

  function afficherMaj() {
    const el = q<HTMLElement>(".dv-maj");
    const t = etat?.derniere_reussite ? new Date(etat.derniere_reussite) : null;
    if (!t) {
      el.textContent = "Aucune actualisation réussie n'est enregistrée.";
      return;
    }
    const quand = globalThis.atlasFormats?.instant(t, { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }) ?? t.toLocaleString("fr-FR", { dateStyle: "long", timeStyle: "short" });
    const retard = Date.now() - t.getTime() > 1.5 * JOUR;
    el.textContent = `Dernière actualisation automatique : ${quand}.${retard ? " La mise à jour a du retard : les dernières valeurs valides restent affichées." : ""}`;
    el.classList.toggle("dv-retard", retard);
  }

  function convertir() {
    const sortie = q<HTMLOutputElement>(".dv-resultat");
    const applique = q<HTMLElement>(".dv-applique");
    const dernier = a === b ? { taux: 1, jour: "" } : points[points.length - 1];
    const n = M.lireMontant(montant.value);
    montant.setAttribute("aria-invalid", String(n === null && montant.value.trim() !== ""));
    applique.textContent = dernier && dernier.jour ? `Taux appliqué : 1 ${a} = ${M.formatTaux(dernier.taux)} ${b} (${dateFr(dernier.jour)})` : "";
    if (!dernier) sortie.textContent = "Conversion impossible : aucun taux disponible.";
    else if (n === null) sortie.textContent = montant.value.trim() ? "Écrivez un nombre, par exemple 1 250,50." : "Saisissez un montant.";
    else sortie.textContent = `${M.formatMontant(n)} ${a} = ${M.formatMontant(n * dernier.taux)} ${b}`;
  }

  // --- graphique : SVG à la taille réelle de la zone (texte lisible sur petit écran) ----------------------------
  function dessiner(serie: M.Point[], log: boolean) {
    bulle.hidden = true;
    dessin.replaceChildren();
    if (serie.length < 2) {
      if (a !== b) dessin.innerHTML = `<p class="dv-vide">Pas assez de données sur cette période pour tracer une courbe.</p>`;
      return;
    }
    const L = Math.max(280, dessin.clientWidth || 640);
    const H = L < 460 ? 220 : 300;
    const m = { g: 66, d: 10, h: 10, b: 24 };
    const t0 = Date.parse(serie[0].jour);
    const t1 = Date.parse(serie[serie.length - 1].jour);
    const f = log ? Math.log : (v: number) => v;
    let bas = Infinity;
    let haut = -Infinity;
    for (const p of serie) {
      bas = Math.min(bas, p.taux);
      haut = Math.max(haut, p.taux);
    }
    let y0 = f(bas);
    let y1 = f(haut);
    const marge = (y1 - y0) * 0.06 || Math.abs(y1) * 0.02 || 1;
    y0 -= marge;
    y1 += marge;
    const x = (t: number) => m.g + ((t - t0) / (t1 - t0)) * (L - m.g - m.d);
    const y = (v: number) => H - m.b - ((f(v) - y0) / (y1 - y0)) * (H - m.b - m.h);

    let s = `<svg width="${L}" height="${H}" viewBox="0 0 ${L} ${H}" role="img" aria-label="Évolution du taux ${a} vers ${b}, du ${dateFr(serie[0].jour)} au ${dateFr(serie[serie.length - 1].jour)}">`;
    const reguliers = Array.from({ length: 5 }, (_, i) => y0 + ((y1 - y0) * (i + 0.5)) / 5);
    const rondes = log ? M.graduationsLog(Math.exp(y0), Math.exp(y1)) : [];
    const graduations = rondes.length > 1 ? rondes : reguliers.map((v) => Number((log ? Math.exp(v) : v).toPrecision(5)));
    for (const val of graduations) {
      const py = y(val);
      s += `<line class="dv-grille" x1="${m.g}" x2="${L - m.d}" y1="${py}" y2="${py}"/><text class="dv-axe" x="${m.g - 7}" y="${py + 4}" text-anchor="end">${M.formatTaux(val)}</text>`;
    }
    const jours = (t1 - t0) / JOUR;
    const format: Intl.DateTimeFormatOptions = jours <= 200 ? { day: "numeric", month: "short" } : jours <= 1100 ? { month: "short", year: "2-digit" } : { year: "numeric" };
    const n = L < 460 ? 3 : 5;
    for (let i = 0; i < n; i++) {
      const t = t0 + ((t1 - t0) * i) / (n - 1);
      const ancre = i === 0 ? "start" : i === n - 1 ? "end" : "middle";
      s += `<text class="dv-axe" x="${x(t)}" y="${H - 6}" text-anchor="${ancre}">${new Date(t).toLocaleDateString("fr-FR", format)}</text>`;
    }
    const trace = serie.map((p, i) => `${i ? "L" : "M"}${x(Date.parse(p.jour)).toFixed(1)},${y(p.taux).toFixed(1)}`).join("");
    s += `<path class="dv-courbe" d="${trace}"/><line class="dv-repere" y1="${m.h}" y2="${H - m.b}" visibility="hidden"/><circle class="dv-point" r="4.5" visibility="hidden"/></svg>`;
    dessin.innerHTML = s;

    const svg = dessin.querySelector("svg")!;
    const repere = svg.querySelector(".dv-repere")!;
    const point = svg.querySelector(".dv-point")!;
    let index = serie.length - 1;
    const montrer = (i: number) => {
      index = i;
      const p = serie[i];
      const px = x(Date.parse(p.jour));
      repere.setAttribute("x1", String(px));
      repere.setAttribute("x2", String(px));
      point.setAttribute("cx", String(px));
      point.setAttribute("cy", String(y(p.taux)));
      repere.setAttribute("visibility", "visible");
      point.setAttribute("visibility", "visible");
      bulle.innerHTML = `<strong>${dateFr(p.jour)}</strong><span class="dv-a">1 ${a} = ${M.formatTaux(p.taux)} ${b}</span><span class="dv-b">1 ${b} = ${M.formatTaux(1 / p.taux)} ${a}</span>`;
      bulle.hidden = false;
      const demi = bulle.offsetWidth / 2;
      bulle.style.left = `${Math.min(Math.max(px, demi), L - demi)}px`;
    };
    const cacher = () => {
      bulle.hidden = true;
      repere.setAttribute("visibility", "hidden");
      point.setAttribute("visibility", "hidden");
    };
    const suivre = (e: PointerEvent) => {
      const px = e.clientX - svg.getBoundingClientRect().left;
      montrer(M.plusProche(serie, t0 + ((px - m.g) / (L - m.g - m.d)) * (t1 - t0)));
    };
    svg.addEventListener("pointermove", suivre);
    svg.addEventListener("pointerdown", suivre);
    svg.addEventListener("pointerleave", cacher);
    // Au clavier : flèches gauche / droite pour parcourir les dates.
    svg.setAttribute("tabindex", "0");
    svg.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      montrer(Math.min(serie.length - 1, Math.max(0, index + (e.key === "ArrowLeft" ? -1 : 1))));
    });
    svg.addEventListener("blur", cacher);
  }

  for (const p of M.PERIODES) {
    const bt = document.createElement("button");
    bt.type = "button";
    bt.dataset.p = p.id;
    bt.textContent = p.court;
    bt.addEventListener("click", () => {
      periode = p.id;
      void actualiser();
    });
    periodes.appendChild(bt);
  }
  for (const s of selects) {
    s.addEventListener("change", () => {
      if (s.dataset.cote === "a") a = s.value;
      else b = s.value;
      void actualiser();
    });
  }
  racine.querySelectorAll(".dv-inverser").forEach((bt) =>
    bt.addEventListener("click", () => {
      [a, b] = [b, a];
      void actualiser();
    }),
  );
  montant.addEventListener("input", convertir);

  const fermer = () => {
    racine.classList.remove("open");
    retourFocus?.focus();
  };
  q<HTMLElement>("#devises-close").addEventListener("click", fermer);
  racine.addEventListener("click", (e) => {
    if (e.target === racine) fermer();
  });
  racine.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      fermer();
    } else if (e.key === "Tab") {
      // Le clavier reste dans la fenêtre tant qu'elle est ouverte.
      const f = [...boite.querySelectorAll<HTMLElement>("button, select, input, a[href], svg[tabindex]")].filter((x) => x.getClientRects().length);
      const i = f.indexOf(document.activeElement as HTMLElement);
      if (f.length && (e.shiftKey ? i <= 0 : i === f.length - 1)) {
        e.preventDefault();
        f[e.shiftKey ? f.length - 1 : 0].focus();
      }
    }
  });
  let largeur = 0;
  new ResizeObserver(() => {
    if (!racine.classList.contains("open") || dessin.clientWidth === largeur) return;
    largeur = dessin.clientWidth;
    if (a !== b && visibles.length) dessiner(visibles, M.echelleLog(visibles));
  }).observe(dessin);

  return {
    /** Ouvre la fenêtre avec la monnaie du pays ; les réglages repartent d'une paire simple à chaque ouverture. */
    async ouvrir(code: string, autres: string[] = []) {
      retourFocus = document.activeElement as HTMLElement | null;
      racine.classList.add("open");
      boite.focus();
      contenu.hidden = true;
      message.textContent = "Chargement des taux…";
      cache.clear();
      try {
        await chargerListe();
      } catch {
        message.textContent = "Les taux de change sont indisponibles pour le moment. Vérifiez la connexion puis rouvrez la fenêtre.";
        return;
      }
      if (!devises.has(code)) {
        message.textContent = `Aucune donnée de change n'est disponible pour la monnaie de ce pays (${code}).`;
        return;
      }
      a = code;
      // Pays à deux monnaies : on compare d'abord les deux ; sinon dollar (ou euro pour le dollar).
      b = autres.find((c) => c !== code && devises.has(c)) ?? (code === "USD" ? "EUR" : "USD");
      periode = "1a";
      contenu.hidden = false;
      await actualiser();
    },
  };
}
