// Comparateur : les deux mises en page. À 2 pays, face à face (une valeur de chaque côté) ; à 3 ou 4, un tableau.
// (demande de Martin, 2026-12-31 : « ça va être face à face ; 3, 4, tu mets le tableau »)
import { longueurs, rangEnFrancais } from "./comparateurModel";
import { variableEncre, type Donnee, type Groupe, type PaysCompare, type Vue } from "./comparateurTypes";

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = "", texte = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (texte) e.textContent = texte;
  return e;
}

export type Actions = { evolution: (id: string) => void; theme: (nom: string) => void };

const encrer = (e: HTMLElement, p: PaysCompare) => e.style.setProperty("--pays", `var(${variableEncre(p.encre)})`);

/** Nom de la donnée : on clique dessus pour voir son évolution dans le temps. */
function nomDonnee(d: Donnee, actions: Actions): HTMLElement {
  const boite = el("div", "cmpt-nom");
  const b = el("button", "cmpt-lien", d.libelle);
  b.type = "button";
  b.title = d.ouiNon ? "Voir la liste" : "Voir l'évolution";
  b.addEventListener("click", () => actions.evolution(d.id));
  boite.appendChild(b);
  if (d.unite && !d.ouiNon && !d.libelle.includes(d.unite)) boite.appendChild(el("span", "cmpt-petit", d.unite));
  return boite;
}

function valeur(d: Donnee, p: PaysCompare, i: number): HTMLElement {
  const x = d.valeurs[i];
  const boite = el("div", "cmpt-valeur");
  encrer(boite, p);
  boite.appendChild(el("strong", x.v === null ? "absent" : "", x.v === null ? "pas de chiffre" : x.texte));
  if (x.v !== null) {
    const meta = el("span", "cmpt-petit", [x.rang ? `${rangEnFrancais(x.rang)} sur ${d.total}` : "", x.annee ?? ""].filter(Boolean).join(" · "));
    meta.title = x.titre;
    boite.appendChild(meta);
  }
  return boite;
}

function misEnAvant(vue: Vue, actions: Actions): HTMLElement[] {
  const blocs: [string, string, Donnee[]][] = [
    ["Ce qui les distingue", "Les plus grands écarts de rang dans le monde.", vue.distinguent],
    ["Ce qui les rapproche", "Au même niveau, tous parmi les plus hauts ou les plus bas du monde.", vue.rapprochent],
  ];
  return blocs
    .filter(([, , donnees]) => donnees.length)
    .map(([titre, regle, donnees]) => {
      const bloc = el("section", "cmpt-avant");
      const tete = el("header");
      tete.append(el("h3", "", titre), el("span", "cmpt-petit", regle));
      const cartes = el("div", "cmpt-cartes");
      for (const d of donnees) {
        const carte = el("article");
        carte.appendChild(nomDonnee(d, actions));
        vue.pays.forEach((p, i) => {
          const ligne = el("div", "cmpt-mini");
          encrer(ligne, p);
          ligne.append(el("span", "", p.nom), valeur(d, p, i));
          carte.appendChild(ligne);
        });
        cartes.appendChild(carte);
      }
      bloc.append(tete, cartes);
      return bloc;
    });
}

function enteteGroupe(g: Groupe, actions: Actions): HTMLElement {
  const tete = el("header", "cmpt-groupe");
  tete.appendChild(el("h3", "", g.titre));
  if (g.theme) {
    const { nom, combien } = g.theme;
    const b = el("button", "cmpt-pilule", `Tout le thème (${combien})`);
    b.type = "button";
    b.addEventListener("click", () => actions.theme(nom));
    tete.appendChild(b);
  }
  return tete;
}

function faceAFace(vue: Vue, actions: Actions): HTMLElement[] {
  return vue.groupes.map((g) => {
    const bloc = el("section");
    if (g.titre) bloc.appendChild(enteteGroupe(g, actions));
    for (const d of g.donnees) {
      const ligne = el("div", "cmpt-face");
      const barres = longueurs(d.valeurs.map((x) => x.v));
      const barre = (i: number) => {
        const piste = el("div", `cmpt-piste cote-${i}`);
        encrer(piste, vue.pays[i]);
        if (!d.ouiNon && d.valeurs[i].v) {
          const b = el("i", d.valeurs[i].v! < 0 ? "negative" : "");
          b.style.width = `${barres[i]}%`;
          piste.appendChild(b);
        }
        return piste;
      };
      ligne.append(valeur(d, vue.pays[0], 0), barre(0), nomDonnee(d, actions), barre(1), valeur(d, vue.pays[1], 1));
      bloc.appendChild(ligne);
    }
    return bloc;
  });
}

function tableau(vue: Vue, actions: Actions): HTMLElement[] {
  const colonnes = (e: HTMLElement) => e.style.setProperty("--colonnes", String(vue.pays.length));
  const tete = el("div", "cmpt-rangee cmpt-entetes");
  colonnes(tete);
  tete.appendChild(el("span"));
  for (const p of vue.pays) {
    const n = el("strong", "cmpt-colonne", p.nom);
    encrer(n, p);
    tete.appendChild(n);
  }
  return [
    tete,
    ...vue.groupes.map((g) => {
      const bloc = el("section");
      if (g.titre) bloc.appendChild(enteteGroupe(g, actions));
      for (const d of g.donnees) {
        const ligne = el("div", "cmpt-rangee");
        colonnes(ligne);
        ligne.append(nomDonnee(d, actions), ...vue.pays.map((p, i) => valeur(d, p, i)));
        bloc.appendChild(ligne);
      }
      return bloc;
    }),
  ];
}

export function dessinerVue(vue: Vue, actions: Actions): HTMLElement[] {
  const feuille = el("div", "cmpt-feuille");
  // « Ce qui les distingue / rapproche » vient après les données (demande de Martin, 2027-01-01).
  // Le tableau a sa propre boîte pour que ses noms de colonnes ne restent pas collés au-dessus des cartes.
  const donnees = el("div");
  donnees.append(...(vue.pays.length === 2 ? faceAFace(vue, actions) : tableau(vue, actions)));
  feuille.append(donnees, ...misEnAvant(vue, actions));
  return [feuille];
}
