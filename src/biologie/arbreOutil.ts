// Outil « Arbre de l'évolution du vivant » : vue plein écran (arbre, périodes, extinctions, lignées, comparaison).
import "./biologie.css";
import "./arbre.css";
import { creerPleinEcran } from "../outilPleinEcran";
import { chemin, indexer, rechercher, sectionsNoeud, type Donnees } from "./arbreModele";
import { creerVue } from "./arbreVue";
import { bouton, creerFenetre, el } from "./arbreFiche";
import { panneauComparer, panneauExtinctions, panneauLignees, panneauPeriodes, type Contexte } from "./arbrePanneaux";

export async function ouvrirArbre(): Promise<void> {
  if (document.getElementById("bio-arbre")) return;
  const reponse = await fetch(`${import.meta.env.BASE_URL}data/biologie/arbre.json`);
  if (!reponse.ok) throw new Error("Contenu introuvable : arbre du vivant.");
  const d = (await reponse.json()) as Donnees;
  if (document.getElementById("bio-arbre")) return; // un second clic pendant le chargement
  const i = indexer(d.noeuds);
  const { outil, barre, fermer } = creerPleinEcran("bio-arbre", "Arbre de l'évolution du vivant", "← Biologie", () => void quitter());
  const fenetre = creerFenetre();

  const ouvrirGroupe = (id: string): void => {
    const n = i.par.get(id)!;
    const avant: Node[] = [];
    const photo = d.photos[id];
    if (photo) {
      const figure = el("figure", "av-photo");
      const img = el("img", "");
      img.src = `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(photo.f)}?width=640`;
      img.alt = photo.leg;
      img.addEventListener("error", () => figure.remove());
      figure.append(img, el("figcaption", "", `Espèce actuelle : ${photo.leg}`));
      avant.push(figure);
    }
    const ancetres = chemin(i, id).slice(1).reverse();
    const apres: Node[] = [];
    if (ancetres.length) {
      const bloc = el("section", "bio-rubrique");
      const puces = el("div", "av-puces");
      puces.append(...ancetres.map((a) => bouton(a.nom, "btn-small", () => ouvrirGroupe(a.id))));
      bloc.append(el("h3", "", "Branches dont ce groupe fait partie"), puces);
      apres.push(bloc);
    }
    const enfants = i.enfants.get(id)!;
    if (enfants.length) {
      const bloc = el("section", "bio-rubrique");
      const puces = el("div", "av-puces");
      puces.append(...enfants.map((a) => bouton(a.nom, "btn-small", () => (vue.montrer(a.id), ouvrirGroupe(a.id)))));
      bloc.append(el("h3", "", "Branches qu'il contient"), puces);
      apres.push(bloc);
    }
    void fenetre.montrer({ titre: n.nom, cle: id, sections: sectionsNoeud(n), avant, apres });
  };

  const vue = creerVue(i, ouvrirGroupe);
  const zone = el("div", "av-zone");
  const message = el("p", "av-message");
  const dire = (texte: string) => ((message.textContent = texte), (message.hidden = !texte));
  dire("");
  const commandes = el("div", "av-commandes");
  const champ = el("input", "av-recherche");
  champ.type = "search";
  champ.placeholder = "Chercher un groupe ou une espèce";
  champ.setAttribute("aria-label", champ.placeholder);
  const resultats = el("div", "av-resultats");
  const chercher = () => rechercher(d.noeuds, champ.value).slice(0, 8);
  const aller = (id: string): void => {
    champ.value = "";
    resultats.replaceChildren();
    dire("");
    vue.montrer(id);
  };
  champ.addEventListener("input", () => {
    const r = chercher();
    resultats.replaceChildren(...r.map((n) => bouton(n.nom, "btn-small", () => aller(n.id))));
    if (!r.length && champ.value.trim().length > 1) resultats.append(el("span", "", "Aucun groupe trouvé."));
  });
  champ.addEventListener("keydown", (e) => {
    const premier = chercher()[0];
    if (e.key === "Enter" && premier) aller(premier.id);
  });
  const plus = bouton("+", "btn-small", () => vue.zoomer(1.25));
  plus.setAttribute("aria-label", "Zoomer");
  const moins = bouton("−", "btn-small", () => vue.zoomer(0.8));
  moins.setAttribute("aria-label", "Dézoomer");
  commandes.append(champ, plus, moins, bouton("Recentrer", "btn-small", () => vue.recentrer()), bouton("Tout déplier", "btn-small", () => (dire(""), vue.toutDeplier())), bouton("Vue de départ", "btn-small", () => (dire(""), vue.toutReplier())));
  const aide = el("p", "av-aide", "Glissez pour vous déplacer, molette ou deux doigts pour zoomer. Cliquez sur un groupe pour sa fiche, sur + pour déplier sa branche. Une branche n'est pas « plus évoluée » qu'une autre.");
  zone.append(commandes, resultats, message, aide, vue.svg);

  const corps = el("div", "av-corps");
  const onglets = el("div", "av-onglets");
  const contexte: Contexte = {
    d, i,
    ouvrirFiche: (f) => void fenetre.montrer(f),
    ouvrirGroupe,
    eclairer: (ids, texte) => (afficher("Arbre"), vue.eclairer(ids), dire(texte)),
    situer: (id) => (afficher("Arbre"), dire(""), vue.montrer(id)),
  };
  const PANNEAUX = { Arbre: null, Périodes: panneauPeriodes, Extinctions: panneauExtinctions, Lignées: panneauLignees, Comparer: panneauComparer } as const;
  function afficher(nom: keyof typeof PANNEAUX): void {
    for (const b of onglets.querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.textContent === nom));
    const panneau = PANNEAUX[nom];
    zone.hidden = !!panneau;
    corps.querySelector(".av-panneau")?.remove();
    if (panneau) corps.append(panneau(contexte));
  }
  for (const nom of Object.keys(PANNEAUX) as (keyof typeof PANNEAUX)[]) onglets.append(bouton(nom, "btn-small", () => afficher(nom)));
  corps.append(zone);
  barre.append(onglets);

  const quitter = async (): Promise<void> => {
    if (!(await fenetre.fermer())) return;
    document.removeEventListener("keydown", clavier);
    fermer();
  };
  function clavier(e: KeyboardEvent): void {
    if (e.key !== "Escape" || e.defaultPrevented) return;
    void (fenetre.voile.hidden ? quitter() : fenetre.fermer());
  }
  document.addEventListener("keydown", clavier);
  outil.append(corps, fenetre.voile);
  document.body.append(outil);
  afficher("Arbre");
  vue.dessiner();
  vue.recentrer();
}
