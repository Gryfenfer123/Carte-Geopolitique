// Vignettes des trois dossiers de « Géographie territoriale ». Rien n'est copié ni recréé : chaque vignette ouvre la fenêtre
// ou la fiche que la carte ouvre déjà, avec le même identifiant (modifications et favoris communs).
import "./geoDossier.css";
import { decoupages, grouper, parNom, RUBRIQUES_GEO } from "./geoDossierModel";

type Vignette = { nom: string; sous?: string; ouvrir: () => void };
type Ecran = { titre: string; vignettes: Vignette[]; action?: { libelle: string; faire: () => void } };

let tour = 0;
let bandeau: (cle: string) => string = () => "";

const fermerDossier = () => document.getElementById("dossier-view")?.classList.remove("open");

/** La petite fenêtre des subdivisions appartient à la carte : on la pose devant le dossier le temps de la lecture. */
function devantLeDossier(): void {
  const p = document.getElementById("infra-panel")!;
  if (p.classList.contains("devant-dossier")) return;
  const repere = document.createComment("infra-panel");
  p.replaceWith(repere);
  document.body.append(p);
  p.classList.add("devant-dossier");
  const dossier = document.getElementById("dossier-view")!;
  const obs = new MutationObserver(() => {
    if (p.classList.contains("open") && dossier.classList.contains("open")) return;
    obs.disconnect();
    if (!dossier.classList.contains("open")) p.classList.remove("open");
    p.classList.remove("devant-dossier");
    repere.replaceWith(p);
  });
  obs.observe(p, { attributes: true, attributeFilter: ["class"] });
  obs.observe(dossier, { attributes: true, attributeFilter: ["class"] });
}

async function subdivisions(chemin: string[]): Promise<Ecran> {
  const [type, iso3fichier] = chemin;
  const { nomDuPays } = await import("./fichesLieux");
  const tous = decoupages();
  if (!type) return { titre: "", vignettes: grouper(tous, (d) => d.type).map(([t]) => ({ nom: t, ouvrir: () => void aller([t]) })) };
  if (!iso3fichier)
    return { titre: type, vignettes: parNom(tous.filter((d) => d.type === type), (d) => nomDuPays(d.iso3)).map((d) => ({ nom: nomDuPays(d.iso3), ouvrir: () => void aller([type, d.fichier]) })) };
  const d = tous.find((x) => x.fichier === iso3fichier)!;
  const sub = await import("./subdivisions");
  const pays = nomDuPays(d.iso3);
  const traits = await sub.traitsDe(d.fichier);
  return {
    titre: `${type} › ${pays}`,
    action: { libelle: "Voir sur la carte", faire: () => (fermerDossier(), sub.afficherSubdivisions(d.iso3, { iso3: d.iso3, fichier: d.fichier, pays })) },
    vignettes: parNom(traits, (t) => t.properties.nom).map((t) => ({
      nom: t.properties.nom,
      sous: t.properties.statut,
      ouvrir: () => (devantLeDossier(), sub.ouvrirEncadreSubdivision(d.iso3, d.fichier, pays, t.properties)),
    })),
  };
}

async function outremer([etat]: string[]): Promise<Ecran> {
  const om = await import("./outreMer");
  const liste = await om.listeOutreMer();
  if (!etat) return { titre: "", vignettes: grouper(liste, (t) => t.etat).map(([e]) => ({ nom: e, ouvrir: () => void aller([e]) })) };
  return { titre: etat, vignettes: parNom(liste.filter((t) => t.etat === etat), (t) => t.nom).map((t) => ({ nom: t.nom, sous: t.type, ouvrir: () => void om.ouvrirFicheOutreMer(t.slug) })) };
}

async function metropoles([pays]: string[]): Promise<Ecran> {
  const lieux = await import("./fichesLieux");
  const liste = await lieux.listeVilles();
  if (!pays) return { titre: "", vignettes: grouper(liste, (v) => v.pays).map(([p]) => ({ nom: p, ouvrir: () => void aller([p]) })) };
  // La capitale d'abord, puis les villes de la plus peuplée à la moins peuplée.
  const villes = liste.filter((v) => v.pays === pays).sort((a, b) => Number(b.capitale) - Number(a.capitale) || b.pop - a.pop);
  return { titre: pays, vignettes: villes.map((v) => ({ nom: v.nom, sous: v.capitale ? "Capitale" : "Métropole", ouvrir: () => void lieux.ouvrirFicheLieu(v.capitale ? "capitale" : "metropole", v.slug) })) };
}

const ECRANS = { subdivisions, outremer, metropoles };
let rubrique: keyof typeof ECRANS = "subdivisions";

function el<K extends keyof HTMLElementTagNameMap>(tag: K, classe: string, texte?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = classe;
  if (texte !== undefined) e.textContent = texte;
  return e;
}
function bouton(classe: string, texte: string, faire: () => void): HTMLButtonElement {
  const b = el("button", classe, texte);
  b.type = "button";
  b.addEventListener("click", faire);
  return b;
}

async function aller(chemin: string[]): Promise<void> {
  const mon = ++tour;
  let ecran: Ecran;
  try {
    ecran = await ECRANS[rubrique](chemin);
  } catch (e) {
    console.error("Géographie territoriale : chargement impossible", e);
    if (mon === tour) poser(el("p", "muted", "Chargement impossible. Vérifiez la connexion puis rouvrez le dossier."));
    return;
  }
  if (mon !== tour) return;
  const entete = el("div", "geo-entete");
  if (chemin.length) entete.append(bouton("btn-small", "← Retour", () => void aller(chemin.slice(0, -1))), el("h3", "geo-titre", ecran.titre));
  if (ecran.action) entete.append(bouton("btn-primary", ecran.action.libelle, ecran.action.faire));
  const grille = el("div", "dossier-sections-grid");
  for (const v of ecran.vignettes) {
    const carte = bouton("dossier-summary-card dsc-section-card", "", v.ouvrir);
    const image = el("div", "dsc-banner");
    image.style.backgroundImage = bandeau(`${rubrique}|${v.nom}`);
    image.append(el("div", "dsc-banner-pattern"));
    const corps = el("div", "dsc-body");
    corps.append(el("div", "dsc-name", v.nom));
    if (v.sous) corps.append(el("div", "geo-sous", v.sous));
    carte.append(image, corps);
    grille.append(carte);
  }
  poser(entete, grille);
}

function poser(...contenu: Node[]): void {
  document.getElementById("geo-galerie")?.remove();
  const galerie = el("div", "");
  galerie.id = "geo-galerie";
  galerie.append(...contenu);
  document.getElementById("dossier-section-bar")?.before(galerie);
}

/** Appelé à chaque changement de rubrique d'un dossier : sans effet ailleurs que dans « Géographie territoriale ». */
export function decorerGeo(sectionId: string | null | undefined, couleur: (cle: string) => string): void {
  tour++;
  document.getElementById("geo-galerie")?.remove();
  const choix = sectionId ? RUBRIQUES_GEO[sectionId] : undefined;
  if (!choix) return;
  rubrique = choix;
  bandeau = couleur;
  void aller([]);
}
