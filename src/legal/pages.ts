// Pages légales (mentions légales, confidentialité, conditions) : texte lu dans docs/legal/ (une seule source de vérité).
// Affichage dans une fenêtre ; tout est posé avec textContent. Voir docs/legal/README.md.
import mentions from "../../docs/legal/mentions-legales.md?raw";
import confidentialite from "../../docs/legal/politique-de-confidentialite.md?raw";
import conditions from "../../docs/legal/conditions-de-contribution.md?raw";
import { estProvisoire, lireMarkdown, type Inline } from "./markdown";
import "./legal.css";

export type PageLegale = "mentions" | "confidentialite" | "conditions";
const PAGES: Record<PageLegale, { titre: string; texte: string }> = {
  mentions: { titre: "Mentions légales", texte: mentions },
  confidentialite: { titre: "Politique de confidentialité", texte: confidentialite },
  conditions: { titre: "Conditions de contribution", texte: conditions },
};
const HASH: Record<string, PageLegale> = { "#legal-mentions": "mentions", "#legal-confidentialite": "confidentialite", "#legal-conditions": "conditions" };

function noeuds(items: Inline[]): Node[] {
  return items.map((x) => {
    if (x.k === "t") return document.createTextNode(x.t);
    const e = document.createElement(x.k === "b" ? "strong" : x.k === "i" ? "em" : "a");
    e.textContent = x.t;
    if (x.k === "a" && x.href) { (e as HTMLAnchorElement).href = x.href; (e as HTMLAnchorElement).target = "_blank"; (e as HTMLAnchorElement).rel = "noopener noreferrer"; }
    return e;
  });
}

let ouverte: HTMLElement | null = null;
let retour: HTMLElement | null = null;

export function fermerPageLegale() {
  ouverte?.remove(); ouverte = null;
  if (location.hash.startsWith("#legal-")) history.replaceState(null, "", location.pathname + location.search);
  retour?.focus(); retour = null;
}

export function ouvrirPageLegale(id: PageLegale) {
  ouverte?.remove();
  retour = (document.activeElement as HTMLElement) ?? null;
  const { titre, texte } = PAGES[id];
  const fond = document.createElement("div"); fond.className = "lg-fond";
  const fen = document.createElement("div"); fen.className = "lg-fenetre";
  fen.setAttribute("role", "dialog"); fen.setAttribute("aria-modal", "true"); fen.setAttribute("aria-label", titre);
  const x = document.createElement("button"); x.type = "button"; x.className = "lg-fermer"; x.textContent = "×"; x.setAttribute("aria-label", "Fermer");
  x.addEventListener("click", fermerPageLegale);
  const nav = document.createElement("nav"); nav.className = "lg-nav";
  (Object.keys(PAGES) as PageLegale[]).forEach((k) => {
    const b = document.createElement("button"); b.type = "button"; b.textContent = PAGES[k].titre;
    if (k === id) b.setAttribute("aria-current", "page");
    b.addEventListener("click", () => ouvrirPageLegale(k));
    nav.append(b);
  });
  const corps = document.createElement("div"); corps.className = "lg-corps";
  if (estProvisoire(texte)) {
    const a = document.createElement("p"); a.className = "lg-provisoire";
    a.textContent = "Version provisoire : certaines informations (marquées entre crochets) restent à compléter par les éditeurs.";
    corps.append(a);
  }
  for (const b of lireMarkdown(texte)) {
    if (b.t === "h") { const h = document.createElement(`h${Math.min(b.n + 1, 4)}` as "h2"); h.append(...noeuds(b.i)); corps.append(h); }
    else if (b.t === "p") { const p = document.createElement("p"); p.append(...noeuds(b.i)); corps.append(p); }
    else if (b.t !== "table") {
      const l = document.createElement(b.t);
      b.items.forEach((it) => { const li = document.createElement("li"); li.append(...noeuds(it)); l.append(li); });
      corps.append(l);
    } else {
      const env = document.createElement("div"); env.className = "lg-tableau";
      const t = document.createElement("table"); const th = t.createTHead().insertRow();
      b.tete.forEach((c) => { const e = document.createElement("th"); e.append(...noeuds(c)); th.append(e); });
      const tb = t.createTBody();
      b.lignes.forEach((r) => { const tr = tb.insertRow(); r.forEach((c) => { tr.insertCell().append(...noeuds(c)); }); });
      env.append(t); corps.append(env);
    }
  }
  fen.append(x, nav, corps); fond.append(fen);
  fond.addEventListener("click", (e) => { if (e.target === fond) fermerPageLegale(); });
  document.body.append(fond); ouverte = fond;
  history.replaceState(null, "", `#legal-${id}`);
  x.focus();
}

/** Pose les trois liens dans un conteneur (pied de page, panneau de compte). */
export function liensLegaux(classe = "lg-liens"): HTMLElement {
  const d = document.createElement("div"); d.className = classe;
  (Object.keys(PAGES) as PageLegale[]).forEach((k, i) => {
    if (i) d.append(" · ");
    const b = document.createElement("button"); b.type = "button"; b.className = "lg-lien";
    b.textContent = k === "mentions" ? "Mentions légales" : k === "confidentialite" ? "Confidentialité" : "Conditions";
    b.addEventListener("click", () => ouvrirPageLegale(k));
    d.append(b);
  });
  return d;
}

/** À appeler une fois au démarrage : petite ligne de liens en bas de la carte, Échap pour fermer, adresse partageable (#legal-…). */
export function initPagesLegales(parent: HTMLElement | null) {
  (parent ?? document.body).append(liensLegaux("lg-liens lg-pied"));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && ouverte) fermerPageLegale(); });
  const depuisAdresse = () => { const id = HASH[location.hash]; if (id) ouvrirPageLegale(id); };
  window.addEventListener("hashchange", depuisAdresse);
  depuisAdresse();
}
