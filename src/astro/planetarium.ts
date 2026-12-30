// La vue interactive : Soleil au centre, orbites, déplacement et zoom, survol (nom), clic (fiche).
import "./astro.css";
import { dessinerAstre } from "./dessin";
import { ouvrirFiche, fermerFiche } from "./fiche";
import { charger, peutModifier, type Etat } from "./stockage";
import { angleDe, BANDES_PEDA, BANDES_UA, chercher, FILTRES, PAR_UA, RAYON_PEDAGOGIQUE, type Astre } from "./modele";

type Point = { a: Astre; x: number; y: number; r: number };

const TAILLE: Record<string, number> = { soleil: 24, jupiter: 14, saturne: 12, uranus: 9, neptune: 9, terre: 7, venus: 6.6, mars: 5.4, mercure: 4.6 };
const PRIORITE: Record<string, number> = { etoile: 0, planete: 1, naine: 2, comete: 3, asteroide: 4, autre: 5, satellite: 6, structure: 7 };

function el<K extends keyof HTMLElementTagNameMap>(balise: K, classe = "", texte = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(balise);
  if (classe) e.className = classe;
  if (texte) e.textContent = texte;
  return e;
}
function bouton(texte: string, classe: string, agir: () => void): HTMLButtonElement {
  const b = el("button", classe, texte);
  b.type = "button";
  b.addEventListener("click", agir);
  return b;
}

let ouverte: HTMLElement | null = null;

