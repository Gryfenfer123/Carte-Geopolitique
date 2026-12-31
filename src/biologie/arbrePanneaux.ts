// Les quatre vues qui accompagnent l'arbre : périodes géologiques, grandes extinctions, lignées, comparaison de deux groupes.
import { chemin, comparer, connusA, sectionsExtinction, type Donnees, type Index } from "./arbreModele";
import { bouton, el, type Fiche } from "./arbreFiche";

export type Contexte = {
  d: Donnees; i: Index;
  ouvrirFiche: (f: Fiche) => void;
  ouvrirGroupe: (id: string) => void;
  /** Revient à l'arbre en ne laissant en couleur que ces groupes. */
  eclairer: (ids: string[], message: string) => void;
  /** Revient à l'arbre, centré sur ce groupe. */
  situer: (id: string) => void;
};
const ma = (n: number) => String(n).replace(".", ",");

function liste(titre: string, elements: string[], vide: string): HTMLElement {
  const bloc = el("div", "av-bloc");
  bloc.append(el("h3", "", titre));
  if (!elements.length) bloc.append(el("p", "", vide));
  else {
    const ul = el("ul", "");
    ul.append(...elements.map((t) => el("li", "", t)));
    bloc.append(ul);
  }
  return bloc;
}

export function panneauPeriodes(c: Contexte): HTMLElement {
  const p = el("div", "av-panneau");
  const bande = el("div", "av-bande");
  const detail = el("div", "");
  const choisir = (id: string): void => {
    const per = c.d.periodes.find((x) => x.id === id)!;
    for (const b of bande.querySelectorAll<HTMLElement>("button")) b.setAttribute("aria-pressed", String(b.dataset.p === id));
    const { nouveaux, anterieurs } = connusA(c.d, id);
    const groupes = el("div", "av-puces");
    for (const n of [...nouveaux, ...anterieurs]) {
      const b = bouton(n.nom, nouveaux.includes(n) ? "btn-small av-neuf" : "btn-small", () => c.ouvrirGroupe(n.id));
      groupes.append(b);
    }
    const crises = c.d.extinctions.filter((x) => x.periode === id);
    detail.replaceChildren(
      el("h2", "", per.nom),
      el("p", "av-dates", per.fin ? `De ${ma(per.debut)} à ${ma(per.fin)} millions d'années` : `Depuis ${ma(per.debut)} millions d'années`),
      el("p", "", per.t),
      ...crises.map((x) => bouton(`Grande extinction : ${x.nom}`, "btn-small av-crise", () => c.ouvrirFiche({ titre: `Extinction : ${x.nom}`, cle: `x-${x.id}`, sections: sectionsExtinction(x) }))),
      el("h3", "", "Groupes déjà connus par des fossiles à cette époque"),
      el("p", "av-note", "En gras : apparus pendant cette période. Cette liste ne contient que les groupes datés ici par une source ; les espèces d'alors n'étaient pas celles d'aujourd'hui."),
      groupes,
    );
    if (nouveaux.length || anterieurs.length)
      detail.append(bouton("Voir ces groupes dans l'arbre", "btn-primary", () => c.eclairer([...nouveaux, ...anterieurs].map((n) => n.id), `En couleur : les groupes déjà connus au ${per.nom} (les autres ne sont pas datés ici ou sont apparus plus tard).`)));
  };
  for (const per of c.d.periodes) {
    const b = bouton(per.nom, "av-periode", () => choisir(per.id));
    b.dataset.p = per.id;
    if (c.d.extinctions.some((x) => x.periode === per.id)) b.append(el("span", "av-marque", "extinction"));
    bande.append(b);
  }
  p.append(el("p", "av-note", "Choisissez une période, de la plus ancienne à la plus récente."), bande, detail);
  choisir("cambrien");
  return p;
}

export function panneauExtinctions(c: Contexte): HTMLElement {
  const p = el("div", "av-panneau");
  const grille = el("div", "av-cartes");
  for (const x of c.d.extinctions) {
    const b = bouton("", "av-carte", () => c.ouvrirFiche({ titre: `Extinction : ${x.nom}`, cle: `x-${x.id}`, sections: sectionsExtinction(x) }));
    b.append(el("strong", "", x.nom), el("span", "", `vers ${ma(x.ma)} millions d'années`), el("span", "", x.etabli.t));
    grille.append(b);
  }
  p.append(el("h2", "", "Les cinq grandes extinctions"), el("p", "", c.d.noteExtinctions.t), grille);
  return p;
}

