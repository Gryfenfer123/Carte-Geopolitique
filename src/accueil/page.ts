// Contenu de la page d'accueil (proposition « E allégée » choisie par Martin, 2026-12-31) : un globe dans un timbre rond qui ouvre
// la carte, la recherche du site, puis les timbres (Encyclopédie, Quiz et Forum à venir, Sources, Mon compte). Téléchargé seulement quand il s'affiche.
import { NOM_SITE } from "../siteConfig";
import { contourTimbreRond } from "./accueilModel";
import { DESSIN_COMPTE, DESSIN_ENCYCLOPEDIE, DESSIN_FORUM, DESSIN_QUIZ, DESSIN_SOURCES } from "./dessins";
import { creerEnvol } from "./envol";
import { creerGlobe, type PaysDuGlobe } from "./globe";

const INVITATION = "Entrer dans la carte";

function gabarit(): string {
  const timbre = (titre: string, sous: string, dessin: string, classe: string, attributs: string, balise = "button") =>
    `<${balise} class="ac-timbre ${classe}" ${attributs}><span class="d-perfo"><span class="ac-image">${dessin}</span>` +
    `<span class="ac-titre">${titre}</span><span class="ac-sous">${sous}</span></span></${balise}>`;
  return `
  <div class="ac-haut">
    <header class="ac-barre">
      <nav aria-label="Accueil">
        <button type="button" data-ac="carte">Carte</button>
        <button type="button" data-ac="encyclopedie">Encyclopédie</button>
        <button type="button" data-ac="sources">Sources</button>
      </nav>
      <button type="button" class="ac-compte" data-ac="compte">Mon compte</button>
    </header>
    <div class="ac-scene">
      <p class="ac-accroche">Le monde, à portée de&nbsp;regard.</p>
      <div class="ac-rond">
        <h1 class="ac-cache">${NOM_SITE}</h1>
        <svg viewBox="0 0 1000 1000" aria-hidden="true">
          <path class="ac-papier" d="${contourTimbreRond(490, 84, 9.5)}"/>
          <circle class="ac-filet" cx="500" cy="500" r="462"/><circle class="ac-filet" cx="500" cy="500" r="365"/>
          <path id="ac-arc-haut" d="M113 500A387 387 0 0 1 887 500" fill="none"/><path id="ac-arc-bas" d="M72 500A428 428 0 0 0 928 500" fill="none"/>
          <text class="ac-nom" font-size="76"><textPath href="#ac-arc-haut" startOffset="50%" text-anchor="middle">${NOM_SITE}</textPath></text>
          <text class="ac-survol" font-size="40"><textPath href="#ac-arc-bas" startOffset="50%" text-anchor="middle"></textPath></text>
        </svg>
        <button type="button" class="ac-globe" data-ac="globe" aria-label="${INVITATION}"><canvas></canvas><span class="ac-entrer">${INVITATION}<span aria-hidden="true">→</span></span></button>
      </div>
      <form class="ac-chercher">
        <p>Géopolitique, histoire et culture générale pour comprendre la planète.</p>
        <div class="ac-place-recherche"></div>
        <button type="submit">Explorer</button>
      </form>
    </div>
  </div>
  <section class="ac-rubriques">
    <h2>Par où commencer ?</h2>
    <div class="ac-planche">
      ${timbre("Encyclopédie", "Articles et dossiers", DESSIN_ENCYCLOPEDIE, "ac-ency", 'type="button" data-ac="encyclopedie"')}
      ${timbre("Quiz", "Tester ses connaissances", DESSIN_QUIZ + '<span class="ac-bientot">Bientôt</span>', "ac-quiz", "", "div")}
      ${timbre("Forum", "Questions et débats", DESSIN_FORUM + '<span class="ac-bientot">Bientôt</span>', "ac-forum", "", "div")}
      ${timbre("Sources", "Toutes les sources du site", DESSIN_SOURCES, "ac-src", 'type="button" data-ac="sources"')}
      ${timbre("Mon compte", "Connexion et réglages", DESSIN_COMPTE, "ac-moi", 'type="button" data-ac="compte"')}
    </div>
    <footer><a href="#legal-mentions">Mentions légales</a><a href="#legal-confidentialite">Confidentialité</a><a href="#legal-conditions">Conditions</a><a href="#signaler">Signaler</a></footer>
  </section>`;
}

export type ActionsAccueil = {
  pays: () => Promise<PaysDuGlobe[]>;
  /** Vers la carte, avec l'envol du globe. */
  entrer: () => void;
  encyclopedie: () => void;
  sources: () => void;
  compte: () => void;
};

export function construirePage(racine: HTMLElement, actions: ActionsAccueil) {
  racine.innerHTML = gabarit();
  const survol = racine.querySelector<SVGTextPathElement>(".ac-survol textPath")!;
  const envol = creerEnvol();
  const globe = creerGlobe(racine.querySelector("canvas")!, {
    survol: (nom) => { survol.textContent = nom; },
  });

  const lire = (f: string) => fetch(`${import.meta.env.BASE_URL}data/raw/${f}`).then((r) => { if (!r.ok) throw new Error(`${f} : HTTP ${r.status}`); return r.json(); });
  // Chaque partie du globe arrive à son rythme : un fichier manquant n'empêche pas d'afficher les autres.
  const rate = (e: unknown) => console.error("Globe de l'accueil :", e);
  const terres = (p: PaysDuGlobe[]) => { globe.ajouterTerres(p); envol.terres(p); };
  const charges = [actions.pays().then(terres).catch(rate),
  lire("ANTARCTIQUE.json").then((a: GeoJSON.Feature) => terres([{ nom: "Antarctique", continent: "Antarctica", geometrie: a.geometry }])).catch(rate),
    lire("GLACE.json").then((g: { banquise: GeoJSON.Geometry; glaces: GeoJSON.Geometry }) => { globe.ajouterGlaces(g.banquise, g.glaces); envol.glaces(g.banquise, g.glaces); }).catch(rate),
    lire("LAKES.json").then((l: GeoJSON.Geometry[]) => { globe.ajouterLacs(l); envol.lacs(l); }).catch(rate)];
  void Promise.all(charges).then(() => (window.requestIdleCallback ?? window.setTimeout)(() => envol.preparer(getComputedStyle(racine.querySelector(".ac-globe")!))));

  racine.addEventListener("click", (e) => {
    const cible = (e.target as Element).closest<HTMLElement>("[data-ac]")?.dataset.ac;
    if (cible === "carte") actions.entrer();
    else if (cible === "globe") { if (!globe.aPivote() || e.detail === 0) actions.entrer(); } // detail 0 = clavier
    else if (cible === "encyclopedie") actions.encyclopedie();
    else if (cible === "sources") actions.sources();
    else if (cible === "compte") actions.compte();
  });
  // « Explorer » ou Entrée : ouvre le premier résultat ; sans résultat, le curseur revient dans la recherche.
  racine.querySelector("form")!.addEventListener("submit", (e) => {
    e.preventDefault();
    window.setTimeout(() => { // la recherche attend 180 ms après la dernière lettre : on laisse arriver les bons résultats
      const premier = racine.querySelector<HTMLElement>("#search-results .rech-resultat");
      if (premier) premier.click();
      else racine.querySelector<HTMLElement>("#search-input")?.focus();
    }, 220);
  });
  return { globe, envol, toile: racine.querySelector<HTMLElement>(".ac-globe")!, placeRecherche: racine.querySelector<HTMLElement>(".ac-place-recherche")! };
}