export async function ouvrirPlanetarium(): Promise<void> {
  if (ouverte) return;
  const vue = el("div", "astro open");
  vue.id = "astro-view";
  vue.setAttribute("role", "dialog");
  vue.setAttribute("aria-label", "Système solaire interactif");
  ouverte = vue;
  document.body.append(vue);
  const attente = el("p", "astro-attente", "Chargement du système solaire…");
  const fermerTout = bouton("✕ Fermer", "astro-btn", () => quitter());
  fermerTout.id = "astro-close";
  vue.append(attente, fermerTout);

  let etat: Etat;
  let editable = false;
  try {
    [etat, editable] = await Promise.all([charger(), peutModifier().catch(() => false)]);
  } catch (e) {
    console.error(e);
    attente.textContent = "Impossible de charger le système solaire. Vérifiez la connexion, puis fermez et rouvrez.";
    return;
  }
  if (ouverte !== vue) return;
  attente.remove();

  let echelle = false; // false = vue pédagogique
  let zoom = 1, cx = 0, cy = 0; // centre regardé, en unités du dessin
  let L = 0, H = 0;
  let choisi: string | null = null;
  let survol: string | null = null;
  let temps = 0;
  let anime = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const caches = new Set<string>();
  const points: Point[] = [];

  const toile = el("canvas", "astro-toile");
  toile.setAttribute("role", "img");
  toile.setAttribute("aria-label", "Schéma interactif du système solaire. La liste « Tous les objets » donne accès aux mêmes fiches au clavier.");
  const c = toile.getContext("2d")!;
  const etoiles = Array.from({ length: 260 }, (_, i) => [(Math.sin(i * 91.7) + 1) / 2, (Math.sin(i * 47.3 + 2) + 1) / 2, 0.4 + ((i * 7) % 10) / 9] as const);

  // ───────── Barre d'outils
  const haut = el("div", "astro-haut");
  const recherche = el("input", "astro-recherche");
  recherche.type = "search";
  recherche.placeholder = "Rechercher un astre…";
  recherche.setAttribute("aria-label", "Rechercher un astre");
  const resultats = el("div", "astro-resultats");
  resultats.hidden = true;
  const zoneRecherche = el("div", "astro-zone-recherche");
  zoneRecherche.append(recherche, resultats);
  const modes = el("div", "astro-modes");
  const bPeda = bouton("Vue pédagogique", "astro-btn", () => changerMode(false));
  const bDist = bouton("Échelle des distances", "astro-btn", () => changerMode(true));
  modes.append(bPeda, bDist);
  const actions = el("div", "astro-actions");
  const bPause = bouton("", "astro-btn", () => {
    anime = !anime;
    libellePause();
  });
  const libellePause = () => (bPause.textContent = anime ? "Pause" : "Animer");
  libellePause();
  const liste = el("div", "astro-liste");
  liste.hidden = true;
  actions.append(
    bouton("Vue d'ensemble", "astro-btn", () => ensemble()),
    bouton("Recentrer", "astro-btn", () => {
      cx = cy = 0;
    }),
    bPause,
    bouton("Tous les objets", "astro-btn", () => {
      liste.hidden = !liste.hidden;
      if (!liste.hidden) remplirListe();
    }),
  );
  haut.append(zoneRecherche, modes, actions, fermerTout);

  const legende = el("div", "astro-legende");
  legende.setAttribute("aria-label", "Légende et catégories à afficher");
  for (const f of FILTRES) {
    const b = bouton("", "astro-puce", () => {
      if (caches.has(f.id)) caches.delete(f.id);
      else caches.add(f.id);
      b.setAttribute("aria-pressed", String(!caches.has(f.id)));
      if (!liste.hidden) remplirListe();
    });
    const pastille = el("i");
    pastille.style.background = f.couleur;
    b.append(pastille, f.nom);
    b.setAttribute("aria-pressed", "true");
    legende.append(b);
  }
  const zooms = el("div", "astro-zooms");
  const bPlus = bouton("+", "astro-btn", () => zoomer(1.5));
  const bMoins = bouton("−", "astro-btn", () => zoomer(1 / 1.5));
  bPlus.setAttribute("aria-label", "Zoomer");
  bMoins.setAttribute("aria-label", "Dézoomer");
  zooms.append(bPlus, bMoins);
  const note = el("p", "astro-note");
  const nom = el("div", "astro-nom");
  nom.hidden = true;
  vue.append(toile, haut, legende, zooms, note, liste, nom);
  if (etat.avertissement) {
    const av = el("p", "astro-avert", etat.avertissement);
    vue.append(av);
    setTimeout(() => av.remove(), 7000);
  }

  const visible = (a: Astre) => !FILTRES.some((f) => caches.has(f.id) && f.cats.includes(a.cat));
  const trouver = (id: string) => etat.astres.find((a) => a.id === id);

  function changerMode(dist: boolean): void {
    echelle = dist;
    bPeda.setAttribute("aria-pressed", String(!dist));
    bDist.setAttribute("aria-pressed", String(dist));
    note.textContent = dist
      ? "Distances au Soleil à l'échelle (orbites simplifiées en cercles, sauf comètes et objets très allongés). Tailles des astres et orbites des lunes NON à l'échelle. Positions illustratives."
      : "Schéma : ni les tailles ni les distances ne sont à l'échelle. Positions illustratives.";
    ensemble();
  }
  function ensemble(): void {
    cx = cy = 0;
    zoom = Math.min(L, H) / 2 / (echelle ? 31 * PAR_UA : 700) * 0.96;
  }
  function zoomer(k: number, ex = L / 2, ey = H / 2): void {
    const n = Math.min(60, Math.max(0.006, zoom * k));
    const wx = cx + (ex - L / 2) / zoom, wy = cy + (ey - H / 2) / zoom;
    cx = wx - (ex - L / 2) / n;
    cy = wy - (ey - H / 2) / n;
    zoom = n;
  }

  /** Position d'un objet en orbite autour du Soleil, en unités du dessin. */
  function position(a: Astre): [number, number] {
    if (a.id === "soleil") return [0, 0];
    const rayon = echelle ? (a.a ?? 0) * PAR_UA : (RAYON_PEDAGOGIQUE[a.id] ?? 260);
    const vitesse = a.cat === "comete" || a.cat === "autre" ? 0 : 0.9 / Math.pow(Math.max(rayon, 40) / 100, 1.5);
    const angle = angleDe(a.id) + temps * vitesse * 0.06;
    if (a.id === "hektor") {
      const j = angleDe("jupiter") + temps * vitesse * 0.06 + Math.PI / 3;
      return [rayon * Math.cos(j), rayon * Math.sin(j)];
    }
    if (echelle && (a.e ?? 0) > 0.4) {
      // ellipse réelle (demi-grand axe et excentricité), Soleil à un foyer
      const e = a.e!, t = angleDe(a.id);
      const x = rayon * (Math.cos(1.9) - e), y = rayon * Math.sqrt(1 - e * e) * Math.sin(1.9);
      return [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)];
    }
    return [rayon * Math.cos(angle), rayon * Math.sin(angle)];
  }
  const ecran = (x: number, y: number): [number, number] => [(x - cx) * zoom + L / 2, (y - cy) * zoom + H / 2];

  function tailleEcran(a: Astre): number {
    const base = TAILLE[a.id] ?? (a.cat === "naine" ? 4.2 : a.cat === "satellite" ? 3.2 : 3);
    return base * Math.min(2.4, Math.max(0.75, Math.pow(zoom / (Math.min(L, H) / 1450 || 1), 0.28))) * (echelle && a.id === "soleil" ? 0.45 : 1);
  }

  function dessiner(): void {
    const dpr = window.devicePixelRatio || 1;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = "#060913";
    c.fillRect(0, 0, L, H);
    c.fillStyle = "#cfd8ff";
    for (const [ex, ey, r] of etoiles) {
      c.globalAlpha = 0.25 + 0.4 * r / 2;
      c.fillRect(ex * L, ey * H, r, r);
    }
    c.globalAlpha = 1;
    points.length = 0;
    const [sx, sy] = ecran(0, 0);

    // zones (dessin schématique)
    for (const [id, bornes] of Object.entries(echelle ? BANDES_UA : BANDES_PEDA)) {
      const z = trouver(id);
      if (!z || !visible(z)) continue;
      const k = echelle ? PAR_UA : 1;
      const r1 = bornes[0] * k * zoom, r2 = Math.min(bornes[1] * k * zoom, 40000);
      c.strokeStyle = id === choisi || id === survol ? "rgba(160,190,235,0.3)" : "rgba(140,165,210,0.13)";
      c.lineWidth = Math.max(1, r2 - r1);
      if (id === "nuage-oort") c.setLineDash([3, 9]);
      c.beginPath();
      c.arc(sx, sy, (r1 + r2) / 2, 0, 7);
      c.stroke();
      c.setLineDash([]);
      c.fillStyle = "rgba(200,215,240,0.55)";
      for (let i = 0; i < 260; i++) {
        const t = i * 2.39996, r = r1 + ((i * 37) % 101) / 101 * (r2 - r1);
        const x = sx + r * Math.cos(t), y = sy + r * Math.sin(t);
        if (x > 0 && y > 0 && x < L && y < H) c.fillRect(x, y, 1.1, 1.1);
      }
      const ang = -Math.PI / 2 + (id === "ceinture-asteroides" ? -0.5 : id === "ceinture-kuiper" ? 0.45 : 0);
      const px = sx + (r1 + r2) / 2 * Math.cos(ang), py = sy + (r1 + r2) / 2 * Math.sin(ang);
      points.push({ a: z, x: px, y: py, r: 10 });
    }
    const troyens = trouver("troyens"), jup = trouver("jupiter");
    if (troyens && jup && visible(troyens)) {
      const [jx, jy] = position(jup);
      const rj = Math.hypot(jx, jy), aj = Math.atan2(jy, jx);
      c.fillStyle = choisi === "troyens" || survol === "troyens" ? "#e8c89a" : "rgba(190,165,130,0.7)";
      for (const cote of [1, -1]) {
        for (let i = 0; i < 46; i++) {
          const t = aj + cote * (Math.PI / 3) + Math.sin(i * 12.9) * 0.22, r = rj + Math.sin(i * 7.1) * rj * 0.035;
          const [x, y] = ecran(r * Math.cos(t), r * Math.sin(t));
          c.fillRect(x, y, 1.4, 1.4);
        }
        const [px, py] = ecran(rj * Math.cos(aj + cote * Math.PI / 3), rj * Math.sin(aj + cote * Math.PI / 3));
        points.push({ a: troyens, x: px, y: py, r: 9 });
      }
    }

    // orbites
    for (const a of etat.astres) {
      if (a.parent || a.cat === "structure" || a.cat === "etoile" || !visible(a)) continue;
      const fort = a.id === choisi || a.id === survol;
      c.strokeStyle = fort ? "rgba(255,214,130,0.85)" : a.cat === "planete" ? "rgba(150,175,230,0.3)" : "rgba(150,175,230,0.12)";
      c.lineWidth = fort ? 1.6 : 1;
      if (a.cat !== "planete" && !fort) c.setLineDash([2, 6]);
      c.beginPath();
      if (echelle && (a.e ?? 0) > 0.4) {
        const r = a.a! * PAR_UA, e = a.e!, t = angleDe(a.id);
        const [fx, fy] = ecran(-r * e * Math.cos(t), -r * e * Math.sin(t));
        c.ellipse(fx, fy, r * zoom, r * Math.sqrt(1 - e * e) * zoom, t, 0, 7);
      } else if (echelle || (a.cat !== "comete" && a.cat !== "asteroide")) {
        const [x, y] = position(a);
        c.arc(sx, sy, Math.hypot(x, y) * zoom, 0, 7);
      }
      c.stroke();
      c.setLineDash([]);
    }

    // astres autour du Soleil
    for (const a of etat.astres) {
      if (a.parent || a.cat === "structure" || !visible(a)) continue;
      const [x, y] = ecran(...position(a));
      const r = tailleEcran(a);
      if (x < -60 || y < -60 || x > L + 60 || y > H + 60) continue;
      dessinerAstre(c, a, x, y, r, Math.atan2(sy - y, sx - x));
      points.push({ a, x, y, r });
    }
    // lunes : autour de leur planète quand on la regarde de près (orbites schématiques)
    const foyer = choisi ? (trouver(choisi)?.parent ?? choisi) : null;
    for (const p of [...points]) {
      if (p.a.cat !== "planete" && p.a.cat !== "naine") continue;
      const lunes = etat.astres.filter((m) => m.parent === p.a.id).sort((m, n) => (m.akm ?? 0) - (n.akm ?? 0));
      const proche = zoom > (Math.min(L, H) / 1450) * 2.6;
      if (!lunes.length || !visible(lunes[0]!) || !(proche || foyer === p.a.id)) continue;
      const pas = Math.max(9, Math.min(17, 200 / lunes.length));
      lunes.forEach((m, i) => {
        const o = p.r * (p.a.id === "saturne" ? 2.6 : 1.3) + 11 + i * pas;
        const t = angleDe(m.id) + temps * 0.5 / (1 + i * 0.45);
        c.strokeStyle = m.id === choisi || m.id === survol ? "rgba(255,214,130,0.8)" : "rgba(180,195,230,0.16)";
        c.lineWidth = 1;
        c.beginPath();
        c.arc(p.x, p.y, o, 0, 7);
        c.stroke();
        const x = p.x + o * Math.cos(t), y = p.y + o * Math.sin(t);
        dessinerAstre(c, m, x, y, tailleEcran(m));
        points.push({ a: m, x, y, r: tailleEcran(m) });
      });
    }

    // sélection, puis noms sans chevauchement (les plus importants d'abord)
    const pris: [number, number, number, number][] = [];
    c.font = "12px system-ui, sans-serif";
    c.textAlign = "center";
    const ordre = [...points].sort((p, q) => Number(q.a.id === choisi || q.a.id === survol) - Number(p.a.id === choisi || p.a.id === survol) || PRIORITE[p.a.cat]! - PRIORITE[q.a.cat]!);
    const nommes = new Set<string>();
    for (const p of ordre) {
      const fort = p.a.id === choisi || p.a.id === survol;
      if (fort && p.a.cat !== "structure") {
        c.strokeStyle = "#ffd682";
        c.lineWidth = 1.8;
        c.beginPath();
        c.arc(p.x, p.y, p.r + (p.a.id === "saturne" ? p.r * 1.5 : 5), 0, 7);
        c.stroke();
      }
      if (nommes.has(p.a.id)) continue;
      const w = c.measureText(p.a.nom).width;
      const y = p.y + p.r + 14;
      const boite: [number, number, number, number] = [p.x - w / 2 - 2, y - 11, p.x + w / 2 + 2, y + 3];
      if (!fort && pris.some((b) => boite[0] < b[2] && boite[2] > b[0] && boite[1] < b[3] && boite[3] > b[1])) continue;
      pris.push(boite);
      nommes.add(p.a.id);
      c.fillStyle = fort ? "#ffe2a3" : p.a.cat === "structure" ? "rgba(185,200,230,0.7)" : "rgba(226,232,250,0.88)";
      c.fillText(p.a.nom, p.x, y);
    }
  }

  // ───────── Sélection
  function viser(x: number, y: number): Point | null {
    let mieux: Point | null = null, d = Infinity;
    for (const p of points) {
      const dist = Math.hypot(p.x - x, p.y - y) - p.r;
      if (dist < 12 && (dist < d - 0.5 || (dist < d + 0.5 && PRIORITE[p.a.cat]! < PRIORITE[mieux!.a.cat]!))) {
        d = dist;
        mieux = p;
      }
    }
    return mieux;
  }

  function choisir(id: string, aller: boolean): void {
    const a = trouver(id);
    if (!a) return;
    choisi = id;
    liste.hidden = true;
    resultats.hidden = true;
    const f = FILTRES.find((x) => x.cats.includes(a.cat));
    if (f && caches.has(f.id)) legende.querySelectorAll("button")[FILTRES.indexOf(f)]!.click();
    if (aller) {
      const cible = a.parent ? trouver(a.parent)! : a;
      if (cible.cat !== "structure") {
        const [x, y] = position(cible);
        cx = x;
        cy = y;
        const base = Math.min(L, H) / 1450;
        zoom = Math.max(zoom, a.parent ? base * 3 : echelle ? Math.min(20, (Math.min(L, H) * 0.3) / Math.max(20, Math.hypot(x, y))) : base * 1.8);
      } else ensemble();
    }
    ouvrirFiche({
      hote: vue, id, astres: () => etat.astres, editable, modifiee: (s) => etat.modifies.has(s),
      recharger: async () => {
        etat = await charger();
      },
      aller: (s) => choisir(s, true),
      fermee: () => {
        choisi = null;
      },
    });
  }

  function remplirListe(): void {
    liste.replaceChildren();
    for (const f of [{ nom: "Étoile", cats: ["etoile"], id: "" }, ...FILTRES]) {
      if (f.id && caches.has(f.id)) continue;
      const items = etat.astres.filter((a) => f.cats.includes(a.cat));
      const bloc = el("div");
      bloc.append(el("h3", "", f.nom));
      for (const a of items) bloc.append(bouton(a.nom, "astro-item", () => choisir(a.id, true)));
      liste.append(bloc);
    }
  }

  recherche.addEventListener("input", () => {
    const trouves = chercher(etat.astres, recherche.value);
    resultats.replaceChildren(
      ...trouves.map((a) => {
        const b = bouton(a.nom, "astro-item", () => {
          recherche.value = "";
          choisir(a.id, true);
        });
        b.append(el("small", "", a.type));
        return b;
      }),
    );
    if (!trouves.length) resultats.append(el("p", "", "Aucun astre de ce nom."));
    resultats.hidden = !recherche.value.trim();
  });
  recherche.addEventListener("keydown", (e) => {
    if (e.key === "Enter") resultats.querySelector("button")?.click();
  });

  // ───────── Souris et doigts : déplacer, pincer, survoler, cliquer
  const doigts = new Map<number, { x: number; y: number }>();
  let parcouru = 0;
  const ou = (e: PointerEvent | WheelEvent) => {
    const r = toile.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  toile.addEventListener("pointerdown", (e) => {
    toile.setPointerCapture(e.pointerId);
    if (!doigts.size) parcouru = 0;
    doigts.set(e.pointerId, ou(e));
    liste.hidden = true;
    resultats.hidden = true;
  });
  toile.addEventListener("pointermove", (e) => {
    const p = ou(e);
    const avant = doigts.get(e.pointerId);
    if (avant) {
      parcouru += Math.hypot(p.x - avant.x, p.y - avant.y);
      if (doigts.size === 1) {
        cx -= (p.x - avant.x) / zoom;
        cy -= (p.y - avant.y) / zoom;
      } else {
        const autre = [...doigts.entries()].find(([k]) => k !== e.pointerId)![1];
        const d0 = Math.hypot(avant.x - autre.x, avant.y - autre.y);
        const d1 = Math.hypot(p.x - autre.x, p.y - autre.y);
        if (d0 > 10) zoomer(d1 / d0, (p.x + autre.x) / 2, (p.y + autre.y) / 2);
        parcouru += 10;
      }
      doigts.set(e.pointerId, p);
      nom.hidden = true;
      return;
    }
    const vise = viser(p.x, p.y);
    survol = vise?.a.id ?? null;
    toile.style.cursor = vise ? "pointer" : "grab";
    nom.hidden = !vise;
    if (vise) {
      nom.textContent = vise.a.nom;
      nom.style.left = p.x + "px";
      nom.style.top = p.y + "px";
    }
  });
  const relacher = (e: PointerEvent) => {
    if (!doigts.delete(e.pointerId) || e.type !== "pointerup" || doigts.size || parcouru > 8) return;
    const vise = viser(ou(e).x, ou(e).y);
    if (vise) {
      nom.hidden = true;
      choisir(vise.a.id, false);
    }
  };
  toile.addEventListener("pointerup", relacher);
  toile.addEventListener("pointercancel", relacher);
  toile.addEventListener("pointerleave", () => {
    survol = null;
    nom.hidden = true;
  });
  toile.addEventListener("wheel", (e) => {
    e.preventDefault();
    const p = ou(e);
    zoomer(Math.exp(-e.deltaY * 0.0015), p.x, p.y);
  }, { passive: false });

  // ───────── Boucle, taille, fermeture
  const mesurer = () => {
    const dpr = window.devicePixelRatio || 1;
    L = vue.clientWidth;
    H = vue.clientHeight;
    toile.width = L * dpr;
    toile.height = H * dpr;
  };
  const surTaille = () => mesurer();
  window.addEventListener("resize", surTaille);
  mesurer();
  changerMode(false);
  let avant = performance.now();
  const boucle = (t: number) => {
    if (ouverte !== vue) return;
    // on s'arrête pendant le survol ou la lecture d'une fiche : les cibles ne fuient pas sous le doigt
    if (anime && !survol && !choisi && !doigts.size) temps += Math.min(0.05, (t - avant) / 1000);
    avant = t;
    dessiner();
    requestAnimationFrame(boucle);
  };
  requestAnimationFrame(boucle);

  const surTouche = (e: KeyboardEvent) => {
    if (e.key !== "Escape" || document.querySelector(".sup-fond, dialog[open]")) return;
    e.stopImmediatePropagation();
    if (document.getElementById("astro-fiche")) document.getElementById("astro-fiche-close")?.click();
    else if (!liste.hidden) liste.hidden = true;
    else quitter();
  };
  window.addEventListener("keydown", surTouche, true);
  nettoyer = () => {
    window.removeEventListener("keydown", surTouche, true);
    window.removeEventListener("resize", surTaille);
  };
  fermerTout.focus();
}

let nettoyer: () => void = () => {};
function quitter(): void {
  if (!fermerFiche()) return;
  nettoyer();
  nettoyer = () => {};
  ouverte?.remove();
  ouverte = null;
}