export function panneauLignees(c: Contexte): HTMLElement {
  const p = el("div", "av-panneau");
  const choix = el("div", "av-puces");
  const detail = el("div", "");
  const choisir = (id: string): void => {
    const l = c.d.lignees.find((x) => x.id === id)!;
    for (const b of choix.querySelectorAll<HTMLElement>("button")) b.setAttribute("aria-pressed", String(b.dataset.l === id));
    const reperes = el("div", "av-cartes");
    for (const e of l.etapes) {
      const carte = el("article", "av-carte");
      carte.append(el("span", "av-dates", e.quand), el("strong", "", e.titre), el("span", "", e.t));
      reperes.append(carte);
    }
    detail.replaceChildren(
      el("h2", "", l.nom),
      el("p", "av-note", `Des repères, pas une file d'ancêtres. ${l.note.t}`),
      reperes,
      el("p", "", `Place dans l'arbre : ${chemin(c.i, l.noeud).reverse().map((n) => n.nom).join(" › ")}`),
      bouton("Voir dans l'arbre", "btn-primary", () => c.situer(l.noeud)),
      bouton("Fiche du groupe", "btn-small", () => c.ouvrirGroupe(l.noeud)),
    );
  };
  for (const l of c.d.lignees) {
    const b = bouton(l.nom, "btn-small", () => choisir(l.id));
    b.dataset.l = l.id;
    choix.append(b);
  }
  p.append(choix, detail);
  choisir(c.d.lignees[0].id);
  return p;
}

export function panneauComparer(c: Contexte): HTMLElement {
  const p = el("div", "av-panneau");
  const groupes = c.d.noeuds.filter((n) => !n.repere && n.id !== c.i.racine.id).sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
  const selecteur = (nom: string): HTMLSelectElement => {
    const s = el("select", "");
    s.setAttribute("aria-label", nom);
    s.append(...groupes.map((n) => new Option(n.nom, n.id)));
    s.addEventListener("change", () => calculer());
    return s;
  };
  const a = selecteur("Premier groupe"), b = selecteur("Second groupe");
  const detail = el("div", "");
  const calculer = (): void => {
    const na = c.i.par.get(a.value)!, nb = c.i.par.get(b.value)!;
    const r = comparer(c.i, a.value, b.value);
    if (a.value === b.value) return void detail.replaceChildren(el("p", "", "Choisissez deux groupes différents."));
    const inclus = r.commun.id === a.value || r.commun.id === b.value;
    const colonnes = el("div", "av-cartes");
    colonnes.append(liste(`Propre à la branche : ${na.nom}`, r.propresA, "Aucun trait noté ici."), liste(`Propre à la branche : ${nb.nom}`, r.propresB, "Aucun trait noté ici."));
    detail.replaceChildren(
      el("h2", "", inclus ? `L'un fait partie de l'autre : ${r.commun.nom}` : `Plus proche branche commune : ${r.commun.nom}`),
      ...(r.commun.parente ? [el("p", "", r.commun.parente.t)] : []),
      el("p", "", `Parenté partagée : ${chemin(c.i, r.commun.id).reverse().map((n) => n.nom).join(" › ")}`),
      liste("Traits hérités en commun", r.partages, "Aucun trait commun noté ici au-delà du fait d'être des êtres vivants."),
      colonnes,
      el("p", "av-note", "Se ressembler ne veut pas dire être proches : c'est la position dans l'arbre qui indique la parenté."),
      bouton("Voir leurs deux branches", "btn-primary", () => c.eclairer([...chemin(c.i, a.value), ...chemin(c.i, b.value)].map((n) => n.id), `En couleur : les branches qui mènent à « ${na.nom} » et « ${nb.nom} ».`)),
    );
  };
  const exemples = el("div", "av-puces");
  for (const [x, y] of c.d.comparaisons)
    exemples.append(bouton(`${c.i.par.get(x)!.nom} / ${c.i.par.get(y)!.nom}`, "btn-small", () => ((a.value = x), (b.value = y), calculer())));
  const choix = el("div", "av-choix");
  choix.append(a, el("span", "", "et"), b);
  p.append(el("p", "", "Quel est le lien de parenté entre deux groupes ?"), choix, exemples, detail);
  [a.value, b.value] = c.d.comparaisons[0];
  calculer();
  return p;
}
