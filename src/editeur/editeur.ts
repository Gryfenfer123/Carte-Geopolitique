// Confort de l'écran de rédaction des dossiers : menus de la barre d'outils, outils actifs mis en évidence,
// titre qui s'agrandit, indication d'enregistrement. L'enregistrement lui-même reste dans dossier.ts.
import "./editeur.css";
import { preferences } from "../preferences/stockage";

const heureFuseau = () => (preferences().fuseau === "auto" ? undefined : preferences().fuseau);

export type EtatEnregistrement = "envoi" | "enregistre" | "echec";

export function initEditeurTexte(form: HTMLElement) {
  const barre = form.querySelector<HTMLElement>("#dossier-rt-toolbar")!;
  const texte = form.querySelector<HTMLElement>("#dossier-text-body")!;
  const titre = form.querySelector<HTMLTextAreaElement>("#dossier-text-title")!;
  const etatEl = form.querySelector<HTMLElement>("#dossier-text-etat")!;

  const fermerMenus = (sauf?: Element) => {
    barre.querySelectorAll(".ed-menu.ouvert").forEach((m) => {
      if (m === sauf) return;
      m.classList.remove("ouvert");
      m.querySelector(".ed-ouvre")!.setAttribute("aria-expanded", "false");
    });
  };
  barre.querySelectorAll<HTMLButtonElement>(".ed-ouvre").forEach((b) => {
    b.addEventListener("click", (e) => {
      e.stopPropagation(); // ouvrir un menu n'est pas une modification du texte
      const menu = b.parentElement!;
      fermerMenus(menu);
      b.setAttribute("aria-expanded", String(menu.classList.toggle("ouvert")));
      // Un menu trop à droite de l'écran s'ouvre vers la gauche.
      const liste = menu.querySelector<HTMLElement>(".ed-liste")!;
      liste.classList.remove("a-droite");
      liste.classList.toggle("a-droite", liste.getBoundingClientRect().right > window.innerWidth - 8);
    });
  });
  document.addEventListener("click", (e) => {
    const cible = e.target as Element;
    if (cible.closest(".ed-item") || !cible.closest(".ed-menu")) fermerMenus();
  }, true);
  form.addEventListener("keydown", (e) => {
    if (e.key === "Escape") fermerMenus();
  });

  // Outils actifs à l'endroit du curseur.
  function majActifs() {
    const sel = window.getSelection();
    if (!sel?.anchorNode || !texte.contains(sel.anchorNode)) return;
    const bloc = String(document.queryCommandValue("formatBlock") || "").toLowerCase();
    barre.querySelectorAll<HTMLButtonElement>("button[data-cmd], button[data-block]").forEach((b) => {
      const cmd = b.dataset.cmd;
      if (cmd === "indent" || cmd === "outdent") return;
      const actif = cmd ? document.queryCommandState(cmd) : b.dataset.block === bloc;
      b.classList.toggle("actif", actif);
      b.setAttribute("aria-pressed", String(actif));
    });
  }
  document.addEventListener("selectionchange", majActifs);
  barre.addEventListener("click", () => window.setTimeout(majActifs, 0));

  // Titre : passe à la ligne et grandit, sans jamais contenir de retour à la ligne.
  const ajuster = () => {
    titre.style.height = "auto";
    titre.style.height = titre.scrollHeight + "px";
  };
  titre.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    texte.focus();
  });
  titre.addEventListener("input", () => {
    if (titre.value.includes("\n")) titre.value = titre.value.replace(/\s*\n\s*/g, " ");
    ajuster();
  });
  window.addEventListener("resize", () => form.classList.contains("open") && ajuster());

  let edition = false;
  const dire = (message: string, erreur = false) => {
    etatEl.textContent = message;
    etatEl.classList.toggle("erreur", erreur);
  };
  // Toute modification d'un texte existant : on le dit tant que ce n'est pas parti.
  form.addEventListener("input", () => {
    if (edition) dire("Modifications en cours…");
  });

  return {
    /** Le formulaire vient de s'ouvrir, pour un texte existant (true) ou nouveau (false). */
    ouvrir(existant: boolean) {
      edition = existant;
      fermerMenus();
      barre.querySelectorAll(".actif").forEach((b) => b.classList.remove("actif"));
      dire(existant ? "Les modifications s’enregistrent automatiquement" : "Sera enregistré avec le bouton « Ajouter »");
      ajuster();
    },
    etat(e: EtatEnregistrement) {
      if (e === "envoi") dire("Enregistrement…");
      else if (e === "echec") dire("Non enregistré : vérifiez la connexion", true);
      else dire("Enregistré à " + new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: heureFuseau() }));
    },
  };
}

