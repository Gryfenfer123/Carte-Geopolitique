// Barre de recherche de l'onglet « Sources » (et de lui seul). Elle ne lit que les références déjà affichées dans ce volet
// et les réaffiche classées, avec leurs boutons et liens d'origine ; vider le champ remet tout à sa place.
import { indexer, motsCherches, normaliser, noter, type Index } from "./rechercheSourcesModel";

const LISTES: [string, string][] = [
  ["sources-manual-list", "Source générale"],
  ["sources-entries-list", "Citée dans un dossier"],
  ["sources-indicators-list", "Indicateurs"],
  ["sources-integrees-list", "Autre source du site"],
];

function el<K extends keyof HTMLElementTagNameMap>(tag: K, classe: string, texte?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = classe;
  if (texte !== undefined) e.textContent = texte;
  return e;
}

type Extra = (requete: string) => Promise<{ note: number; ligne: HTMLElement }[]>;

export function installerRechercheSources(images?: Extra): void {
  const volet = document.getElementById("sources-panel");
  const titre = volet?.querySelector("h2");
  if (!volet || !titre || volet.querySelector(".src-barre")) return;

  const barre = el("div", "src-barre");
  barre.setAttribute("role", "search");
  const loupe = el("span", "src-loupe");
  loupe.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>';
  loupe.setAttribute("aria-hidden", "true");
  const champ = el("input", "src-champ");
  champ.type = "text";
  champ.placeholder = "Rechercher une source par mots-clés…";
  champ.setAttribute("aria-label", champ.placeholder);
  champ.autocomplete = "off";
  const croix = el("button", "src-croix", "✕");
  croix.type = "button";
  croix.setAttribute("aria-label", "Effacer la recherche");
  barre.append(loupe, champ, croix);
  const compte = el("p", "src-compte");
  compte.setAttribute("role", "status");
  const resultats = el("div", "src-resultats");
  titre.after(barre, compte, resultats);

  const index = new WeakMap<HTMLElement, Index>();
  // Rang d'origine : chaque ligne déplacée laisse un repère. Si la liste a été reconstruite entre-temps, le repère a
  // disparu avec elle et l'ancienne ligne est simplement jetée.
  const deplacees = new Map<HTMLElement, Comment>();
  const observateur = new MutationObserver(() => appliquer());
  let attente = 0;
  let tour = 0;

  const restaurer = () => {
    for (const [ligne, repere] of deplacees) {
      ligne.querySelector(".src-genre")?.remove();
      if (repere.isConnected) repere.replaceWith(ligne);
      else ligne.remove();
    }
    deplacees.clear();
  };

  function surligner(lignes: HTMLElement[], requete: string): void {
    const registre = (CSS as unknown as { highlights?: Map<string, unknown> }).highlights;
    const Surlignage = (window as unknown as { Highlight?: new (...r: Range[]) => unknown }).Highlight;
    if (!registre || !Surlignage) return;
    registre.delete("sources");
    const mots = motsCherches(requete).filter((m) => m.length > 1);
    if (!mots.length) return;
    const zones: Range[] = [];
    for (const ligne of lignes.slice(0, 100)) {
      const textes = document.createTreeWalker(ligne, NodeFilter.SHOW_TEXT);
      for (let n = textes.nextNode(); n; n = textes.nextNode()) {
        // Même longueur que le texte affiché : un caractère pour un caractère, accents retirés.
        const plat = [...(n.textContent ?? "")].map((c) => (c.length === 1 ? normaliser(c)[0] ?? " " : c)).join("");
        for (const m of mots) {
          for (let i = plat.indexOf(m); i >= 0; i = plat.indexOf(m, i + m.length)) {
            const z = document.createRange();
            z.setStart(n, i);
            z.setEnd(n, i + m.length);
            zones.push(z);
          }
        }
      }
    }
    if (zones.length) registre.set("sources", new Surlignage(...zones));
  }

  function indexDe(ligne: HTMLElement): Index {
    let i = index.get(ligne);
    if (!i) {
      const sous = ligne.querySelector(".source-row-sub")?.textContent ?? "";
      const principal = ligne.querySelector("a, .source-row-entry-btn > span, span")!;
      const titreSource = (principal.firstChild?.textContent ?? "").trim();
      const adresses = [...ligne.querySelectorAll("a")].map((a) => a.getAttribute("href") ?? "").join(" ").replace(/https?:\/\/(www\.)?/g, "");
      i = indexer({ titre: titreSource, contexte: `${sous} ${ligne.dataset.mots ?? ""}`, adresse: adresses });
      index.set(ligne, i);
    }
    return i;
  }

  function appliquer(): void {
    observateur.disconnect();
    restaurer();
    const requete = champ.value;
    const actif = motsCherches(requete).length > 0;
    volet!.classList.toggle("src-active", actif);
    croix.hidden = !champ.value;
    resultats.replaceChildren();
    compte.textContent = "";
    let trouvees: HTMLElement[] = [];
    if (actif) {
      const notes: { ligne: HTMLElement; note: number; genre: string }[] = [];
      for (const [id, genre] of LISTES) {
        for (const ligne of document.getElementById(id)?.querySelectorAll<HTMLElement>(":scope > .source-row-item") ?? []) {
          const note = noter(indexDe(ligne), requete);
          if (note) notes.push({ ligne, note, genre });
        }
      }
      notes.sort((a, b) => b.note - a.note);
      for (const { ligne, genre } of notes) {
        const repere = document.createComment("source");
        ligne.replaceWith(repere);
        deplacees.set(ligne, repere);
        const lien = ligne.querySelector<HTMLAnchorElement>("a[href^='http']");
        const site = lien ? new URL(lien.href).hostname.replace(/^www\./, "") : "";
        (ligne.querySelector(".source-row-entry-btn") ?? ligne.firstElementChild)!.appendChild(el("span", "source-row-sub src-genre", genre));
        if (site) ligne.querySelector(".src-genre")!.append(` · ${site}`);
        resultats.appendChild(ligne);
      }
      trouvees = notes.map((n) => n.ligne);
      compte.textContent = !trouvees.length
        ? "Aucune source ne correspond à votre recherche. Essayez avec d’autres mots-clés."
        : trouvees.length === 1 ? "1 résultat" : `${trouvees.length} résultats`;
    }
    surligner(trouvees, requete);
    // Les références d'images arrivent ensuite (elles sont lues à la demande) ; on ignore une réponse dépassée.
    const numero = ++tour;
    if (actif && images) {
      void images(requete).then((liste) => {
        if (numero !== tour || !liste.length) return;
        observateur.disconnect();
        for (const { ligne } of liste) {
          ligne.querySelector(".simg-corps")?.appendChild(el("span", "source-row-sub src-genre", "Image ou photographie"));
          resultats.appendChild(ligne);
        }
        const total = trouvees.length + liste.length;
        compte.textContent = total === 1 ? "1 résultat" : `${total} résultats`;
        surligner([...trouvees, ...liste.map((l) => l.ligne)], requete);
      }, (e) => console.warn("Recherche dans les images impossible :", e));
    }
    // Les listes se remplissent en différé (et après un ajout ou une suppression) : on suit.
    for (const [id] of LISTES) {
      const liste = document.getElementById(id);
      if (liste) observateur.observe(liste, { childList: true });
    }
    if (actif) observateur.observe(resultats, { childList: true });
  }

  champ.addEventListener("input", () => {
    window.clearTimeout(attente);
    attente = window.setTimeout(appliquer, 120);
  });
  croix.addEventListener("click", () => {
    champ.value = "";
    appliquer();
    champ.focus();
  });
  champ.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && champ.value) {
      e.preventDefault();
      e.stopPropagation();
      croix.click();
    }
  });
  appliquer();
}
