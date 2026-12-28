// Page de lecture d'une fiche texte, façon article d'encyclopédie (demande de Martin, 2026-12-28).
// Retravaille seulement l'AFFICHAGE, après le nettoyage et les liens automatiques : le texte enregistré
// n'est jamais modifié.
import {
  SOMMAIRE_MIN,
  commenceParRomain,
  couleurNeutre,
  estTitreManuel,
  minutesLecture,
  niveauTitreManuel,
} from "./lectureArticleModel";
import "./design/lecture.css";

export type InfosArticle = {
  dossier: string;
  /** Catégorie puis sous-catégories, de la plus large à la plus précise. */
  chemin: string[];
  etiquettes: string[];
  creeeLe: string;
  modifieeLe: string;
};

const BLOCS = "p,h2,h3,ul,ol,table,blockquote,pre,hr";
const vide = (e: Element) => !(e.textContent || "").trim() && !e.querySelector("img,hr,table,input");

/** Sort les paragraphes emballés dans des balises de mise en forme (restes de l'éditeur). */
function redresser(corps: HTMLElement) {
  for (;;) {
    const emballage = Array.from(corps.querySelectorAll("span,b,strong,i,em,u,font")).find((e) => e.querySelector(BLOCS));
    if (!emballage) break;
    emballage.replaceWith(...Array.from(emballage.childNodes));
  }
}

function nettoyerStyles(corps: HTMLElement) {
  corps.querySelectorAll<HTMLElement>("[style]").forEach((e) => {
    // Sur un bloc, seul l'alignement compte ; sur un bout de texte, on garde les vraies couleurs.
    if (e.matches("p,h2,h3,blockquote")) {
      e.style.color = "";
      e.style.backgroundColor = "";
    } else if (e.style.color && couleurNeutre(e.style.color)) e.style.color = "";
    if (!e.getAttribute("style")) e.removeAttribute("style");
  });
  corps.querySelectorAll("p,h2,h3").forEach((e) => {
    if (vide(e)) e.remove();
  });
}

/** Tout le texte du bloc est-il à l'intérieur d'une balise correspondant à `selecteur` ? */
function entierement(bloc: Element, selecteur: string): boolean {
  const marcheur = document.createTreeWalker(bloc, NodeFilter.SHOW_TEXT);
  let vu = false;
  for (let n = marcheur.nextNode(); n; n = marcheur.nextNode()) {
    if (!n.textContent!.trim()) continue;
    const parent = n.parentElement!.closest(selecteur);
    if (!parent || !bloc.contains(parent)) return false;
    vu = true;
  }
  return vu;
}

function promouvoirTitres(corps: HTMLElement) {
  const candidats = Array.from(corps.querySelectorAll("p"))
    .filter((p) => !p.closest("table,li,blockquote"))
    .filter((p) =>
      estTitreManuel({ texte: p.textContent || "", toutGras: entierement(p, "b,strong"), toutSouligne: entierement(p, "u") }),
    );
  const romains = candidats.some((p) => commenceParRomain(p.textContent || ""));
  const vrais = Array.from(corps.querySelectorAll("h2,h3")).some((h) => !h.closest("table"));
  for (const p of candidats) {
    const h = document.createElement("h" + niveauTitreManuel(p.textContent || "", romains, vrais));
    h.append(...Array.from(p.childNodes));
    p.replaceWith(h);
  }
  // Un titre n'a ni soulignement, ni couleur, ni taille propres : la page s'en charge.
  corps.querySelectorAll("h2,h3,h4").forEach((h) => {
    h.querySelectorAll("u,b,strong,span").forEach((e) => e.replaceWith(...Array.from(e.childNodes)));
    h.removeAttribute("style");
  });
}

function habillerTableaux(corps: HTMLElement) {
  corps.querySelectorAll("table").forEach((table) => {
    table.querySelectorAll("td h2,td h3,td h4,th h2,th h3").forEach((h) => h.replaceWith(...Array.from(h.childNodes)));
    const premiere = table.querySelector("tr");
    const cellules = premiere ? Array.from(premiere.children) : [];
    const source = cellules.every((c) => c.tagName === "TH" || (c.textContent || "").trim().length < 40);
    if (source && cellules.length > 1) premiere!.classList.add("article-entete");
    const boite = document.createElement("div");
    boite.className = "article-tableau";
    table.replaceWith(boite);
    boite.appendChild(table);
  });
}