/** Lien vers une adresse web : sur le texte sélectionné, sinon l'adresse elle-même est écrite. */
export async function insererLienWeb(
  texte: HTMLElement,
  demander: (question: string, defaut?: string) => Promise<string | null>,
  prevenir: (message: string) => Promise<unknown>,
): Promise<void> {
  const sel = window.getSelection();
  const plage = sel?.rangeCount && texte.contains(sel.anchorNode) ? sel.getRangeAt(0).cloneRange() : null;
  let url = (await demander("Adresse web du lien :", "https://"))?.trim();
  if (!url || url === "https://") return;
  if (!/^https?:\/\//i.test(url)) url = "https://" + url;
  if (/\s/.test(url)) {
    await prevenir("Cette adresse contient un espace : vérifiez-la.");
    return;
  }
  texte.focus();
  if (plage) {
    sel!.removeAllRanges();
    sel!.addRange(plage);
  }
  if (plage && !plage.collapsed) document.execCommand("createLink", false, url);
  else {
    const a = document.createElement("a");
    a.href = url;
    a.textContent = url;
    document.execCommand("insertHTML", false, a.outerHTML + "&nbsp;");
  }
}

/**
 * Pose un bloc (tableau, liste à cocher) après le paragraphe du curseur, jamais à l'intérieur :
 * « insertHTML » dans un paragraphe mis en forme éparpillait les lignes hors du tableau.
 */
export function insererBloc(texte: HTMLElement, plage: Range | null, html: string): void {
  let bloc: Node | null = plage && texte.contains(plage.startContainer) ? plage.startContainer : null;
  if (bloc === texte) bloc = texte.childNodes[plage!.startOffset] ?? null;
  while (bloc && bloc.parentNode !== texte) bloc = bloc.parentNode;

  const modele = document.createElement("template");
  modele.innerHTML = html + "<p><br></p>";
  const premier = modele.content.firstElementChild as HTMLElement;
  const vide = bloc && !bloc.textContent?.trim() && !(bloc as Element).querySelector?.("table,hr");
  texte.insertBefore(modele.content, bloc ? bloc.nextSibling : null);
  if (vide) bloc!.parentNode!.removeChild(bloc!);

  const cible = premier.querySelector("td,li") ?? premier;
  const r = document.createRange();
  r.setStart(cible, 0);
  r.collapse(true);
  texte.focus();
  const sel = window.getSelection()!;
  sel.removeAllRanges();
  sel.addRange(r);
}

/** Les navigateurs glissent parfois une liste dans un paragraphe (HTML invalide : des lignes vides apparaissent à la réouverture). On l'en sort. */
export function sortirDesParagraphes(texte: HTMLElement): void {
  const fautifs = texte.querySelectorAll("p > ul, p > ol, p > table, p > hr, p > blockquote, p > pre, p > h2, p > h3");
  if (!fautifs.length) return;
  const sel = window.getSelection();
  const curseur = sel?.anchorNode && texte.contains(sel.anchorNode) ? { n: sel.anchorNode, i: sel.anchorOffset } : null;
  new Set(Array.from(fautifs, (e) => e.parentElement!)).forEach((p) => {
    let para: HTMLElement | null = null;
    Array.from(p.childNodes).forEach((n) => {
      if (/^(UL|OL|TABLE|HR|BLOCKQUOTE|PRE|H2|H3)$/.test(n.nodeName)) {
        p.before(n);
        para = null;
      } else if (n.textContent?.trim() || n.nodeName !== "BR") {
        if (!para) p.before((para = p.cloneNode(false) as HTMLElement));
        para.appendChild(n);
      }
    });
    p.remove();
  });
  if (curseur && texte.contains(curseur.n)) sel!.collapse(curseur.n, Math.min(curseur.i, curseur.n.nodeType === 3 ? curseur.n.textContent!.length : curseur.n.childNodes.length));
}