function construireSommaire(titres: HTMLElement[], vue: HTMLElement): { nav: HTMLElement; arreter: () => void } {
  const nav = document.createElement("details");
  nav.className = "article-sommaire";
  const large = window.matchMedia("(min-width: 1100px)");
  nav.open = large.matches;
  const titre = document.createElement("summary");
  titre.textContent = "Sommaire";
  const liste = document.createElement("ol");
  const plusHaut = Math.min(...titres.map((t) => Number(t.tagName[1])));
  const boutons = titres.map((t, i) => {
    t.id = "article-titre-" + i;
    const li = document.createElement("li");
    li.className = "niveau-" + (Number(t.tagName[1]) - plusHaut + 1);
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = (t.textContent || "").trim();
    b.addEventListener("click", () => {
      t.scrollIntoView({ behavior: "smooth", block: "start" });
      if (!large.matches) nav.open = false;
    });
    li.appendChild(b);
    liste.appendChild(li);
    return b;
  });
  nav.append(titre, liste);
  const suivre = () => {
    // La partie lue est le dernier titre passé sous la barre du haut (ou le dernier, tout en bas de page).
    const repere = vue.getBoundingClientRect().top + 240;
    let actif = 0;
    titres.forEach((t, i) => {
      if (t.getBoundingClientRect().top <= repere) actif = i;
    });
    if (vue.scrollTop + vue.clientHeight >= vue.scrollHeight - 4) actif = titres.length - 1;
    boutons.forEach((b, i) => (i === actif ? b.setAttribute("aria-current", "location") : b.removeAttribute("aria-current")));
    // Long sommaire : garder la partie en cours visible dans le panneau.
    const b = boutons[actif];
    const ecart = b.getBoundingClientRect().top - nav.getBoundingClientRect().top;
    if (ecart < 40 || ecart > nav.clientHeight - 60) nav.scrollTop += ecart - nav.clientHeight / 3;
  };
  vue.addEventListener("scroll", suivre, { passive: true });
  suivre();
  return { nav, arreter: () => vue.removeEventListener("scroll", suivre) };
}

let arreterSuivi: (() => void) | null = null;

/** Remet la vue partagée dans son état simple (utilisée aussi par les hémicycles). */
export function retirerArticle() {
  arreterSuivi?.();
  arreterSuivi = null;
  const vue = document.getElementById("dossier-entry-read-view");
  vue?.classList.remove("est-article", "avec-sommaire");
  vue?.querySelectorAll(".article-infos,.article-etiquettes,.article-sommaire").forEach((e) => e.remove());
}

/** `corps` contient déjà le texte nettoyé de la fiche : on le met en page. */
export function presenterArticle(infos: InfosArticle) {
  retirerArticle();
  const vue = document.getElementById("dossier-entry-read-view")!;
  const carte = document.getElementById("dossier-read-card")!;
  const corps = document.getElementById("dossier-read-body")!;
  vue.classList.add("est-article");
  corps.lang = "fr";

  redresser(corps);
  nettoyerStyles(corps);
  promouvoirTitres(corps);
  habillerTableaux(corps);

  const ligne = document.createElement("div");
  ligne.className = "article-infos";
  const morceaux = [
    infos.dossier,
    infos.chemin.join(" › "),
    minutesLecture(corps.textContent || "") + " min de lecture",
    infos.modifieeLe && infos.modifieeLe !== infos.creeeLe ? "Modifiée le " + infos.modifieeLe : "",
  ].filter(Boolean);
  for (const m of morceaux) {
    const s = document.createElement("span");
    s.textContent = m;
    ligne.appendChild(s);
  }
  corps.before(ligne);
  if (infos.etiquettes.length) {
    const tags = document.createElement("ul");
    tags.className = "article-etiquettes";
    for (const e of infos.etiquettes) {
      const li = document.createElement("li");
      li.textContent = e;
      tags.appendChild(li);
    }
    ligne.after(tags);
  }

  const titres = Array.from(corps.querySelectorAll<HTMLElement>("h2,h3,h4")).filter((h) => !h.closest("table"));
  if (titres.length >= SOMMAIRE_MIN) {
    const s = construireSommaire(titres, document.getElementById("dossier-view")!);
    vue.classList.add("avec-sommaire");
    carte.before(s.nav);
    arreterSuivi = s.arreter;
  }
}
